import React, { useState } from 'react';
import { MasterProduct } from '../types';
import { formatIDR, calculateCubicMeters, calculateLinearMeterPrice } from '../utils/formatters';
import { Layers, Plus, Calculator, Edit3, Trash2 } from 'lucide-react';

interface MasterProductsProps {
  products: MasterProduct[];
  onAddProduct: (product: MasterProduct) => void;
  onUpdateProduct: (product: MasterProduct) => void;
  onDeleteProduct: (id: string) => void;
}

export const MasterProducts: React.FC<MasterProductsProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MasterProduct | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Kusen' | 'Jendela' | 'Pintu' | 'Interior' | 'Wall Moulding'>('Kusen');
  const [code, setCode] = useState('');
  const [thickness, setThickness] = useState(6);
  const [width, setWidth] = useState(15);
  const [length, setLength] = useState(2.4);
  const [rawCostPerM3, setRawCostPerM3] = useState(14500000);
  const [overheadPct, setOverheadPct] = useState(15);
  const [marginPct, setMarginPct] = useState(35);
  const [unit, setUnit] = useState<'m1' | 'm2' | 'unit' | 'set'>('m1');
  const [description, setDescription] = useState('');

  // Interactive Calculator State
  const [calcThickness, setCalcThickness] = useState(6);
  const [calcWidth, setCalcWidth] = useState(15);
  const [calcLength, setCalcLength] = useState(2.4);
  const [calcQty, setCalcQty] = useState(10);
  const [calcHppM3, setCalcHppM3] = useState(14500000);
  const [calcOverhead, setCalcOverhead] = useState(15);
  const [calcMargin, setCalcMargin] = useState(35);
  const [calcLinearMeters, setCalcLinearMeters] = useState(24);

  const handleOpenModal = (product?: MasterProduct) => {
    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setCategory(product.category);
      setCode(product.code);
      setThickness(product.defaultThickness);
      setWidth(product.defaultWidth);
      setLength(product.defaultLength);
      setRawCostPerM3(product.rawMaterialCostPerM3);
      setOverheadPct(product.overheadPercentage);
      setMarginPct(product.marginPercentage);
      setUnit(product.unit);
      setDescription(product.description);
    } else {
      setEditingProduct(null);
      setName('');
      setCategory('Kusen');
      setCode(`MAJA-${Math.floor(100 + Math.random() * 900)}`);
      setThickness(6);
      setWidth(15);
      setLength(2.4);
      setRawCostPerM3(14500000);
      setOverheadPct(15);
      setMarginPct(35);
      setUnit('m1');
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const productData: MasterProduct = {
      id: editingProduct ? editingProduct.id : `mp-${Date.now()}`,
      name,
      category,
      code,
      defaultThickness: Number(thickness),
      defaultWidth: Number(width),
      defaultLength: Number(length),
      rawMaterialCostPerM3: Number(rawCostPerM3),
      overheadPercentage: Number(overheadPct),
      marginPercentage: Number(marginPct),
      unit,
      description,
    };

    if (editingProduct) {
      onUpdateProduct(productData);
    } else {
      onAddProduct(productData);
    }
    setIsModalOpen(false);
  };

  // Calculator live results
  const volM3 = calculateCubicMeters(calcThickness, calcWidth, calcLength, calcQty);
  const pricingResult = calculateLinearMeterPrice(volM3, calcHppM3, calcOverhead, calcMargin, calcLinearMeters);

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header & Description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Master Produk & Konversi Kubikasi</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Katalog produk kusen, jendela, dan interior dengan fitur konversi otomatis Meter Lari (m') ke Kubikasi (m³) dan harga jual per Meter Lari.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center justify-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Master Produk</span>
        </button>
      </div>

      {/* Interactive Live Conversion Calculator */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 rounded-2xl shadow-xl border border-blue-900/50">
        <div className="flex items-center space-x-2 mb-6">
          <Calculator className="w-6 h-6 text-sky-400" />
          <h2 className="text-xl font-bold text-white">Kalkulator Konversi Kilat (Meter Lari ke Kubikasi & Harga Jual)</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Input Controls */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Tebal (cm)</label>
              <input
                type="number"
                step="0.1"
                value={calcThickness}
                onChange={(e) => setCalcThickness(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Lebar (cm)</label>
              <input
                type="number"
                step="0.1"
                value={calcWidth}
                onChange={(e) => setCalcWidth(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Panjang (m)</label>
              <input
                type="number"
                step="0.1"
                value={calcLength}
                onChange={(e) => setCalcLength(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Jumlah Batang</label>
              <input
                type="number"
                value={calcQty}
                onChange={(e) => setCalcQty(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">HPP Kayu / m³ (IDR)</label>
              <input
                type="number"
                step="100000"
                value={calcHppM3}
                onChange={(e) => setCalcHppM3(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Total Meter Lari (m')</label>
              <input
                type="number"
                value={calcLinearMeters}
                onChange={(e) => setCalcLinearMeters(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Overhead (%)</label>
              <input
                type="number"
                value={calcOverhead}
                onChange={(e) => setCalcOverhead(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Margin Keuntungan (%)</label>
              <input
                type="number"
                value={calcMargin}
                onChange={(e) => setCalcMargin(Number(e.target.value))}
                className="w-full bg-slate-800/80 border border-blue-900/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="bg-slate-950/70 border border-blue-900/50 rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-sky-400">Hasil Konversi & Kalkulasi</span>
              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-xs text-slate-400">Volume Kubikasi (m³):</p>
                  <p className="text-xl font-mono font-bold text-white">{volM3.toFixed(4)} m³</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total HPP Produksi:</p>
                  <p className="text-lg font-mono font-semibold text-slate-200">{formatIDR(pricingResult.hppTotal)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Harga Jual (RAB):</p>
                  <p className="text-lg font-mono font-semibold text-sky-300">{formatIDR(pricingResult.sellingTotal)}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 bg-blue-900/30 p-3.5 rounded-xl border border-sky-400/25">
              <p className="text-xs text-sky-300 font-medium">Harga Jual Akhir per Meter Lari (m'):</p>
              <p className="text-2xl font-bold font-mono text-sky-400 mt-1">{formatIDR(pricingResult.pricePerM1)} / m'</p>
            </div>
          </div>

        </div>
      </div>

      {/* Master Product List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Daftar Katalog Master Produk</h2>
          <span className="text-xs text-slate-500 font-medium">Total {products.length} Produk</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <th className="py-4 px-6">Kode & Nama Produk</th>
                <th className="py-4 px-6">Kategori</th>
                <th className="py-4 px-6">Dimensi Standar</th>
                <th className="py-4 px-6">HPP Material / m³</th>
                <th className="py-4 px-6">Est. Harga Jual / m'</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {products.map((item) => {
                const itemVol = calculateCubicMeters(item.defaultThickness, item.defaultWidth, item.defaultLength, 1);
                const pricing = calculateLinearMeterPrice(itemVol, item.rawMaterialCostPerM3, item.overheadPercentage, item.marginPercentage, 1);
                return (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="text-xs font-mono text-blue-600">{item.code}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="bg-blue-50 text-blue-700 border border-blue-100 text-xs px-2.5 py-1 rounded-full font-medium">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-600">
                      {item.defaultThickness}cm × {item.defaultWidth}cm × {item.defaultLength}m
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-900">
                      {formatIDR(item.rawMaterialCostPerM3)}
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-blue-700">
                      {formatIDR(pricing.pricePerM1)}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenModal(item)}
                        className="p-2 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Edit Produk"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteProduct(item.id)}
                        className="p-2 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Hapus Produk"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {editingProduct ? 'Edit Master Produk' : 'Tambah Master Produk Baru'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="Contoh: Kusen Jati Perhutani"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Produk</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    <option value="Kusen">Kusen</option>
                    <option value="Jendela">Jendela</option>
                    <option value="Pintu">Pintu</option>
                    <option value="Interior">Interior</option>
                    <option value="Wall Moulding">Wall Moulding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    <option value="m1">Meter Lari (m')</option>
                    <option value="m2">Meter Persegi (m²)</option>
                    <option value="unit">Unit</option>
                    <option value="set">Set</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">HPP Bahan / m³</label>
                  <input
                    type="number"
                    required
                    value={rawCostPerM3}
                    onChange={(e) => setRawCostPerM3(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tebal (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={thickness}
                    onChange={(e) => setThickness(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Lebar (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Panjang (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={length}
                    onChange={(e) => setLength(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Overhead (%)</label>
                  <input
                    type="number"
                    value={overheadPct}
                    onChange={(e) => setOverheadPct(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Margin (%)</label>
                  <input
                    type="number"
                    value={marginPct}
                    onChange={(e) => setMarginPct(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Produk</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-md cursor-pointer"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
