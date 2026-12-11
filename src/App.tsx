import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  syncUserProfile,
  seedWorkspaceIfEmpty,
  resetWorkspaceData,
  subscribeProjects,
  subscribeMaterialRates,
  subscribeProductCategories,
  subscribeHppRecipes,
  subscribeEmployees,
  subscribeInventory,
  subscribeDailyReports,
  createProjectDoc,
  updateProjectDoc,
  moveProjectStageDoc,
  deleteProjectDoc,
  createMaterialRateDoc,
  updateMaterialRateDoc,
  deleteMaterialRateDoc,
  createProductCategoryDoc,
  updateProductCategoryDoc,
  deleteProductCategoryDoc,
  createHppRecipeDoc,
  updateHppRecipeDoc,
  deleteHppRecipeDoc,
  createEmployeeDoc,
  updateEmployeeDoc,
  deleteEmployeeDoc,
  createInventoryDoc,
  updateInventoryDoc,
  deleteInventoryDoc,
  createDailyReportDoc,
} from './services/firestoreService';
import {
  ProductCategory,
  Employee,
  InventoryItem,
  MaterialRateItem,
  HppRecipe,
  Project,
  ProjectStage,
  DailyReport,
} from './types';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MasterMaterials } from './components/MasterMaterials';
import { MasterCategories } from './components/MasterCategories';
import { MasterRecipes } from './components/MasterRecipes';
import { MasterEmployees } from './components/MasterEmployees';
import { InventoryManager } from './components/InventoryManager';
import { ProjectsPipeline } from './components/ProjectsPipeline';
import { DailyProgress } from './components/DailyProgress';
import { FinanceAR } from './components/FinanceAR';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { NewProjectFormModal } from './components/NewProjectFormModal';
import { QuotationPrintModal } from './components/QuotationPrintModal';
import { Building2, CheckCircle2, Loader2, LogIn, ShieldCheck, X } from 'lucide-react';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(false);

  const [materialRates, setMaterialRates] = useState<MaterialRateItem[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategory[]>([]);
  const [hppRecipes, setHppRecipes] = useState<HppRecipe[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState<boolean>(false);
  const [printQuotationProject, setPrintQuotationProject] = useState<Project | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);

  const nextProjectCode = useMemo(() => {
    const seqNums = projects
      .map((p) => {
        const clean = (p.code || '').trim();
        const mNew = /^026\.(\d+)$/.exec(clean);
        if (mNew) return parseInt(mNew[1], 10);
        const mLegacy = /^ML-2026-(\d+)$/.exec(clean);
        if (mLegacy) return parseInt(mLegacy[1], 10);
        return 0;
      })
      .filter((n) => !Number.isNaN(n) && n > 0);
    const nextSeq = Math.max(0, ...seqNums) + 1;
    return `026.${String(nextSeq).padStart(2, '0')}`;
  }, [projects]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setProjects([]);
      setMaterialRates([]);
      setProductCategories([]);
      setHppRecipes([]);
      setEmployees([]);
      setInventory([]);
      setDailyReports([]);
      return;
    }

    let isMounted = true;
    let unsubProjects: (() => void) | undefined;
    let unsubRates: (() => void) | undefined;
    let unsubCategories: (() => void) | undefined;
    let unsubRecipes: (() => void) | undefined;
    let unsubEmployees: (() => void) | undefined;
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
        unsubRates = subscribeMaterialRates(user.uid, setMaterialRates);
        unsubCategories = subscribeProductCategories(user.uid, setProductCategories);
        unsubRecipes = subscribeHppRecipes(user.uid, setHppRecipes);
        unsubEmployees = subscribeEmployees(user.uid, setEmployees);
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
      unsubRates?.();
      unsubCategories?.();
      unsubRecipes?.();
      unsubEmployees?.();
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

  const handleNewProject = () => {
    if (!user) return;
    setIsNewProjectModalOpen(true);
  };

  const handleSaveNewProject = async (newProj: Project, action: 'draft' | 'print') => {
    if (!user) return;
    await createProjectDoc(newProj, user.uid);
    setIsNewProjectModalOpen(false);
    if (action === 'print') {
      setPrintQuotationProject(newProj);
      showToast(`Proyek ${newProj.code} tersimpan & siap dicetak.`);
    } else {
      showToast(`Draft proyek ${newProj.code} tersimpan ke database.`);
    }
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    await updateProjectDoc(updatedProject);
    showToast('Perubahan proyek tersimpan ke database.');
  };

  const handleMoveProjectStage = async (projectId: string, newStage: ProjectStage) => {
    await moveProjectStageDoc(projectId, newStage);
    showToast('Tahap proyek diperbarui di database.');
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user) return;
    await deleteProjectDoc(projectId, user.uid);
    setSelectedProject(null);
    showToast('Proyek berhasil dihapus dari database.');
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
            <p className="text-xs font-semibold text-blue-700">Maja Living ERP Cloud</p>
            <h1 className="text-2xl font-bold text-slate-900 pt-1">Masuk ke Ruang Kerja</h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Kelola proyek kusen, pintu, jendela, konversi kubikasi kayu, gudang, hingga kontrol piutang yang tersinkronisasi aman dengan Firebase Firestore.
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-600 selection:text-white flex flex-row">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewProject={handleNewProject}
        onResetData={() => setConfirmResetOpen(true)}
        userEmail={user.email}
        userName={user.displayName}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-[1600px] w-full mx-auto">
        {isWorkspaceLoading && projects.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-600 font-medium">
              Menyiapkan data Firestore Maja Living...
            </p>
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

            {activeTab === 'master_materials' && (
              <MasterMaterials
                rates={materialRates}
                onAddRate={async (rate) => {
                  await createMaterialRateDoc(rate, user.uid);
                  showToast(`"${rate.name}" ditambahkan ke Master Bahan.`);
                }}
                onUpdateRate={async (rate) => {
                  await updateMaterialRateDoc(rate, user.uid);
                  showToast(`Harga "${rate.name}" diperbarui & resep tersinkron.`);
                }}
                onDeleteRate={async (id) => {
                  await deleteMaterialRateDoc(id);
                  showToast('Item bahan dihapus.');
                }}
              />
            )}

            {activeTab === 'master_categories' && (
              <MasterCategories
                categories={productCategories}
                recipes={hppRecipes}
                onAddCategory={async (cat) => {
                  await createProductCategoryDoc(cat, user.uid);
                  showToast(`Kategori "${cat.name}" ditambahkan.`);
                }}
                onUpdateCategory={async (cat) => {
                  await updateProductCategoryDoc(cat, user.uid);
                  showToast(`Kategori "${cat.name}" diperbarui.`);
                }}
                onDeleteCategory={async (id) => {
                  await deleteProductCategoryDoc(id);
                  showToast('Kategori pekerjaan dihapus.');
                }}
              />
            )}

            {activeTab === 'master_recipes' && (
              <MasterRecipes
                recipes={hppRecipes}
                rates={materialRates}
                categories={productCategories}
                onAddRecipe={async (rec) => {
                  await createHppRecipeDoc(rec, user.uid);
                  showToast(`Resep HPP "${rec.name}" ditambahkan.`);
                }}
                onUpdateRecipe={async (rec) => {
                  await updateHppRecipeDoc(rec, user.uid);
                  showToast(`Resep HPP "${rec.name}" diperbarui.`);
                }}
                onDeleteRecipe={async (id) => {
                  await deleteHppRecipeDoc(id);
                  showToast('Resep HPP dihapus.');
                }}
              />
            )}

            {activeTab === 'master_employees' && (
              <MasterEmployees
                employees={employees}
                onAddEmployee={async (emp) => {
                  await createEmployeeDoc(emp, user.uid);
                  showToast(`Karyawan "${emp.name}" ditambahkan.`);
                }}
                onUpdateEmployee={async (emp) => {
                  await updateEmployeeDoc(emp, user.uid);
                  showToast(`Data "${emp.name}" diperbarui.`);
                }}
                onDeleteEmployee={async (id) => {
                  await deleteEmployeeDoc(id);
                  showToast('Data karyawan dihapus.');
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
                employees={employees}
                onAddReport={async (rep) => {
                  await createDailyReportDoc(rep, user.uid);
                  showToast('Laporan harian tersimpan.');
                }}
                onNewProject={handleNewProject}
              />
            )}

            {activeTab === 'finance' && (
              <FinanceAR
                projects={projects}
                onSelectProject={(p) => setSelectedProject(p)}
                onNewProject={handleNewProject}
              />
            )}
          </>
        )}
      </main>

      {/* New 1-Screen Project & HPP/RAB Form Modal */}
      {isNewProjectModalOpen && (
        <NewProjectFormModal
          isOpen={isNewProjectModalOpen}
          suggestedCode={nextProjectCode}
          recipes={hppRecipes}
          materialRates={materialRates}
          categories={productCategories}
          inventory={inventory}
          employees={employees}
          onClose={() => setIsNewProjectModalOpen(false)}
          onSaveProject={handleSaveNewProject}
        />
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          employees={employees}
          onClose={() => setSelectedProject(null)}
          onUpdateProject={async (upd) => {
            await handleUpdateProject(upd);
            setSelectedProject(upd);
          }}
          onDeleteProject={handleDeleteProject}
          onPrintQuotation={(proj) => setPrintQuotationProject(proj)}
        />
      )}

      {/* Printable Quotation Preview Modal */}
      <QuotationPrintModal
        project={printQuotationProject}
        onClose={() => setPrintQuotationProject(null)}
      />

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Reset Data Cloud ERP?</h3>
            <p className="text-sm text-slate-600">
              Seluruh proyek dan laporan harian akan dikosongkan kembali menjadi 0 proyek, sedangkan master jenis kayu, kategori pekerjaan, resep HPP, karyawan, dan gudang di Firestore akan dikembalikan ke preset awal Maja Living.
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
