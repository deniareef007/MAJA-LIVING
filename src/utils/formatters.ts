export const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calculateCubicMeters = (
  thicknessCm: number,
  widthCm: number,
  lengthM: number,
  quantity: number
): number => {
  // Formula: (Tebal cm * Lebar cm * Panjang m * Qty) / 10.000
  return (thicknessCm * widthCm * lengthM * quantity) / 10000;
};

export const calculateLinearMeterPrice = (
  volumeM3: number,
  hppPerM3: number,
  overheadPct: number,
  marginPct: number,
  totalLinearMeters: number
): { hppTotal: number; sellingTotal: number; pricePerM1: number } => {
  const baseCost = volumeM3 * hppPerM3;
  const overheadCost = baseCost * (overheadPct / 100);
  const hppTotal = baseCost + overheadCost;
  const marginAmount = hppTotal * (marginPct / 100);
  const sellingTotal = hppTotal + marginAmount;
  
  const pricePerM1 = totalLinearMeters > 0 ? sellingTotal / totalLinearMeters : 0;

  return {
    hppTotal,
    sellingTotal,
    pricePerM1,
  };
};

export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
};
