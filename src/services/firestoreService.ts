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
  Employee,
  HppRecipe,
  InventoryItem,
  MasterProduct,
  MaterialRateItem,
  ProductCategory,
  Project,
  ProjectStage,
} from '../types';
import {
  initialEmployees,
  initialHppRecipes,
  initialInventoryItems,
  initialMasterProducts,
  initialMaterialRates,
  initialProductCategories,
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

export function normalizeProjectStage(stage: unknown): ProjectStage {
  switch (stage) {
    case 'hpp_penawaran':
    case 'permintaan':
    case 'hpp':
    case 'rab_penawaran':
      return 'hpp_penawaran';
    case 'dp_belanja':
    case 'belanja':
      return 'dp_belanja';
    case 'produksi':
    case 'fabrikasi':
      return 'produksi';
    case 'instalasi_adendum':
    case 'pemasangan':
      return 'instalasi_adendum';
    case 'pelunasan_tutup_buku':
    case 'piutang':
      return 'pelunasan_tutup_buku';
    default:
      return 'hpp_penawaran';
  }
}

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

async function deleteDocsInChunks(
  docs: { ref: ReturnType<typeof doc> }[]
): Promise<void> {
  for (let i = 0; i < docs.length; i += 450) {
    const batch = writeBatch(db);
    docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

// =========================================================================
// Seed Initial Workspace Data
// =========================================================================
export async function seedWorkspaceIfEmpty(uid: string): Promise<boolean> {
  const masterSeedKey = `maja_master_v3_seeded_${uid}`;
  const empSeedKey = `maja_emp_seeded_${uid}`;
  const invSeedKey = `maja_inv_seeded_${uid}`;
  const zeroProjectsKey = `maja_zero_projects_v1_${uid}`;
  const uidSuffix = uid.slice(0, 8);

  // Ensure Master 1 (material_rates), Master 2 (8 categories), and Master 3 (hpp_recipes) are seeded
  const alreadySeededMaster =
    typeof window !== 'undefined' && window.localStorage.getItem(masterSeedKey) === '1';

  if (!alreadySeededMaster) {
    // 1) Seed material_rates if empty
    let ratesSnap;
    try {
      ratesSnap = await getDocs(query(collection(db, 'material_rates'), where('ownerId', '==', uid)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'material_rates');
    }

    const rateIdMap: Record<string, string> = {};
    if (ratesSnap.empty) {
      try {
        const rateBatch = writeBatch(db);
        for (const rate of initialMaterialRates) {
          const scopedId = clampId(`${rate.id}-${uidSuffix}`);
          rateIdMap[rate.id] = scopedId;
          rateBatch.set(
            doc(db, 'material_rates', scopedId),
            buildMaterialRatePayload({ ...rate, id: scopedId }, uid, true)
          );
        }
        await rateBatch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'material_rates');
      }
    } else {
      ratesSnap.docs.forEach((d) => {
        const data = d.data() as MaterialRateItem;
        const orig = initialMaterialRates.find(
          (r) => r.code === data.code || r.name.toLowerCase() === data.name.toLowerCase()
        );
        if (orig) rateIdMap[orig.id] = d.id;
      });
    }

    // 2) Ensure 8 standard work categories with subVariants exist
    let catSnap;
    try {
      catSnap = await getDocs(query(collection(db, 'product_categories'), where('ownerId', '==', uid)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'product_categories');
    }

    try {
      const catBatch = writeBatch(db);
      let hasCatChanges = false;
      const existingByName = new Map<string, { id: string; data: ProductCategory }>();
      catSnap.docs.forEach((d) => {
        const data = d.data() as ProductCategory;
        existingByName.set((data.name || '').trim().toLowerCase(), { id: d.id, data });
      });

      for (const cat of initialProductCategories) {
        const found = existingByName.get(cat.name.trim().toLowerCase());
        if (!found) {
          const scopedId = clampId(`${cat.id}-v3-${uidSuffix}`);
          catBatch.set(
            doc(db, 'product_categories', scopedId),
            buildProductCategoryPayload({ ...cat, id: scopedId }, uid, true)
          );
          hasCatChanges = true;
        } else if (!found.data.subVariants || found.data.subVariants.length === 0) {
          catBatch.update(
            doc(db, 'product_categories', found.id),
            buildProductCategoryPayload(
              {
                ...found.data,
                id: found.id,
                description: found.data.description || cat.description || '',
                subVariants: cat.subVariants || [],
              },
              uid,
              false
            )
          );
          hasCatChanges = true;
        }
      }
      if (hasCatChanges) {
        await catBatch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'product_categories');
    }

    // 3) Seed hpp_recipes if empty
    let recSnap;
    try {
      recSnap = await getDocs(query(collection(db, 'hpp_recipes'), where('ownerId', '==', uid)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'hpp_recipes');
    }

    if (recSnap.empty) {
      try {
        const recBatch = writeBatch(db);
        for (const rec of initialHppRecipes) {
          const scopedId = clampId(`${rec.id}-${uidSuffix}`);
          const mappedRec: HppRecipe = {
            ...rec,
            id: scopedId,
            defaultWoodMaterialId:
              rateIdMap[rec.defaultWoodMaterialId] || rec.defaultWoodMaterialId,
            supportingComponents: rec.supportingComponents.map((c) => ({
              ...c,
              materialRateId: rateIdMap[c.materialRateId] || c.materialRateId,
            })),
            laborComponents: rec.laborComponents.map((c) => ({
              ...c,
              materialRateId: rateIdMap[c.materialRateId] || c.materialRateId,
            })),
          };
          recBatch.set(
            doc(db, 'hpp_recipes', scopedId),
            buildHppRecipePayload(mappedRec, uid, true)
          );
        }
        await recBatch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'hpp_recipes');
      }
    }

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(masterSeedKey, '1');
    }
  }

  // Ensure default employees are seeded once for new & existing users
  const alreadySeededEmps =
    typeof window !== 'undefined' && window.localStorage.getItem(empSeedKey) === '1';
  if (!alreadySeededEmps) {
    let empSnap;
    try {
      const empQuery = query(collection(db, 'employees'), where('ownerId', '==', uid));
      empSnap = await getDocs(empQuery);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'employees');
    }

    if (empSnap.empty) {
      try {
        const empBatch = writeBatch(db);
        for (const emp of initialEmployees) {
          const scopedId = clampId(`${emp.id}-${uidSuffix}`);
          empBatch.set(
            doc(db, 'employees', scopedId),
            buildEmployeePayload({ ...emp, id: scopedId }, uid, true)
          );
        }
        await empBatch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'employees');
      }
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(empSeedKey, '1');
    }
  }

  // One-time cleanup: clear dummy/test projects & daily reports so workspace starts at 0 Proyek
  // while preserving user's Master Data (material_rates, product_categories, hpp_recipes, employees, inventory)
  const alreadyClearedDummyProjects =
    typeof window !== 'undefined' && window.localStorage.getItem(zeroProjectsKey) === '1';

  if (!alreadyClearedDummyProjects) {
    try {
      const repSnap = await getDocs(
        query(collection(db, 'daily_reports'), where('ownerId', '==', uid))
      );
      if (!repSnap.empty) {
        await deleteDocsInChunks(repSnap.docs);
      }
      const projSnap = await getDocs(
        query(collection(db, 'projects'), where('ownerId', '==', uid))
      );
      if (!projSnap.empty) {
        await deleteDocsInChunks(projSnap.docs);
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(zeroProjectsKey, '1');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'projects');
    }
  }

  // Seed legacy master_products & inventory once when empty (independent of projects count)
  const alreadySeededInv =
    typeof window !== 'undefined' && window.localStorage.getItem(invSeedKey) === '1';

  if (!alreadySeededInv) {
    try {
      const prodSnap = await getDocs(
        query(collection(db, 'master_products'), where('ownerId', '==', uid))
      );
      if (prodSnap.empty) {
        const prodBatch = writeBatch(db);
        for (const prod of initialMasterProducts) {
          const scopedId = clampId(`${prod.id}-${uidSuffix}`);
          prodBatch.set(
            doc(db, 'master_products', scopedId),
            buildMasterProductPayload({ ...prod, id: scopedId }, uid, true)
          );
        }
        await prodBatch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'master_products');
    }

    try {
      const invSnap = await getDocs(
        query(collection(db, 'inventory'), where('ownerId', '==', uid))
      );
      if (invSnap.empty) {
        const invBatch = writeBatch(db);
        for (const item of initialInventoryItems) {
          const scopedId = clampId(`${item.id}-${uidSuffix}`);
          invBatch.set(
            doc(db, 'inventory', scopedId),
            buildInventoryPayload({ ...item, id: scopedId }, uid, true)
          );
        }
        await invBatch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'inventory');
    }

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(invSeedKey, '1');
    }
  }

  return true;
}

