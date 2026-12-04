import { MasterProduct, InventoryItem, Project, DailyReport } from '../types';

export const initialMasterProducts: MasterProduct[] = [
  {
    id: 'mp-1',
    name: 'Kusen Pintu Utama Kayu Jati Perhutani Grade A',
    category: 'Kusen',
    code: 'KSN-JTI-01',
    defaultThickness: 6,
    defaultWidth: 15,
    defaultLength: 2.4,
    rawMaterialCostPerM3: 14500000,
    overheadPercentage: 15,
    marginPercentage: 35,
    unit: 'm1',
    description: 'Kusen pintu tunggal / ganda bahan kayu jati TPK perhutani oven kering anti rayap.'
  },
  {
    id: 'mp-2',
    name: 'Jendela Kaca Mati & Casement Kayu Merbau',
    category: 'Jendela',
    code: 'JND-MRB-02',
    defaultThickness: 5,
    defaultWidth: 12,
    defaultLength: 1.5,
    rawMaterialCostPerM3: 12000000,
    overheadPercentage: 15,
    marginPercentage: 30,
    unit: 'm1',
    description: 'Jendela minimalis dengan kayu merbau Papua kuat tahan cuaca luar ruangan.'
  },
  {
    id: 'mp-3',
    name: 'Panel Wall Moulding Classic Duco',
    category: 'Wall Moulding',
    code: 'MBL-DUC-03',
    defaultThickness: 2,
    defaultWidth: 8,
    defaultLength: 2.4,
    rawMaterialCostPerM3: 8500000,
    overheadPercentage: 12,
    marginPercentage: 40,
    unit: 'm1',
    description: 'Wall moulding dinding ruang tamu finishing cat duco putih semi-gloss.'
  },
  {
    id: 'mp-4',
    name: 'Kitchen Set HPL Minimalist Modern',
    category: 'Interior',
    code: 'KIT-HPL-04',
    defaultThickness: 1.8,
    defaultWidth: 60,
    defaultLength: 1.0,
    rawMaterialCostPerM3: 6500000,
    overheadPercentage: 20,
    marginPercentage: 45,
    unit: 'm1',
    description: 'Kabinet atas dan bawah multiplek meranti finishing HPL Taco & edging PVC.'
  }
];

export const initialInventoryItems: InventoryItem[] = [
  {
    id: 'inv-1',
    name: 'Balok Kayu Jati Perhutani Grade A (Oven)',
    category: 'Kayu Log/Balok',
    unit: 'm3',
    stock: 12.5,
    minStock: 3.0,
    buyPrice: 14500000,
    supplier: 'Perhutani TPK Cepu'
  },
  {
    id: 'inv-2',
    name: 'Balok Kayu Merbau Papua',
    category: 'Kayu Log/Balok',
    unit: 'm3',
    stock: 8.0,
    minStock: 2.0,
    buyPrice: 12000000,
    supplier: 'CV Rimba Papua Jaya'
  },
  {
    id: 'inv-3',
    name: 'Multiplek / Plywood 18mm Meranti',
    category: 'Kayu Olahan',
    unit: 'lembar',
    stock: 85,
    minStock: 20,
    buyPrice: 245000,
    supplier: 'Toko Kayu Lancar Jaya'
  },
  {
    id: 'inv-4',
    name: 'Cat Duco White Semi-Gloss (KanSA / Nippon)',
    category: 'Finishing & Cat',
    unit: 'liter',
    stock: 45,
    minStock: 10,
    buyPrice: 125000,
    supplier: 'Depo Cat Utama'
  },
  {
    id: 'inv-5',
    name: 'Kaca Tempered 8mm Clear',
    category: 'Kaca',
    unit: 'm1',
    stock: 30,
    minStock: 10,
    buyPrice: 350000,
    supplier: 'Asahimas Glass Partner'
  },
  {
    id: 'inv-6',
    name: 'Engsel & Rel laci slow motion Blum',
    category: 'Aksesoris & Besi',
    unit: 'pcs',
    stock: 120,
    minStock: 30,
    buyPrice: 85000,
    supplier: 'Depo Hardwareindo'
  }
];

