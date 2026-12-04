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
  LogOut
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewProject: () => void;
  onResetData: () => void;
  userEmail?: string | null;
  userName?: string | null;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  activeTab, 
  setActiveTab, 
  onNewProject, 
  onResetData,
  userEmail,
  userName,
  onSignOut
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Daftar Proyek', icon: GitBranch },
    { id: 'master', label: 'Master Produk & Konversi', icon: Layers },
    { id: 'inventory', label: 'Gudang & Bahan', icon: Package },
    { id: 'daily_reports', label: 'Progres Harian', icon: ClipboardList },
    { id: 'finance', label: 'Kontrol Piutang (AR)', icon: DollarSign },
  ];

  return (
    <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-slate-100 shadow-lg sticky top-0 z-30 border-b border-blue-900/50">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-sky-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 border border-sky-300/30 shrink-0">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-white">MAJA LIVING</span>
                <span className="bg-blue-500/20 text-sky-300 text-xs px-2.5 py-0.5 rounded-full border border-sky-400/30 font-medium">
                  ERP Cloud
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Kusen, Jendela & Interior Design Management</p>
            </div>
          </div>

          {/* Action Buttons & Account */}
          <div className="flex items-center space-x-2.5">
            {userEmail && (
              <div className="hidden md:flex items-center space-x-2 bg-slate-800/70 border border-blue-900/60 px-3 py-1.5 rounded-xl text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-slate-200 font-medium max-w-[140px] truncate">{userName || userEmail}</span>
              </div>
            )}

            <button
              onClick={onNewProject}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white px-4 py-2 rounded-xl font-medium shadow-md shadow-blue-600/25 transition-all transform active:scale-95 text-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Proyek Baru</span>
            </button>

            <button
              onClick={onResetData}
              title="Reset Data ke Default"
              className="p-2 text-slate-400 hover:text-sky-300 hover:bg-blue-900/40 rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>

            {onSignOut && (
              <button
                onClick={onSignOut}
                title="Keluar Akun"
                className="p-2 text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1.5 overflow-x-auto pb-2.5 pt-1 border-t border-blue-900/40">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600/25 text-sky-300 border border-sky-400/40 shadow-sm' 
                    : 'text-slate-300 hover:bg-blue-900/30 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
