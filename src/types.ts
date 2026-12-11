export type ProjectStage =
  | 'hpp_penawaran'
  | 'dp_belanja'
  | 'produksi'
  | 'instalasi_adendum'
  | 'pelunasan_tutup_buku';

export type TechnicalDataSource = 'Gambar Kerja Klien' | 'Hasil Survei Lapangan';

export type ProjectRequestType =
  | 'Kusen & Pintu'
  | 'Interior'
  | 'Paket Lengkap'
  | 'Kusen'
  | 'Jendela';

export type MaterialRateGroup =
  | 'kayu_solid'
  | 'upah_kerja'
  | 'finishing'
  | 'aksesoris'
  | 'transportasi';

export type MaterialRateUnit =
  | 'm3'
  | 'm1'
  | 'm2'
  | 'unit'
  | 'set'
  | 'pcs'
  | 'liter'
  | 'kg'
  | 'lembar'
  | 'kaleng'
  | 'trip';

export interface MaterialRateItem {
  id: string;
  code: string;
  name: string;
  group: MaterialRateGroup;
  unit: MaterialRateUnit;
  pricePerUnit: number;
  notes: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  subVariants?: string[];
}

export type RecipeSellingUnit = 'm1' | 'm2' | 'unit';

export interface RecipeComponentLine {
  id: string;
  materialRateId: string;
  materialName: string;
  group: MaterialRateGroup;
  unit: string;
  qtyPerSellingUnit: number;
  fallbackUnitPrice: number;
}

export interface HppRecipe {
  id: string;
  code: string;
  name: string;
  categoryName: string;
  subVariantName: string;
  sellingUnit: RecipeSellingUnit;
  thicknessCm: number;
  widthCm: number;
  lengthCmPerSellingUnit: number;
  woodCoefficient: number;
  wastePct: number;
  defaultWoodMaterialId: string;
  supportingComponents: RecipeComponentLine[];
  laborComponents: RecipeComponentLine[];
  transportCostPerUnit: number;
  targetMarginPct: number;
  notes: string;
}

export type EmployeeDepartment =
  | 'Workshop'
  | 'Lapangan & Pemasangan'
  | 'Desain & Estimasi'
  | 'Keuangan & Admin';

export type EmployeeStatus = 'Aktif' | 'Cuti' | 'Nonaktif';

export interface Employee {
  id: string;
  code: string;
  name: string;
  position: string;
  department: EmployeeDepartment;
  phone: string;
  email: string;
  dailyWage: number;
  status: EmployeeStatus;
  joinDate: string;
  notes: string;
}

export interface MasterProduct {
  id: string;
  name: string;
  category: string;
  code: string;
  defaultThickness: number; // in cm
  defaultWidth: number; // in cm
  defaultLength: number; // in cm
  lengthUnit?: 'cm';
  rawMaterialCostPerM3: number; // HPP per m3
  overheadPercentage?: number;
  marginPercentage?: number;
  unit: 'm1' | 'm2' | 'm3' | 'unit' | 'set';
  description: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Kayu Log/Balok' | 'Kayu Olahan' | 'Aksesoris & Besi' | 'Kaca' | 'Finishing & Cat';
  unit: 'm3' | 'm1' | 'pcs' | 'liter' | 'lembar';
  stock: number;
  minStock: number;
  buyPrice: number; // per unit
  supplier: string;
}

