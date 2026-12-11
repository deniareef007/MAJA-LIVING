import React, { useState } from 'react';
import { Project, InventoryItem, ProjectStage } from '../types';
import { formatIDR, formatDate } from '../utils/formatters';
import { 
  FolderKanban, 
  DollarSign, 
  CreditCard, 
  AlertTriangle, 
  TrendingUp, 
  Clock,
  Hammer,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  MapPin,
  User,
  Calculator
} from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  inventory: InventoryItem[];
  onSelectProject: (project: Project) => void;
  onNavigateTab: (tab: string) => void;
  onMoveProjectStage: (projectId: string, newStage: ProjectStage) => void;
  onNewProject: () => void;
}

interface StageColumnConfig {
  id: ProjectStage;
  step: string;
  title: string;
  subtitle: string;
  accentBar: string;
  badgeClass: string;
}

const WORKFLOW_COLUMNS: StageColumnConfig[] = [
  {
    id: 'hpp_penawaran',
    step: '01',
    title: 'HPP & Penawaran',
    subtitle: 'Kalkulasi & QTN Klien',
    accentBar: 'bg-sky-500',
    badgeClass: 'bg-sky-100 text-sky-700 border-sky-200',
  },
  {
    id: 'dp_belanja',
    step: '02',
    title: 'DP Masuk & Belanja Bahan',
    subtitle: 'DP Terkunci & Pengadaan',
    accentBar: 'bg-indigo-500',
    badgeClass: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  },
  {
    id: 'produksi',
    step: '03',
    title: 'Produksi Workshop',
    subtitle: 'Fabrikasi & Finishing',
    accentBar: 'bg-blue-600',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    id: 'instalasi_adendum',
    step: '04',
    title: 'Instalasi & Adendum',
    subtitle: 'Pemasangan & Kerja +/-',
    accentBar: 'bg-cyan-600',
    badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  },
  {
    id: 'pelunasan_tutup_buku',
    step: '05',
    title: 'Pelunasan & Tutup Buku',
    subtitle: 'BAST, Lunas & Laba Final',
    accentBar: 'bg-slate-700',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
  },
];

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  inventory,
  onSelectProject,
  onNavigateTab,
  onMoveProjectStage,
  onNewProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('Semua');
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<ProjectStage | null>(null);

  // Metrics
  const totalProjects = projects.length;
  const activeProjects = projects.filter(
    (p) => p.currentStage !== 'pelunasan_tutup_buku' || p.arStatus !== 'Lunas'
  ).length;
  const totalRevenue = projects.reduce(
    (acc, p) => acc + (p.quotationStatus === 'Disetujui' ? p.finalRABTotal : 0),
    0
  );
  const totalAR = projects.reduce((acc, p) => acc + p.totalAR, 0);
  const totalPaidAR = projects.reduce((acc, p) => acc + p.paidAR, 0);
  const remainingAR = totalAR - totalPaidAR;
  const lowStockItems = inventory.filter((i) => i.stock <= i.minStock);

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.projectTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType =
      typeFilter === 'Semua' ||
      (typeFilter === 'Kusen & Pintu'
        ? p.requestType === 'Kusen & Pintu' ||
          p.requestType === 'Kusen' ||
          p.requestType === 'Jendela'
        : p.requestType === typeFilter);
    return matchesSearch && matchesType;
  });

  const handleDragStart = (e: React.DragEvent, projectId: string) => {
    setDraggedProjectId(projectId);
    e.dataTransfer.setData('text/plain', projectId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, stageId: ProjectStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStage: ProjectStage) => {
    e.preventDefault();
    const projectId = e.dataTransfer.getData('text/plain') || draggedProjectId;
    if (projectId) {
      onMoveProjectStage(projectId, targetStage);
    }
    setDraggedProjectId(null);
    setDragOverStage(null);
  };

  const handleDragEnd = () => {
    setDraggedProjectId(null);
    setDragOverStage(null);
  };

  const moveStep = (e: React.MouseEvent, project: Project, direction: -1 | 1) => {
    e.stopPropagation();
    const currentIndex = WORKFLOW_COLUMNS.findIndex((c) => c.id === project.currentStage);
    const nextIndex = currentIndex + direction;
    if (nextIndex >= 0 && nextIndex < WORKFLOW_COLUMNS.length) {
      onMoveProjectStage(project.id, WORKFLOW_COLUMNS[nextIndex].id);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      
      {/* Top KPI Strip - Responsive spacing prevents number/icon overlap */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-sky-500 p-5 rounded-2xl shadow-md shadow-blue-600/15 text-white flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-blue-100 uppercase tracking-wider truncate">Proyek Aktif</p>
            <h3 className="text-2xl xl:text-3xl font-bold mt-1 truncate">{activeProjects}</h3>
            <p className="text-xs text-blue-100 mt-1 truncate">Dari {totalProjects} total proyek</p>
          </div>
          <div className="w-11 h-11 xl:w-12 xl:h-12 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20 shrink-0">
            <FolderKanban className="w-5 h-5 xl:w-6 xl:h-6 text-white" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider truncate">RAB Disetujui</p>
            <h3
              title={formatIDR(totalRevenue)}
              className="text-lg xl:text-2xl font-bold text-slate-900 mt-1 font-mono truncate"
            >
              {formatIDR(totalRevenue)}
            </h3>
            <p className="text-xs text-emerald-600 mt-1 flex items-center font-medium truncate">
              <TrendingUp className="w-3.5 h-3.5 mr-1 shrink-0" />
              <span className="truncate">Nilai Kontrak Aktif</span>
            </p>
          </div>
          <div className="w-11 h-11 xl:w-12 xl:h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 shrink-0">
            <DollarSign className="w-5 h-5 xl:w-6 xl:h-6" />
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('finance')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider truncate">Sisa Piutang (AR)</p>
            <h3
              title={formatIDR(remainingAR)}
              className="text-lg xl:text-2xl font-bold text-blue-700 mt-1 font-mono truncate"
            >
              {formatIDR(remainingAR)}
            </h3>
            <p className="text-xs text-slate-500 mt-1 truncate">Total tagihan {formatIDR(totalAR)}</p>
          </div>
          <div className="w-11 h-11 xl:w-12 xl:h-12 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center border border-sky-100 shrink-0">
            <CreditCard className="w-5 h-5 xl:w-6 xl:h-6" />
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('inventory')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider truncate">Stok Gudang Alert</p>
            <h3 className={`text-2xl xl:text-3xl font-bold mt-1 truncate ${lowStockItems.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {lowStockItems.length}
            </h3>
            <p className="text-xs text-slate-500 mt-1 truncate">Item di bawah batas minimum</p>
          </div>
          <div className={`w-11 h-11 xl:w-12 xl:h-12 rounded-xl flex items-center justify-center border shrink-0 ${
            lowStockItems.length > 0
              ? 'bg-rose-50 text-rose-600 border-rose-100'
              : 'bg-blue-50 text-blue-600 border-blue-100'
          }`}>
            <AlertTriangle className="w-5 h-5 xl:w-6 xl:h-6" />
          </div>
        </div>
      </div>

      {/* Board Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Alur Proyek Maja Living</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik kartu untuk detail HPP/RAB/Piutang, atau seret kartu antar kolom untuk memperbarui tahap proyek.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari proyek / klien..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Type Filter Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 overflow-x-auto">
            {['Semua', 'Kusen & Pintu', 'Interior', 'Paket Lengkap'].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  typeFilter === type
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            onClick={() => onNavigateTab('master_recipes')}
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Konversi m³</span>
          </button>
        </div>
      </div>

      {/* 5-Stage Columns Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 kanban-scroll items-start">
        {WORKFLOW_COLUMNS.map((column, colIdx) => {
          const columnProjects = filteredProjects.filter(p => p.currentStage === column.id);
          const columnTotalValue = columnProjects.reduce((acc, p) => acc + p.finalRABTotal, 0);
          const isDropTarget = dragOverStage === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`w-[300px] sm:w-[310px] shrink-0 rounded-2xl border transition-all flex flex-col max-h-[calc(100vh-270px)] min-h-[420px] ${
                isDropTarget
                  ? 'bg-blue-50/90 border-blue-400 ring-2 ring-blue-500/30'
                  : 'bg-slate-100/80 border-slate-200/90'
              }`}
            >
              {/* Top Color Bar */}
              <div className={`h-1.5 w-full rounded-t-2xl ${column.accentBar}`} />

              {/* Column Header */}
              <div className="p-3.5 border-b border-slate-200/80 bg-white/70 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border ${column.badgeClass}`}>
                      {column.step}
                    </span>
                    <h2 className="font-bold text-slate-900 text-sm">{column.title}</h2>
                  </div>
                  <span className="w-6 h-6 rounded-full bg-slate-200/80 text-slate-700 text-xs font-bold flex items-center justify-center">
                    {columnProjects.length}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                  <span>{column.subtitle}</span>
                  <span className="font-mono font-semibold text-blue-700">
                    {formatIDR(columnTotalValue)}
                  </span>
                </div>
              </div>

              {/* Cards Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1 kanban-scroll">
                {columnProjects.length === 0 ? (
                  <div className="border-2 border-dashed border-slate-300/80 rounded-xl p-6 text-center text-xs text-slate-400">
                    Tidak ada proyek di tahap ini.
                    <br />
                    <span className="text-[11px]">Seret kartu ke sini untuk memindahkan.</span>
                  </div>
                ) : (
                  columnProjects.map((project) => {
                    const arPercentage = project.totalAR > 0
                      ? Math.round((project.paidAR / project.totalAR) * 100)
                      : 0;
                    const isDragging = draggedProjectId === project.id;

                    return (
                      <div
                        key={project.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, project.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onSelectProject(project)}
                        className={`bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-400 transition-all cursor-pointer group select-none ${
                          isDragging ? 'opacity-50 scale-95 ring-2 ring-blue-500' : ''
                        }`}
                      >
                        {/* Top Badges */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                            {project.code}
                          </span>
                          <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                            {project.requestType}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                          {project.projectTitle}
                        </h3>

                        {/* Client & Location */}
                        <div className="mt-2.5 space-y-1 text-xs text-slate-500">
                          <div className="flex items-center space-x-1.5">
                            <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="font-medium text-slate-700 truncate">{project.clientName}</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{project.location}</span>
                          </div>
                        </div>

                        {/* Stage-specific micro progress */}
                        {project.currentStage === 'hpp_penawaran' && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500">Status Penawaran:</span>
                              <span className={`font-semibold px-2 py-0.5 rounded-full ${
                                project.quotationStatus === 'Disetujui'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : project.quotationStatus === 'Terkirim'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-slate-100 text-slate-700'
                              }`}>
                                {project.quotationStatus}
                              </span>
                            </div>
                            {project.technicalDataSource && (
                              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                                <span>Sumber Teknis:</span>
                                <span className={`font-medium ${
                                  project.technicalDataSource === 'Gambar Kerja Klien'
                                    ? 'text-amber-700'
                                    : 'text-emerald-700'
                                }`}>
                                  {project.technicalDataSource}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {project.currentStage === 'dp_belanja' && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">Belanja Bahan:</span>
                            <span className="font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                              {project.purchaseOrderStatus}
                            </span>
                          </div>
                        )}

                        {project.currentStage === 'produksi' && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-500 flex items-center gap-1">
                                <Hammer className="w-3 h-3 text-blue-600" />
                                {project.fabricationStatus}
                              </span>
                              <span className="font-mono font-bold text-blue-700">{project.fabricationProgress}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-blue-600 to-sky-400 h-full rounded-full transition-all"
                                style={{ width: `${project.fabricationProgress}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {project.currentStage === 'instalasi_adendum' && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1 text-[11px]">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Instalasi:</span>
                              <span className="font-semibold text-cyan-700 truncate max-w-[160px]">
                                {project.installationStatus}
                              </span>
                            </div>
                            {(project.adendumAmount ?? 0) !== 0 && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500">Adendum:</span>
                                <span className="font-mono font-bold text-amber-700">
                                  {(project.adendumAmount ?? 0) > 0 ? '+' : ''}
                                  {formatIDR(project.adendumAmount ?? 0)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {project.currentStage === 'pelunasan_tutup_buku' && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-500">Pembayaran Masuk</span>
                              <span className="font-mono font-bold text-emerald-600">{arPercentage}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-emerald-500 h-full rounded-full transition-all"
                                style={{ width: `${arPercentage}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Card Footer: Price, Deadline & Quick Stage Arrows */}
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold font-mono text-slate-900">
                              {formatIDR(project.finalRABTotal)}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center mt-0.5">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatDate(project.deadlineDate)}
                            </div>
                          </div>

                          <div className="flex items-center space-x-1">
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              onClick={(e) => moveStep(e, project, -1)}
                              title="Mundur 1 Tahap"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={colIdx === WORKFLOW_COLUMNS.length - 1}
                              onClick={(e) => moveStep(e, project, 1)}
                              title="Lanjut ke Tahap Berikutnya"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {column.id === 'hpp_penawaran' && (
                  <button
                    onClick={onNewProject}
                    className="w-full py-2.5 border border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 text-blue-600 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Proyek Baru</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
