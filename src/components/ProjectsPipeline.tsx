import React, { useState } from 'react';
import { Project, ProjectStage } from '../types';
import { formatIDR, formatDate } from '../utils/formatters';
import { 
  GitBranch, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  ChevronRight, 
  Building2
} from 'lucide-react';

interface ProjectsPipelineProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onNewProject: () => void;
}

export const ProjectsPipeline: React.FC<ProjectsPipelineProps> = ({
  projects,
  onSelectProject,
  onNewProject,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState<string>('all');

  const stages: { id: ProjectStage; label: string; number: string }[] = [
    { id: 'permintaan', label: '1. Permintaan', number: '01' },
    { id: 'hpp', label: '2. Hitung HPP', number: '02' },
    { id: 'rab_penawaran', label: '3. RAB & Penawaran', number: '03' },
    { id: 'belanja', label: '4. Belanja Bahan', number: '04' },
    { id: 'fabrikasi', label: '5. Fabrikasi', number: '05' },
    { id: 'pemasangan', label: '6. Pemasangan', number: '06' },
    { id: 'piutang', label: '7. Kontrol Piutang', number: '07' },
  ];

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = filterStage === 'all' || p.currentStage === filterStage;
    return matchesSearch && matchesStage;
  });

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <GitBranch className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Daftar Proyek & Workflow Maja Living</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Pantau dan kelola seluruh tahapan proyek mulai dari permintaan, HPP, RAB penawaran, belanja, fabrikasi, hingga piutang.
          </p>
        </div>
        <button
          onClick={onNewProject}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center justify-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Proyek Baru</span>
        </button>
      </div>

      {/* Search & Stage Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari nama proyek, klien, atau kode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <button
            onClick={() => setFilterStage('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              filterStage === 'all' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua Tahap
          </button>
          {stages.map((st) => (
            <button
              key={st.id}
              onClick={() => setFilterStage(st.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                filterStage === st.id 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List View */}
      <div className="grid grid-cols-1 gap-4">
        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">Tidak ada proyek ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1">Coba sesuaikan kata kunci pencarian atau filter tahap.</p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const currentStageObj = stages.find(s => s.id === project.currentStage);
            return (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-blue-50 text-blue-700 font-mono font-bold text-xs px-2.5 py-1 rounded-lg border border-blue-200">
                      {project.code}
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-full font-medium">
                      {project.requestType}
                    </span>
                    <span className="bg-sky-50 text-sky-700 border border-sky-200 text-xs px-3 py-1 rounded-full font-semibold flex items-center space-x-1">
                      <span>Tahap: {currentStageObj?.label}</span>
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {project.projectTitle}
                  </h2>

                  <p className="text-xs text-slate-500">
                    Klien: <span className="font-semibold text-slate-700">{project.clientName}</span> ({project.clientPhone}) • Lokasi: {project.location}
                  </p>
                </div>

                {/* Progress / Financial Info */}
                <div className="flex flex-wrap lg:flex-nowrap items-center gap-6 justify-between lg:justify-end border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <p className="text-xs text-slate-400">Total RAB / Nilai Proyek</p>
                    <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">
                      {formatIDR(project.finalRABTotal)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      AR Status: <span className={`font-semibold ${project.arStatus === 'Lunas' ? 'text-emerald-600' : 'text-blue-600'}`}>{project.arStatus}</span>
                    </p>
                  </div>

                  <div className="text-left lg:text-right">
                    <p className="text-xs text-slate-400">Deadline Pengerjaan</p>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5 flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {formatDate(project.deadlineDate)}
                    </p>
                  </div>

                  <button className="bg-slate-900 group-hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center space-x-1 shrink-0 cursor-pointer">
                    <span>Kelola Tahapan</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
