import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DailyReport,
  InventoryItem,
  MasterProduct,
  Project,
  ProjectStage,
} from '../types';
import {
  initialDailyReports,
  initialInventoryItems,
  initialMasterProducts,
  initialProjects,
} from '../data/mockData';

// Sanitize string length matching firebase-blueprint.json maxLength limits
const clampStr = (val: unknown, maxLen: number): string => {
  const s = typeof val === 'string' ? val : String(val ?? '');
  return s.slice(0, maxLen);
};

const clampId = (val: string): string => {
  const cleaned = val.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `id-${Date.now()}`;
};

const clampNum = (val: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number => {
  const n = Number(val);
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
};

// =========================================================================
// User Profile Sync
// =========================================================================
export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: clampStr(user.email || 'user@majaliving.id', 200),
        displayName: clampStr(user.displayName || 'Pengguna Maja Living', 150),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        email: clampStr(user.email || 'user@majaliving.id', 200),
        displayName: clampStr(user.displayName || 'Pengguna Maja Living', 150),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// Seed Initial Workspace Data (only if user has no projects yet)
// =========================================================================
export async function seedWorkspaceIfEmpty(uid: string): Promise<boolean> {
  const projectsPath = 'projects';
  try {
    const q = query(collection(db, projectsPath), where('ownerId', '==', uid));
    const existingSnap = await getDocs(q);
    if (!existingSnap.empty) {
      return false;
    }

    // Create projects first so daily_reports exists() rule passes
    const projectIdMap: Record<string, string> = {};
    const projectBatch = writeBatch(db);
    for (const proj of initialProjects) {
      const scopedId = clampId(`${proj.id}-${uid.slice(0, 8)}`);
      projectIdMap[proj.id] = scopedId;
      const projRef = doc(db, 'projects', scopedId);
      projectBatch.set(projRef, buildProjectCreatePayload({ ...proj, id: scopedId }, uid));
    }
    await projectBatch.commit();

    // Seed master_products, inventory, and daily_reports
    const restBatch = writeBatch(db);
    for (const prod of initialMasterProducts) {
      const scopedId = clampId(`${prod.id}-${uid.slice(0, 8)}`);
      restBatch.set(
        doc(db, 'master_products', scopedId),
        buildMasterProductPayload({ ...prod, id: scopedId }, uid, true)
      );
    }
    for (const item of initialInventoryItems) {
      const scopedId = clampId(`${item.id}-${uid.slice(0, 8)}`);
      restBatch.set(
        doc(db, 'inventory', scopedId),
        buildInventoryPayload({ ...item, id: scopedId }, uid, true)
      );
    }
    for (const rep of initialDailyReports) {
      const scopedId = clampId(`${rep.id}-${uid.slice(0, 8)}`);
      const targetProjId = projectIdMap[rep.projectId] || Object.values(projectIdMap)[0];
      restBatch.set(
        doc(db, 'daily_reports', scopedId),
        buildDailyReportPayload({ ...rep, id: scopedId, projectId: targetProjId }, uid)
      );
    }
    await restBatch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, projectsPath);
  }
}

