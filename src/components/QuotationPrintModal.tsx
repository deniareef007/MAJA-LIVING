import React from 'react';
import { Project } from '../types';
import { formatDate, formatIDR } from '../utils/formatters';
import { Building2, Printer, Ruler, X } from 'lucide-react';

interface QuotationPrintModalProps {
  project: Project | null;
  onClose: () => void;
}

export const QuotationPrintModal: React.FC<QuotationPrintModalProps> = ({
  project,
  onClose,
}) => {
  if (!project) return null;

  const hasLineItems = (project.lineItems && project.lineItems.length > 0) || false;
  const isFromClientDrawing = project.technicalDataSource === 'Gambar Kerja Klien';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-2 sm:p-6 overflow-y-auto print:bg-white print:p-0 print:static">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden print:shadow-none print:border-0 print:max-h-none print:rounded-none">
        {/* Top Action Bar (hidden when printing) */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center space-x-2.5">
            <span className="bg-blue-600 text-white font-mono text-xs px-2.5 py-0.5 rounded-md font-bold">
              {project.code}
            </span>
            <span className="text-sm font-semibold">
              Preview Surat Penawaran Resmi — {project.quotationNumber}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-900 print:overflow-visible print:p-4">
          {/* Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                  MAJA LIVING
                </h1>
                <p className="text-xs text-slate-600">
                  Workshop Kusen, Pintu Kayu Solid & Custom Interior
                </p>
                <p className="text-[11px] text-slate-500">
                  Jl. Raya Industri Woodcraft No. 18 • Telp/WA: 0812-0000-2026
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <div className="text-xs font-bold uppercase tracking-widest text-blue-700">
                SURAT PENAWARAN HARGA
              </div>
              <div className="font-mono font-bold text-sm text-slate-900">
                {project.quotationNumber}
              </div>
              <div className="text-xs text-slate-500">
                ID Proyek: <span className="font-mono font-bold text-slate-800">{project.code}</span> •{' '}
                Tanggal: {formatDate(project.quotationDate)}
              </div>
            </div>
          </div>

          {/* Client & Project Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Kepada Yth.
              </div>
              <div className="text-sm font-bold text-slate-900">{project.clientName}</div>
              <div className="text-slate-600">Telp/WA: {project.clientPhone}</div>
              <div className="text-slate-600">Lokasi: {project.location}</div>
            </div>
            <div className="space-y-1 sm:text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Detail Pekerjaan
              </div>
              <div className="text-sm font-bold text-slate-900">{project.projectTitle}</div>
              <div className="text-slate-600">Kategori: {project.requestType}</div>
              <div className="text-slate-600">
                Sumber Data Teknis:{' '}
                <span className="font-semibold text-blue-700">
                  {project.technicalDataSource || 'Hasil Survei Lapangan'}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Quotation Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white uppercase tracking-wider text-[11px]">
                  {hasLineItems ? (
                    <>
                      <th className="py-2.5 px-3">Kode</th>
                      <th className="py-2.5 px-3">Item & Spesifikasi</th>
                      <th className="py-2.5 px-3">Ukuran (T×L×P cm)</th>
                      <th className="py-2.5 px-3">Lokasi</th>
                      <th className="py-2.5 px-3 text-center">Qty / Volume</th>
                      <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </>
                  ) : (
                    <>
                      <th className="py-2.5 px-3">No</th>
                      <th className="py-2.5 px-3">Deskripsi Pekerjaan</th>
                      <th className="py-2.5 px-3 text-center">Volume</th>
                      <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {hasLineItems
                  ? project.lineItems!.map((item) => {
                      const unitLabel =
                        item.sellingUnit === 'm2' ? 'm²' : item.sellingUnit || 'unit';
                      const volumeDisplay = item.totalSellingUnits ?? item.qty;
                      const pulledUnitPrice =
                        item.sellingPricePerUnitRate ??
                        (volumeDisplay > 0
                          ? Math.round(item.subtotalPrice / volumeDisplay)
                          : item.unitSellingPrice);

                      return (
                        <tr key={item.id}>
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                            {item.drawingCode}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">{item.itemName}</div>
                            <div className="text-slate-500 text-[11px]">{item.specification}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-700">
                            {item.thicknessCm} × {item.widthCm} × {item.heightLengthCm}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{item.locationArea}</td>
                          <td className="py-2.5 px-3 text-center font-mono">
                            <div className="font-bold text-slate-900">
                              {volumeDisplay} {unitLabel}
                            </div>
                            {item.sellingUnit && item.sellingUnit !== 'unit' && (
                              <div className="text-[11px] text-slate-500">
                                ({item.qty} unit)
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            {formatIDR(pulledUnitPrice)}
                            <span className="text-[10px] text-slate-500">/{unitLabel}</span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {formatIDR(item.subtotalPrice)}
                          </td>
                        </tr>
                      );
                    })
                  : project.rabItems.map((rab, idx) => (
                      <tr key={rab.id}>
                        <td className="py-2.5 px-3 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-900">
                          {rab.description}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          {rab.volume} {rab.unit}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">
                          {formatIDR(rab.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          {formatIDR(rab.totalPrice)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 items-start">
            <div className="flex-1 space-y-3">
              {isFromClientDrawing && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs text-amber-950 space-y-1">
                  <div className="font-bold flex items-center space-x-1.5 text-amber-900">
                    <Ruler className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>KLAUSUL PENYESUAIAN UKURAN LAPANGAN</span>
                  </div>
                  <p className="leading-relaxed">
                    Penawaran harga ini disusun berdasarkan <strong>Gambar Kerja Klien</strong>. Apabila setelah dilakukan survei pengukuran aktual di lapangan terdapat perbedaan dimensi/volume bukaan maupun kondisi tembok/lantai, maka ukuran produksi dan nilai tagihan akhir akan disesuaikan melalui berita acara / adendum sebelum proses fabrikasi dimulai.
                  </p>
                </div>
              )}

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1.5">
                <div className="font-bold text-slate-800">Ketentuan Pembayaran (Termyn):</div>
                {project.termyns.map((t) => (
                  <div key={t.id} className="flex justify-between text-slate-600">
                    <span>
                      • {t.termName} ({t.percentage}%)
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatIDR(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full sm:w-80 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Penawaran</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatIDR(project.subtotalRAB)}
                </span>
              </div>
              {project.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>PPN (11%)</span>
                  <span className="font-mono">{formatIDR(project.taxAmount)}</span>
                </div>
              )}
              {project.discountAmount > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Diskon / Potongan</span>
                  <span className="font-mono">-{formatIDR(project.discountAmount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-300 flex justify-between text-sm font-extrabold text-slate-900">
                <span>GRAND TOTAL</span>
                <span className="font-mono text-blue-700">{formatIDR(project.finalRABTotal)}</span>
              </div>
            </div>
          </div>

          {/* Signature Block */}
          <div className="pt-6 grid grid-cols-2 gap-8 text-xs text-center border-t border-slate-200">
            <div>
              <p className="text-slate-500 mb-14">Menyetujui (Klien),</p>
              <p className="font-bold text-slate-900 border-t border-slate-300 pt-1 inline-block px-6">
                {project.clientName}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-14">Hormat Kami, Maja Living</p>
              <p className="font-bold text-slate-900 border-t border-slate-300 pt-1 inline-block px-6">
                Tim Estimator & Manajemen
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
