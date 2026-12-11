import React, { useMemo, useState } from 'react';
import {
  Employee,
  HppRecipe,
  InventoryItem,
  MaterialRateItem,
  ProductCategory,
  Project,
  ProjectBOMItem,
  ProjectLineItem,
  ProjectRequestType,
  RABItem,
  RecipeSellingUnit,
  TechnicalDataSource,
} from '../types';
import { formatIDR } from '../utils/formatters';
import {
  calculateWoodVolumePerSellingUnit,
  computeRecipeHPP,
  resolveMaterialRate,
  roundUpToTenThousand,
} from '../utils/hppCalculator';
import {
  AlertCircle,
  FileText,
  Layers,
  Loader2,
  Package,
  Plus,
  Printer,
  Ruler,
  Save,
  Trash2,
  X,
} from 'lucide-react';

interface NewProjectFormModalProps {
  isOpen: boolean;
  suggestedCode: string;
  recipes: HppRecipe[];
  materialRates: MaterialRateItem[];
  categories: ProductCategory[];
  inventory: InventoryItem[];
  employees?: Employee[];
  onClose: () => void;
  onSaveProject: (project: Project, action: 'draft' | 'print') => Promise<void>;
}

const recalculateLineItem = (
  item: ProjectLineItem,
  recipes: HppRecipe[],
  rates: MaterialRateItem[]
): ProjectLineItem => {
  const recipe = recipes.find((r) => r.id === item.recipeId);
  const woodList = rates.filter((r) => r.group === 'kayu_solid');
  const woodMat =
    resolveMaterialRate(woodList, item.woodMaterialId, item.woodMaterialName) ||
    woodList[0];

  const sellingUnit: RecipeSellingUnit =
    item.sellingUnit || recipe?.sellingUnit || 'm1';

  const t = Math.max(0, Number(item.thicknessCm) || 0);
  const w = Math.max(0, Number(item.widthCm) || 0);
  const len = Math.max(0, Number(item.heightLengthCm) || 0);
  const qty = Math.max(1, Number(item.qty) || 1);
  const wastePct = Number(item.wastePct ?? recipe?.wastePct ?? 7);
  const coeff = 1;
  const woodPricePerM3 = woodMat ? woodMat.pricePerUnit : item.rawMaterialCostPerM3 || 12000000;

  let unitsPerItem = 1;
  let woodVolPerUnitItem = 0;

  if (sellingUnit === 'm1') {
    unitsPerItem = len / 100;
    woodVolPerUnitItem = calculateWoodVolumePerSellingUnit(t, w, len, coeff, wastePct);
  } else if (sellingUnit === 'm2') {
    unitsPerItem = (w * len) / 10000;
    woodVolPerUnitItem = calculateWoodVolumePerSellingUnit(t, w, len, coeff, wastePct);
  } else {
    unitsPerItem = 1;
    woodVolPerUnitItem = calculateWoodVolumePerSellingUnit(t, w, len, coeff, wastePct);
  }

  let supportingPerSellingUnit = item.supportingCostPerUnit || 0;
  let laborPerSellingUnit = item.laborCostPerUnit || 0;
  let transportPerSellingUnit = item.transportCostPerUnit || 0;

  if (recipe) {
    const recCalc = computeRecipeHPP(recipe, rates, woodMat?.id);
    supportingPerSellingUnit = recCalc.supportingCostPerUnit;
    laborPerSellingUnit = recCalc.laborCostPerUnit;
    transportPerSellingUnit = recCalc.transportCostPerUnit;
  }

  const woodCostPerItem = Math.round(woodVolPerUnitItem * woodPricePerM3);
  const otherCostPerItem = Math.round(
    (supportingPerSellingUnit + laborPerSellingUnit + transportPerSellingUnit) *
      (sellingUnit === 'unit' ? 1 : unitsPerItem)
  );

  const unitHPP = woodCostPerItem + otherCostPerItem;
  const marginPct = Number(item.marginPct) || 0;
  const activeScale = sellingUnit === 'unit' ? 1 : Math.max(0.0001, unitsPerItem);
  const hppPerSellingUnit = unitHPP / activeScale;
  const rawSellingPricePerUnitRate = Math.round(hppPerSellingUnit * (1 + marginPct / 100));
  const sellingPricePerUnitRate = roundUpToTenThousand(rawSellingPricePerUnitRate);
  const unitSellingPrice = Math.round(sellingPricePerUnitRate * activeScale);
  const subtotalPrice = Math.round(sellingPricePerUnitRate * activeScale * qty);

  return {
    ...item,
    sellingUnit,
    woodMaterialId: woodMat?.id || item.woodMaterialId,
    woodMaterialName: woodMat?.name || item.woodMaterialName,
    specification: woodMat ? woodMat.name : item.specification,
    rawMaterialCostPerM3: woodPricePerM3,
    wastePct,
    qty,
    totalSellingUnits: Number((unitsPerItem * qty).toFixed(2)),
    woodVolumeM3PerUnit: woodVolPerUnitItem,
    totalWoodM3: woodVolPerUnitItem * qty,
    supportingCostPerUnit: supportingPerSellingUnit,
    laborCostPerUnit: laborPerSellingUnit,
    transportCostPerUnit: transportPerSellingUnit,
    unitHPP,
    rawSellingPricePerUnitRate,
    sellingPricePerUnitRate,
    unitSellingPrice,
    subtotalPrice,
  };
};

