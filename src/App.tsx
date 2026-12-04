import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  syncUserProfile,
  seedWorkspaceIfEmpty,
  resetWorkspaceData,
  subscribeProjects,
  subscribeMasterProducts,
  subscribeInventory,
  subscribeDailyReports,
  createProjectDoc,
  updateProjectDoc,
  moveProjectStageDoc,
  createMasterProductDoc,
  updateMasterProductDoc,
  deleteMasterProductDoc,
  createInventoryDoc,
  updateInventoryDoc,
  deleteInventoryDoc,
  createDailyReportDoc,
} from './services/firestoreService';
import { 
  MasterProduct, 
  InventoryItem, 
  Project, 
  ProjectStage,
  DailyReport 
} from './types';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { MasterProducts } from './components/MasterProducts';
import { InventoryManager } from './components/InventoryManager';
import { ProjectsPipeline } from './components/ProjectsPipeline';
import { DailyProgress } from './components/DailyProgress';
import { FinanceAR } from './components/FinanceAR';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { Building2, CheckCircle2, Loader2, LogIn, ShieldCheck, X } from 'lucide-react';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(false);

  const [masterProducts, setMasterProducts] = useState<MasterProduct[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3500);
  };

  // Track Firebase Auth state
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  // Only attach Firestore listeners when auth is ready AND user is authenticated
  useEffect(() => {
    if (!authReady || !user) {
      setProjects([]);
      setMasterProducts([]);
      setInventory([]);
      setDailyReports([]);
      return;
    }

    let isMounted = true;
    let unsubProjects: (() => void) | undefined;
    let unsubProducts: (() => void) | undefined;
    let unsubInventory: (() => void) | undefined;
    let unsubReports: (() => void) | undefined;

    const initWorkspace = async () => {
      setIsWorkspaceLoading(true);
      try {
        await syncUserProfile(user);
        await seedWorkspaceIfEmpty(user.uid);
        if (!isMounted) return;

        unsubProjects = subscribeProjects(user.uid, (data) => {
          setProjects(data);
          setSelectedProject((prev) =>
            prev ? data.find((p) => p.id === prev.id) || null : null
          );
        });
        unsubProducts = subscribeMasterProducts(user.uid, setMasterProducts);
        unsubInventory = subscribeInventory(user.uid, setInventory);
        unsubReports = subscribeDailyReports(user.uid, setDailyReports);
      } catch (err) {
        console.error('Failed to initialize workspace:', err);
        showToast('Gagal memuat data Firebase. Periksa koneksi atau izin akses.');
      } finally {
        if (isMounted) setIsWorkspaceLoading(false);
      }
    };

    initWorkspace();

    return () => {
      isMounted = false;
      unsubProjects?.();
      unsubProducts?.();
      unsubInventory?.();
      unsubReports?.();
    };
  }, [authReady, user]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In error:', error);
      setAuthError('Gagal masuk dengan Google. Pastikan popup diizinkan oleh browser Anda.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSelectedProject(null);
  };

  const executeResetData = async () => {
    if (!user) return;
    setConfirmResetOpen(false);
    setIsWorkspaceLoading(true);
    try {
      await resetWorkspaceData(user.uid);
      showToast('Data ERP di Firestore berhasil di-reset ke preset awal.');
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleNewProject = async () => {
    if (!user) return;
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      code: `ML-2026-${String(projects.length + 1).padStart(3, '0')}`,
      clientName: 'Nama Klien Baru',
      clientPhone: '0812XXXXXXXX',
      clientEmail: 'klien@email.com',
      projectTitle: 'Pemesanan Kusen / Interior Baru',
      location: 'Alamat Proyek Klien',
      currentStage: 'permintaan',
      startDate: new Date().toISOString().split('T')[0],
      deadlineDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      requestNotes: 'Kebutuhan awal kusen & interior...',
      requestType: 'Kusen',
      bomItems: [],
      directLaborCost: 3000000,
      overheadCost: 1000000,
      calculatedHPP: 4000000,
      targetMarginPct: 35,
      rabItems: [],
      subtotalRAB: 10000000,
      taxAmount: 1100000,
      discountAmount: 0,
      finalRABTotal: 11100000,
      quotationNumber: `QTN/MAJA/2026/${Math.floor(100 + Math.random() * 900)}`,
      quotationDate: new Date().toISOString().split('T')[0],
      quotationStatus: 'Draft',
      purchaseOrderStatus: 'Belum Belanja',
      purchasedMaterials: [],
      fabricationStatus: 'Antrean',
      fabricationProgress: 0,
      supervisorName: 'Pak Joko Santoso',
      installationStatus: 'Belum Jadwal',
      termyns: [
        { id: 't-1', termName: 'DP 30%', percentage: 30, amount: 3330000, dueDate: new Date().toISOString().split('T')[0], status: 'Belum Lunas' },
        { id: 't-2', termName: 'Pelunasan (70%)', percentage: 70, amount: 7770000, dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'Belum Lunas' }
      ],
      arStatus: 'Belum Bayar',
      totalAR: 11100000,
      paidAR: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    await createProjectDoc(newProj, user.uid);
    setSelectedProject(newProj);
    showToast('Proyek baru tersimpan ke database.');
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    await updateProjectDoc(updatedProject);
    showToast('Perubahan proyek tersimpan ke database.');
  };

  const handleMoveProjectStage = async (projectId: string, newStage: ProjectStage) => {
    await moveProjectStageDoc(projectId, newStage);
    showToast('Tahap proyek diperbarui di database.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3 text-slate-600">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-medium">Menghubungkan ke Maja Living Cloud...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-blue-100 space-y-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-sky-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-600/30">
            <Building2 className="w-8 h-8 text-white" />
          </div>

          <div className="space-y-2">
            <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-3 py-1 rounded-full">
              Maja Living ERP Cloud
            </span>
            <h1 className="text-2xl font-bold text-slate-900 pt-1">Masuk ke Ruang Kerja</h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Kelola proyek kusen, jendela, interior, perhitungan HPP kubikasi, gudang, hingga kontrol piutang yang tersinkronisasi aman dengan Firebase Firestore.
            </p>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl">
              {authError}
            </div>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={isSigningIn}
            className="w-full bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white py-3.5 px-5 rounded-xl font-semibold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2.5 transition-all cursor-pointer disabled:opacity-60"
          >
            {isSigningIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            <span>{isSigningIn ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
          </button>

          <div className="flex items-center justify-center space-x-1.5 text-xs text-slate-400 pt-2">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Terproteksi Firebase Authentication & Security Rules</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-600 selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewProject={handleNewProject}
        onResetData={() => setConfirmResetOpen(true)}
        userEmail={user.email}
        userName={user.displayName}
        onSignOut={handleSignOut}
      />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isWorkspaceLoading && projects.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-600 font-medium">Menyiapkan data Firestore Maja Living...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                projects={projects}
                inventory={inventory}
                onSelectProject={(p) => setSelectedProject(p)}
                onNavigateTab={setActiveTab}
                onMoveProjectStage={handleMoveProjectStage}
                onNewProject={handleNewProject}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsPipeline
                projects={projects}
                onSelectProject={(p) => setSelectedProject(p)}
                onNewProject={handleNewProject}
              />
            )}

            {activeTab === 'master' && (
              <MasterProducts
                products={masterProducts}
                onAddProduct={async (prod) => {
                  await createMasterProductDoc(prod, user.uid);
                  showToast('Master produk ditambahkan.');
                }}
                onUpdateProduct={async (prod) => {
                  await updateMasterProductDoc(prod, user.uid);
                  showToast('Master produk diperbarui.');
                }}
                onDeleteProduct={async (id) => {
                  await deleteMasterProductDoc(id);
                  showToast('Master produk dihapus.');
                }}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryManager
                inventory={inventory}
                onAddItem={async (item) => {
                  await createInventoryDoc(item, user.uid);
                  showToast('Item gudang ditambahkan.');
                }}
                onUpdateItem={async (item) => {
                  await updateInventoryDoc(item, user.uid);
                  showToast('Item gudang diperbarui.');
                }}
                onDeleteItem={async (id) => {
                  await deleteInventoryDoc(id);
                  showToast('Item gudang dihapus.');
                }}
              />
            )}

            {activeTab === 'daily_reports' && (
              <DailyProgress
                reports={dailyReports}
                projects={projects}
                onAddReport={async (rep) => {
                  await createDailyReportDoc(rep, user.uid);
                  showToast('Laporan harian tersimpan.');
                }}
              />
            )}

            {activeTab === 'finance' && (
              <FinanceAR
                projects={projects}
                onSelectProject={(p) => setSelectedProject(p)}
              />
            )}
          </>
        )}
      </main>

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onUpdateProject={async (upd) => {
            await handleUpdateProject(upd);
            setSelectedProject(upd);
          }}
        />
      )}

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Reset Data Cloud ERP?</h3>
            <p className="text-sm text-slate-600">
              Seluruh data proyek, master produk, gudang, dan laporan harian Anda di Firestore akan dikembalikan ke data awal Maja Living.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={executeResetData}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-sm cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-blue-500/40 flex items-center space-x-2.5 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
