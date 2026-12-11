import React, { useState } from 'react';
import { DailyReport, Employee, Project } from '../types';
import { formatDate } from '../utils/formatters';
import { ClipboardList, Plus, Users, Calendar, Bot } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface DailyProgressProps {
  reports: DailyReport[];
  projects: Project[];
  employees?: Employee[];
  onAddReport: (report: DailyReport) => void;
  onNewProject?: () => void;
}

export const DailyProgress: React.FC<DailyProgressProps> = ({
  reports,
  projects,
  employees = [],
  onAddReport,
  onNewProject,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [activityDescription, setActivityDescription] = useState('');
  const [workerCount, setWorkerCount] = useState(4);
  const [progressPercentage, setProgressPercentage] = useState(50);
  const [challenges, setChallenges] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAiSummary = async () => {
    if (!activityDescription.trim()) {
      setAiError('Mohon isi deskripsi aktivitas harian terlebih dahulu sebelum merangkum.');
      return;
    }

    setAiError(null);
    setIsGeneratingAi(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Buatkan ringkasan laporan progres harian profesional untuk manajemen dan klien perusahaan kusen dan interior Maja Living berdasarkan catatan berikut:
Aktivitas: ${activityDescription}
Jumlah Tukang: ${workerCount} orang
Kendala: ${challenges || 'Tidak ada'}
Progres: ${progressPercentage}%

Buat dalam 2-3 kalimat yang padat, profesional, dan informatif bahasa Indonesia.`
      });

      const summaryText = response.text || 'Progres harian berjalan sesuai jadwal dan spesifikasi kualitas workshop Maja Living.';
      setChallenges(prev => prev ? `${prev} | AI Note: ${summaryText}` : `AI Note: ${summaryText}`);
    } catch (error) {
      console.error('AI summary error:', error);
      setAiError('Gagal menghasilkan ringkasan AI. Pastikan API key sudah terkonfigurasi.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const effectiveProjectId = selectedProjectId || projects[0]?.id || '';
  const activeEmployees = employees.filter((e) => e.status === 'Aktif');
  const effectiveAuthor =
    selectedAuthor || activeEmployees[0]?.name || 'Tim Pengawas Maja Living';

  const handleSaveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveProjectId) {
      setAiError('Belum ada proyek tersedia. Buat proyek terlebih dahulu.');
      return;
    }
    const newReport: DailyReport = {
      id: `rep-${Date.now()}`,
      projectId: effectiveProjectId,
      date: new Date().toISOString().split('T')[0],
      author: effectiveAuthor,
      activityDescription,
      workerCount: Number(workerCount),
      progressPercentage: Number(progressPercentage),
      challenges,
    };

    onAddReport(newReport);
    setIsModalOpen(false);
    setActivityDescription('');
    setChallenges('');
    setAiError(null);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <ClipboardList className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Pelaporan Progres Harian Otomatis</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Laporan aktivitas harian workshop kusen dan pemasangan lapangan lengkap dengan bantuan ringkasan AI.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center justify-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Laporan Harian</span>
        </button>
      </div>

      {/* Reports Feed */}
      <div className="space-y-4">
        {reports.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-base font-bold text-slate-800">Belum ada laporan progres harian</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {projects.length === 0
                  ? 'Buat proyek pertama Anda terlebih dahulu, lalu catat progres fabrikasi dan pemasangan harian di sini.'
                  : 'Catat aktivitas tukang, progres persentase workshop, dan kendala lapangan secara harian.'}
              </p>
            </div>
            {projects.length === 0 && onNewProject ? (
              <button
                type="button"
                onClick={onNewProject}
                className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Proyek Pertama</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Laporan Pertama</span>
              </button>
            )}
          </div>
        ) : (
          reports.map((rep) => {
          const proj = projects.find(p => p.id === rep.projectId);
          return (
            <div key={rep.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-3">
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 font-mono text-xs px-2.5 py-1 rounded-lg font-bold">
                    {proj?.code || 'PROJECT'}
                  </span>
                  <h3 className="font-bold text-slate-900">{proj?.projectTitle || 'Proyek Maja Living'}</h3>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-500">
                  <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" /> {formatDate(rep.date)}</span>
                  <span className="flex items-center"><Users className="w-3.5 h-3.5 mr-1 text-slate-400" /> {rep.workerCount} Tukang</span>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {rep.activityDescription}
              </p>

              {rep.challenges && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs text-blue-900">
                  <span className="font-bold">Catatan & Evaluasi:</span> {rep.challenges}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-slate-500">
                  Pelapor: <span className="font-medium text-slate-700">{rep.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-medium">Progres:</span>
                  <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full font-mono">
                    {rep.progressPercentage}%
                  </span>
                </div>
              </div>
            </div>
            );
          })
        )}
      </div>

      {/* Modal Add Report */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Buat Laporan Progres Harian</h3>

            <form onSubmit={handleSaveReport} className="space-y-4">
              {projects.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
                  Belum ada proyek tersedia. Silakan buat proyek baru terlebih dahulu sebelum mencatat laporan harian.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pilih Proyek</label>
                  <select
                    value={effectiveProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    disabled={projects.length === 0}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600 font-medium disabled:bg-slate-100"
                  >
                    {projects.length === 0 ? (
                      <option value="">Belum ada proyek</option>
                    ) : (
                      projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.code} - {p.projectTitle}</option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pelapor / Pengawas</label>
                  <input
                    type="text"
                    list="maja-reporter-options"
                    value={effectiveAuthor}
                    onChange={(e) => setSelectedAuthor(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="Nama pelapor / karyawan"
                  />
                  <datalist id="maja-reporter-options">
                    {activeEmployees.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.position}
                      </option>
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Tukang / Pekerja</label>
                  <input
                    type="number"
                    value={workerCount}
                    onChange={(e) => setWorkerCount(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Progres Total (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={progressPercentage}
                    onChange={(e) => setProgressPercentage(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Aktivitas & Pekerjaan Hari Ini</label>
                  <button
                    type="button"
                    onClick={handleGenerateAiSummary}
                    disabled={isGeneratingAi}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1 cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>{isGeneratingAi ? 'Memproses AI...' : 'Rangkum dengan AI'}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={activityDescription}
                  onChange={(e) => setActivityDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  placeholder="Deskripsikan proses pemotongan kayu, penyetelan kusen, atau pengecatan duco..."
                />
                {aiError && (
                  <p className="text-xs text-rose-600 mt-1">{aiError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Kendala / Catatan AI</label>
                <textarea
                  rows={2}
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={projects.length === 0}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Simpan Laporan Harian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