const createLineItemFromRecipe = (
  index: number,
  recipe: HppRecipe | undefined,
  rates: MaterialRateItem[],
  categories: ProductCategory[]
): ProjectLineItem => {
  const woodList = rates.filter((r) => r.group === 'kayu_solid');
  const defaultWood =
    resolveMaterialRate(woodList, recipe?.defaultWoodMaterialId) || woodList[0];

  const base: ProjectLineItem = {
    id: `li-${Date.now()}-${index}`,
    drawingCode: `P${index + 1}`,
    categoryName: recipe?.categoryName || categories[0]?.name || 'Kusen',
    recipeId: recipe?.id,
    recipeName: recipe?.name || 'Custom Item',
    woodMaterialId: defaultWood?.id,
    woodMaterialName: defaultWood?.name || 'Jati Jabar KW 3',
    sellingUnit: recipe?.sellingUnit || 'm1',
    itemName: recipe ? recipe.name : 'Pekerjaan Custom',
    specification: defaultWood?.name || 'Jati Jabar KW 3',
    thicknessCm: recipe ? recipe.thicknessCm : 6,
    widthCm: recipe ? recipe.widthCm : 15,
    heightLengthCm: recipe ? recipe.lengthCmPerSellingUnit : 100,
    wastePct: recipe ? recipe.wastePct : 7,
    qty: 1,
    locationArea: 'Lt. 1',
    rawMaterialCostPerM3: defaultWood?.pricePerUnit ?? 12000000,
    overheadPct: 0,
    unitHPP: 0,
    marginPct: recipe ? recipe.targetMarginPct : 30,
    unitSellingPrice: 0,
    subtotalPrice: 0,
  };

  return recalculateLineItem(base, recipe ? [recipe] : [], rates);
};