export async function resetWorkspaceData(uid: string): Promise<void> {
  try {
    const collections = [
      'daily_reports',
      'projects',
      'hpp_recipes',
      'material_rates',
      'master_products',
      'product_categories',
      'employees',
      'inventory',
    ] as const;
    for (const colName of collections) {
      const q = query(collection(db, colName), where('ownerId', '==', uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await deleteDocsInChunks(snap.docs);
      }
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(`maja_cat_seeded_${uid}`);
      window.localStorage.removeItem(`maja_emp_seeded_${uid}`);
      window.localStorage.removeItem(`maja_master_v3_seeded_${uid}`);
      window.localStorage.removeItem(`maja_inv_seeded_${uid}`);
      window.localStorage.removeItem(`maja_3layer_v1_${uid}`);
      window.localStorage.setItem(`maja_zero_projects_v1_${uid}`, '1');
    }
    await seedWorkspaceIfEmpty(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'workspace_reset');
  }
}

// =========================================================================
// Payload Builders (Strict Blueprint Adherence)
// =========================================================================
function buildMaterialRatePayload(
  rate: MaterialRateItem,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    code: clampStr((rate.code || 'MAT-01').trim(), 50),
    name: clampStr((rate.name || 'Bahan Baru').trim(), 200),
    group: rate.group,
    unit: rate.unit,
    pricePerUnit: clampNum(rate.pricePerUnit),
    notes: clampStr(rate.notes || '', 500),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(rate.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildHppRecipePayload(
  rec: HppRecipe,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const cleanSupporting = (rec.supportingComponents || []).slice(0, 25).map((c) => ({
    id: clampStr(c.id || `sc-${Date.now()}`, 64),
    materialRateId: clampStr(c.materialRateId || '', 128),
    materialName: clampStr(c.materialName || '', 200),
    group: c.group || 'finishing',
    unit: clampStr(c.unit || 'pcs', 20),
    qtyPerSellingUnit: clampNum(c.qtyPerSellingUnit),
    fallbackUnitPrice: clampNum(c.fallbackUnitPrice),
  }));

  const cleanLabor = (rec.laborComponents || []).slice(0, 15).map((c) => ({
    id: clampStr(c.id || `lc-${Date.now()}`, 64),
    materialRateId: clampStr(c.materialRateId || '', 128),
    materialName: clampStr(c.materialName || '', 200),
    group: 'upah_kerja',
    unit: clampStr(c.unit || 'm1', 20),
    qtyPerSellingUnit: clampNum(c.qtyPerSellingUnit),
    fallbackUnitPrice: clampNum(c.fallbackUnitPrice),
  }));

  const base: Record<string, unknown> = {
    code: clampStr((rec.code || 'RSP-01').trim(), 50),
    name: clampStr((rec.name || 'Resep Baru').trim(), 200),
    categoryName: clampStr((rec.categoryName || 'Kusen').trim(), 80),
    subVariantName: clampStr((rec.subVariantName || '').trim(), 120),
    sellingUnit: rec.sellingUnit || 'm1',
    thicknessCm: clampNum(rec.thicknessCm),
    widthCm: clampNum(rec.widthCm),
    lengthCmPerSellingUnit: clampNum(rec.lengthCmPerSellingUnit),
    woodCoefficient: clampNum(rec.woodCoefficient || 1),
    wastePct: clampNum(rec.wastePct, 0, 200),
    defaultWoodMaterialId: clampStr(rec.defaultWoodMaterialId || '', 128),
    supportingComponents: cleanSupporting,
    laborComponents: cleanLabor,
    transportCostPerUnit: clampNum(rec.transportCostPerUnit),
    targetMarginPct: clampNum(rec.targetMarginPct, 0, 500),
    notes: clampStr(rec.notes || '', 1000),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(rec.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildEmployeePayload(
  emp: Employee,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    code: clampStr((emp.code || 'KRY-001').trim(), 40),
    name: clampStr((emp.name || 'Karyawan Baru').trim(), 150),
    position: clampStr((emp.position || 'Staf Workshop').trim(), 120),
    department: emp.department,
    phone: clampStr(emp.phone || '', 40),
    email: clampStr(emp.email || '', 150),
    dailyWage: clampNum(emp.dailyWage),
    status: emp.status,
    joinDate: clampStr(emp.joinDate || new Date().toISOString().split('T')[0], 30),
    notes: clampStr(emp.notes || '', 500),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(emp.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildProductCategoryPayload(
  cat: ProductCategory,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const cleanVariants = Array.isArray(cat.subVariants)
    ? cat.subVariants
        .map((s) => clampStr(String(s).trim(), 100))
        .filter((s) => s.length > 0)
        .slice(0, 30)
    : [];

  const base: Record<string, unknown> = {
    name: clampStr((cat.name || 'Kategori Baru').trim(), 80),
    description: clampStr(cat.description || '', 300),
    subVariants: cleanVariants,
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    base.id = clampId(cat.id);
    base.ownerId = uid;
    base.createdAt = serverTimestamp();
  }
  return base;
}

function buildMasterProductPayload(
  prod: MasterProduct,
  uid: string,
  isCreate: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    name: clampStr(prod.name || 'Produk Baru', 200),
    category: clampStr((prod.category || 'Kusen').trim(), 80),
    code: clampStr(prod.code || 'MAJA-001', 50),
    defaultThickness: clampNum(prod.defaultThickness),
    defaultWidth: clampNum(prod.defaultWidth),
    defaultLength: clampNum(prod.defaultLength),
    lengthUnit: 'cm',
    rawMaterialCostPerM3: clampNum(prod.rawMaterialCostPerM3),
    overheadPercentage: 0,
    marginPercentage: 0,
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
  if (proj.technicalDataSource !== undefined) {
    fields.technicalDataSource = proj.technicalDataSource;
  }
  if (proj.lineItems !== undefined) {
    fields.lineItems = (proj.lineItems || []).slice(0, 100);
  }
  if (proj.adendumNotes !== undefined) {
    fields.adendumNotes = clampStr(proj.adendumNotes, 2000);
  }
  if (proj.adendumAmount !== undefined) {
    fields.adendumAmount = Number.isFinite(Number(proj.adendumAmount)) ? Number(proj.adendumAmount) : 0;
  }
  if (proj.finalNetProfit !== undefined) {
    fields.finalNetProfit = Number.isFinite(Number(proj.finalNetProfit)) ? Number(proj.finalNetProfit) : 0;
  }
  return fields;
}

function buildProjectCreatePayload(proj: Project, uid: string): Record<string, unknown> {
  return {
    id: clampId(proj.id),
    ownerId: uid,
    code: clampStr(proj.code || '026.01', 50),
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
          currentStage: normalizeProjectStage(data.currentStage),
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

export function subscribeMaterialRates(
  uid: string,
  onData: (rates: MaterialRateItem[]) => void
): Unsubscribe {
  const path = 'material_rates';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as MaterialRateItem),
        id: d.id,
      }));
      list.sort((a, b) => a.code.localeCompare(b.code));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeHppRecipes(
  uid: string,
  onData: (recipes: HppRecipe[]) => void
): Unsubscribe {
  const path = 'hpp_recipes';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as HppRecipe),
        id: d.id,
      }));
      list.sort((a, b) => a.code.localeCompare(b.code));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeEmployees(
  uid: string,
  onData: (employees: Employee[]) => void
): Unsubscribe {
  const path = 'employees';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as Employee),
        id: d.id,
      }));
      list.sort((a, b) => a.code.localeCompare(b.code));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeProductCategories(
  uid: string,
  onData: (categories: ProductCategory[]) => void
): Unsubscribe {
  const path = 'product_categories';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as ProductCategory),
        id: d.id,
      }));
      list.sort((a, b) => a.name.localeCompare(b.name));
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
      const list = snapshot.docs.map((d) => {
        const raw = d.data() as MasterProduct;
        const legacyMeters =
          raw.lengthUnit !== 'cm' &&
          Number(raw.defaultLength) > 0 &&
          Number(raw.defaultLength) <= 15;
        return {
          ...raw,
          id: d.id,
          defaultLength: legacyMeters
            ? Math.round(Number(raw.defaultLength) * 100)
            : Number(raw.defaultLength) || 0,
          lengthUnit: 'cm' as const,
        };
      });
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

