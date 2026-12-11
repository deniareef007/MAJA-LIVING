import React from 'react';
import { Project } from '../types';
import { formatIDR } from '../utils/formatters';
import { DollarSign, ArrowRight, Plus, Wallet } from 'lucide-react';

interface FinanceARProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onNewProject?: () => void;
}

export const FinanceAR: React.FC<FinanceARProps> = ({
  projects,
  onSelectProject,
  onNewProject,
}) => {
  const totalRABAll = projects.reduce((acc, p) => acc + p.finalRABTotal, 0);
  const totalPaidAll = projects.reduce((acc, p) => acc + p.paidAR, 0);
  const totalRemainingAR = totalRABAll - totalPaidAll;

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center space-x-2">
          <DollarSign className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">Kontrol Piutang & Keuangan (AR Control)</h1>
        </div>
        <p className="text-slate-500 text-sm mt-1">
          Monitor pembayaran termyn, DP, dan sisa piutang klien secara real-time untuk seluruh proyek Maja Living.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Omset RAB Proyek</p>
          <h3 className="text-2xl font-bold font-mono text-slate-900 mt-2">{formatIDR(totalRABAll)}</h3>
          <p className="text-xs text-slate-400 mt-1">Akumulasi seluruh kontrak disetujui</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Kas Masuk (Paid)</p>
          <h3 className="text-2xl font-bold font-mono text-emerald-600 mt-2">{formatIDR(totalPaidAll)}</h3>
          <p className="text-xs text-emerald-600 mt-1">DP & Termyn lunas diterima</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Sisa Piutang (AR)</p>
          <h3 className="text-2xl font-bold font-mono text-blue-700 mt-2">{formatIDR(totalRemainingAR)}</h3>
          <p className="text-xs text-slate-500 mt-1">Belum tertagih</p>
        </div>
      </div>

      {/* Projects AR Breakdown */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Rincian Piutang per Proyek & Termyn</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {projects.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Wallet className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-base font-bold text-slate-800">Belum ada tagihan proyek</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Jadwal pembayaran DP, termyn, dan sisa piutang akan muncul otomatis setelah Anda membuat proyek pertama.
                </p>
              </div>
              {onNewProject && (
                <button
                  type="button"
                  onClick={onNewProject}
                  className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Proyek Pertama</span>
                </button>
              )}
            </div>
          ) : (
            projects.map((project) => {
            const remaining = project.finalRABTotal - project.paidAR;
            return (
              <div key={project.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-blue-50/40 transition-colors">
                <div className="space-y-1 max-w-md">
                  <div className="flex items-center space-x-2">
                    <span className="bg-blue-50 text-blue-700 border border-blue-200 font-mono text-xs px-2.5 py-1 rounded font-bold">
                      {project.code}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      project.arStatus === 'Lunas' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'
                    }`}>
                      {project.arStatus}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{project.projectTitle}</h3>
                  <p className="text-xs text-slate-500">Klien: <span className="font-medium text-slate-700">{project.clientName}</span></p>
                </div>

                {/* Termyns Badges */}
                <div className="flex flex-wrap gap-2 items-center">
                  {project.termyns.map((t) => (
                    <div 
                      key={t.id} 
                      className={`px-3 py-1.5 rounded-xl border text-xs flex flex-col ${
                        t.status === 'Lunas' 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="font-bold">{t.termName}</span>
                      <span className="font-mono">{formatIDR(t.amount)}</span>
                    </div>
                  ))}
                </div>

                <div className="text-right flex lg:flex-col justify-between items-center lg:items-end border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                  <div>
                    <p className="text-xs text-slate-400">Sisa Piutang:</p>
                    <p className="text-lg font-mono font-bold text-rose-600">{formatIDR(remaining)}</p>
                  </div>
                  <button
                    onClick={() => onSelectProject(project)}
                    className="mt-2 bg-slate-900 hover:bg-blue-600 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Update Bayar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
            })
          )}
        </div>
      </div>

    </div>
  );
};
