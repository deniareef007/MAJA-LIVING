import { HppRecipe, MaterialRateItem, RecipeComponentLine } from '../types';

export interface RecipeCalculationResult {
  woodMaterial?: MaterialRateItem;
  woodPricePerM3: number;
  recipeBaseUnits: number; // Jumlah m1 / m2 yang direpresentasikan panjang & koefisien resep
  woodVolumeM3PerUnit: number; // m3 per 1 satuan jual (m1 / m2 / unit)
  woodCostPerUnit: number;
  supportingCostPerUnit: number;
  laborCostPerUnit: number;
  transportCostPerUnit: number;
  hppPerUnit: number;
  marginPct: number;
  rawSellingPricePerUnit: number;
  sellingPricePerUnit: number;
  batchWoodVolumeM3: number;
  batchWoodCost: number;
  batchSupportingCost: number;
  batchLaborCost: number;
  batchTransportCost: number;
  batchHppTotal: number;
  resolvedSupporting: Array<RecipeComponentLine & { liveUnitPrice: number; totalCost: number }>;
  resolvedLabor: Array<RecipeComponentLine & { liveUnitPrice: number; totalCost: number }>;
}

/**
 * Pembulatan ke atas ke kelipatan Rp 10.000 terdekat
 * Contoh: Rp 192.679 -> Rp 200.000
 */
export function roundUpToTenThousand(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.ceil(amount / 10000) * 10000;
}

/**
 * Rumus Otomatis Konversi Kayu:
 * Kubikasi (m3) per 1 satuan jual = (Tebal_cm * Lebar_cm * Panjang_cm / 1.000.000) * Koefisien * (1 + Waste%)
 * Contoh Kusen 6x15 (panjang 100cm = 1 m1) waste 7%:
 * (6 * 15 * 100 / 1_000_000) * 1 * 1.07 = 0.00963 m3 per m1.
 */
export function calculateWoodVolumePerSellingUnit(
  thicknessCm: number,
  widthCm: number,
  lengthCmPerSellingUnit: number,
  woodCoefficient = 1,
  wastePct = 0
): number {
  const t = Math.max(0, Number(thicknessCm) || 0);
  const w = Math.max(0, Number(widthCm) || 0);
  const len = Math.max(0, Number(lengthCmPerSellingUnit) || 0);
  const coeff = Math.max(0, Number(woodCoefficient) || 1);
  const waste = Math.max(0, Number(wastePct) || 0);

  return ((t * w * len) / 1_000_000) * coeff * (1 + waste / 100);
}

export function resolveMaterialRate(
  rates: MaterialRateItem[],
  idOrCode?: string,
  fallbackName?: string
): MaterialRateItem | undefined {
  if (!rates.length) return undefined;
  if (idOrCode) {
    const byId = rates.find((r) => r.id === idOrCode || r.code === idOrCode);
    if (byId) return byId;
  }
  if (fallbackName) {
    const norm = fallbackName.trim().toLowerCase();
    const exact = rates.find((r) => r.name.trim().toLowerCase() === norm);
    if (exact) return exact;
    const partial = rates.find(
      (r) =>
        r.name.trim().toLowerCase().includes(norm) ||
        norm.includes(r.name.trim().toLowerCase())
    );
    if (partial) return partial;
  }
  return undefined;
}