export async function deleteProjectDoc(projectId: string, uid: string): Promise<void> {
  const id = clampId(projectId);
  const path = `projects/${id}`;
  try {
    const repSnap = await getDocs(
      query(
        collection(db, 'daily_reports'),
        where('ownerId', '==', uid),
        where('projectId', '==', id)
      )
    );
    if (!repSnap.empty) {
      await deleteDocsInChunks(repSnap.docs);
    }
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createMaterialRateDoc(
  rate: MaterialRateItem,
  uid: string
): Promise<void> {
  const id = clampId(rate.id);
  const path = `material_rates/${id}`;
  try {
    await setDoc(
      doc(db, 'material_rates', id),
      buildMaterialRatePayload({ ...rate, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMaterialRateDoc(
  rate: MaterialRateItem,
  uid: string
): Promise<void> {
  const id = clampId(rate.id);
  const path = `material_rates/${id}`;
  try {
    await updateDoc(
      doc(db, 'material_rates', id),
      buildMaterialRatePayload(rate, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMaterialRateDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `material_rates/${safeId}`;
  try {
    await deleteDoc(doc(db, 'material_rates', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createHppRecipeDoc(
  rec: HppRecipe,
  uid: string
): Promise<void> {
  const id = clampId(rec.id);
  const path = `hpp_recipes/${id}`;
  try {
    await setDoc(
      doc(db, 'hpp_recipes', id),
      buildHppRecipePayload({ ...rec, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateHppRecipeDoc(
  rec: HppRecipe,
  uid: string
): Promise<void> {
  const id = clampId(rec.id);
  const path = `hpp_recipes/${id}`;
  try {
    await updateDoc(
      doc(db, 'hpp_recipes', id),
      buildHppRecipePayload(rec, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHppRecipeDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `hpp_recipes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'hpp_recipes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createProductCategoryDoc(
  cat: ProductCategory,
  uid: string
): Promise<void> {
  const id = clampId(cat.id);
  const path = `product_categories/${id}`;
  try {
    await setDoc(
      doc(db, 'product_categories', id),
      buildProductCategoryPayload({ ...cat, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductCategoryDoc(
  cat: ProductCategory,
  uid: string
): Promise<void> {
  const id = clampId(cat.id);
  const path = `product_categories/${id}`;
  try {
    await updateDoc(
      doc(db, 'product_categories', id),
      buildProductCategoryPayload(cat, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductCategoryDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `product_categories/${safeId}`;
  try {
    await deleteDoc(doc(db, 'product_categories', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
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

export async function createEmployeeDoc(
  emp: Employee,
  uid: string
): Promise<void> {
  const id = clampId(emp.id);
  const path = `employees/${id}`;
  try {
    await setDoc(
      doc(db, 'employees', id),
      buildEmployeePayload({ ...emp, id }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEmployeeDoc(
  emp: Employee,
  uid: string
): Promise<void> {
  const id = clampId(emp.id);
  const path = `employees/${id}`;
  try {
    await updateDoc(
      doc(db, 'employees', id),
      buildEmployeePayload(emp, uid, false)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmployeeDoc(id: string): Promise<void> {
  const safeId = clampId(id);
  const path = `employees/${safeId}`;
  try {
    await deleteDoc(doc(db, 'employees', safeId));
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
