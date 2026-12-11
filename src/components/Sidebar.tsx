import React from 'react';
import {
  LayoutDashboard,
  Layers,
  GitBranch,
  Package,
  ClipboardList,
  DollarSign,
  Building2,
  RefreshCcw,
  PlusCircle,
  LogOut,
  Users,
  Tags,
  Calculator,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewProject: () => void;
  onResetData: () => void;
  userEmail?: string | null;
  userName?: string | null;
  onSignOut?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onNewProject,
  onResetData,
  userEmail,
  userName,
  onSignOut,
}) => {
  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Daftar Proyek', icon: GitBranch },
    { id: 'inventory', label: 'Gudang & Bahan', icon: Package },
    { id: 'daily_reports', label: 'Progres Harian', icon: ClipboardList },
    { id: 'finance', label: 'Kontrol Piutang (AR)', icon: DollarSign },
  ];

  const masterNavItems = [
    {
      id: 'master_materials',
      label: 'Jenis Kayu & Bahan',
      icon: Layers,
    },
    {
      id: 'master_categories',
      label: 'Kategori Pekerjaan',
      icon: Tags,
    },
    {
      id: 'master_recipes',
      label: 'Resep HPP Otomatis',
      icon: Calculator,
    },
    {
      id: 'master_employees',
      label: 'Master Karyawan',
      icon: Users,
    },
  ];

  return (
    <aside className="w-56 sm:w-64 shrink-0 sticky top-0 h-screen z-20 flex flex-col bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 text-slate-100 border-r border-blue-900/50 select-none">
      {/* Brand Header */}
      <div className="flex items-center space-x-3 p-4 border-b border-blue-900/40">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-sky-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 border border-sky-300/30 shrink-0">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <span className="block text-base font-bold tracking-tight text-white truncate">
            MAJA LIVING
          </span>
          <span className="inline-block text-sky-300 text-[11px] font-medium">
            ERP Cloud
          </span>
        </div>
      </div>

      {/* Primary Action: Proyek Baru */}
      <div className="p-3">
        <button
          onClick={onNewProject}
          className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white py-2.5 px-4 rounded-xl font-medium shadow-md shadow-blue-600/25 transition-all transform active:scale-95 text-sm cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span>Proyek Baru</span>
        </button>
      </div>

      {/* Menu Label */}
      <div className="px-4 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        Menu Utama
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 flex flex-col overflow-y-auto">
        <div className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600/25 text-sky-300 border border-sky-400/40 shadow-sm'
                    : 'text-slate-300 hover:bg-blue-900/35 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-sky-400' : 'text-slate-400'
                  }`}
                />
                <span className="truncate text-left">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Menu Master di Paling Bawah */}
        <div className="mt-auto pt-3 border-t border-blue-900/40 space-y-1">
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Menu Master
          </div>
          {masterNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600/25 text-sky-300 border border-sky-400/40 shadow-sm'
                    : 'text-slate-300 hover:bg-blue-900/35 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-sky-400' : 'text-slate-400'
                  }`}
                />
                <span className="truncate text-left">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom User & Utility Section */}
      <div className="p-3 border-t border-blue-900/40 space-y-2">
        {userEmail && (
          <div className="flex items-center space-x-2.5 bg-slate-800/70 border border-blue-900/60 px-3 py-2 rounded-xl text-xs">
            <div className="min-w-0">
              <p className="text-slate-100 font-medium truncate">
                {userName || 'Pengguna'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{userEmail}</p>
            </div>
          </div>
        )}

        <div className="flex space-x-2">
          <button
            onClick={onResetData}
            title="Reset Data ke Default"
            className="flex-1 flex items-center justify-center space-x-1.5 text-slate-300 hover:text-sky-300 hover:bg-blue-900/40 py-2 px-3 border border-blue-900/50 rounded-xl text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset</span>
          </button>

          {onSignOut && (
            <button
              onClick={onSignOut}
              title="Keluar Akun"
              className="flex items-center justify-center space-x-1.5 text-slate-300 hover:text-rose-300 hover:bg-rose-950/40 py-2 px-3 border border-blue-900/50 rounded-xl text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