export const NewProjectFormModal: React.FC<NewProjectFormModalProps> = ({
  isOpen,
  suggestedCode,
  recipes,
  materialRates,
  categories,
  inventory,
  employees = [],
  onClose,
  onSaveProject,
}) => {
  const woodMaterials = useMemo(
    () => materialRates.filter((r) => r.group === 'kayu_solid'),
    [materialRates]
  );

  const [code, setCode] = useState<string>(suggestedCode);
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [requestType, setRequestType] = useState<ProjectRequestType>('Kusen & Pintu');
  const [technicalDataSource, setTechnicalDataSource] =
    useState<TechnicalDataSource>('Gambar Kerja Klien');
  const [deadlineDate, setDeadlineDate] = useState<string>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [requestNotes, setRequestNotes] = useState<string>('');
  const [includePPN, setIncludePPN] = useState<boolean>(false);
  const [lineItems, setLineItems] = useState<ProjectLineItem[]>(() => [
    createLineItemFromRecipe(0, recipes[0], materialRates, categories),
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const categoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    recipes.forEach((r) => {
      if (r.categoryName && !names.some((n) => n.toLowerCase() === r.categoryName.toLowerCase())) {
        names.push(r.categoryName);
      }
    });
    return names.length ? names : ['Kusen', 'Pintu', 'Jendela'];
  }, [categories, recipes]);

  // Live HPP, Profit, Grand Total & Global Wood/Batang/Lembar Summary
  const summary = useMemo(() => {
    const totalHPP = lineItems.reduce((sum, it) => sum + it.unitHPP * it.qty, 0);
    const totalLaborCost = lineItems.reduce((sum, it) => {
      const unitScale =
        it.sellingUnit === 'm1'
          ? it.heightLengthCm / 100
          : it.sellingUnit === 'm2'
          ? (it.widthCm * it.heightLengthCm) / 10000
          : 1;
      return sum + (it.laborCostPerUnit || 0) * unitScale * it.qty;
    }, 0);

    const subtotalRAB = lineItems.reduce((sum, it) => sum + it.subtotalPrice, 0);
    const taxAmount = includePPN ? Math.round(subtotalRAB * 0.11) : 0;
    const grandTotal = subtotalRAB + taxAmount;
    const grossProfitRp = subtotalRAB - totalHPP;
    const grossProfitPct = subtotalRAB > 0 ? (grossProfitRp / subtotalRAB) * 100 : 0;

    let totalWoodM3 = 0;
    let totalBatang = 0;
    let totalSheets = 0;
    let totalHardwarePcs = 0;

    const woodBySpecies = new Map<
      string,
      { name: string; m3: number; batang: number; pricePerM3: number }
    >();

    lineItems.forEach((it) => {
      const m3 = it.totalWoodM3 || 0;
      totalWoodM3 += m3;

      // Standar panjang batang bahan baku = 4 meter (400 cm)
      const batangPerBaris =
        it.sellingUnit === 'm1'
          ? Math.ceil(((it.totalSellingUnits || 0) * (1 + (it.wastePct || 0) / 100)) / 4)
          : it.thicknessCm > 0 && it.widthCm > 0
          ? Math.ceil(m3 / ((it.thicknessCm * it.widthCm * 400) / 1000000))
          : 0;
      totalBatang += batangPerBaris;

      const spKey = it.woodMaterialName || it.specification || 'Kayu Solid';
      const prevSp = woodBySpecies.get(spKey);
      if (prevSp) {
        prevSp.m3 += m3;
        prevSp.batang += batangPerBaris;
      } else {
        woodBySpecies.set(spKey, {
          name: spKey,
          m3,
          batang: batangPerBaris,
          pricePerM3: it.rawMaterialCostPerM3 || 0,
        });
      }

      const rec = recipes.find((r) => r.id === it.recipeId);
      if (rec) {
        const scale =
          it.sellingUnit === 'm1'
            ? (it.heightLengthCm / 100) * it.qty
            : it.sellingUnit === 'm2'
            ? ((it.widthCm * it.heightLengthCm) / 10000) * it.qty
            : it.qty;

        rec.supportingComponents.forEach((sc) => {
          if (sc.unit === 'lembar' && sc.group === 'aksesoris') {
            totalSheets += sc.qtyPerSellingUnit * scale;
          } else if (sc.group === 'aksesoris') {
            totalHardwarePcs += sc.qtyPerSellingUnit * scale;
          }
        });
      }
    });

    const stockWoodM3 = inventory
      .filter((inv) => inv.unit === 'm3')
      .reduce((s, inv) => s + inv.stock, 0);
    const stockSheets = inventory
      .filter((inv) => inv.unit === 'lembar')
      .reduce((s, inv) => s + inv.stock, 0);
    const stockHardwarePcs = inventory
      .filter((inv) => inv.category === 'Aksesoris & Besi')
      .reduce((s, inv) => s + inv.stock, 0);

    return {
      totalHPP,
      totalLaborCost: Math.round(totalLaborCost),
      subtotalRAB,
      taxAmount,
      grandTotal,
      grossProfitRp,
      grossProfitPct,
      totalWoodM3,
      totalBatang,
      totalSheets: Math.ceil(totalSheets),
      totalHardwarePcs: Math.ceil(totalHardwarePcs),
      stockWoodM3,
      stockSheets,
      stockHardwarePcs,
      netBuyWoodM3: Math.max(0, totalWoodM3 - stockWoodM3),
      netBuySheets: Math.max(0, Math.ceil(totalSheets) - stockSheets),
      netBuyHardwarePcs: Math.max(0, Math.ceil(totalHardwarePcs) - stockHardwarePcs),
      woodBySpecies: Array.from(woodBySpecies.values()),
    };
  }, [lineItems, includePPN, inventory, recipes]);

  if (!isOpen) return null;

  const handleAddLineItem = () => {
    const nextIdx = lineItems.length;
    setLineItems((prev) => [
      ...prev,
      createLineItemFromRecipe(nextIdx, recipes[0], materialRates, categories),
    ]);
  };

  const handleRemoveLineItem = (id: string) => {
    if (lineItems.length <= 1) return;
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateRowField = (id: string, patch: Partial<ProjectLineItem>) => {
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return recalculateLineItem({ ...item, ...patch }, recipes, materialRates);
      })
    );
  };

  const handleCategoryChange = (rowId: string, nextCategory: string) => {
    const matchingRecipes = recipes.filter(
      (r) => r.categoryName.toLowerCase() === nextCategory.toLowerCase()
    );
    const firstRec = matchingRecipes[0];
    if (firstRec) {
      handleRecipeChange(rowId, firstRec.id, nextCategory);
    } else {
      updateRowField(rowId, {
        categoryName: nextCategory,
        recipeId: undefined,
        recipeName: undefined,
      });
    }
  };

  const handleRecipeChange = (
    rowId: string,
    recipeId: string,
    explicitCategory?: string
  ) => {
    const rec = recipes.find((r) => r.id === recipeId);
    if (!rec) {
      updateRowField(rowId, {
        categoryName: explicitCategory,
        recipeId: undefined,
        recipeName: undefined,
      });
      return;
    }
    const defaultWood =
      resolveMaterialRate(woodMaterials, rec.defaultWoodMaterialId) || woodMaterials[0];

    updateRowField(rowId, {
      categoryName: explicitCategory || rec.categoryName,
      recipeId: rec.id,
      recipeName: rec.name,
      sellingUnit: rec.sellingUnit,
      itemName: rec.name,
      thicknessCm: rec.thicknessCm,
      widthCm: rec.widthCm,
      heightLengthCm: rec.lengthCmPerSellingUnit,
      wastePct: rec.wastePct,
      marginPct: rec.targetMarginPct,
      woodMaterialId: defaultWood?.id,
      woodMaterialName: defaultWood?.name,
    });
  };

  const handleWoodChange = (rowId: string, woodId: string) => {
    const wood = woodMaterials.find((w) => w.id === woodId);
    if (!wood) return;
    updateRowField(rowId, {
      woodMaterialId: wood.id,
      woodMaterialName: wood.name,
      specification: wood.name,
      rawMaterialCostPerM3: wood.pricePerUnit,
    });
  };

  const handleSubmit = async (action: 'draft' | 'print') => {
    setFormError(null);
    if (!clientName.trim()) {
      setFormError('Nama Klien wajib diisi.');
      return;
    }
    if (!location.trim()) {
      setFormError('Alamat / Lokasi Proyek wajib diisi.');
      return;
    }
    if (lineItems.length === 0) {
      setFormError('Minimal masukkan 1 rincian item pekerjaan.');
      return;
    }

    setIsSubmitting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const cleanCode = code.trim() || suggestedCode;
      const resolvedTitle = projectTitle.trim() || `${requestType} - ${clientName.trim()}`;

      const bomItems: ProjectBOMItem[] = lineItems.slice(0, 50).map((it, idx) => {
        const m3 = it.totalWoodM3 || 0;
        return {
          id: `bom-${Date.now()}-${idx}`,
          materialId: it.woodMaterialId,
          itemName: `[${it.drawingCode}] ${it.itemName} · ${it.woodMaterialName || it.specification}`,
          category: 'Kayu Solid',
          thicknessCm: it.thicknessCm,
          widthCm: it.widthCm,
          lengthM: Number((it.heightLengthCm / 100).toFixed(2)),
          quantity: it.qty,
          unit: it.sellingUnit || 'unit',
          volumeM3: Number(m3.toFixed(4)),
          unitPrice: it.rawMaterialCostPerM3,
          totalPrice: Math.round(m3 * it.rawMaterialCostPerM3),
        };
      });

      const rabItems: RABItem[] = lineItems.map((it) => ({
        id: `rab-${it.id}`,
        description: `[${it.drawingCode}] ${it.itemName} · ${it.specification} (${it.thicknessCm}×${it.widthCm}×${it.heightLengthCm} cm) - ${it.locationArea}`,
        volume: it.totalSellingUnits || it.qty,
        unit: it.sellingUnit || 'unit',
        unitPrice:
          it.sellingPricePerUnitRate ??
          (it.totalSellingUnits && it.totalSellingUnits > 0
            ? Math.round(it.subtotalPrice / it.totalSellingUnits)
            : it.unitSellingPrice),
        totalPrice: it.subtotalPrice,
        notes: it.locationArea,
      }));

      const weightedMargin =
        summary.totalHPP > 0
          ? Number((((summary.subtotalRAB - summary.totalHPP) / summary.totalHPP) * 100).toFixed(1))
          : 30;

      const dpAmount = Math.round(summary.grandTotal * 0.3);
      const finalAmount = Math.max(0, summary.grandTotal - dpAmount);
      const activeSupervisor =
        employees.find((e) => e.status === 'Aktif')?.name || 'Pak Made Suardana';

      const newProject: Project = {
        id: `proj-${Date.now()}`,
        code: cleanCode,
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim() || '-',
        clientEmail: clientEmail.trim() || '-',
        projectTitle: resolvedTitle,
        location: location.trim(),
        currentStage: 'hpp_penawaran',
        startDate: today,
        deadlineDate: deadlineDate || today,
        requestNotes:
          requestNotes.trim() ||
          `Sumber data teknis: ${technicalDataSource}. Total ${lineItems.length} baris item (${summary.totalWoodM3.toFixed(3)} m³ kayu).`,
        requestType,
        technicalDataSource,
        lineItems,
        bomItems,
        directLaborCost: summary.totalLaborCost,
        overheadCost: 0,
        calculatedHPP: summary.totalHPP,
        targetMarginPct: Math.max(0, Math.min(500, weightedMargin)),
        rabItems,
        subtotalRAB: summary.subtotalRAB,
        taxAmount: summary.taxAmount,
        discountAmount: 0,
        finalRABTotal: summary.grandTotal,
        quotationNumber: `QTN/MAJA/${cleanCode}`,
        quotationDate: today,
        quotationStatus: action === 'print' ? 'Terkirim' : 'Draft',
        purchaseOrderStatus: 'Belum Belanja',
        purchasedMaterials: [],
        fabricationStatus: 'Antrean',
        fabricationProgress: 0,
        supervisorName: activeSupervisor,
        installationStatus:
          technicalDataSource === 'Gambar Kerja Klien' ? 'Jadwal Survey' : 'Belum Jadwal',
        adendumNotes: '',
        adendumAmount: 0,
        termyns: [
          {
            id: `t-1-${Date.now()}`,
            termName: 'DP 30%',
            percentage: 30,
            amount: dpAmount,
            dueDate: today,
            status: 'Belum Lunas',
          },
          {
            id: `t-2-${Date.now()}`,
            termName: 'Pelunasan (70%)',
            percentage: 70,
            amount: finalAmount,
            dueDate: deadlineDate || today,
            status: 'Belum Lunas',
          },
        ],
        arStatus: 'Belum Bayar',
        totalAR: summary.grandTotal,
        paidAR: 0,
        createdAt: today,
      };

      await onSaveProject(newProject, action);
    } catch (err) {
      console.error('Failed to save new project:', err);
      setFormError('Gagal menyimpan proyek ke database. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-[1400px] max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-md">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-bold truncate">
                  Input Proyek Baru & Kalkulator Resep HPP/RAB
                </h2>
                <span className="text-sky-300 font-mono text-xs font-bold shrink-0">
                  · {code}
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                Pilih Kategori Pekerjaan → Resep Produk → Jenis Kayu → Ukuran (T × L) & Qty. Total m¹/m², HPP & kebutuhan m³ terhitung otomatis.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable 1-Screen Form Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/70">
          {formError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* BAGIAN A — IDENTITAS PROYEK */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                A. Identitas Proyek & Sumber Data Teknis
              </h3>
              <span className="text-xs text-slate-400 font-mono">Format ID: 026.xx</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Proyek (Auto)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-blue-50/60 border border-blue-200 rounded-xl px-3 py-2 text-sm font-mono font-bold text-blue-800 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Klien <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="cth: Bapak Hendra / Studio Ruang"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  No. WhatsApp Klien
                </label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis Pekerjaan
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as ProjectRequestType)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-blue-600 bg-white"
                >
                  <option value="Kusen & Pintu">Kusen & Pintu</option>
                  <option value="Interior">Interior</option>
                  <option value="Paket Lengkap">Paket Lengkap</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama / Judul Proyek (Opsional)
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="cth: Pengadaan Kusen Pintu & Trap Tangga Villa Canggu"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat / Lokasi Proyek <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="cth: Jl. Kemang Raya No. 18, Jakarta Selatan"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sumber Data Teknis
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['Gambar Kerja Klien', 'Hasil Survei Lapangan'] as TechnicalDataSource[]).map(
                    (source) => {
                      const active = technicalDataSource === source;
                      return (
                        <label
                          key={source}
                          className={`flex items-start space-x-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                            active
                              ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600'
                              : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="technicalDataSource"
                            checked={active}
                            onChange={() => setTechnicalDataSource(source)}
                            className="mt-0.5 accent-blue-600"
                          />
                          <div className="text-xs">
                            <span className="font-bold text-slate-900 block">{source}</span>
                            <span className="text-slate-500">
                              {source === 'Gambar Kerja Klien'
                                ? 'Otomatis menambahkan klausul penyesuaian ukuran lapangan pada cetak penawaran.'
                                : 'Ukuran sudah terverifikasi final oleh tim survei workshop.'}
                            </span>
                          </div>
                        </label>
                      );
                    }
                  )}
                </div>

                {technicalDataSource === 'Gambar Kerja Klien' && (
                  <div className="mt-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-xs text-amber-800 flex items-center space-x-2">
                    <Ruler className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Klausul <strong>Penyesuaian Ukuran Lapangan</strong> akan otomatis dicetak di Surat Penawaran.
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Target Selesai
                  </label>
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Khusus Pekerjaan
                  </label>
                  <input
                    type="text"
                    value={requestNotes}
                    onChange={(e) => setRequestNotes(e.target.value)}
                    placeholder="Catatan finishing atau request khusus..."
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* BAGIAN B — TABEL INPUT RINCIAN ITEM PROYEK */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  B. Rincian Item Pekerjaan (Kategori → Resep → Jenis Kayu → Ukuran)
                </h3>
                <p className="text-xs text-slate-500">
                  Isi Kode Gambar (`P1, P2, J1, TT-01`), pilih Kategori, Resep Produk, Jenis Kayu, lalu isi Ukuran (`T × L × P cm`) dan Qty.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddLineItem}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-sm cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Item (P1, P2, dst.)</span>
              </button>
            </div>

            <div className="space-y-3">
              {lineItems.map((item, idx) => {
                const recipesForCat = recipes.filter(
                  (r) =>
                    !item.categoryName ||
                    r.categoryName.toLowerCase() === item.categoryName.toLowerCase()
                );
                const unitBadge =
                  item.sellingUnit === 'm2' ? 'm²' : item.sellingUnit || 'unit';
                const unitsPerItem =
                  item.sellingUnit === 'm1'
                    ? Math.max(0.01, item.heightLengthCm / 100)
                    : item.sellingUnit === 'm2'
                    ? Math.max(0.01, (item.widthCm * item.heightLengthCm) / 10000)
                    : 1;
                const showPerMeterRate =
                  item.sellingUnit === 'm1' || item.sellingUnit === 'm2';
                const ratePerSellingUnit =
                  item.sellingPricePerUnitRate ??
                  Math.round(item.unitSellingPrice / unitsPerItem);
                const noSpinClass =
                  '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none';

                return (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl bg-slate-50/50 p-3.5 space-y-3 hover:border-blue-300 transition-colors"
                  >
                    {/* Baris 1: Identitas & Spesifikasi */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start">
                      <div className="md:col-span-1">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Kode ({idx + 1})
                        </label>
                        <input
                          type="text"
                          value={item.drawingCode}
                          onChange={(e) =>
                            updateRowField(item.id, { drawingCode: e.target.value })
                          }
                          placeholder="P1"
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-mono font-bold text-blue-700 bg-white focus:outline-none focus:border-blue-600"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Kategori Pekerjaan
                        </label>
                        <select
                          value={item.categoryName || ''}
                          onChange={(e) => handleCategoryChange(item.id, e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs bg-white text-slate-800 font-medium focus:outline-none focus:border-blue-600"
                        >
                          {categoryNames.map((catName) => (
                            <option key={catName} value={catName}>
                              {catName}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Resep Produk & Nama Item
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          <select
                            value={item.recipeId || ''}
                            onChange={(e) => handleRecipeChange(item.id, e.target.value)}
                            className="w-full border border-blue-300 rounded-lg px-2.5 py-2 text-xs bg-white text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                          >
                            <option value="">-- Pilih Resep --</option>
                            {(recipesForCat.length > 0 ? recipesForCat : recipes).map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name} ({r.sellingUnit})
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={item.itemName}
                            onChange={(e) =>
                              updateRowField(item.id, { itemName: e.target.value })
                            }
                            placeholder="Nama item..."
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs bg-white text-slate-800 focus:outline-none focus:border-blue-600"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Jenis Kayu
                        </label>
                        <select
                          value={item.woodMaterialId || ''}
                          onChange={(e) => handleWoodChange(item.id, e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs bg-white text-slate-800 font-medium focus:outline-none focus:border-blue-600"
                        >
                          {woodMaterials.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                        <div className="mt-1 text-[11px] font-mono text-slate-500">
                          {formatIDR(item.rawMaterialCostPerM3)}/m³
                          {showPerMeterRate && (
                            <span className="text-blue-700 font-semibold ml-1.5">
                              · Kayu:{' '}
                              {formatIDR(
                                Math.round(
                                  ((item.woodVolumeM3PerUnit || 0) * item.rawMaterialCostPerM3) /
                                    unitsPerItem
                                )
                              )}
                              /{unitBadge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="md:col-span-2 flex items-end gap-1.5">
                        <div className="flex-1">
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Lokasi
                          </label>
                          <input
                            type="text"
                            value={item.locationArea}
                            onChange={(e) =>
                              updateRowField(item.id, { locationArea: e.target.value })
                            }
                            placeholder="Lt. 1"
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs bg-white focus:outline-none focus:border-blue-600"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={lineItems.length <= 1}
                          onClick={() => handleRemoveLineItem(item.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer shrink-0"
                          title="Hapus baris"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Baris 2: Dimensi Tetap (Angka Lega Terlihat Penuh) & Hasil Kalkulasi */}
                    <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
                      {/* Input Dimensi, Qty & Margin dengan ukuran tetap agar semua digit terbaca */}
                      <div className="flex flex-wrap items-end gap-2.5">
                        <div className="w-20">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                            Tebal (cm)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={item.thicknessCm}
                            onChange={(e) =>
                              updateRowField(item.id, { thicknessCm: Number(e.target.value) })
                            }
                            className={`w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-center text-slate-900 focus:outline-none focus:border-blue-600 ${noSpinClass}`}
                          />
                        </div>

                        <div className="w-20">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                            Lebar (cm)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={item.widthCm}
                            onChange={(e) =>
                              updateRowField(item.id, { widthCm: Number(e.target.value) })
                            }
                            className={`w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-center text-slate-900 focus:outline-none focus:border-blue-600 ${noSpinClass}`}
                          />
                        </div>

                        <div className="w-28">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                            Panjang/Tinggi (cm)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={item.heightLengthCm}
                            onChange={(e) =>
                              updateRowField(item.id, {
                                heightLengthCm: Number(e.target.value),
                              })
                            }
                            className={`w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-center text-slate-900 focus:outline-none focus:border-blue-600 ${noSpinClass}`}
                          />
                        </div>

                        <div className="w-24">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                            Qty (Unit)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={item.qty}
                            onChange={(e) =>
                              updateRowField(item.id, {
                                qty: Math.max(1, Number(e.target.value)),
                              })
                            }
                            className={`w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-center text-slate-900 focus:outline-none focus:border-blue-600 ${noSpinClass}`}
                          />
                        </div>

                        <div className="w-24">
                          <label className="block text-[10px] font-semibold text-blue-700 mb-1">
                            Margin (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="300"
                            value={item.marginPct}
                            onChange={(e) =>
                              updateRowField(item.id, { marginPct: Number(e.target.value) })
                            }
                            className={`w-full border border-blue-300 bg-blue-50/50 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-center text-blue-700 focus:outline-none focus:border-blue-600 ${noSpinClass}`}
                          />
                        </div>
                      </div>

                      {/* Ringkasan Angka Terlihat Penuh */}
                      <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-right ml-auto">
                        <div>
                          <div className="text-[10px] font-semibold text-slate-500">
                            Total Volume & Kayu
                          </div>
                          <div className="text-xs font-mono font-bold text-slate-900 tabular-nums">
                            {item.totalSellingUnits ?? item.qty} {unitBadge}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {(item.totalWoodM3 || 0).toFixed(4)} m³
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] font-semibold text-slate-500">
                            HPP Satuan
                          </div>
                          <div className="text-xs font-mono font-bold text-slate-800 tabular-nums">
                            {formatIDR(Math.round(item.unitHPP / unitsPerItem))}/{unitBadge}
                          </div>
                          {showPerMeterRate && (
                            <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                              item: {formatIDR(item.unitHPP)}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="text-[10px] font-semibold text-blue-700">
                            Harga / {unitBadge} (Bulat 10rb)
                          </div>
                          <div className="text-sm font-mono font-extrabold text-blue-700 tabular-nums">
                            {formatIDR(ratePerSellingUnit)}/{unitBadge}
                          </div>
                          {item.rawSellingPricePerUnitRate !== undefined &&
                            item.rawSellingPricePerUnitRate !== item.sellingPricePerUnitRate && (
                              <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                                asli: {formatIDR(item.rawSellingPricePerUnitRate)}
                              </div>
                            )}
                        </div>

                        {showPerMeterRate && (
                          <div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              Harga / Unit ({unitsPerItem.toFixed(2)} {unitBadge})
                            </div>
                            <div className="text-xs font-mono font-semibold text-slate-800 tabular-nums">
                              {formatIDR(item.unitSellingPrice)}
                            </div>
                          </div>
                        )}

                        <div className="pl-3 border-l border-slate-200">
                          <div className="text-[10px] font-semibold text-slate-500">
                            Subtotal Penawaran
                          </div>
                          <div className="text-base font-mono font-extrabold text-blue-700 tabular-nums">
                            {formatIDR(item.subtotalPrice)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BAGIAN C — RINGKASAN OTOMATIS & PREVIEW KEBUTUHAN BAHAN */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Material Requirement Preview */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>C1. Akumulasi Kebutuhan Bahan Baku & Batang/Lembar Workshop</span>
                </h3>
                <span className="text-xs text-slate-500">
                  {summary.woodBySpecies.length} jenis kayu
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-semibold text-slate-500">
                    Total Kubikasi Kayu
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                    {summary.totalWoodM3.toFixed(4)} m³
                  </div>
                  <div className="text-xs font-mono text-blue-700 font-semibold">
                    ≈ {summary.totalBatang} batang (pjg 4m)
                  </div>
                  <div className="text-[11px] font-semibold flex justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-600">Stok: {summary.stockWoodM3.toFixed(2)} m³</span>
                    <span
                      className={`font-mono ${
                        summary.netBuyWoodM3 > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {summary.netBuyWoodM3 > 0
                        ? `Beli ${summary.netBuyWoodM3.toFixed(3)} m³`
                        : 'Cukup'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-semibold text-slate-500">
                    Skin / Teakwood / Lembar
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                    {summary.totalSheets} lembar
                  </div>
                  <div className="text-xs text-slate-500 flex justify-between">
                    <span>Stok Gudang:</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {summary.stockSheets} lembar
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold flex justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-600">Perlu Belanja:</span>
                    <span
                      className={`font-mono ${
                        summary.netBuySheets > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {summary.netBuySheets > 0 ? `${summary.netBuySheets} lbr` : 'Cukup'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-semibold text-slate-500">
                    Aksesoris & Hardware
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                    {summary.totalHardwarePcs} pcs/set
                  </div>
                  <div className="text-xs text-slate-500 flex justify-between">
                    <span>Stok Gudang:</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {summary.stockHardwarePcs} pcs
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold flex justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-600">Perlu Belanja:</span>
                    <span
                      className={`font-mono ${
                        summary.netBuyHardwarePcs > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {summary.netBuyHardwarePcs > 0
                        ? `${summary.netBuyHardwarePcs} pcs`
                        : 'Cukup'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Per-species wood breakdown */}
              {summary.woodBySpecies.length > 0 && (
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-600">
                    Rincian Pembelian per Jenis Kayu:
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {summary.woodBySpecies.map((sp) => (
                      <div key={sp.name} className="py-1.5 flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{sp.name}</span>
                        <span className="font-mono tabular-nums text-slate-700">
                          {sp.m3.toFixed(4)} m³ · ≈ {sp.batang} btg (4m) ·{' '}
                          <strong className="text-slate-900">
                            {formatIDR(Math.round(sp.m3 * sp.pricePerM3))}
                          </strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Financial Summary */}
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-5 shadow-md space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h3 className="text-sm font-bold">C2. Ringkasan HPP & Penawaran</h3>
                <label className="flex items-center space-x-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includePPN}
                    onChange={(e) => setIncludePPN(e.target.checked)}
                    className="rounded accent-sky-400"
                  />
                  <span>PPN 11%</span>
                </label>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Total Estimasi HPP (Kayu + Pendukung + Upah)</span>
                  <span className="font-mono tabular-nums font-semibold text-white text-sm">
                    {formatIDR(summary.totalHPP)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Porsi Upah Fabrikasi & Finishing</span>
                  <span className="font-mono tabular-nums">{formatIDR(summary.totalLaborCost)}</span>
                </div>

                <div className="flex items-center justify-between text-emerald-300">
                  <span>Estimasi Gross Profit</span>
                  <span className="font-mono tabular-nums font-bold text-sm">
                    {formatIDR(summary.grossProfitRp)} ({summary.grossProfitPct.toFixed(1)}%)
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span>Subtotal Penawaran</span>
                  <span className="font-mono tabular-nums">{formatIDR(summary.subtotalRAB)}</span>
                </div>

                {includePPN && (
                  <div className="flex items-center justify-between text-slate-300">
                    <span>PPN (11%)</span>
                    <span className="font-mono tabular-nums">{formatIDR(summary.taxAmount)}</span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-white/15 flex items-center justify-between">
                  <span className="text-sm font-bold text-sky-300">Grand Total Penawaran</span>
                  <span className="text-xl font-extrabold font-mono tabular-nums text-white">
                    {formatIDR(summary.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="bg-white border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <Package className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Proyek baru akan masuk ke tahap{' '}
              <strong className="text-slate-800">01 HPP & Penawaran</strong>.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit('draft')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Simpan sebagai Draft</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit('print')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              <span>Simpan & Cetak Penawaran</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