export async function resetWorkspaceData(uid: string): Promise<void> {
  try {
    const collections = ['daily_reports', 'projects', 'master_products', 'inventory'] as const;
    for (const colName of collections) {
      const q = query(collection(db, colName), where('ownerId', '==', uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const delBatch = writeBatch(db);
        snap.docs.forEach((d) => delBatch.delete(d.ref));
        await delBatch.commit();
      }
    }
    await seedWorkspaceIfEmpty(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'workspace_reset');
  }
}

// =========================================================================
// Payload Builders (Strict Blueprint Adherence)
// =========================================================================
function buildMasterProductPayload(
  prod: MasterProduct,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    name: clampStr(prod.name || 'Produk Baru', 200),
    category: prod.category,
    code: clampStr(prod.code || 'MAJA-001', 50),
    defaultThickness: clampNum(prod.defaultThickness),
    defaultWidth: clampNum(prod.defaultWidth),
    defaultLength: clampNum(prod.defaultLength),
    rawMaterialCostPerM3: clampNum(prod.rawMaterialCostPerM3),
    overheadPercentage: clampNum(prod.overheadPercentage, 0, 500),
    marginPercentage: clampNum(prod.marginPercentage, 0, 500),
    unit: prod.unit,
    description: clampStr(prod.description || '', 1000),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(prod.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildInventoryPayload(
  item: InventoryItem,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    name: clampStr(item.name || 'Material Baru', 200),
    category: item.category,
    unit: item.unit,
    stock: clampNum(item.stock),
    minStock: clampNum(item.minStock),
    buyPrice: clampNum(item.buyPrice),
    supplier: clampStr(item.supplier || '', 200),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(item.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildProjectMutableFields(proj: Project): Record<string, unknown> {
  const fields: Record<string, unknown> = {
    clientName: clampStr(proj.clientName || 'Klien', 150),
    clientPhone: clampStr(proj.clientPhone || '', 40),
    clientEmail: clampStr(proj.clientEmail || '', 150),
    projectTitle: clampStr(proj.projectTitle || 'Proyek Baru', 250),
    location: clampStr(proj.location || '', 300),
    currentStage: proj.currentStage,
    startDate: clampStr(proj.startDate || '', 30),
    deadlineDate: clampStr(proj.deadlineDate || '', 30),
    requestNotes: clampStr(proj.requestNotes || '', 2000),
    requestType: proj.requestType,
    bomItems: (proj.bomItems || []).slice(0, 50),
    directLaborCost: clampNum(proj.directLaborCost),
    overheadCost: clampNum(proj.overheadCost),
    calculatedHPP: clampNum(proj.calculatedHPP),
    targetMarginPct: clampNum(proj.targetMarginPct, 0, 500),
    rabItems: (proj.rabItems || []).slice(0, 50),
    subtotalRAB: clampNum(proj.subtotalRAB),
    taxAmount: clampNum(proj.taxAmount),
    discountAmount: clampNum(proj.discountAmount),
    finalRABTotal: clampNum(proj.finalRABTotal),
    quotationNumber: clampStr(proj.quotationNumber || '', 100),
    quotationDate: clampStr(proj.quotationDate || '', 30),
    quotationStatus: proj.quotationStatus,
    purchaseOrderStatus: proj.purchaseOrderStatus,
    purchasedMaterials: (proj.purchasedMaterials || []).slice(0, 50),
    fabricationStatus: proj.fabricationStatus,
    fabricationProgress: clampNum(proj.fabricationProgress, 0, 100),
    supervisorName: clampStr(proj.supervisorName || '', 150),
    installationStatus: proj.installationStatus,
    termyns: (proj.termyns || []).slice(0, 12),
    arStatus: proj.arStatus,
    totalAR: clampNum(proj.totalAR),
    paidAR: clampNum(proj.paidAR),
    updatedAt: serverTimestamp(),
  };

  if (proj.installationDate !== undefined) {
    fields.installationDate = clampStr(proj.installationDate, 30);
  }
  if (proj.installationNotes !== undefined) {
    fields.installationNotes = clampStr(proj.installationNotes, 2000);
  }
  return fields;
}

function buildProjectCreatePayload(proj: Project, uid: string): Record<string, unknown> {
  return {
    id: clampId(proj.id),
    ownerId: uid,
    code: clampStr(proj.code || 'ML-2026-001', 50),
    createdDate: clampStr(proj.createdAt || new Date().toISOString().split('T')[0], 30),
    createdAt: serverTimestamp(),
    ...buildProjectMutableFields(proj),
  };
}

function buildDailyReportPayload(rep: DailyReport, uid: string): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: clampId(rep.id),
    ownerId: uid,
    projectId: clampId(rep.projectId),
    date: clampStr(rep.date || new Date().toISOString().split('T')[0], 30),
    author: clampStr(rep.author || 'Tim Pengawas', 150),
    activityDescription: clampStr(rep.activityDescription || '-', 2000),
    workerCount: clampNum(rep.workerCount, 0, 500),
    progressPercentage: clampNum(rep.progressPercentage, 0, 100),
    createdAt: serverTimestamp(),
  };
  if (rep.challenges) {
    payload.challenges = clampStr(rep.challenges, 2000);
  }
  return payload;
}

// =========================================================================
// Real-time Subscriptions
// =========================================================================
export function subscribeProjects(
  uid: string,
  onData: (projects: Project[]) => void
): Unsubscribe {
  const path = 'projects';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Project[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...(data as unknown as Project),
          id: d.id,
          createdAt: typeof data.createdDate === 'string' ? data.createdDate : new Date().toISOString().split('T')[0],
        };
      });
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeMasterProducts(
  uid: string,
  onData: (products: MasterProduct[]) => void
): Unsubscribe {
  const path = 'master_products';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as MasterProduct),
        id: d.id,
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeInventory(
  uid: string,
  onData: (items: InventoryItem[]) => void
): Unsubscribe {
  const path = 'inventory';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as InventoryItem),
        id: d.id,
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeDailyReports(
  uid: string,
  onData: (reports: DailyReport[]) => void
): Unsubscribe {
  const path = 'daily_reports';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as DailyReport),
        id: d.id,
      }));
      list.sort((a, b) => b.date.localeCompare(a.date));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// =========================================================================
// CRUD Mutations
// =========================================================================
export async function createProjectDoc(proj: Project, uid: string): Promise<void> {
  const id = clampId(proj.id);
  const path = `projects/${id}`;
  try {
    await setDoc(doc(db, 'projects', id), buildProjectCreatePayload({ ...proj, id }, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProjectDoc(proj: Project): Promise<void> {
  const id = clampId(proj.id);
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, 'projects', id), buildProjectMutableFields(proj));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moveProjectStageDoc(
  projectId: string,
  newStage: ProjectStage
): Promise<void> {
  const id = clampId(projectId);
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, 'projects', id), {
      currentStage: newStage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createMasterProductDoc(
  prod: MasterProduct,
  uid: string
): Promise<void> {
  const id = clampId(prod.id);
  const path = `master_products/${id}`;
  try {
    await setDoc(
      doc(db, 'master_products', id),
      buildMasterProductPayload({ ...prod, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMasterProductDoc(
  prod: MasterProduct,
  uid: string
): Promise<void> {
  const id = clampId(prod.id);
  const path = `master_products/${id}`;
  try {
    await updateDoc(
      doc(db, 'master_products', id),
      buildMasterProductPayload(prod, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMasterProductDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `master_products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'master_products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createInventoryDoc(
  item: InventoryItem,
  uid: string
): Promise<void> {
  const id = clampId(item.id);
  const path = `inventory/${id}`;
  try {
    await setDoc(
      doc(db, 'inventory', id),
      buildInventoryPayload({ ...item, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInventoryDoc(
  item: InventoryItem,
  uid: string
): Promise<void> {
  const id = clampId(item.id);
  const path = `inventory/${id}`;
  try {
    await updateDoc(
      doc(db, 'inventory', id),
      buildInventoryPayload(item, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInventoryDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `inventory/${safeId}`;
  try {
    await deleteDoc(doc(db, 'inventory', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createDailyReportDoc(
  rep: DailyReport,
  uid: string
): Promise<void> {
  const id = clampId(rep.id);
  const path = `daily_reports/${id}`;
  try {
    await setDoc(doc(db, 'daily_reports', id), buildDailyReportPayload({ ...rep, id }, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