export function computeRecipeHPP(
  recipe: HppRecipe,
  rates: MaterialRateItem[],
  overrideWoodId?: string,
  overrideDimensions?: {
    thicknessCm?: number;
    widthCm?: number;
    lengthCmPerSellingUnit?: number;
    wastePct?: number;
    marginPct?: number;
  }
): RecipeCalculationResult {
  const woodList = rates.filter((r) => r.group === 'kayu_solid');
  const woodMaterial =
    resolveMaterialRate(woodList, overrideWoodId || recipe.defaultWoodMaterialId) ||
    woodList[0];

  const woodPricePerM3 = woodMaterial ? woodMaterial.pricePerUnit : 12000000;

  const thicknessCm = overrideDimensions?.thicknessCm ?? recipe.thicknessCm;
  const widthCm = overrideDimensions?.widthCm ?? recipe.widthCm;
  const lengthCm = overrideDimensions?.lengthCmPerSellingUnit ?? recipe.lengthCmPerSellingUnit;
  const wastePct = overrideDimensions?.wastePct ?? recipe.wastePct;
  const marginPct = overrideDimensions?.marginPct ?? recipe.targetMarginPct;
  const coeff = Math.max(0.01, Number(recipe.woodCoefficient) || 1);

  const recipeBaseUnits =
    recipe.sellingUnit === 'm1'
      ? Math.max(0.01, (Math.max(0, Number(lengthCm) || 0) / 100) * coeff)
      : recipe.sellingUnit === 'm2'
      ? Math.max(
          0.01,
          ((Math.max(0, Number(widthCm) || 0) * Math.max(0, Number(lengthCm) || 0)) / 10000) *
            coeff
        )
      : 1;

  const batchWoodVolumeM3 = calculateWoodVolumePerSellingUnit(
    thicknessCm,
    widthCm,
    lengthCm,
    coeff,
    wastePct
  );

  const batchWoodCost = Math.round(batchWoodVolumeM3 * woodPricePerM3);

  const resolvedSupporting = (recipe.supportingComponents || []).map((line) => {
    const live = resolveMaterialRate(rates, line.materialRateId, line.materialName);
    const liveUnitPrice = live ? live.pricePerUnit : line.fallbackUnitPrice;
    const totalCost = Math.round((Number(line.qtyPerSellingUnit) || 0) * liveUnitPrice);
    return { ...line, liveUnitPrice, totalCost };
  });

  const resolvedLabor = (recipe.laborComponents || []).map((line) => {
    const live = resolveMaterialRate(rates, line.materialRateId, line.materialName);
    const liveUnitPrice = live ? live.pricePerUnit : line.fallbackUnitPrice;
    const totalCost = Math.round((Number(line.qtyPerSellingUnit) || 0) * liveUnitPrice);
    return { ...line, liveUnitPrice, totalCost };
  });

  const batchSupportingCost = resolvedSupporting.reduce((s, c) => s + c.totalCost, 0);
  const batchLaborCost = resolvedLabor.reduce((s, c) => s + c.totalCost, 0);
  const batchTransportCost = Math.max(0, Number(recipe.transportCostPerUnit) || 0);
  const batchHppTotal =
    batchWoodCost + batchSupportingCost + batchLaborCost + batchTransportCost;

  // Normalisasi ke per 1 satuan jual (1 m1 / 1 m2 / 1 unit)
  const woodVolumeM3PerUnit = batchWoodVolumeM3 / recipeBaseUnits;
  const woodCostPerUnit = Math.round(batchWoodCost / recipeBaseUnits);
  const supportingCostPerUnit = Math.round(batchSupportingCost / recipeBaseUnits);
  const laborCostPerUnit = Math.round(batchLaborCost / recipeBaseUnits);
  const transportCostPerUnit = Math.round(batchTransportCost / recipeBaseUnits);
  const hppPerUnit = Math.round(batchHppTotal / recipeBaseUnits);

  const rawSellingPricePerUnit = Math.round(hppPerUnit * (1 + Math.max(0, marginPct) / 100));
  const sellingPricePerUnit = roundUpToTenThousand(rawSellingPricePerUnit);

  return {
    woodMaterial,
    woodPricePerM3,
    recipeBaseUnits,
    woodVolumeM3PerUnit,
    woodCostPerUnit,
    supportingCostPerUnit,
    laborCostPerUnit,
    transportCostPerUnit,
    hppPerUnit,
    marginPct,
    rawSellingPricePerUnit,
    sellingPricePerUnit,
    batchWoodVolumeM3,
    batchWoodCost,
    batchSupportingCost,
    batchLaborCost,
    batchTransportCost,
    batchHppTotal,
    resolvedSupporting,
    resolvedLabor,
  };
}