export const initialProjects: Project[] = [
  {
    id: 'proj-1',
    code: 'ML-2026-001',
    clientName: 'Bapak Dr. Hendra Wijaya',
    clientPhone: '081234567890',
    clientEmail: 'hendra.wijaya@gmail.com',
    projectTitle: 'Kusen Pintu & Jendela Villa Jimbaran',
    location: 'Jl. Uluwatu Raya No. 88, Jimbaran, Bali',
    currentStage: 'fabrikasi',
    startDate: '2026-11-10',
    deadlineDate: '2026-12-25',
    requestNotes: 'Kebutuhan kusen pintu utama double door dan jendela kaca mati dengan kayu Jati TPK untuk villa mewah.',
    requestType: 'Kusen',
    bomItems: [
      {
        id: 'bom-1',
        itemName: 'Balok Jati Kusen Pintu Utama',
        category: 'Kayu Log/Balok',
        thicknessCm: 6,
        widthCm: 15,
        lengthM: 2.4,
        quantity: 12,
        unit: 'm1',
        volumeM3: 0.2592,
        unitPrice: 14500000,
        totalPrice: 3758400
      },
      {
        id: 'bom-2',
        itemName: 'Balok Jati Jendela Casement',
        category: 'Kayu Log/Balok',
        thicknessCm: 5,
        widthCm: 12,
        lengthM: 1.5,
        quantity: 20,
        unit: 'm1',
        volumeM3: 0.18,
        unitPrice: 14500000,
        totalPrice: 2610000
      }
    ],
    directLaborCost: 4500000,
    overheadCost: 1500000,
    calculatedHPP: 12368400,
    targetMarginPct: 35,
    rabItems: [
      {
        id: 'rab-1',
        description: 'Pengadaan & Pembuatan Kusen Pintu Utama Jati TPK',
        volume: 24,
        unit: 'm1',
        unitPrice: 750000,
        totalPrice: 18000000
      },
      {
        id: 'rab-2',
        description: 'Pengadaan & Pembuatan Jendela Kayu Jati',
        volume: 30,
        unit: 'm1',
        unitPrice: 550000,
        totalPrice: 16500000
      }
    ],
    subtotalRAB: 34500000,
    taxAmount: 3795000,
    discountAmount: 1000000,
    finalRABTotal: 37295000,
    quotationNumber: 'QTN/MAJA/2026/XI/001',
    quotationDate: '2026-11-05',
    quotationStatus: 'Disetujui',
    purchaseOrderStatus: 'Selesai Belanja',
    purchasedMaterials: [
      { materialName: 'Balok Kayu Jati TPK Grade A', qty: 0.5, unit: 'm3', cost: 7250000, date: '2026-11-12' },
      { materialName: 'Cat Finishing Melamic Propan', qty: 5, unit: 'liter', cost: 625000, date: '2026-11-15' }
    ],
    fabricationStatus: 'Perakitan',
    fabricationProgress: 65,
    supervisorName: 'Pak Made Suardana',
    installationStatus: 'Belum Jadwal',
    termyns: [
      { id: 't-1', termName: 'DP 30%', percentage: 30, amount: 11188500, dueDate: '2026-11-12', status: 'Lunas', paidDate: '2026-11-12', paymentMethod: 'Transfer BCA' },
      { id: 't-2', termName: 'Termyn 1 (40%)', percentage: 40, amount: 14918000, dueDate: '2026-12-05', status: 'Belum Lunas' },
      { id: 't-3', termName: 'Pelunasan (30%)', percentage: 30, amount: 11188500, dueDate: '2026-12-28', status: 'Belum Lunas' }
    ],
    arStatus: 'Sebagian',
    totalAR: 37295000,
    paidAR: 11188500,
    createdAt: '2026-11-01'
  },
  {
    id: 'proj-2',
    code: 'ML-2026-002',
    clientName: 'Ibu Sarah Puspita',
    clientPhone: '081899887766',
    clientEmail: 'sarah.puspita@yahoo.com',
    projectTitle: 'Interior Wall Moulding & Kitchen Set Menteng',
    location: 'Jl. Teuku Cik Ditiro No. 14, Menteng, Jakarta Pusat',
    currentStage: 'rab_penawaran',
    startDate: '2026-12-10',
    deadlineDate: '2027-01-30',
    requestNotes: 'Pemasangan wall moulding klasik di ruang tamu & ruang keluarga serta kitchen set modern HPL.',
    requestType: 'Interior',
    bomItems: [
      {
        id: 'bom-201',
        itemName: 'Multiplek 18mm untuk Kitchen Set',
        category: 'Kayu Olahan',
        thicknessCm: 1.8,
        widthCm: 60,
        lengthM: 2.4,
        quantity: 15,
        unit: 'lembar',
        volumeM3: 0.3888,
        unitPrice: 6500000,
        totalPrice: 2527200
      }
    ],
    directLaborCost: 6000000,
    overheadCost: 2000000,
    calculatedHPP: 10527200,
    targetMarginPct: 40,
    rabItems: [
      {
        id: 'rab-201',
        description: 'Wall Moulding Ruang Tamu & Keluarga Classic Duco',
        volume: 45,
        unit: 'm1',
        unitPrice: 450000,
        totalPrice: 20250000
      },
      {
        id: 'rab-202',
        description: 'Kitchen Set Top Table Granit & HPL Taco',
        volume: 6,
        unit: 'm1',
        unitPrice: 3200000,
        totalPrice: 19200000
      }
    ],
    subtotalRAB: 39450000,
    taxAmount: 4339500,
    discountAmount: 0,
    finalRABTotal: 43789500,
    quotationNumber: 'QTN/MAJA/2026/XII/002',
    quotationDate: '2026-12-02',
    quotationStatus: 'Terkirim',
    purchaseOrderStatus: 'Belum Belanja',
    purchasedMaterials: [],
    fabricationStatus: 'Antrean',
    fabricationProgress: 0,
    supervisorName: 'Pak Joko Santoso',
    installationStatus: 'Belum Jadwal',
    termyns: [
      { id: 't-201', termName: 'DP 30%', percentage: 30, amount: 13136850, dueDate: '2026-12-10', status: 'Belum Lunas' },
      { id: 't-202', termName: 'Pelunasan (70%)', percentage: 70, amount: 30652650, dueDate: '2027-01-30', status: 'Belum Lunas' }
    ],
    arStatus: 'Belum Bayar',
    totalAR: 43789500,
    paidAR: 0,
    createdAt: '2026-11-28'
  },
  {
    id: 'proj-3',
    code: 'ML-2026-003',
    clientName: 'PT Graha Megah Mandiri',
    clientPhone: '0215557899',
    clientEmail: 'project@grahamegah.co.id',
    projectTitle: 'Pengadaan Kusen Pintu Proyek Ruko BSD',
    location: 'Ruko Savia Park Blok B2 No. 12, BSD City, Tangerang',
    currentStage: 'piutang',
    startDate: '2026-10-01',
    deadlineDate: '2026-11-30',
    requestNotes: 'Pengadaan seluruh kusen pintu utama dan pintu kamar untuk 5 unit ruko 3 lantai.',
    requestType: 'Kusen',
    bomItems: [
      {
        id: 'bom-301',
        itemName: 'Balok Kayu Merbau Proyek Ruko',
        category: 'Kayu Log/Balok',
        thicknessCm: 6,
        widthCm: 14,
        lengthM: 2.4,
        quantity: 30,
        unit: 'm1',
        volumeM3: 0.6048,
        unitPrice: 12000000,
        totalPrice: 7257600
      }
    ],
    directLaborCost: 8000000,
    overheadCost: 3000000,
    calculatedHPP: 18257600,
    targetMarginPct: 30,
    rabItems: [
      {
        id: 'rab-301',
        description: 'Kusen Pintu Utama & Kamar Kayu Merbau (15 Unit Ruko)',
        volume: 75,
        unit: 'm1',
        unitPrice: 480000,
        totalPrice: 36000000
      }
    ],
    subtotalRAB: 36000000,
    taxAmount: 3960000,
    discountAmount: 1500000,
    finalRABTotal: 38460000,
    quotationNumber: 'QTN/MAJA/2026/X/003',
    quotationDate: '2026-09-25',
    quotationStatus: 'Disetujui',
    purchaseOrderStatus: 'Selesai Belanja',
    purchasedMaterials: [
      { materialName: 'Balok Kayu Merbau', qty: 0.8, unit: 'm3', cost: 9600000, date: '2026-10-05' }
    ],
    fabricationStatus: 'Selesai Fabrikasi',
    fabricationProgress: 100,
    supervisorName: 'Pak Budi Hartono',
    installationStatus: 'Selesai & Serah Terima',
    installationDate: '2026-11-25',
    installationNotes: 'Pemasangan selesai dan telah di-check oleh pengawas proyek.',
    termyns: [
      { id: 't-301', termName: 'DP 30%', percentage: 30, amount: 11538000, dueDate: '2026-10-05', status: 'Lunas', paidDate: '2026-10-06', paymentMethod: 'Transfer Mandiri' },
      { id: 't-302', termName: 'Termyn 1 (40%)', percentage: 40, amount: 15384000, dueDate: '2026-11-05', status: 'Lunas', paidDate: '2026-11-08', paymentMethod: 'Transfer Mandiri' },
      { id: 't-303', termName: 'Pelunasan (30%)', percentage: 30, amount: 11538000, dueDate: '2026-12-01', status: 'Belum Lunas' }
    ],
    arStatus: 'Sebagian',
    totalAR: 38460000,
    paidAR: 26922000,
    createdAt: '2026-09-20'
  },
  {
    id: 'proj-4',
    code: 'ML-2026-004',
    clientName: 'Arsitek Studio Ruang Karya',
    clientPhone: '081122334455',
    clientEmail: 'procurement@ruangkarya.id',
    projectTitle: 'Kusen & Pintu Minimalis Rumah Kemang',
    location: 'Jl. Kemang Timur No. 21, Jakarta Selatan',
    currentStage: 'permintaan',
    startDate: '2026-12-05',
    deadlineDate: '2027-01-20',
    requestNotes: 'Permintaan survey ukuran 14 unit kusen pintu kamar tidur dan 8 unit jendela casement kayu kamper samarinda oven.',
    requestType: 'Paket Lengkap',
    bomItems: [],
    directLaborCost: 5000000,
    overheadCost: 1500000,
    calculatedHPP: 6500000,
    targetMarginPct: 35,
    rabItems: [],
    subtotalRAB: 28500000,
    taxAmount: 3135000,
    discountAmount: 0,
    finalRABTotal: 31635000,
    quotationNumber: 'QTN/MAJA/2026/XII/004',
    quotationDate: '2026-12-03',
    quotationStatus: 'Draft',
    purchaseOrderStatus: 'Belum Belanja',
    purchasedMaterials: [],
    fabricationStatus: 'Antrean',
    fabricationProgress: 0,
    supervisorName: 'Pak Made Suardana',
    installationStatus: 'Jadwal Survey',
    termyns: [
      { id: 't-401', termName: 'DP 30%', percentage: 30, amount: 9490500, dueDate: '2026-12-12', status: 'Belum Lunas' },
      { id: 't-402', termName: 'Pelunasan (70%)', percentage: 70, amount: 22144500, dueDate: '2027-01-20', status: 'Belum Lunas' }
    ],
    arStatus: 'Belum Bayar',
    totalAR: 31635000,
    paidAR: 0,
    createdAt: '2026-12-03'
  },
  {
    id: 'proj-5',
    code: 'ML-2026-005',
    clientName: 'Ibu Melati Kusuma',
    clientPhone: '081377665544',
    clientEmail: 'melati.kusuma@gmail.com',
    projectTitle: 'Pantry & Backdrop TV Apartemen Sudirman',
    location: 'Apartemen Casa Domaine Tower 1, Jakarta Pusat',
    currentStage: 'belanja',
    startDate: '2026-11-22',
    deadlineDate: '2026-12-30',
    requestNotes: 'Pembuatan backdrop TV panel kisi-kisi kayu dan pantry set HPL motif marmer.',
    requestType: 'Interior',
    bomItems: [
      {
        id: 'bom-501',
        itemName: 'Multiplek 18mm & Kisi-Kisi Kayu',
        category: 'Kayu Olahan',
        thicknessCm: 1.8,
        widthCm: 60,
        lengthM: 2.4,
        quantity: 12,
        unit: 'lembar',
        volumeM3: 0.311,
        unitPrice: 6500000,
        totalPrice: 2021500
      }
    ],
    directLaborCost: 4200000,
    overheadCost: 1200000,
    calculatedHPP: 7421500,
    targetMarginPct: 40,
    rabItems: [
      {
        id: 'rab-501',
        description: 'Backdrop TV Kisi-Kisi & Kabinet Bawah HPL',
        volume: 5,
        unit: 'm1',
        unitPrice: 2950000,
        totalPrice: 14750000
      },
      {
        id: 'rab-502',
        description: 'Pantry Set Minimalis Top Solid Surface',
        volume: 3.5,
        unit: 'm1',
        unitPrice: 3400000,
        totalPrice: 11900000
      }
    ],
    subtotalRAB: 26650000,
    taxAmount: 2931500,
    discountAmount: 500000,
    finalRABTotal: 29081500,
    quotationNumber: 'QTN/MAJA/2026/XI/005',
    quotationDate: '2026-11-20',
    quotationStatus: 'Disetujui',
    purchaseOrderStatus: 'Sebagian',
    purchasedMaterials: [
      { materialName: 'Multiplek 18mm Meranti', qty: 12, unit: 'lembar', cost: 2940000, date: '2026-11-25' }
    ],
    fabricationStatus: 'Antrean',
    fabricationProgress: 15,
    supervisorName: 'Pak Joko Santoso',
    installationStatus: 'Belum Jadwal',
    termyns: [
      { id: 't-501', termName: 'DP 40%', percentage: 40, amount: 11632600, dueDate: '2026-11-23', status: 'Lunas', paidDate: '2026-11-23', paymentMethod: 'Transfer BCA' },
      { id: 't-502', termName: 'Pelunasan (60%)', percentage: 60, amount: 17448900, dueDate: '2026-12-30', status: 'Belum Lunas' }
    ],
    arStatus: 'Sebagian',
    totalAR: 29081500,
    paidAR: 11632600,
    createdAt: '2026-11-18'
  }
];

