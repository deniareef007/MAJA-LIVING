export type ProjectStage = 
  | 'permintaan' 
  | 'hpp' 
  | 'rab_penawaran' 
  | 'belanja' 
  | 'fabrikasi' 
  | 'pemasangan' 
  | 'piutang';

export interface MasterProduct {
  id: string;
  name: string;
  category: 'Kusen' | 'Jendela' | 'Pintu' | 'Interior' | 'Wall Moulding';
  code: string;
  // Conversion attributes
  defaultThickness: number; // in cm
  defaultWidth: number; // in cm
  defaultLength: number; // in meter
  rawMaterialCostPerM3: number; // HPP per m3
  overheadPercentage: number; // %
  marginPercentage: number; // %
  unit: 'm1' | 'm2' | 'unit' | 'set';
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

export interface ProjectBOMItem {
  id: string;
  materialId?: string;
  itemName: string;
  category: string;
  // Dimensions for cubic calculation
  thicknessCm: number;
  widthCm: number;
  lengthM: number;
  quantity: number;
  unit: string; // 'm1', 'm3', 'pcs', etc.
  volumeM3: number; // thickness * width * length * qty / 10000
  unitPrice: number; // per m3 or per unit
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
  termName: string; // e.g. "DP 30%", "Termyn 1 (30%)", "Pelunasan (40%)"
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
  
  // Stage 1: Permintaan
  requestNotes: string;
  requestType: 'Kusen' | 'Jendela' | 'Interior' | 'Paket Lengkap';
  
  // Stage 2: HPP Calculation
  bomItems: ProjectBOMItem[];
  directLaborCost: number;
  overheadCost: number;
  calculatedHPP: number;
  targetMarginPct: number;
  
  // Stage 3: RAB & Penawaran
  rabItems: RABItem[];
  subtotalRAB: number;
  taxAmount: number;
  discountAmount: number;
  finalRABTotal: number;
  quotationNumber: string;
  quotationDate: string;
  quotationStatus: 'Draft' | 'Terkirim' | 'Disetujui' | 'Ditolak';
  
  // Stage 4: Belanja Bahan
  purchaseOrderStatus: 'Belum Belanja' | 'Sebagian' | 'Selesai Belanja';
  purchasedMaterials: {
    materialName: string;
    qty: number;
    unit: string;
    cost: number;
    date: string;
  }[];
  
  // Stage 5: Fabrikasi
  fabricationStatus: 'Antrean' | 'Proses Potong & Serut' | 'Perakitan' | 'Finishing' | 'Selesai Fabrikasi';
  fabricationProgress: number; // 0 - 100
  supervisorName: string;
  
  // Stage 6: Pemasangan
  installationStatus: 'Belum Jadwal' | 'Jadwal Survey' | 'Proses Pemasangan di Lokasi' | 'Selesai & Serah Terima';
  installationDate?: string;
  installationNotes?: string;
  
  // Stage 7: Piutang (AR Control)
  termyns: TermynPayment[];
  arStatus: 'Lunas' | 'Sebagian' | 'Belum Bayar';
  totalAR: number;
  paidAR: number;

  createdAt: string;
}
