import React, { useMemo, useState } from 'react';
import {
  HppRecipe,
  MaterialRateItem,
  ProductCategory,
  RecipeComponentLine,
  RecipeSellingUnit,
} from '../types';
import { formatIDR } from '../utils/formatters';
import { calculateWoodVolumePerSellingUnit, computeRecipeHPP } from '../utils/hppCalculator';
import { Calculator, Edit3, Plus, Search, Trash2, X } from 'lucide-react';

interface MasterRecipesProps {
  recipes: HppRecipe[];
  rates: MaterialRateItem[];
  categories: ProductCategory[];
  onAddRecipe: (recipe: HppRecipe) => void | Promise<void>;
  onUpdateRecipe: (recipe: HppRecipe) => void | Promise<void>;
  onDeleteRecipe: (id: string) => void | Promise<void>;
}

export const MasterRecipes: React.FC<MasterRecipesProps> = ({
  recipes,
  rates,
  categories,
  onAddRecipe,
  onUpdateRecipe,
  onDeleteRecipe,
}) => {
  const woodMaterials = useMemo(
    () => rates.filter((r) => r.group === 'kayu_solid'),
    [rates]
  );
  const supportingMaterials = useMemo(
    () => rates.filter((r) => r.group === 'finishing' || r.group === 'aksesoris'),
    [rates]
  );
  const laborRates = useMemo(
    () => rates.filter((r) => r.group === 'upah_kerja'),
    [rates]
  );

  // Instant Simulation Wood & Volume Selector at top of Master Recipes page
  const [simWoodId, setSimWoodId] = useState<string>('');
  const [simQty, setSimQty] = useState<number>(1);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<HppRecipe | null>(null);
  const [modalSimQty, setModalSimQty] = useState<number>(1);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [categoryName, setCategoryName] = useState('Kusen');
  const [subVariantName, setSubVariantName] = useState('');
  const [sellingUnit, setSellingUnit] = useState<RecipeSellingUnit>('m1');
  const [thicknessCm, setThicknessCm] = useState(6);
  const [widthCm, setWidthCm] = useState(15);
  const [lengthCmPerSellingUnit, setLengthCmPerSellingUnit] = useState(100);
  const [woodCoefficient, setWoodCoefficient] = useState(1);
  const [wastePct, setWastePct] = useState(7);
  const [modalWoodId, setModalWoodId] = useState('');
  const [supportingComponents, setSupportingComponents] = useState<RecipeComponentLine[]>([]);
  const [laborComponents, setLaborComponents] = useState<RecipeComponentLine[]>([]);
  const [transportCostPerUnit, setTransportCostPerUnit] = useState(8500);
  const [targetMarginPct, setTargetMarginPct] = useState(30);
  const [notes, setNotes] = useState('');

  const activeSimWood = useMemo(
    () => woodMaterials.find((w) => w.id === simWoodId) || woodMaterials[0],
    [woodMaterials, simWoodId]
  );

  const availableCategoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    recipes.forEach((r) => {
      if (r.categoryName && !names.some((n) => n.toLowerCase() === r.categoryName.toLowerCase())) {
        names.push(r.categoryName);
      }
    });
    return names.length ? names : ['Kusen', 'Pintu', 'Jendela'];
  }, [categories, recipes]);

  const subVariantsForModalCategory = useMemo(() => {
    const cat = categories.find(
      (c) => c.name.trim().toLowerCase() === categoryName.trim().toLowerCase()
    );
    return cat?.subVariants || [];
  }, [categories, categoryName]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recipes.filter((r) => {
      const matchCat =
        categoryFilter === 'ALL' ||
        r.categoryName.trim().toLowerCase() === categoryFilter.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.subVariantName.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [recipes, categoryFilter, searchQuery]);

  const handleOpenModal = (recipe?: HppRecipe) => {
    setModalSimQty(Math.max(1, simQty || 1));
    if (recipe) {
      setEditingRecipe(recipe);
      setCode(recipe.code);
      setName(recipe.name);
      setCategoryName(recipe.categoryName);
      setSubVariantName(recipe.subVariantName || '');
      setSellingUnit(recipe.sellingUnit);
      setThicknessCm(recipe.thicknessCm);
      setWidthCm(recipe.widthCm);
      setLengthCmPerSellingUnit(recipe.lengthCmPerSellingUnit);
      setWoodCoefficient(recipe.woodCoefficient || 1);
      setWastePct(recipe.wastePct);
      setModalWoodId(simWoodId || recipe.defaultWoodMaterialId || woodMaterials[0]?.id || '');
      setSupportingComponents(recipe.supportingComponents || []);
      setLaborComponents(recipe.laborComponents || []);
      setTransportCostPerUnit(recipe.transportCostPerUnit);
      setTargetMarginPct(recipe.targetMarginPct);
      setNotes(recipe.notes || '');
    } else {
      const firstCat = categories[0];
      const defaultUpah = laborRates[0];
      setEditingRecipe(null);
      setCode(`RSP-${String(recipes.length + 1).padStart(2, '0')}`);
      setName('');
      setCategoryName(firstCat?.name || 'Kusen');
      setSubVariantName(firstCat?.subVariants?.[0] || '');
      setSellingUnit('m1');
      setThicknessCm(6);
      setWidthCm(15);
      setLengthCmPerSellingUnit(100);
      setWoodCoefficient(1);
      setWastePct(7);
      setModalWoodId(simWoodId || woodMaterials[0]?.id || '');
      setSupportingComponents([]);
      setLaborComponents(
        defaultUpah
          ? [
              {
                id: `lc-${Date.now()}`,
                materialRateId: defaultUpah.id,
                materialName: defaultUpah.name,
                group: 'upah_kerja',
                unit: defaultUpah.unit,
                qtyPerSellingUnit: 1,
                fallbackUnitPrice: defaultUpah.pricePerUnit,
              },
            ]
          : []
      );
      setTransportCostPerUnit(8500);
      setTargetMarginPct(30);
      setNotes('');
    }
    setIsModalOpen(true);
  };

  // Live preview calculation inside the Recipe Form Modal
  const modalPreview = useMemo(() => {
    const tempRecipe: HppRecipe = {
      id: editingRecipe?.id || 'preview',
      code,
      name,
      categoryName,
      subVariantName,
      sellingUnit,
      thicknessCm,
      widthCm,
      lengthCmPerSellingUnit,
      woodCoefficient,
      wastePct,
      defaultWoodMaterialId: modalWoodId,
      supportingComponents,
      laborComponents,
      transportCostPerUnit,
      targetMarginPct,
      notes,
    };
    return computeRecipeHPP(tempRecipe, rates, modalWoodId);
  }, [
    editingRecipe,
    code,
    name,
    categoryName,
    subVariantName,
    sellingUnit,
    thicknessCm,
    widthCm,
    lengthCmPerSellingUnit,
    woodCoefficient,
    wastePct,
    modalWoodId,
    supportingComponents,
    laborComponents,
    transportCostPerUnit,
    targetMarginPct,
    notes,
    rates,
  ]);

  const handleAddSupportingLine = () => {
    const first = supportingMaterials[0];
    if (!first) return;
    setSupportingComponents((prev) => [
      ...prev,
      {
        id: `sc-${Date.now()}-${prev.length}`,
        materialRateId: first.id,
        materialName: first.name,
        group: first.group,
        unit: first.unit,
        qtyPerSellingUnit: 1,
        fallbackUnitPrice: first.pricePerUnit,
      },
    ]);
  };

  const handleAddLaborLine = () => {
    const first = laborRates[0];
    if (!first) return;
    setLaborComponents((prev) => [
      ...prev,
      {
        id: `lc-${Date.now()}-${prev.length}`,
        materialRateId: first.id,
        materialName: first.name,
        group: 'upah_kerja',
        unit: first.unit,
        qtyPerSellingUnit: 1,
        fallbackUnitPrice: first.pricePerUnit,
      },
    ]);
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: HppRecipe = {
      id: editingRecipe ? editingRecipe.id : `rsp-${Date.now()}`,
      code: code.trim() || `RSP-${Date.now()}`,
      name: name.trim(),
      categoryName: categoryName.trim() || 'Kusen',
      subVariantName: subVariantName.trim(),
      sellingUnit,
      thicknessCm: Number(thicknessCm) || 0,
      widthCm: Number(widthCm) || 0,
      lengthCmPerSellingUnit: Number(lengthCmPerSellingUnit) || 100,
      woodCoefficient: Number(woodCoefficient) || 1,
      wastePct: Number(wastePct) || 0,
      defaultWoodMaterialId: modalWoodId || woodMaterials[0]?.id || '',
      supportingComponents,
      laborComponents,
      transportCostPerUnit: Number(transportCostPerUnit) || 0,
      targetMarginPct: Number(targetMarginPct) || 0,
      notes: notes.trim(),
    };

    if (editingRecipe) {
      await onUpdateRecipe(payload);
    } else {
      await onAddRecipe(payload);
    }
    setIsModalOpen(false);
  };

  const handleDeleteRecipe = async (id: string) => {
    await onDeleteRecipe(id);
    setConfirmDeleteId(null);
  };

  const modalBaseVolume = calculateWoodVolumePerSellingUnit(
    thicknessCm,
    widthCm,
    lengthCmPerSellingUnit,
    woodCoefficient,
    0
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header + Instant Wood Simulation Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Menu Master 3 · Konversi m³ ke Satuan Jual
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Form Resep HPP Otomatis
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Komposisi baku per 1 satuan jual (m¹, m², atau unit) dengan konversi kubikasi kayu otomatis + waste.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Resep HPP Baru</span>
          </button>
        </div>

        {/* Instant Simulation Control Bar */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Simulasi Instan Berdasarkan Jenis Kayu
              </div>
              <p className="text-xs text-slate-300">
                Ganti pilihan jenis kayu di kanan — seluruh HPP per m¹/m²/unit & Harga Jual langsung berubah seketika.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="min-w-[260px]">
              <label className="block text-[11px] text-slate-400 mb-1">
                Pilih Jenis Kayu Simulasi
              </label>
              <select
                value={activeSimWood?.id || ''}
                onChange={(e) => setSimWoodId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-sky-400"
              >
                {woodMaterials.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} — {formatIDR(w.pricePerUnit)}/m³
                  </option>
                ))}
              </select>
            </div>
            <div className="w-36">
              <label className="block text-[11px] text-slate-400 mb-1">
                Volume Simulasi (Qty)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={simQty}
                onChange={(e) => setSimQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm font-mono font-bold text-center focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({recipes.length})
          </button>
          {availableCategoryNames.map((catName) => (
            <button
              key={catName}
              type="button"
              onClick={() => setCategoryFilter(catName)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                categoryFilter.toLowerCase() === catName.toLowerCase()
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {catName}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode / nama resep..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Recipe Catalog Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1040px]">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                <th className="py-3.5 px-4">Kode</th>
                <th className="py-3.5 px-4">Resep Produk & Kategori</th>
                <th className="py-3.5 px-4">Profil & Konversi Kayu</th>
                <th className="py-3.5 px-4 text-right">Kayu ({activeSimWood?.name || '-'})</th>
                <th className="py-3.5 px-4 text-right">Pendukung & Upah</th>
                <th className="py-3.5 px-4 text-right">HPP / Satuan</th>
                <th className="py-3.5 px-4 text-center">Margin</th>
                <th className="py-3.5 px-4 text-right">Harga Jual (Bulat +10rb)</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRecipes.map((rec) => {
                const calc = computeRecipeHPP(rec, rates, activeSimWood?.id);
                const unitLabel = rec.sellingUnit === 'm2' ? 'm²' : rec.sellingUnit;
                const isConfirmDelete = confirmDeleteId === rec.id;

                return (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-blue-700">
                      {rec.code}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{rec.name}</div>
                      <div className="text-xs text-slate-500">
                        {rec.categoryName}
                        {rec.subVariantName ? ` · ${rec.subVariantName}` : ''}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-mono text-slate-800 font-semibold">
                        {rec.thicknessCm}×{rec.widthCm}×{rec.lengthCmPerSellingUnit} cm
                        {(rec.woodCoefficient || 1) !== 1 ? ` × ${rec.woodCoefficient}` : ''} · Waste{' '}
                        {rec.wastePct}%
                      </div>
                      <div className="font-mono text-blue-700">
                        {calc.woodVolumeM3PerUnit.toFixed(5)} m³ / {unitLabel}
                      </div>
                      {calc.recipeBaseUnits > 1 && (
                        <div className="font-mono text-[10px] text-slate-500">
                          Batch {calc.recipeBaseUnits} {unitLabel}: {calc.batchWoodVolumeM3.toFixed(5)} m³
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                      <div>
                        {formatIDR(calc.woodCostPerUnit)}
                        <span className="text-[11px] text-slate-400">/{unitLabel}</span>
                      </div>
                      {calc.recipeBaseUnits > 1 && simQty === 1 && (
                        <div className="text-[10px] text-slate-500">
                          Batch {calc.recipeBaseUnits}: {formatIDR(calc.batchWoodCost)}
                        </div>
                      )}
                      {simQty > 1 && (
                        <div className="text-[11px] text-slate-500">
                          ×{simQty}: {formatIDR(Math.round(calc.woodCostPerUnit * simQty))}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-600">
                      <div>Bhn: {formatIDR(calc.supportingCostPerUnit)}</div>
                      <div>Upah+Tr: {formatIDR(calc.laborCostPerUnit + calc.transportCostPerUnit)}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      <div>
                        {formatIDR(calc.hppPerUnit)}
                        <span className="text-[11px] font-normal text-slate-500">/{unitLabel}</span>
                      </div>
                      {calc.recipeBaseUnits > 1 && simQty === 1 && (
                        <div className="text-[10px] font-normal text-slate-500">
                          Batch {calc.recipeBaseUnits}: {formatIDR(calc.batchHppTotal)}
                        </div>
                      )}
                      {simQty > 1 && (
                        <div className="text-[11px] font-semibold text-slate-600">
                          ×{simQty}: {formatIDR(Math.round(calc.hppPerUnit * simQty))}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono tabular-nums text-xs font-semibold text-slate-700">
                      {rec.targetMarginPct}%
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-blue-700">
                      <div>
                        {formatIDR(calc.sellingPricePerUnit)}
                        <span className="text-[11px] font-normal text-slate-500">/{unitLabel}</span>
                      </div>
                      {calc.rawSellingPricePerUnit !== calc.sellingPricePerUnit && (
                        <div className="text-[10px] font-normal text-slate-400">
                          asli: {formatIDR(calc.rawSellingPricePerUnit)}
                        </div>
                      )}
                      {calc.recipeBaseUnits > 1 && simQty === 1 && (
                        <div className="text-[11px] font-bold text-emerald-700">
                          Batch {calc.recipeBaseUnits}: {formatIDR(calc.sellingPricePerUnit * calc.recipeBaseUnits)}
                        </div>
                      )}
                      {simQty > 1 && (
                        <div className="text-[11px] font-bold text-emerald-700">
                          ×{simQty}: {formatIDR(calc.sellingPricePerUnit * simQty)}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {isConfirmDelete ? (
                        <div className="flex items-center justify-end space-x-1 text-xs">
                          <button
                            type="button"
                            onClick={() => handleDeleteRecipe(rec.id)}
                            className="bg-rose-600 text-white px-2.5 py-1 rounded-lg font-semibold cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-slate-200 text-slate-700 px-2 py-1 rounded-lg cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(rec)}
                            className="p-2 text-slate-500 hover:text-blue-600 cursor-pointer"
                            title="Edit & Simulasi Resep"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer"
                            title="Hapus Resep"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredRecipes.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-400">
                    Belum ada resep pada kategori ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Resep HPP Otomatis Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-bold">
                  {editingRecipe ? `Edit Resep HPP: ${editingRecipe.name}` : 'Buat Resep HPP Otomatis'}
                </h3>
                <p className="text-xs text-slate-300">
                  Komposisi baku per 1 satuan jual — ganti jenis kayu di bawah untuk melihat simulasi HPP & Harga Jual seketika.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRecipe} className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/70">
              {/* Top Instant Wood Simulation Bar inside Modal */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="flex-1">
                    <label className="block text-[11px] text-sky-300 font-semibold mb-1">
                      Simulasi Instan: Pilih Jenis Kayu
                    </label>
                    <select
                      value={modalWoodId}
                      onChange={(e) => setModalWoodId(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-sky-400"
                    >
                      {woodMaterials.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({formatIDR(w.pricePerUnit)}/m³)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-full sm:w-32">
                    <label className="block text-[11px] text-sky-300 font-semibold mb-1">
                      Qty Simulasi ({sellingUnit === 'm2' ? 'm²' : sellingUnit})
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={modalSimQty}
                      onChange={(e) => setModalSimQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-center text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-6 text-right shrink-0">
                  <div>
                    <div className="text-[11px] text-slate-400">
                      HPP / {sellingUnit === 'm2' ? 'm²' : sellingUnit}
                    </div>
                    <div className="text-lg font-bold font-mono tabular-nums text-white">
                      {formatIDR(modalPreview.hppPerUnit)}
                    </div>
                    {modalPreview.recipeBaseUnits > 1 && modalSimQty === 1 && (
                      <div className="text-[11px] font-mono text-slate-300">
                        Batch {modalPreview.recipeBaseUnits}: {formatIDR(modalPreview.batchHppTotal)} ({modalPreview.batchWoodVolumeM3.toFixed(3)} m³)
                      </div>
                    )}
                    {modalSimQty > 1 && (
                      <div className="text-[11px] font-mono text-slate-300">
                        Total ×{modalSimQty}: {formatIDR(Math.round(modalPreview.hppPerUnit * modalSimQty))} ({(modalPreview.woodVolumeM3PerUnit * modalSimQty).toFixed(3)} m³)
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] text-sky-300">
                      Harga Jual (+{targetMarginPct}% · Bulat 10rb)
                    </div>
                    <div className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                      {formatIDR(modalPreview.sellingPricePerUnit)}
                    </div>
                    {modalPreview.rawSellingPricePerUnit !== modalPreview.sellingPricePerUnit && (
                      <div className="text-[10px] font-mono text-slate-400">
                        Asli: {formatIDR(modalPreview.rawSellingPricePerUnit)}/{sellingUnit === 'm2' ? 'm²' : sellingUnit}
                      </div>
                    )}
                    {modalPreview.recipeBaseUnits > 1 && modalSimQty === 1 && (
                      <div className="text-[11px] font-mono font-bold text-emerald-300">
                        Batch {modalPreview.recipeBaseUnits}: {formatIDR(modalPreview.sellingPricePerUnit * modalPreview.recipeBaseUnits)}
                      </div>
                    )}
                    {modalSimQty > 1 && (
                      <div className="text-[11px] font-mono font-bold text-emerald-300">
                        Total ×{modalSimQty}: {formatIDR(modalPreview.sellingPricePerUnit * modalSimQty)}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Identitas Resep */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Identitas & Satuan Jual Resep
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kode Resep
                    </label>
                    <input
                      type="text"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Resep Pekerjaan
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="cth: Kusen Standar (6x15)"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Satuan Jual
                    </label>
                    <select
                      value={sellingUnit}
                      onChange={(e) => {
                        const u = e.target.value as RecipeSellingUnit;
                        setSellingUnit(u);
                        if (u === 'm1' || u === 'm2') setLengthCmPerSellingUnit(100);
                      }}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white font-semibold focus:outline-none focus:border-blue-600"
                    >
                      <option value="m1">m1 (Meter Lari)</option>
                      <option value="m2">m² (Meter Persegi)</option>
                      <option value="unit">Unit (Pintu/Jendela/Trap)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori Pekerjaan (Master 2)
                    </label>
                    <select
                      value={categoryName}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        setCategoryName(nextCat);
                        const found = categories.find(
                          (c) => c.name.toLowerCase() === nextCat.toLowerCase()
                        );
                        setSubVariantName(found?.subVariants?.[0] || '');
                      }}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                    >
                      {availableCategoryNames.map((catN) => (
                        <option key={catN} value={catN}>
                          {catN}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sub-Varian Pekerjaan
                    </label>
                    {subVariantsForModalCategory.length > 0 ? (
                      <select
                        value={subVariantName}
                        onChange={(e) => setSubVariantName(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                      >
                        {subVariantsForModalCategory.map((sv) => (
                          <option key={sv} value={sv}>
                            {sv}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={subVariantName}
                        onChange={(e) => setSubVariantName(e.target.value)}
                        placeholder="Nama sub-varian..."
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* 1. Bahan Utama (Slot Kayu Dinamis + Rumus Konversi) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    1. Komposisi Kayu & Rumus Konversi Otomatis
                  </h4>
                  <span className="text-xs font-mono text-blue-700">
                    ({thicknessCm} × {widthCm} × {lengthCmPerSellingUnit} ÷ 1.000.000) × {woodCoefficient} × (1 + {wastePct}%) ={' '}
                    <strong>{modalPreview.batchWoodVolumeM3.toFixed(5)} m³</strong>
                    {modalPreview.recipeBaseUnits > 1 && (
                      <span className="text-slate-600 ml-1">
                        ({modalPreview.woodVolumeM3PerUnit.toFixed(5)} m³/{sellingUnit === 'm2' ? 'm²' : sellingUnit})
                      </span>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tebal Kayu (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={thicknessCm}
                      onChange={(e) => setThicknessCm(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Lebar Kayu (cm)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={widthCm}
                      onChange={(e) => setWidthCm(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Panjang Acuan (cm)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={lengthCmPerSellingUnit}
                      onChange={(e) => setLengthCmPerSellingUnit(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Koefisien Profil
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={woodCoefficient}
                      onChange={(e) => setWoodCoefficient(Number(e.target.value))}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      1 = 1 batang standar; isi 2 jika profil ganda
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Waste (%)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={wastePct}
                      onChange={(e) => setWastePct(Number(e.target.value))}
                      className="w-full border border-blue-300 bg-blue-50/40 rounded-xl px-3 py-2 text-sm font-mono font-bold text-blue-700 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1">
                  <span>
                    Kubikasi bersih: <strong className="font-mono">{modalBaseVolume.toFixed(5)} m³</strong> · Dengan waste {wastePct}%:{' '}
                    <strong className="font-mono text-slate-900">
                      {modalPreview.batchWoodVolumeM3.toFixed(5)} m³
                    </strong>
                    {modalPreview.recipeBaseUnits > 1 && (
                      <span className="font-mono text-blue-700 ml-1">
                        ({modalPreview.woodVolumeM3PerUnit.toFixed(5)} m³/{sellingUnit === 'm2' ? 'm²' : sellingUnit})
                      </span>
                    )}
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    Biaya Kayu: {formatIDR(modalPreview.woodCostPerUnit)}/{sellingUnit === 'm2' ? 'm²' : sellingUnit}
                    {modalPreview.recipeBaseUnits > 1 && modalSimQty === 1 && (
                      <span className="text-slate-500 ml-2 font-normal">
                        (Batch {modalPreview.recipeBaseUnits}: {formatIDR(modalPreview.batchWoodCost)})
                      </span>
                    )}
                    {modalSimQty > 1 && (
                      <span className="text-blue-700 ml-2">
                        (×{modalSimQty}: {formatIDR(Math.round(modalPreview.woodCostPerUnit * modalSimQty))})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* 2. Komponen Pendukung & Aksesoris */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      2. Komponen Pendukung & Aksesoris (per 1 {sellingUnit})
                    </h4>
                    <p className="text-xs text-slate-500">
                      Engsel, kunci, woodfiller, lem, amplas, thinner, sanding/PU.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSupportingLine}
                    className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    + Tambah Bahan
                  </button>
                </div>

                <div className="space-y-2">
                  {supportingComponents.map((line, idx) => {
                    const resolved = modalPreview.resolvedSupporting[idx];
                    return (
                      <div key={line.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                        <select
                          value={line.materialRateId}
                          onChange={(e) => {
                            const mat = supportingMaterials.find((m) => m.id === e.target.value);
                            if (!mat) return;
                            setSupportingComponents((prev) =>
                              prev.map((c, i) =>
                                i === idx
                                  ? {
                                      ...c,
                                      materialRateId: mat.id,
                                      materialName: mat.name,
                                      group: mat.group,
                                      unit: mat.unit,
                                      fallbackUnitPrice: mat.pricePerUnit,
                                    }
                                  : c
                              )
                            );
                          }}
                          className="col-span-6 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        >
                          {supportingMaterials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({formatIDR(m.pricePerUnit)}/{m.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={line.qtyPerSellingUnit}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setSupportingComponents((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, qtyPerSellingUnit: val } : c
                              )
                            );
                          }}
                          className="col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 font-mono text-center"
                          title="Koefisien pemakaian"
                        />
                        <span className="col-span-1 text-slate-500 font-mono">{line.unit}</span>
                        <span className="col-span-2 text-right font-mono font-semibold text-slate-800">
                          {formatIDR(resolved?.totalCost || 0)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSupportingComponents((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                  {supportingComponents.length === 0 && (
                    <p className="text-xs text-slate-400 italic">
                      Belum ada komponen pendukung. Klik &quot;+ Tambah Bahan&quot;.
                    </p>
                  )}
                </div>
              </div>

              {/* 3. Upah Fabrikasi & Finishing */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    3. Upah Fabrikasi & Finishing (per 1 {sellingUnit})
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddLaborLine}
                    className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    + Tambah Upah
                  </button>
                </div>

                <div className="space-y-2">
                  {laborComponents.map((line, idx) => {
                    const resolved = modalPreview.resolvedLabor[idx];
                    return (
                      <div key={line.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                        <select
                          value={line.materialRateId}
                          onChange={(e) => {
                            const mat = laborRates.find((m) => m.id === e.target.value);
                            if (!mat) return;
                            setLaborComponents((prev) =>
                              prev.map((c, i) =>
                                i === idx
                                  ? {
                                      ...c,
                                      materialRateId: mat.id,
                                      materialName: mat.name,
                                      unit: mat.unit,
                                      fallbackUnitPrice: mat.pricePerUnit,
                                    }
                                  : c
                              )
                            );
                          }}
                          className="col-span-6 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        >
                          {laborRates.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({formatIDR(m.pricePerUnit)}/{m.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.05"
                          min="0"
                          value={line.qtyPerSellingUnit}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setLaborComponents((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, qtyPerSellingUnit: val } : c
                              )
                            );
                          }}
                          className="col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 font-mono text-center"
                        />
                        <span className="col-span-1 text-slate-500 font-mono">{line.unit}</span>
                        <span className="col-span-2 text-right font-mono font-semibold text-slate-800">
                          {formatIDR(resolved?.totalCost || 0)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setLaborComponents((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4 & 5. Alokasi Transportasi & Target Margin */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    4. Alokasi Transportasi (Rp / {sellingUnit})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={transportCostPerUnit}
                    onChange={(e) => setTransportCostPerUnit(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono font-bold focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    5. Target Margin (%) — Default 30%
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="300"
                    value={targetMarginPct}
                    onChange={(e) => setTargetMarginPct(Number(e.target.value))}
                    className="w-full border border-blue-300 bg-blue-50/40 rounded-xl px-3 py-2 text-sm font-mono font-bold text-blue-700 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Resep
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Keterangan konstruksi..."
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-300 rounded-xl text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                >
                  {editingRecipe ? 'Simpan Perubahan Resep' : 'Simpan Resep HPP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