export const initialDailyReports: DailyReport[] = [
  {
    id: 'rep-1',
    projectId: 'proj-1',
    date: '2026-12-02',
    author: 'Pak Made Suardana (Pengawas)',
    activityDescription: 'Melakukan perakitan sudut kusen pintu utama dengan pasak kayu jati serta pengecekan kesikuan siku 90 derajat. Tim tukang berjumlah 4 orang.',
    workerCount: 4,
    progressPercentage: 65,
    challenges: 'Kadar air kayu sudah stabil di angka 12%, proses lem epoksi berjalan lancar.',
    aiSummary: 'Hari ini progres fabrikasi kusen pintu utama Villa Jimbaran mencapai 65%. Perakitan sudut berjalan sangat presisi dengan 4 tenaga ahli.'
  },
  {
    id: 'rep-2',
    projectId: 'proj-1',
    date: '2026-12-01',
    author: 'Pak Made Suardana (Pengawas)',
    activityDescription: 'Penyambungan dan penghalusan permukaan balok kayu jati menggunakan mesin serut ketam otomatis.',
    workerCount: 4,
    progressPercentage: 55,
    challenges: 'Tidak ada kendala berarti.',
    aiSummary: 'Proses serut ketam balok kayu jati selesai sesuai target.'
  }
];