export interface ProjectLineItem {
  id: string;
  drawingCode: string; // P1, P2, PJ1, J1, TT-01
  categoryName?: string; // Kategori Pekerjaan (Kusen, Pintu, Jendela, dst.)
  recipeId?: string;
  recipeName?: string;
  woodMaterialId?: string;
  woodMaterialName?: string;
  sellingUnit?: RecipeSellingUnit;
  itemName: string;
  masterProductId?: string;
  masterProductName?: string;
  specification: string; // Jenis Kayu / Spek Bahan
  widthCm: number;
  heightLengthCm: number;
  thicknessCm: number;
  wastePct?: number;
  qty: number;
  totalSellingUnits?: number; // Total m1 / m2 / unit
  woodVolumeM3PerUnit?: number; // Kubikasi per 1 satuan jual
  totalWoodM3?: number; // Total kubikasi m3 baris ini
  supportingCostPerUnit?: number;
  laborCostPerUnit?: number;
  transportCostPerUnit?: number;
  locationArea: string; // Lt. 1 / Lt. 2 / Area
  rawMaterialCostPerM3: number;
  overheadPct: number;
  unitHPP: number;
  marginPct: number;
  rawSellingPricePerUnitRate?: number; // Harga jual asli per m1/m2/unit sebelum pembulatan
  sellingPricePerUnitRate?: number; // Harga jual per m1/m2/unit dibulatkan ke atas kelipatan 10.000
  unitSellingPrice: number;
  subtotalPrice: number;
}

export interface ProjectBOMItem {
  id: string;
  materialId?: string;
  itemName: string;
  category: string;
  thicknessCm: number;
  widthCm: number;
  lengthM: number;
  quantity: number;
  unit: string;
  volumeM3: number;
  unitPrice: number;
  totalPrice: number;
}

export interface RABItem {
  id: string;
  description: string;
  volume: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface TermynPayment {
  id: string;
  termName: string;
  percentage: number;
  amount: number;
  dueDate: string;
  status: 'Lunas' | 'Belum Lunas' | 'Jatuh Tempo';
  paidDate?: string;
  paymentMethod?: string;
  notes?: string;
}

export interface DailyReport {
  id: string;
  projectId: string;
  date: string;
  author: string;
  activityDescription: string;
  workerCount: number;
  progressPercentage: number;
  challenges?: string;
  photoUrl?: string;
  aiSummary?: string;
}

export interface Project {
  id: string;
  code: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  projectTitle: string;
  location: string;
  currentStage: ProjectStage;
  startDate: string;
  deadlineDate: string;

  // Stage 1: Identitas & Data Teknis + Itemisasi
  requestNotes: string;
  requestType: ProjectRequestType;
  technicalDataSource?: TechnicalDataSource;
  lineItems?: ProjectLineItem[];

  // HPP Calculation
  bomItems: ProjectBOMItem[];
  directLaborCost: number;
  overheadCost: number;
  calculatedHPP: number;
  targetMarginPct: number;

  // RAB & Penawaran
  rabItems: RABItem[];
  subtotalRAB: number;
  taxAmount: number;
  discountAmount: number;
  finalRABTotal: number;
  quotationNumber: string;
  quotationDate: string;
  quotationStatus: 'Draft' | 'Terkirim' | 'Disetujui' | 'Ditolak';

  // Stage 2: DP Masuk & Belanja Bahan
  purchaseOrderStatus: 'Belum Belanja' | 'Sebagian' | 'Selesai Belanja';
  purchasedMaterials: {
    materialName: string;
    qty: number;
    unit: string;
    cost: number;
    date: string;
  }[];

  // Stage 3: Produksi Workshop
  fabricationStatus: 'Antrean' | 'Proses Potong & Serut' | 'Perakitan' | 'Finishing' | 'Selesai Fabrikasi';
  fabricationProgress: number;
  supervisorName: string;

  // Stage 4: Instalasi & Adendum
  installationStatus: 'Belum Jadwal' | 'Jadwal Survey' | 'Proses Pemasangan di Lokasi' | 'Selesai & Serah Terima';
  installationDate?: string;
  installationNotes?: string;
  adendumNotes?: string;
  adendumAmount?: number;

  // Stage 5: Pelunasan & Tutup Buku
  termyns: TermynPayment[];
  arStatus: 'Lunas' | 'Sebagian' | 'Belum Bayar';
  totalAR: number;
  paidAR: number;
  finalNetProfit?: number;

  createdAt: string;
}
