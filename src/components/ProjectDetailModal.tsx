import React, { useState } from 'react';
import { Employee, Project, ProjectBOMItem, ProjectStage, RABItem, TechnicalDataSource } from '../types';
import { calculateCubicMeters, formatDate, formatIDR } from '../utils/formatters';
import { Plus, Printer, Ruler, Save, Trash2, X } from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project;
  employees?: Employee[];
  onClose: () => void;
  onUpdateProject: (updated: Project) => void;
  onDeleteProject?: (projectId: string) => Promise<void> | void;
  onPrintQuotation?: (project: Project) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  employees = [],
  onClose,
  onUpdateProject,
  onDeleteProject,
  onPrintQuotation,
}) => {
  const [activeTab, setActiveTab] = useState<ProjectStage>(project.currentStage);
  const [formData, setFormData] = useState<Project>({ ...project });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const stages: { id: ProjectStage; label: string }[] = [
    { id: 'hpp_penawaran', label: '01 HPP & Penawaran' },
    { id: 'dp_belanja', label: '02 DP Masuk & Belanja' },
    { id: 'produksi', label: '03 Produksi Workshop' },
    { id: 'instalasi_adendum', label: '04 Instalasi & Adendum' },
    { id: 'pelunasan_tutup_buku', label: '05 Pelunasan & Tutup Buku' },
  ];

  const handleSaveGeneral = () => {
    onUpdateProject(formData);
  };

  const handlePrintQuotation = () => {
    if (onPrintQuotation) {
      onPrintQuotation(formData);
    } else {
      window.print();
    }
  };

  const bomMaterialsTotal = formData.bomItems.reduce((acc, i) => acc + i.totalPrice, 0);
  const effectiveHPP =
    formData.bomItems.length > 0
      ? bomMaterialsTotal + formData.directLaborCost + formData.overheadCost
      : formData.calculatedHPP;

  const actualPurchasedTotal = formData.purchasedMaterials.reduce((acc, m) => acc + m.cost, 0);
  const effectiveAdendum = Number(formData.adendumAmount) || 0;
  const finalBillableValue = Math.max(0, formData.finalRABTotal + effectiveAdendum);
  const estimatedCostForProfit =
    actualPurchasedTotal > 0
      ? actualPurchasedTotal + formData.directLaborCost + formData.overheadCost
      : effectiveHPP;
  const computedFinalNetProfit = finalBillableValue - estimatedCostForProfit;
  const finalNetProfitPct =
    finalBillableValue > 0 ? (computedFinalNetProfit / finalBillableValue) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-blue-600 text-white font-mono text-xs px-2.5 py-1 rounded-lg font-bold">
                {formData.code}
              </span>
              {formData.technicalDataSource && (
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    formData.technicalDataSource === 'Gambar Kerja Klien'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                  }`}
                >
                  {formData.technicalDataSource}
                </span>
              )}
              <span className="text-xs text-slate-300">Dibuat: {formatDate(formData.createdAt)}</span>
            </div>
            <h2 className="text-xl font-bold mt-1 truncate">{formData.projectTitle}</h2>
            <p className="text-xs text-slate-400 truncate">
              Klien: {formData.clientName} • {formData.clientPhone}
            </p>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <button
              type="button"
              onClick={handlePrintQuotation}
              className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-2 rounded-xl text-xs font-medium flex items-center space-x-1.5 border border-slate-700 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cetak Penawaran</span>
            </button>
            <button
              type="button"
              onClick={handleSaveGeneral}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-medium flex items-center space-x-1 shadow-md transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/80 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stage Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 flex space-x-1 overflow-x-auto shrink-0">
          {stages.map((st) => {
            const isActive = activeTab === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setActiveTab(st.id);
                  setFormData({ ...formData, currentStage: st.id });
                }}
                className={`py-3 px-4 text-xs font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-blue-600 text-blue-700 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* STAGE 01: HPP & PENAWARAN */}
          {activeTab === 'hpp_penawaran' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  01. Identitas Proyek, Kalkulasi HPP & Penawaran Resmi
                </h3>
                <button
                  type="button"
                  onClick={handlePrintQuotation}
                  className="bg-slate-900 hover:bg-blue-600 text-white px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center space-x-1.5 transition-colors cursor-pointer self-start"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak / Preview Surat Penawaran</span>
                </button>
              </div>

              {/* Identitas & Sumber Data Teknis */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Klien
                    </label>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      No. WhatsApp / Telepon
                    </label>
                    <input
                      type="text"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Jenis Pekerjaan
                    </label>
                    <select
                      value={formData.requestType}
                      onChange={(e) =>
                        setFormData({ ...formData, requestType: e.target.value as Project['requestType'] })
                      }
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    >
                      <option value="Kusen & Pintu">Kusen & Pintu</option>
                      <option value="Interior">Interior</option>
                      <option value="Paket Lengkap">Paket Lengkap</option>
                      <option value="Kusen">Kusen</option>
                      <option value="Jendela">Jendela</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Judul Proyek
                    </label>
                    <input
                      type="text"
                      value={formData.projectTitle}
                      onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sumber Data Teknis
                    </label>
                    <select
                      value={formData.technicalDataSource || 'Hasil Survei Lapangan'}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          technicalDataSource: e.target.value as TechnicalDataSource,
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-blue-800 focus:outline-none focus:border-blue-600"
                    >
                      <option value="Gambar Kerja Klien">Gambar Kerja Klien</option>
                      <option value="Hasil Survei Lapangan">Hasil Survei Lapangan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lokasi Proyek
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>

                {formData.technicalDataSource === 'Gambar Kerja Klien' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-start space-x-2 text-xs text-amber-900">
                    <Ruler className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Klausul Penyesuaian Ukuran Lapangan aktif:</strong> Otomatis tercantum di cetak surat penawaran karena data awal berasal dari gambar kerja klien.
                    </span>
                  </div>
                )}
              </div>

              {/* Line Items Table (when created from new 1-screen form) */}
              {formData.lineItems && formData.lineItems.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-sm">
                    Rincian Item per Kode Gambar ({formData.lineItems.length} item)
                  </h4>
                  <div className="border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider">
                          <th className="py-2.5 px-3">Kode</th>
                          <th className="py-2.5 px-3">Item & Spesifikasi</th>
                          <th className="py-2.5 px-3">Ukuran (T×L×P cm)</th>
                          <th className="py-2.5 px-3">Lokasi</th>
                          <th className="py-2.5 px-3 text-center">Qty / Volume</th>
                          <th className="py-2.5 px-3 text-right">HPP Satuan</th>
                          <th className="py-2.5 px-3 text-center">Margin</th>
                          <th className="py-2.5 px-3 text-right">Harga / Satuan</th>
                          <th className="py-2.5 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {formData.lineItems.map((li) => {
                          const unitLbl = li.sellingUnit === 'm2' ? 'm²' : li.sellingUnit || 'unit';
                          const vol = li.totalSellingUnits ?? li.qty;
                          const rate =
                            li.sellingPricePerUnitRate ??
                            (vol > 0 ? Math.round(li.subtotalPrice / vol) : li.unitSellingPrice);

                          return (
                            <tr key={li.id}>
                              <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                                {li.drawingCode}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-slate-900">{li.itemName}</div>
                                <div className="text-[11px] text-slate-500">{li.specification}</div>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-slate-600">
                                {li.thicknessCm}×{li.widthCm}×{li.heightLengthCm}
                              </td>
                              <td className="py-2.5 px-3 text-slate-600">{li.locationArea}</td>
                              <td className="py-2.5 px-3 text-center font-mono">
                                <div className="font-semibold text-slate-900">
                                  {vol} {unitLbl}
                                </div>
                                {li.sellingUnit && li.sellingUnit !== 'unit' && (
                                  <div className="text-[10px] text-slate-400">({li.qty} unit)</div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {formatIDR(li.unitHPP)}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono text-blue-700 font-semibold">
                                {li.marginPct}%
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700">
                                {formatIDR(rate)}/{unitLbl}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                                {formatIDR(li.subtotalPrice)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* BOM & HPP Section */}
              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-sm">
                    Kalkulasi HPP & Konversi Kubikasi Bahan (m³)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const newItem: ProjectBOMItem = {
                        id: `bom-${Date.now()}`,
                        itemName: 'Balok Kayu Jati Baru',
                        category: 'Kayu Log/Balok',
                        thicknessCm: 6,
                        widthCm: 15,
                        lengthM: 2.4,
                        quantity: 10,
                        unit: 'm1',
                        volumeM3: (6 * 15 * 2.4 * 10) / 10000,
                        unitPrice: 14500000,
                        totalPrice: ((6 * 15 * 2.4 * 10) / 10000) * 14500000,
                      };
                      const updatedBOM = [...formData.bomItems, newItem];
                      const totalHppMat = updatedBOM.reduce((acc, i) => acc + i.totalPrice, 0);
                      setFormData({
                        ...formData,
                        bomItems: updatedBOM,
                        calculatedHPP:
                          totalHppMat + formData.directLaborCost + formData.overheadCost,
                      });
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-medium flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah BOM Bahan</span>
                  </button>
                </div>

                {formData.bomItems.length > 0 && (
                  <div className="space-y-2.5">
                    {formData.bomItems.map((bom, index) => (
                      <div
                        key={bom.id}
                        className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3 items-center"
                      >
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Nama Material
                          </label>
                          <input
                            type="text"
                            value={bom.itemName}
                            onChange={(e) => {
                              const updated = [...formData.bomItems];
                              updated[index] = { ...updated[index], itemName: e.target.value };
                              setFormData({ ...formData, bomItems: updated });
                            }}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Dimensi
                          </label>
                          <div className="text-xs font-mono font-medium text-slate-800">
                            {bom.thicknessCm}×{bom.widthCm}cm × {bom.lengthM}m ({bom.quantity})
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Volume (m³)
                          </label>
                          <div className="text-xs font-mono font-bold text-blue-700">
                            {calculateCubicMeters(
                              bom.thicknessCm,
                              bom.widthCm,
                              bom.lengthM,
                              bom.quantity
                            ).toFixed(4)}{' '}
                            m³
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Total Harga Bahan
                          </label>
                          <div className="text-xs font-mono font-bold text-slate-900">
                            {formatIDR(bom.totalPrice)}
                          </div>
                        </div>
                        <div className="text-right">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = formData.bomItems.filter((b) => b.id !== bom.id);
                              const totalMat = updated.reduce((a, b) => a + b.totalPrice, 0);
                              setFormData({
                                ...formData,
                                bomItems: updated,
                                calculatedHPP:
                                  totalMat + formData.directLaborCost + formData.overheadCost,
                              });
                            }}
                            className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Biaya Upah Tukang (Direct Labor)
                    </label>
                    <input
                      type="number"
                      value={formData.directLaborCost}
                      onChange={(e) => {
                        const labor = Number(e.target.value);
                        setFormData({
                          ...formData,
                          directLaborCost: labor,
                          calculatedHPP: bomMaterialsTotal + labor + formData.overheadCost,
                        });
                      }}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Biaya Overhead Workshop
                    </label>
                    <input
                      type="number"
                      value={formData.overheadCost}
                      onChange={(e) => {
                        const oh = Number(e.target.value);
                        setFormData({
                          ...formData,
                          overheadCost: oh,
                          calculatedHPP: bomMaterialsTotal + formData.directLaborCost + oh,
                        });
                      }}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Total Estimasi HPP
                    </label>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-blue-900 font-bold font-mono text-base">
                      {formatIDR(effectiveHPP)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quotation & RAB Section */}
              <div className="space-y-4 border-t border-slate-200 pt-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      No. Penawaran
                    </label>
                    <input
                      type="text"
                      value={formData.quotationNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, quotationNumber: e.target.value })
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tanggal Penawaran
                    </label>
                    <input
                      type="date"
                      value={formData.quotationDate}
                      onChange={(e) => setFormData({ ...formData, quotationDate: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Status Penawaran
                    </label>
                    <select
                      value={formData.quotationStatus}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          quotationStatus: e.target.value as Project['quotationStatus'],
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-700"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Terkirim">Terkirim</option>
                      <option value="Disetujui">Disetujui</option>
                      <option value="Ditolak">Ditolak</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-sm">
                    Rincian Anggaran Biaya (RAB) Klien
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const newRab: RABItem = {
                        id: `rab-${Date.now()}`,
                        description: 'Pekerjaan Kusen & Pintu Tambahan',
                        volume: 10,
                        unit: "m'",
                        unitPrice: 650000,
                        totalPrice: 6500000,
                      };
                      const updatedRAB = [...formData.rabItems, newRab];
                      const sub = updatedRAB.reduce((acc, r) => acc + r.totalPrice, 0);
                      setFormData({
                        ...formData,
                        rabItems: updatedRAB,
                        subtotalRAB: sub,
                        finalRABTotal: sub + formData.taxAmount - formData.discountAmount,
                      });
                    }}
                    className="text-blue-600 hover:text-blue-700 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Item RAB</span>
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Deskripsi Pekerjaan</th>
                        <th className="py-3 px-4">Volume</th>
                        <th className="py-3 px-4">Satuan</th>
                        <th className="py-3 px-4">Harga Satuan</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formData.rabItems.map((item, idx) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => {
                                const updated = [...formData.rabItems];
                                updated[idx] = { ...updated[idx], description: e.target.value };
                                setFormData({ ...formData, rabItems: updated });
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-3 px-4 w-24">
                            <input
                              type="number"
                              value={item.volume}
                              onChange={(e) => {
                                const updated = [...formData.rabItems];
                                const vol = Number(e.target.value);
                                updated[idx] = {
                                  ...updated[idx],
                                  volume: vol,
                                  totalPrice: vol * updated[idx].unitPrice,
                                };
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({
                                  ...formData,
                                  rabItems: updated,
                                  subtotalRAB: sub,
                                  finalRABTotal:
                                    sub + formData.taxAmount - formData.discountAmount,
                                });
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                            />
                          </td>
                          <td className="py-3 px-4 w-20 text-slate-600 text-xs">{item.unit}</td>
                          <td className="py-3 px-4 w-32">
                            <input
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) => {
                                const updated = [...formData.rabItems];
                                const price = Number(e.target.value);
                                updated[idx] = {
                                  ...updated[idx],
                                  unitPrice: price,
                                  totalPrice: updated[idx].volume * price,
                                };
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({
                                  ...formData,
                                  rabItems: updated,
                                  subtotalRAB: sub,
                                  finalRABTotal:
                                    sub + formData.taxAmount - formData.discountAmount,
                                });
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                            />
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            {formatIDR(item.totalPrice)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = formData.rabItems.filter((r) => r.id !== item.id);
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({
                                  ...formData,
                                  rabItems: updated,
                                  subtotalRAB: sub,
                                  finalRABTotal:
                                    sub + formData.taxAmount - formData.discountAmount,
                                });
                              }}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* RAB Totals */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 max-w-sm ml-auto">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Subtotal RAB:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatIDR(formData.subtotalRAB)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 items-center">
                    <span>PPN (11%):</span>
                    <input
                      type="number"
                      value={formData.taxAmount}
                      onChange={(e) => {
                        const tax = Number(e.target.value);
                        setFormData({
                          ...formData,
                          taxAmount: tax,
                          finalRABTotal: formData.subtotalRAB + tax - formData.discountAmount,
                        });
                      }}
                      className="w-28 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-right"
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 items-center">
                    <span>Diskon / Potongan:</span>
                    <input
                      type="number"
                      value={formData.discountAmount}
                      onChange={(e) => {
                        const disc = Number(e.target.value);
                        setFormData({
                          ...formData,
                          discountAmount: disc,
                          finalRABTotal: formData.subtotalRAB + formData.taxAmount - disc,
                        });
                      }}
                      className="w-28 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-right text-rose-600"
                    />
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                    <span>Grand Total Penawaran:</span>
                    <span className="font-mono text-blue-700">
                      {formatIDR(formData.finalRABTotal)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 02: DP MASUK & BELANJA BAHAN */}
          {activeTab === 'dp_belanja' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">
                02. DP Masuk & Pengadaan / Belanja Bahan Baku
              </h3>

              {/* DP Lock Banner */}
              {formData.termyns.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                      Status Kunci Dana DP ({formData.termyns[0].termName})
                    </p>
                    <p className="text-sm font-bold font-mono text-blue-700 mt-0.5">
                      {formatIDR(formData.termyns[0].amount)}{' '}
                      <span
                        className={`ml-2 text-xs px-2 py-0.5 rounded-full font-sans ${
                          formData.termyns[0].status === 'Lunas'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {formData.termyns[0].status === 'Lunas'
                          ? 'DP Masuk & Terkunci untuk Bahan'
                          : 'Menunggu Pembayaran DP'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...formData.termyns];
                      const nextStatus = updated[0].status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
                      updated[0] = {
                        ...updated[0],
                        status: nextStatus,
                        paidDate:
                          nextStatus === 'Lunas'
                            ? new Date().toISOString().split('T')[0]
                            : undefined,
                      };
                      const paidSum = updated
                        .filter((t) => t.status === 'Lunas')
                        .reduce((a, b) => a + b.amount, 0);
                      setFormData({
                        ...formData,
                        termyns: updated,
                        paidAR: paidSum,
                        arStatus:
                          paidSum >= formData.finalRABTotal
                            ? 'Lunas'
                            : paidSum > 0
                            ? 'Sebagian'
                            : 'Belum Bayar',
                      });
                    }}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                  >
                    {formData.termyns[0].status === 'Lunas'
                      ? 'Batalkan Status DP'
                      : 'Konfirmasi DP Masuk'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Belanja Bahan
                  </label>
                  <select
                    value={formData.purchaseOrderStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        purchaseOrderStatus: e.target.value as Project['purchaseOrderStatus'],
                      })
                    }
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-blue-800"
                  >
                    <option value="Belum Belanja">Belum Belanja</option>
                    <option value="Sebagian">Sebagian Belanja</option>
                    <option value="Selesai Belanja">Selesai Belanja (Stok Ready)</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => {
                      const newMaterial = {
                        materialName: 'Balok Jati / Material Utama',
                        qty: 0.5,
                        unit: 'm3',
                        cost: 7250000,
                        date: new Date().toISOString().split('T')[0],
                      };
                      setFormData({
                        ...formData,
                        purchaseOrderStatus: 'Selesai Belanja',
                        purchasedMaterials: [...formData.purchasedMaterials, newMaterial],
                      });
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl text-xs font-medium shadow-sm cursor-pointer"
                  >
                    + Catat Pembelian Bahan Baru
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-sm">
                  Riwayat Belanja Material Proyek Ini
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Nama Material</th>
                        <th className="py-3 px-4">Jumlah</th>
                        <th className="py-3 px-4">Biaya</th>
                        <th className="py-3 px-4">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-xs">
                      {formData.purchasedMaterials.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-400 font-sans">
                            Belum ada catatan belanja material untuk proyek ini.
                          </td>
                        </tr>
                      ) : (
                        formData.purchasedMaterials.map((mat, i) => (
                          <tr key={i}>
                            <td className="py-3 px-4 font-sans font-semibold text-slate-900">
                              {mat.materialName}
                            </td>
                            <td className="py-3 px-4">
                              {mat.qty} {mat.unit}
                            </td>
                            <td className="py-3 px-4 text-blue-700 font-bold">
                              {formatIDR(mat.cost)}
                            </td>
                            <td className="py-3 px-4 text-slate-500">{mat.date}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 03: PRODUKSI WORKSHOP */}
          {activeTab === 'produksi' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">
                03. Proses Produksi Workshop & Finishing
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Pengerjaan Workshop
                  </label>
                  <select
                    value={formData.fabricationStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fabricationStatus: e.target.value as Project['fabricationStatus'],
                      })
                    }
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-blue-700"
                  >
                    <option value="Antrean">Antrean Produksi</option>
                    <option value="Proses Potong & Serut">Proses Potong & Serut</option>
                    <option value="Perakitan">Perakitan Siku & Sambungan</option>
                    <option value="Finishing">Finishing (Melamic/Duco)</option>
                    <option value="Selesai Fabrikasi">Selesai Fabrikasi (Siap Pasang)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pengawas Workshop
                  </label>
                  <input
                    type="text"
                    list="maja-supervisor-options"
                    value={formData.supervisorName}
                    onChange={(e) => setFormData({ ...formData, supervisorName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                    placeholder="Pilih dari Master Karyawan atau ketik nama"
                  />
                  <datalist id="maja-supervisor-options">
                    {employees
                      .filter((emp) => emp.status === 'Aktif')
                      .map((emp) => (
                        <option key={emp.id} value={emp.name}>
                          {emp.position} ({emp.department})
                        </option>
                      ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Progres Fabrikasi ({formData.fabricationProgress}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.fabricationProgress}
                    onChange={(e) =>
                      setFormData({ ...formData, fabricationProgress: Number(e.target.value) })
                    }
                    className="w-full accent-blue-600 mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 04: INSTALASI & ADENDUM */}
          {activeTab === 'instalasi_adendum' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">
                04. Instalasi di Lokasi & Pencatatan Adendum (Kerja Tambah/Kurang)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Pemasangan
                  </label>
                  <select
                    value={formData.installationStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        installationStatus: e.target.value as Project['installationStatus'],
                      })
                    }
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-sky-700"
                  >
                    <option value="Belum Jadwal">Belum Dijadwalkan</option>
                    <option value="Jadwal Survey">Jadwal Survey Lokasi</option>
                    <option value="Proses Pemasangan di Lokasi">Proses Pemasangan di Lokasi</option>
                    <option value="Selesai & Serah Terima">Selesai & Berita Acara Serah Terima</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Pemasangan
                  </label>
                  <input
                    type="date"
                    value={formData.installationDate || ''}
                    onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Pemasangan & Berita Acara
                </label>
                <textarea
                  rows={3}
                  value={formData.installationNotes || ''}
                  onChange={(e) => setFormData({ ...formData, installationNotes: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  placeholder="Catat kondisi di lapangan, hasil check kesikuan kusen, atau tanda tangan serah terima..."
                />
              </div>

              {/* Adendum Kerja Tambah/Kurang */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-amber-950">
                      Adendum Kerja Tambah / Kurang
                    </h4>
                    <p className="text-xs text-amber-800">
                      Masukkan angka positif untuk kerja tambah atau angka negatif (-) untuk pengurangan pekerjaan.
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-amber-800 block">
                      Nilai Tagihan Setelah Adendum
                    </span>
                    <span className="text-base font-bold font-mono text-slate-900">
                      {formatIDR(finalBillableValue)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nominal Adendum (+/- Rp)
                    </label>
                    <input
                      type="number"
                      value={formData.adendumAmount ?? 0}
                      onChange={(e) => {
                        const adendum = Number(e.target.value) || 0;
                        const nextTotalAR = Math.max(0, formData.finalRABTotal + adendum);
                        setFormData({
                          ...formData,
                          adendumAmount: adendum,
                          totalAR: nextTotalAR,
                        });
                      }}
                      className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-sm font-mono font-bold focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Keterangan Pekerjaan Adendum
                    </label>
                    <input
                      type="text"
                      value={formData.adendumNotes || ''}
                      onChange={(e) => setFormData({ ...formData, adendumNotes: e.target.value })}
                      placeholder="cth: Penambahan 2 unit architrave & penyesuaian tinggi kusen Lt. 2"
                      className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 05: PELUNASAN & TUTUP BUKU */}
          {activeTab === 'pelunasan_tutup_buku' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">
                05. Pelunasan Piutang & Tutup Buku Laba Bersih Final
              </h3>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Kontrak + Adendum</p>
                  <p className="text-lg font-bold font-mono text-slate-900">
                    {formatIDR(finalBillableValue)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Sudah Dibayar (Paid)</p>
                  <p className="text-lg font-bold font-mono text-emerald-600">
                    {formatIDR(formData.paidAR)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Sisa Piutang (AR)</p>
                  <p className="text-lg font-bold font-mono text-rose-600">
                    {formatIDR(Math.max(0, finalBillableValue - formData.paidAR))}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Laba Bersih Final (Est.)</p>
                  <p className="text-lg font-bold font-mono text-blue-700">
                    {formatIDR(computedFinalNetProfit)}{' '}
                    <span className="text-xs">({finalNetProfitPct.toFixed(1)}%)</span>
                  </p>
                </div>
              </div>

              {/* Rekap Tutup Buku */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-blue-950 text-sm">
                    Ringkasan Laba Bersih Final (Tutup Buku)
                  </div>
                  <div className="text-slate-600">
                    Nilai Akhir ({formatIDR(finalBillableValue)}) − Biaya Bahan/HPP & Upah (
                    {formatIDR(estimatedCostForProfit)}) ={' '}
                    <strong className="text-blue-800 font-mono">
                      {formatIDR(computedFinalNetProfit)}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      finalNetProfit: computedFinalNetProfit,
                    })
                  }
                  className="bg-slate-900 hover:bg-blue-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                >
                  Kunci Laba Bersih Final
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-sm">Daftar Termyn Pembayaran</h4>
                <div className="space-y-3">
                  {formData.termyns.map((term, index) => (
                    <div
                      key={term.id}
                      className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{term.termName}</span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                              term.status === 'Lunas'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {term.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Jatuh Tempo: {formatDate(term.dueDate)} •{' '}
                          {term.paymentMethod || 'Belum Bayar'}
                        </p>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-mono font-bold text-slate-900">
                            {formatIDR(term.amount)}
                          </div>
                          <div className="text-xs text-slate-400">{term.percentage}% dari total</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...formData.termyns];
                            const nextStatus =
                              updated[index].status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
                            updated[index] = {
                              ...updated[index],
                              status: nextStatus,
                              paidDate:
                                nextStatus === 'Lunas'
                                  ? new Date().toISOString().split('T')[0]
                                  : undefined,
                            };

                            const paidSum = updated
                              .filter((t) => t.status === 'Lunas')
                              .reduce((a, b) => a + b.amount, 0);
                            setFormData({
                              ...formData,
                              termyns: updated,
                              paidAR: paidSum,
                              arStatus:
                                paidSum >= finalBillableValue
                                  ? 'Lunas'
                                  : paidSum > 0
                                  ? 'Sebagian'
                                  : 'Belum Bayar',
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            term.status === 'Lunas'
                              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              : 'bg-blue-600 text-white hover:bg-blue-500 shadow-sm'
                          }`}
                        >
                          {term.status === 'Lunas' ? 'Batalkan Lunas' : 'Tandai Lunas'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-wrap justify-between items-center gap-3 shrink-0">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 text-xs font-medium hover:bg-slate-100 cursor-pointer"
            >
              Tutup
            </button>

            {onDeleteProject && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="px-3.5 py-2 border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl text-xs font-medium flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Proyek</span>
              </button>
            )}

            {onDeleteProject && confirmDelete && (
              <div className="flex items-center space-x-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1">
                <span className="text-xs font-semibold text-rose-800">Hapus permanen?</span>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={async () => {
                    setIsDeleting(true);
                    try {
                      await onDeleteProject(project.id);
                    } finally {
                      setIsDeleting(false);
                    }
                  }}
                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1 text-slate-600 hover:text-slate-900 text-xs font-medium cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveGeneral}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium shadow-md flex items-center space-x-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan Proyek</span>
          </button>
        </div>
      </div>
    </div>
  );
};
