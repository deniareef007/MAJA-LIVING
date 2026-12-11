import React, { useMemo, useState } from 'react';
import { MasterProduct, ProductCategory } from '../types';
import { calculateCubicMeters, formatIDR } from '../utils/formatters';
import { Calculator, Edit3, FolderPlus, Layers, Plus, Tags, Trash2, X } from 'lucide-react';

interface MasterProductsProps {
  products: MasterProduct[];
  categories: ProductCategory[];
  onAddProduct: (product: MasterProduct) => void | Promise<void>;
  onUpdateProduct: (product: MasterProduct) => void | Promise<void>;
  onDeleteProduct: (id: string) => void | Promise<void>;
  onAddCategory: (category: ProductCategory) => void | Promise<void>;
  onDeleteCategory: (id: string) => void | Promise<void>;
}

const UNIT_LABELS: Record<MasterProduct['unit'], string> = {
  m3: 'm³ (Meter Kubik)',
  m1: 'm1 (Meter Lari)',
  m2: 'm² (Meter Persegi)',
  unit: 'Unit',
  set: 'Set',
};

export const MasterProducts: React.FC<MasterProductsProps> = ({
  products,
  categories,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');

  // Product modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MasterProduct | null>(null);

  // Category (Nama Produk) management modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Inline quick add category inside Product Modal
  const [inlineAddCatOpen, setInlineAddCatOpen] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');

  // Form states for Master Produk (Jenis Kayu / Bahan Baku)
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<string>('Kusen');
  const [defaultThickness, setDefaultThickness] = useState(6);
  const [defaultWidth, setDefaultWidth] = useState(15);
  const [defaultLength, setDefaultLength] = useState(240); // cm
  const [rawMaterialCostPerM3, setRawMaterialCostPerM3] = useState(14500000);
  const [unit, setUnit] = useState<MasterProduct['unit']>('m3');
  const [description, setDescription] = useState('');

  // Interactive Wood Cubic Calculator States (all dimensions in cm)
  const [calcThickness, setCalcThickness] = useState(6);
  const [calcWidth, setCalcWidth] = useState(15);
  const [calcLength, setCalcLength] = useState(240);
  const [calcQty, setCalcQty] = useState(1);
  const [calcHppM3, setCalcHppM3] = useState(14500000);

  const availableCategoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    for (const prod of products) {
      if (prod.category && !names.some((n) => n.toLowerCase() === prod.category.toLowerCase())) {
        names.push(prod.category);
      }
    }
    if (names.length === 0) {
      return ['Kusen', 'Jendela', 'Pintu', 'Interior', 'Wall Moulding'];
    }
    return names;
  }, [categories, products]);

  const productCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const prod of products) {
      counts[prod.category] = (counts[prod.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategoryFilter === 'ALL') return products;
    return products.filter(
      (p) => p.category.toLowerCase() === selectedCategoryFilter.toLowerCase()
    );
  }, [products, selectedCategoryFilter]);

  const handleOpenModal = (product?: MasterProduct) => {
    setInlineAddCatOpen(false);
    setInlineCatName('');

    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setCode(product.code);
      setCategory(product.category || availableCategoryNames[0] || 'Kusen');
      setDefaultThickness(product.defaultThickness);
      setDefaultWidth(product.defaultWidth);
      setDefaultLength(product.defaultLength);
      setRawMaterialCostPerM3(product.rawMaterialCostPerM3);
      setUnit(product.unit);
      setDescription(product.description);
    } else {
      setEditingProduct(null);
      setName('');
      setCode(`KY-${String(products.length + 1).padStart(3, '0')}`);
      setCategory(
        selectedCategoryFilter !== 'ALL'
          ? selectedCategoryFilter
          : availableCategoryNames[0] || 'Kusen'
      );
      setDefaultThickness(6);
      setDefaultWidth(15);
      setDefaultLength(240);
      setRawMaterialCostPerM3(14500000);
      setUnit('m3');
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const productData: MasterProduct = {
      id: editingProduct ? editingProduct.id : `mp-${Date.now()}`,
      name: name.trim(),
      code: code.trim(),
      category: category.trim() || availableCategoryNames[0] || 'Kusen',
      defaultThickness: Number(defaultThickness),
      defaultWidth: Number(defaultWidth),
      defaultLength: Number(defaultLength),
      lengthUnit: 'cm',
      rawMaterialCostPerM3: Number(rawMaterialCostPerM3),
      overheadPercentage: 0,
      marginPercentage: 0,
      unit,
      description: description.trim(),
    };

    if (editingProduct) {
      await onUpdateProduct(productData);
    } else {
      await onAddProduct(productData);
    }
    setIsModalOpen(false);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError('Nama produk wajib diisi.');
      return;
    }
    const isDuplicate = availableCategoryNames.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setCategoryError(`Nama produk "${trimmed}" sudah ada.`);
      return;
    }

    await onAddCategory({
      id: `cat-${Date.now()}`,
      name: trimmed,
      description: newCategoryDesc.trim(),
    });
    setNewCategoryName('');
    setNewCategoryDesc('');
    setCategoryError(null);
  };

  const handleInlineAddCategory = async () => {
    const trimmed = inlineCatName.trim();
    if (!trimmed) return;
    const existing = availableCategoryNames.find(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      setCategory(existing);
      setInlineAddCatOpen(false);
      setInlineCatName('');
      return;
    }
    await onAddCategory({
      id: `cat-${Date.now()}`,
      name: trimmed,
      description: '',
    });
    setCategory(trimmed);
    setInlineAddCatOpen(false);
    setInlineCatName('');
  };

  const handleDeleteCategoryClick = async (cat: ProductCategory) => {
    const usedCount = products.filter(
      (p) => p.category.toLowerCase() === cat.name.toLowerCase()
    ).length;

    if (usedCount > 0) {
      setCategoryError(
        `Nama produk "${cat.name}" masih digunakan oleh ${usedCount} item bahan. Pindahkan atau hapus bahannya terlebih dahulu.`
      );
      setConfirmDeleteCatId(null);
      return;
    }

    await onDeleteCategory(cat.id);
    if (selectedCategoryFilter.toLowerCase() === cat.name.toLowerCase()) {
      setSelectedCategoryFilter('ALL');
    }
    setConfirmDeleteCatId(null);
    setCategoryError(null);
  };

  const calcLengthM = calcLength / 100;
  const volM3 = calculateCubicMeters(calcThickness, calcWidth, calcLengthM, calcQty);
  const totalMaterialHpp = volM3 * calcHppM3;
  const calcLinearMeters = calcLengthM * calcQty;
  const materialHppPerM1 = calcLinearMeters > 0 ? totalMaterialHpp / calcLinearMeters : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Master Produk & Standar Jenis Kayu
            </h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Kelola katalog jenis kayu, nama produk, satuan (termasuk meter kubik m³), ukuran bahan baku (cm), dan HPP bahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCategoryError(null);
              setIsCategoryModalOpen(true);
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center space-x-2 border border-slate-200 cursor-pointer"
          >
            <Tags className="w-4 h-4 text-blue-600" />
            <span>Tambah / Hapus Nama Produk</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Jenis Kayu / Bahan Baru</span>
          </button>
        </div>
      </div>

      {/* Nama Produk Filter Tabs */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Filter Nama Produk
          </span>
          <span className="text-xs text-slate-400">
            {availableCategoryNames.length} nama produk terdaftar
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategoryFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedCategoryFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua Produk ({products.length})
          </button>
          {availableCategoryNames.map((catName) => {
            const count = productCountByCategory[catName] || 0;
            const active = selectedCategoryFilter.toLowerCase() === catName.toLowerCase();
            return (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategoryFilter(catName)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <span>{catName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    active ? 'bg-blue-500 text-white' : 'bg-white text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Cubic Calculator Widget */}
      <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl p-6 text-white shadow-xl border border-blue-900/50">
        <div className="flex items-center space-x-2 mb-4 border-b border-blue-800/40 pb-3">
          <Calculator className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-bold text-white">
            Simulasi Kalkulator Kubikasi & HPP Bahan Baku Kayu
          </h2>
          <span className="text-xs bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-full ml-auto font-mono">
            Rumus: (T × L × P/100 × Qty) ÷ 10.000
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tebal (cm)</label>
              <input
                type="number"
                step="0.5"
                value={calcThickness}
                onChange={(e) => setCalcThickness(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Lebar (cm)</label>
              <input
                type="number"
                step="0.5"
                value={calcWidth}
                onChange={(e) => setCalcWidth(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Panjang (cm)</label>
              <input
                type="number"
                step="1"
                value={calcLength}
                onChange={(e) => setCalcLength(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Qty Batang</label>
              <input
                type="number"
                min="1"
                value={calcQty}
                onChange={(e) => setCalcQty(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">HPP Bahan / m³</label>
              <input
                type="number"
                step="100000"
                value={calcHppM3}
                onChange={(e) => setCalcHppM3(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-950/60 rounded-xl p-4 border border-white/10 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[11px] text-slate-400">Volume Kubikasi</p>
              <p className="text-lg font-bold font-mono text-sky-400">{volM3.toFixed(4)} m³</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">HPP Bahan Total</p>
              <p className="text-base font-bold font-mono text-white">
                {formatIDR(totalMaterialHpp)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">HPP Bahan / m1</p>
              <p className="text-base font-bold font-mono text-emerald-400">
                {formatIDR(materialHppPerM1)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Product List Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <th className="py-4 px-5">Kode</th>
                <th className="py-4 px-5">Jenis Kayu / Bahan Baku & Nama Produk</th>
                <th className="py-4 px-5">Ukuran Bahan Baku (T × L × P cm)</th>
                <th className="py-4 px-5 text-center">Satuan</th>
                <th className="py-4 px-5 text-right">HPP Bahan / m³</th>
                <th className="py-4 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="py-4 px-5 font-mono text-xs font-bold text-blue-700">
                    {prod.code}
                  </td>
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-900">{prod.name}</div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {prod.category}
                      </span>
                      {prod.description && (
                        <span className="text-xs text-slate-500">{prod.description}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-5 font-mono text-xs text-slate-700">
                    {prod.defaultThickness} × {prod.defaultWidth} × {prod.defaultLength} cm
                  </td>
                  <td className="py-4 px-5 text-center">
                    <span className="inline-block bg-slate-100 text-slate-700 font-mono font-semibold text-xs px-2.5 py-1 rounded-lg">
                      {prod.unit === 'm3' ? 'm³' : prod.unit === 'm2' ? 'm²' : prod.unit}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right font-mono font-bold text-slate-900">
                    {formatIDR(prod.rawMaterialCostPerM3)}
                  </td>
                  <td className="py-4 px-5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(prod)}
                      className="p-2 text-slate-500 hover:text-blue-600 cursor-pointer"
                      title="Edit Jenis Kayu / Bahan"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(prod.id)}
                      className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    Belum ada jenis kayu pada nama produk "{selectedCategoryFilter}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Master Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Jenis Kayu / Bahan Baku' : 'Tambah Jenis Kayu / Bahan Baku'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Bahan
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    placeholder="KY-JTI-01"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kayu / Bahan Baku
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="cth: Kayu Jati Perhutani Grade A (Oven)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Nama Produk
                    </label>
                    <button
                      type="button"
                      onClick={() => setInlineAddCatOpen((v) => !v)}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1 cursor-pointer"
                    >
                      <FolderPlus className="w-3 h-3" />
                      <span>+ Produk Baru</span>
                    </button>
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                  >
                    {availableCategoryNames.map((catName) => (
                      <option key={catName} value={catName}>
                        {catName}
                      </option>
                    ))}
                  </select>

                  {inlineAddCatOpen && (
                    <div className="mt-2 flex gap-1.5">
                      <input
                        type="text"
                        value={inlineCatName}
                        onChange={(e) => setInlineCatName(e.target.value)}
                        placeholder="Nama produk baru..."
                        className="flex-1 border border-blue-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-600"
                      />
                      <button
                        type="button"
                        onClick={handleInlineAddCategory}
                        className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Satuan
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as MasterProduct['unit'])}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                  >
                    {Object.entries(UNIT_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Harga / HPP Bahan per m³ (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50000"
                  required
                  value={rawMaterialCostPerM3}
                  onChange={(e) => setRawMaterialCostPerM3(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* Raw Material Dimensions in cm */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Ukuran Bahan Baku (cm)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Dimensi bahan baku kayu/papan standar (bukan ukuran gambar jadi).
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tebal (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={defaultThickness}
                      onChange={(e) => setDefaultThickness(Number(e.target.value))}
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Lebar (cm)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={defaultWidth}
                      onChange={(e) => setDefaultWidth(Number(e.target.value))}
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Panjang (cm)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={defaultLength}
                      onChange={(e) => setDefaultLength(Number(e.target.value))}
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / Catatan Material
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Catatan kadar air, grade kayu, atau kegunaan standar..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2 border-t border-slate-100">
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
                  {editingProduct ? 'Simpan Perubahan' : 'Simpan Bahan Baku'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Product Categories (Nama Produk) Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Tags className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Kelola Nama Produk</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {categoryError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl">
                {categoryError}
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nama produk baru (cth: Partisi, Trap Tangga)"
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Tambah
                </button>
              </div>
              <input
                type="text"
                value={newCategoryDesc}
                onChange={(e) => setNewCategoryDesc(e.target.value)}
                placeholder="Deskripsi singkat (opsional)"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-600"
              />
            </form>

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {categories.map((cat) => {
                const count = productCountByCategory[cat.name] || 0;
                return (
                  <div key={cat.id} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-800 flex items-center space-x-2">
                        <span>{cat.name}</span>
                        <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          {count} item
                        </span>
                      </div>
                      {cat.description && (
                        <div className="text-slate-500 mt-0.5">{cat.description}</div>
                      )}
                    </div>

                    {confirmDeleteCatId === cat.id ? (
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteCategoryClick(cat)}
                          className="bg-rose-600 text-white px-2.5 py-1 rounded-lg font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatId(null)}
                          className="bg-slate-200 text-slate-700 px-2 py-1 rounded-lg cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCatId(cat.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Hapus Nama Produk"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
