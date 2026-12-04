import React, { useState } from 'react';
import { Project, ProjectStage, ProjectBOMItem, RABItem } from '../types';
import { formatIDR, formatDate, calculateCubicMeters } from '../utils/formatters';
import { 
  X, 
  Printer,
  Plus,
  Trash2,
  Save
} from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onUpdateProject: (updated: Project) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onUpdateProject,
}) => {
  const [activeTab, setActiveTab] = useState<ProjectStage>(project.currentStage);
  const [formData, setFormData] = useState<Project>({ ...project });

  const stages: { id: ProjectStage; label: string }[] = [
    { id: 'permintaan', label: '1. Permintaan' },
    { id: 'hpp', label: '2. Hitung HPP' },
    { id: 'rab_penawaran', label: '3. RAB & Penawaran' },
    { id: 'belanja', label: '4. Belanja Bahan' },
    { id: 'fabrikasi', label: '5. Fabrikasi' },
    { id: 'pemasangan', label: '6. Pemasangan' },
    { id: 'piutang', label: '7. Kontrol Piutang' },
  ];

  const handleSaveGeneral = () => {
    onUpdateProject(formData);
  };

  const handlePrintQuotation = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center space-x-3">
              <span className="bg-blue-600 text-white font-mono text-xs px-2.5 py-1 rounded-lg font-bold">
                {formData.code}
              </span>
              <span className="text-xs text-slate-300">Dibuat: {formatDate(formData.createdAt)}</span>
            </div>
            <h2 className="text-xl font-bold mt-1">{formData.projectTitle}</h2>
            <p className="text-xs text-slate-400">Klien: {formData.clientName} • {formData.clientPhone}</p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleSaveGeneral}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-medium flex items-center space-x-1 shadow-md transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Proyek</span>
            </button>
            <button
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
          
          {/* STAGE 1: PERMINTAAN */}
          {activeTab === 'permintaan' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">1. Permintaan & Konsultasi Klien</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Klien</label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">No. Telepon / WhatsApp</label>
                  <input
                    type="text"
                    value={formData.clientPhone}
                    onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Klien</label>
                  <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Proyek</label>
                  <select
                    value={formData.requestType}
                    onChange={(e) => setFormData({ ...formData, requestType: e.target.value as any })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    <option value="Kusen">Kusen</option>
                    <option value="Jendela">Jendela</option>
                    <option value="Interior">Interior</option>
                    <option value="Paket Lengkap">Paket Lengkap (Kusen & Interior)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Proyek</label>
                <input
                  type="text"
                  value={formData.projectTitle}
                  onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi Pemasangan</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Permintaan & Spesifikasi Detail</label>
                <textarea
                  rows={4}
                  value={formData.requestNotes}
                  onChange={(e) => setFormData({ ...formData, requestNotes: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {/* STAGE 2: HITUNG HPP */}
          {activeTab === 'hpp' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">2. Kalkulasi HPP & Konversi Kubikasi (m³)</h3>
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
                      totalPrice: ((6 * 15 * 2.4 * 10) / 10000) * 14500000
                    };
                    const updatedBOM = [...formData.bomItems, newItem];
                    const totalHppMat = updatedBOM.reduce((acc, i) => acc + i.totalPrice, 0);
                    setFormData({
                      ...formData,
                      bomItems: updatedBOM,
                      calculatedHPP: totalHppMat + formData.directLaborCost + formData.overheadCost
                    });
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-medium flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Item BOM Bahan</span>
                </button>
              </div>

              <div className="space-y-4">
                {formData.bomItems.map((bom, index) => (
                  <div key={bom.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3 items-center">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Material</label>
                      <input
                        type="text"
                        value={bom.itemName}
                        onChange={(e) => {
                          const updated = [...formData.bomItems];
                          updated[index].itemName = e.target.value;
                          setFormData({ ...formData, bomItems: updated });
                        }}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Tebal×Lebar×P×Qty</label>
                      <div className="text-xs font-mono font-medium text-slate-800 py-1">
                        {bom.thicknessCm}×{bom.widthCm}cm × {bom.lengthM}m ({bom.quantity} btg)
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Volume (m³)</label>
                      <div className="text-xs font-mono font-bold text-blue-700 py-1">
                        {calculateCubicMeters(bom.thicknessCm, bom.widthCm, bom.lengthM, bom.quantity).toFixed(4)} m³
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Total Harga Bahan</label>
                      <div className="text-xs font-mono font-bold text-slate-900 py-1">
                        {formatIDR(bom.totalPrice)}
                      </div>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={() => {
                          const updated = formData.bomItems.filter(b => b.id !== bom.id);
                          setFormData({ ...formData, bomItems: updated });
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Labor & Overhead */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Biaya Upah Tukang (Direct Labor)</label>
                  <input
                    type="number"
                    value={formData.directLaborCost}
                    onChange={(e) => setFormData({ ...formData, directLaborCost: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Biaya Overhead Workshop</label>
                  <input
                    type="number"
                    value={formData.overheadCost}
                    onChange={(e) => setFormData({ ...formData, overheadCost: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total HPP Keseluruhan</label>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-blue-900 font-bold font-mono text-base">
                    {formatIDR(
                      formData.bomItems.reduce((acc, i) => acc + i.totalPrice, 0) + formData.directLaborCost + formData.overheadCost
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: RAB & PENAWARAN */}
          {activeTab === 'rab_penawaran' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">3. RAB & Surat Penawaran Resmi</h3>
                <div className="space-x-2">
                  <button
                    onClick={handlePrintQuotation}
                    className="bg-slate-900 hover:bg-blue-600 text-white px-3 py-1.5 rounded-xl text-xs font-medium flex items-center space-x-1 inline-flex transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak / Download PDF</span>
                  </button>
                </div>
              </div>

              {/* Quotation Header Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">No. Penawaran</label>
                  <input
                    type="text"
                    value={formData.quotationNumber}
                    onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal Penawaran</label>
                  <input
                    type="date"
                    value={formData.quotationDate}
                    onChange={(e) => setFormData({ ...formData, quotationDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status Penawaran</label>
                  <select
                    value={formData.quotationStatus}
                    onChange={(e) => setFormData({ ...formData, quotationStatus: e.target.value as any })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-700"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Terkirim">Terkirim</option>
                    <option value="Disetujui">Disetujui</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
              </div>

              {/* RAB Items Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-sm">Rincian Anggaran Biaya (RAB) Klien</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const newRab: RABItem = {
                        id: `rab-${Date.now()}`,
                        description: 'Pekerjaan Kusen & Pintu Tambahan',
                        volume: 10,
                        unit: "m'",
                        unitPrice: 650000,
                        totalPrice: 6500000
                      };
                      const updatedRAB = [...formData.rabItems, newRab];
                      const sub = updatedRAB.reduce((acc, r) => acc + r.totalPrice, 0);
                      setFormData({
                        ...formData,
                        rabItems: updatedRAB,
                        subtotalRAB: sub,
                        finalRABTotal: sub + formData.taxAmount - formData.discountAmount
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
                                updated[idx].description = e.target.value;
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
                                updated[idx].volume = Number(e.target.value);
                                updated[idx].totalPrice = updated[idx].volume * updated[idx].unitPrice;
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({ ...formData, rabItems: updated, subtotalRAB: sub, finalRABTotal: sub + formData.taxAmount - formData.discountAmount });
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
                                updated[idx].unitPrice = Number(e.target.value);
                                updated[idx].totalPrice = updated[idx].volume * updated[idx].unitPrice;
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({ ...formData, rabItems: updated, subtotalRAB: sub, finalRABTotal: sub + formData.taxAmount - formData.discountAmount });
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-mono"
                            />
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            {formatIDR(item.totalPrice)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                const updated = formData.rabItems.filter(r => r.id !== item.id);
                                const sub = updated.reduce((a, b) => a + b.totalPrice, 0);
                                setFormData({ ...formData, rabItems: updated, subtotalRAB: sub, finalRABTotal: sub + formData.taxAmount - formData.discountAmount });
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
                    <span className="font-mono font-bold text-slate-900">{formatIDR(formData.subtotalRAB)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 items-center">
                    <span>PPN (11%):</span>
                    <input
                      type="number"
                      value={formData.taxAmount}
                      onChange={(e) => {
                        const tax = Number(e.target.value);
                        setFormData({ ...formData, taxAmount: tax, finalRABTotal: formData.subtotalRAB + tax - formData.discountAmount });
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
                        setFormData({ ...formData, discountAmount: disc, finalRABTotal: formData.subtotalRAB + formData.taxAmount - disc });
                      }}
                      className="w-28 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-right text-rose-600"
                    />
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                    <span>Total Akhir Penawaran:</span>
                    <span className="font-mono text-blue-700">{formatIDR(formData.finalRABTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: BELANJA BAHAN */}
          {activeTab === 'belanja' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">4. Belanja Bahan Baku (Inventory Procurement)</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Belanja Bahan</label>
                  <select
                    value={formData.purchaseOrderStatus}
                    onChange={(e) => setFormData({ ...formData, purchaseOrderStatus: e.target.value as any })}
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
                        materialName: 'Balok Jati Tambahan',
                        qty: 0.5,
                        unit: 'm3',
                        cost: 7250000,
                        date: new Date().toISOString().split('T')[0]
                      };
                      setFormData({
                        ...formData,
                        purchaseOrderStatus: 'Selesai Belanja',
                        purchasedMaterials: [...formData.purchasedMaterials, newMaterial]
                      });
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl text-xs font-medium shadow-sm cursor-pointer"
                  >
                    + Catat Pembelian Bahan Baru
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-sm">Riwayat Belanja Material Proyek Ini</h4>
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
                      {formData.purchasedMaterials.map((mat, i) => (
                        <tr key={i}>
                          <td className="py-3 px-4 font-sans font-semibold text-slate-900">{mat.materialName}</td>
                          <td className="py-3 px-4">{mat.qty} {mat.unit}</td>
                          <td className="py-3 px-4 text-blue-700 font-bold">{formatIDR(mat.cost)}</td>
                          <td className="py-3 px-4 text-slate-500">{mat.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: FABRIKASI */}
          {activeTab === 'fabrikasi' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">5. Proses Fabrikasi Workshop</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Pengerjaan Workshop</label>
                  <select
                    value={formData.fabricationStatus}
                    onChange={(e) => setFormData({ ...formData, fabricationStatus: e.target.value as any })}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pengawas Workshop</label>
                  <input
                    type="text"
                    value={formData.supervisorName}
                    onChange={(e) => setFormData({ ...formData, supervisorName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Progres Fabrikasi ({formData.fabricationProgress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.fabricationProgress}
                    onChange={(e) => setFormData({ ...formData, fabricationProgress: Number(e.target.value) })}
                    className="w-full accent-blue-600 mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6: PEMASANGAN */}
          {activeTab === 'pemasangan' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">6. Pemasangan di Lokasi Klien (Installation)</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Pemasangan</label>
                  <select
                    value={formData.installationStatus}
                    onChange={(e) => setFormData({ ...formData, installationStatus: e.target.value as any })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-sky-700"
                  >
                    <option value="Belum Jadwal">Belum Dijadwalkan</option>
                    <option value="Jadwal Survey">Jadwal Survey Lokasi</option>
                    <option value="Proses Pemasangan di Lokasi">Proses Pemasangan di Lokasi</option>
                    <option value="Selesai & Serah Terima">Selesai & Berita Acara Serah Terima</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pemasangan</label>
                  <input
                    type="date"
                    value={formData.installationDate || ''}
                    onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Pemasangan & Berita Acara</label>
                <textarea
                  rows={4}
                  value={formData.installationNotes || ''}
                  onChange={(e) => setFormData({ ...formData, installationNotes: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  placeholder="Catat kondisi di lapangan, hasil check kesikuan kusen, atau tanda tangan serah terima..."
                />
              </div>
            </div>
          )}

          {/* STAGE 7: KONTROL PIUTANG */}
          {activeTab === 'piutang' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900">7. Kontrol Piutang & Termyn Pembayaran (AR Control)</h3>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <p className="text-xs text-slate-500">Total Nilai Tagihan Proyek</p>
                  <p className="text-xl font-bold font-mono text-slate-900">{formatIDR(formData.finalRABTotal)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Sudah Dibayar (Paid)</p>
                  <p className="text-xl font-bold font-mono text-emerald-600">{formatIDR(formData.paidAR)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Sisa Piutang (AR Balance)</p>
                  <p className="text-xl font-bold font-mono text-rose-600">{formatIDR(formData.finalRABTotal - formData.paidAR)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-sm">Daftar Termyn Pembayaran</h4>
                <div className="space-y-3">
                  {formData.termyns.map((term, index) => (
                    <div key={term.id} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{term.termName}</span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                            term.status === 'Lunas' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {term.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">Jatuh Tempo: {formatDate(term.dueDate)} • {term.paymentMethod || 'Belum Bayar'}</p>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-mono font-bold text-slate-900">{formatIDR(term.amount)}</div>
                          <div className="text-xs text-slate-400">{term.percentage}% dari total</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...formData.termyns];
                            updated[index].status = updated[index].status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
                            updated[index].paidDate = updated[index].status === 'Lunas' ? new Date().toISOString().split('T')[0] : undefined;
                            
                            const paidSum = updated.filter(t => t.status === 'Lunas').reduce((a, b) => a + b.amount, 0);
                            setFormData({
                              ...formData,
                              termyns: updated,
                              paidAR: paidSum,
                              arStatus: paidSum >= formData.finalRABTotal ? 'Lunas' : paidSum > 0 ? 'Sebagian' : 'Belum Bayar'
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
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-between items-center shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 text-xs font-medium hover:bg-slate-100 cursor-pointer"
          >
            Tutup
          </button>
          <button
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
