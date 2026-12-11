import {
  MasterProduct,
  InventoryItem,
  Project,
  DailyReport,
  ProductCategory,
  Employee,
  MaterialRateItem,
  HppRecipe,
} from '../types';

export const initialMaterialRates: MaterialRateItem[] = [
  // 10 Jenis Kayu Solid (basis m3)
  {
    id: 'mr-wood-1',
    code: 'KY-JT1',
    name: 'Jati Jateng KW 1',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 22000000,
    notes: 'Kayu Jati Jawa Tengah grade utama oven kering untuk kusen, pintu, dan trap premium.'
  },
  {
    id: 'mr-wood-2',
    code: 'KY-JT2',
    name: 'Jati Jateng KW 2',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 18000000,
    notes: 'Kayu Jati Jawa Tengah kualitas 2 oven kering untuk pintu utama & interior.'
  },
  {
    id: 'mr-wood-3',
    code: 'KY-JT3',
    name: 'Jati Jateng KW 3',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 15000000,
    notes: 'Kayu Jati Jawa Tengah kualitas 3 ekonomis untuk kusen & list.'
  },
  {
    id: 'mr-wood-4',
    code: 'KY-JB1',
    name: 'Jati Jabar KW 1',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 17500000,
    notes: 'Kayu Jati Jawa Barat kualitas 1 oven untuk kusen & daun pintu.'
  },
  {
    id: 'mr-wood-5',
    code: 'KY-JB2',
    name: 'Jati Jabar KW 2',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 14500000,
    notes: 'Kayu Jati Jawa Barat kualitas 2 untuk kusen & jendela.'
  },
  {
    id: 'mr-wood-6',
    code: 'KY-JB3',
    name: 'Jati Jabar KW 3',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 12000000,
    notes: 'Kayu Jati Jawa Barat kualitas 3 standar workshop.'
  },
  {
    id: 'mr-wood-7',
    code: 'KY-MRB',
    name: 'Merbau',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 16500000,
    notes: 'Kayu Merbau Papua padat tahan cuaca untuk pintu, decking & trap tangga.'
  },
  {
    id: 'mr-wood-8',
    code: 'KY-KMP',
    name: 'Kamper Samarinda',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 12500000,
    notes: 'Kayu Kamper Samarinda oven halus untuk kusen, pintu & profil list.'
  },
  {
    id: 'mr-wood-9',
    code: 'KY-MRT',
    name: 'Meranti / Borneo',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 10000000,
    notes: 'Kayu Meranti / Borneo untuk rangka pintu engineering dan kusen ekonomis.'
  },
  {
    id: 'mr-wood-10',
    code: 'KY-ULN',
    name: 'Ulin',
    group: 'kayu_solid',
    unit: 'm3',
    pricePerUnit: 19000000,
    notes: 'Kayu Ulin Kalimantan ekstra keras tahan air untuk decking outdoor & kisi-kisi.'
  },

  // Upah Kerja Standar (m3 / m1 / m2 / unit)
  {
    id: 'mr-uph-1',
    code: 'UPH-M3',
    name: 'Upah Olah & Serut Kayu (Basis m3)',
    group: 'upah_kerja',
    unit: 'm3',
    pricePerUnit: 1800000,
    notes: 'Upah pembelahan, serut ketam, dan proses dasar kayu per m3.'
  },
  {
    id: 'mr-uph-2',
    code: 'UPH-KSN',
    name: 'Upah Fabrikasi Kusen',
    group: 'upah_kerja',
    unit: 'm1',
    pricePerUnit: 45000,
    notes: 'Upah potong, sambung pasak, sponing, dan rakit kusen per meter lari.'
  },
  {
    id: 'mr-uph-3',
    code: 'UPH-PNT',
    name: 'Upah Fabrikasi Daun Pintu',
    group: 'upah_kerja',
    unit: 'unit',
    pricePerUnit: 450000,
    notes: 'Upah fabrikasi 1 unit daun pintu panel / engineering.'
  },
  {
    id: 'mr-uph-4',
    code: 'UPH-JND',
    name: 'Upah Fabrikasi Daun Jendela',
    group: 'upah_kerja',
    unit: 'unit',
    pricePerUnit: 220000,
    notes: 'Upah fabrikasi 1 unit daun jendela swing / jungkit / sliding.'
  },
  {
    id: 'mr-uph-5',
    code: 'UPH-M2',
    name: 'Upah Fabrikasi Decking / Kisi-Kisi',
    group: 'upah_kerja',
    unit: 'm2',
    pricePerUnit: 125000,
    notes: 'Upah profil anti-slip, alur & perakitan per m2 / m1.'
  },
  {
    id: 'mr-uph-6',
    code: 'UPH-TRP',
    name: 'Upah Fabrikasi Trap Tangga & Handrailing',
    group: 'upah_kerja',
    unit: 'unit',
    pricePerUnit: 165000,
    notes: 'Upah laminasi, profil bullnose, dan penyambungan trap/handrailing.'
  },
  {
    id: 'mr-uph-7',
    code: 'UPH-FIN-M1',
    name: 'Upah Finishing Semprot per m1',
    group: 'upah_kerja',
    unit: 'm1',
    pricePerUnit: 35000,
    notes: 'Upah amplas, woodfiller, sanding sealer & topcoat PU/Melamic per m1.'
  },
  {
    id: 'mr-uph-8',
    code: 'UPH-FIN-M2',
    name: 'Upah Finishing Semprot per m2 / Unit',
    group: 'upah_kerja',
    unit: 'm2',
    pricePerUnit: 135000,
    notes: 'Upah finishing semprot PU/Melamic bidang per m2.'
  },

  // Bahan Finishing
  {
    id: 'mr-fin-1',
    code: 'FIN-WF',
    name: 'Woodfiller Impra / Propan',
    group: 'finishing',
    unit: 'kg',
    pricePerUnit: 65000,
    notes: 'Dempul pori-pori kayu jati / merbau sebelum sanding.'
  },
  {
    id: 'mr-fin-2',
    code: 'FIN-LK',
    name: 'Lem Korea / Epoksi Kayu',
    group: 'finishing',
    unit: 'pcs',
    pricePerUnit: 12000,
    notes: 'Perekat sambungan cepat dan pengisi celah halus.'
  },
  {
    id: 'mr-fin-3',
    code: 'FIN-AMP180',
    name: 'Amplas 180 / 240 / 400 (Paket Halus)',
    group: 'finishing',
    unit: 'lembar',
    pricePerUnit: 9000,
    notes: 'Kertas amplas bertahap grit 180, 240, dan 400.'
  },
  {
    id: 'mr-fin-4',
    code: 'FIN-THN',
    name: 'Thinner ND / PU High Gloss',
    group: 'finishing',
    unit: 'liter',
    pricePerUnit: 48000,
    notes: 'Pengencer cat sanding sealer & top coat PU.'
  },
  {
    id: 'mr-fin-5',
    code: 'FIN-PU',
    name: 'Sanding Sealer & Top Coat PU',
    group: 'finishing',
    unit: 'liter',
    pricePerUnit: 145000,
    notes: 'Lapisan dasar sanding sealer dan finishing akhir Polyurethane.'
  },

  // Aksesoris
  {
    id: 'mr-aks-1',
    code: 'AKS-ENG',
    name: 'Engsel Pintu Heavy Duty 4"',
    group: 'aksesoris',
    unit: 'pcs',
    pricePerUnit: 45000,
    notes: 'Engsel stainless ball bearing untuk daun pintu solid.'
  },
  {
    id: 'mr-aks-2',
    code: 'AKS-KNC',
    name: 'Body Kunci & Cylinder Solid',
    group: 'aksesoris',
    unit: 'set',
    pricePerUnit: 225000,
    notes: 'Lockcase mortise + cylinder kuningan anak kunci komputer.'
  },
  {
    id: 'mr-aks-3',
    code: 'AKS-HND',
    name: 'Handel Pintu Stainless / Lever',
    group: 'aksesoris',
    unit: 'set',
    pricePerUnit: 185000,
    notes: 'Sepasang handel pintu modern stainless SUS304.'
  },
  {
    id: 'mr-aks-4',
    code: 'AKS-CAS',
    name: 'Friction Stay / Engsel Casement Jendela',
    group: 'aksesoris',
    unit: 'set',
    pricePerUnit: 75000,
    notes: 'Set engsel swing/jungkit jendela plus grendel.'
  },
  {
    id: 'mr-aks-5',
    code: 'AKS-TEAK',
    name: 'Teakwood / Plywood Skin 3-4mm (Pintu Engineering)',
    group: 'aksesoris',
    unit: 'lembar',
    pricePerUnit: 245000,
    notes: 'Lembar kulit pintu teakwood/plywood 122x244cm.'
  },
  {
    id: 'mr-aks-6',
    code: 'AKS-SKR',
    name: 'Skrup, Pasak & Fisher Pemasangan',
    group: 'aksesoris',
    unit: 'set',
    pricePerUnit: 25000,
    notes: 'Kelengkapan skrup, fisher S8, dan paku tembak.'
  },

  // Transportasi
  {
    id: 'mr-trp-1',
    code: 'TRP-M1',
    name: 'Alokasi Transportasi Pengiriman per Satuan',
    group: 'transportasi',
    unit: 'unit',
    pricePerUnit: 8500,
    notes: 'Estimasi ongkos angkut proporsional workshop ke lokasi proyek.'
  },
  {
    id: 'mr-trp-2',
    code: 'TRP-TRP',
    name: 'Transportasi Armada Pickup / Engkel per Trip',
    group: 'transportasi',
    unit: 'trip',
    pricePerUnit: 350000,
    notes: 'Biaya 1 trip pengiriman area kota.'
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'emp-1',
    code: 'KRY-001',
    name: 'Pak Made Suardana',
    position: 'Kepala Workshop & Pengawas Kusen',
    department: 'Workshop',
    phone: '081238901122',
    email: 'made.suardana@majaliving.id',
    dailyWage: 275000,
    status: 'Aktif',
    joinDate: '2023-03-15',
    notes: 'Spesialis konstruksi kusen pintu utama kayu Jati & Merbau.'
  },
  {
    id: 'emp-2',
    code: 'KRY-002',
    name: 'Pak Joko Santoso',
    position: 'Supervisor Interior & Kabinet',
    department: 'Workshop',
    phone: '081399884411',
    email: 'joko.santoso@majaliving.id',
    dailyWage: 250000,
    status: 'Aktif',
    joinDate: '2023-07-01',
    notes: 'Ahli finishing HPL, wall moulding klasik, dan kitchen set.'
  },
  {
    id: 'emp-3',
    code: 'KRY-003',
    name: 'Pak Budi Hartono',
    position: 'Koordinator Lapangan & Pemasangan',
    department: 'Lapangan & Pemasangan',
    phone: '081776554433',
    email: 'budi.hartono@majaliving.id',
    dailyWage: 240000,
    status: 'Aktif',
    joinDate: '2024-01-10',
    notes: 'Menangani survey ukuran lapangan dan serah terima proyek.'
  },
  {
    id: 'emp-4',
    code: 'KRY-004',
    name: 'Ibu Rina Kartika',
    position: 'Estimator RAB & Kontrol Piutang',
    department: 'Desain & Estimasi',
    phone: '081290007788',
    email: 'rina.kartika@majaliving.id',
    dailyWage: 260000,
    status: 'Aktif',
    joinDate: '2024-04-20',
    notes: 'Menangani kalkulasi HPP kubikasi, surat penawaran, dan termyn klien.'
  }
];

export const initialProductCategories: ProductCategory[] = [
  {
    id: 'cat-1',
    name: 'Kusen',
    description: 'Kusen pintu dan bukaan utama berbahan kayu solid.',
    subVariants: ['Kusen Standar (6x15 / 6x12)', 'Kusen Klos / Knock Down']
  },
  {
    id: 'cat-2',
    name: 'Pintu',
    description: 'Daun pintu utama, pintu kamar, gebluk, dan pintu engineering.',
    subVariants: [
      'Pintu Panel Solid',
      'Pintu Engineering',
      'Pintu Gebluk / Gebyok',
      'Pintu Semi Panel (Semi Flush)'
    ]
  },
  {
    id: 'cat-3',
    name: 'Jendela',
    description: 'Daun jendela casement, jungkit awning, sliding dan kaca mati.',
    subVariants: [
      'Jendela Swing (Casement)',
      'Jendela Jungkit (Awning)',
      'Jendela Sliding / Mati'
    ]
  },
  {
    id: 'cat-4',
    name: 'Kisi-Kisi',
    description: 'Partisi kisi-kisi kayu solid vertikal maupun horizontal.',
    subVariants: ['Kisi-Kisi Kayu Solid']
  },
  {
    id: 'cat-5',
    name: 'Decking',
    description: 'Lantai kayu outdoor tahan cuaca untuk teras, kolam & taman.',
    subVariants: ['Decking Kayu Outdoor']
  },
  {
    id: 'cat-6',
    name: 'Trap Tangga',
    description: 'Papan anak tangga kayu solid laminasi utuh.',
    subVariants: ['Trap Tangga Kayu Solid']
  },
  {
    id: 'cat-7',
    name: 'Handrailing',
    description: 'Pegangan tangan railing tangga profil kayu solid.',
    subVariants: ['Handrailing Tangga']
  },
  {
    id: 'cat-8',
    name: 'Profil List',
    description: 'Architrave penutup celah kusen, plin lantai & list profil.',
    subVariants: ['Profil List / Architrave']
  }
];

export const initialHppRecipes: HppRecipe[] = [
  {
    id: 'rsp-1',
    code: 'RSP-KSN-01',
    name: 'Kusen Standar (6x15)',
    categoryName: 'Kusen',
    subVariantName: 'Kusen Standar (6x15 / 6x12)',
    sellingUnit: 'm1',
    thicknessCm: 6,
    widthCm: 15,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 7,
    defaultWoodMaterialId: 'mr-wood-6',
    supportingComponents: [
      { id: 'sc-1', materialRateId: 'mr-fin-1', materialName: 'Woodfiller Impra / Propan', group: 'finishing', unit: 'kg', qtyPerSellingUnit: 0.05, fallbackUnitPrice: 65000 },
      { id: 'sc-2', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 0.5, fallbackUnitPrice: 9000 },
      { id: 'sc-3', materialRateId: 'mr-fin-4', materialName: 'Thinner ND / PU High Gloss', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.08, fallbackUnitPrice: 48000 },
      { id: 'sc-4', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.08, fallbackUnitPrice: 145000 },
      { id: 'sc-5', materialRateId: 'mr-aks-6', materialName: 'Skrup, Pasak & Fisher Pemasangan', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 0.2, fallbackUnitPrice: 25000 }
    ],
    laborComponents: [
      { id: 'lc-1', materialRateId: 'mr-uph-2', materialName: 'Upah Fabrikasi Kusen', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1, fallbackUnitPrice: 45000 },
      { id: 'lc-2', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 8500,
    targetMarginPct: 30,
    notes: 'Standar kusen 6x15 waste 7% = 0,00963 m3 per meter lari (m1).'
  },
  {
    id: 'rsp-2',
    code: 'RSP-KSN-02',
    name: 'Kusen Klos / Knock Down (6x12)',
    categoryName: 'Kusen',
    subVariantName: 'Kusen Klos / Knock Down',
    sellingUnit: 'm1',
    thicknessCm: 6,
    widthCm: 12,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-5',
    supportingComponents: [
      { id: 'sc-21', materialRateId: 'mr-fin-1', materialName: 'Woodfiller Impra / Propan', group: 'finishing', unit: 'kg', qtyPerSellingUnit: 0.05, fallbackUnitPrice: 65000 },
      { id: 'sc-22', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.07, fallbackUnitPrice: 145000 },
      { id: 'sc-23', materialRateId: 'mr-aks-6', materialName: 'Skrup, Pasak & Fisher Pemasangan', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 0.25, fallbackUnitPrice: 25000 }
    ],
    laborComponents: [
      { id: 'lc-21', materialRateId: 'mr-uph-2', materialName: 'Upah Fabrikasi Kusen', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1.15, fallbackUnitPrice: 45000 },
      { id: 'lc-22', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 8500,
    targetMarginPct: 30,
    notes: 'Kusen klos/architrave terpisah knock-down 6x12 dengan waste 8%.'
  },
  {
    id: 'rsp-3',
    code: 'RSP-PNT-01',
    name: 'Pintu Panel Solid (90x210)',
    categoryName: 'Pintu',
    subVariantName: 'Pintu Panel Solid',
    sellingUnit: 'unit',
    thicknessCm: 4,
    widthCm: 90,
    lengthCmPerSellingUnit: 210,
    woodCoefficient: 1,
    wastePct: 10,
    defaultWoodMaterialId: 'mr-wood-2',
    supportingComponents: [
      { id: 'sc-31', materialRateId: 'mr-aks-1', materialName: 'Engsel Pintu Heavy Duty 4"', group: 'aksesoris', unit: 'pcs', qtyPerSellingUnit: 3, fallbackUnitPrice: 45000 },
      { id: 'sc-32', materialRateId: 'mr-aks-2', materialName: 'Body Kunci & Cylinder Solid', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 225000 },
      { id: 'sc-33', materialRateId: 'mr-aks-3', materialName: 'Handel Pintu Stainless / Lever', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 185000 },
      { id: 'sc-34', materialRateId: 'mr-fin-1', materialName: 'Woodfiller Impra / Propan', group: 'finishing', unit: 'kg', qtyPerSellingUnit: 0.4, fallbackUnitPrice: 65000 },
      { id: 'sc-35', materialRateId: 'mr-fin-2', materialName: 'Lem Korea / Epoksi Kayu', group: 'finishing', unit: 'pcs', qtyPerSellingUnit: 2, fallbackUnitPrice: 12000 },
      { id: 'sc-36', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 4, fallbackUnitPrice: 9000 },
      { id: 'sc-37', materialRateId: 'mr-fin-4', materialName: 'Thinner ND / PU High Gloss', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.5, fallbackUnitPrice: 48000 },
      { id: 'sc-38', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.6, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-31', materialRateId: 'mr-uph-3', materialName: 'Upah Fabrikasi Daun Pintu', group: 'upah_kerja', unit: 'unit', qtyPerSellingUnit: 1, fallbackUnitPrice: 450000 },
      { id: 'lc-32', materialRateId: 'mr-uph-8', materialName: 'Upah Finishing Semprot per m2 / Unit', group: 'upah_kerja', unit: 'm2', qtyPerSellingUnit: 2, fallbackUnitPrice: 135000 }
    ],
    transportCostPerUnit: 45000,
    targetMarginPct: 30,
    notes: 'Daun pintu panel solid full kayu standar 90x210x4 cm + lengkap aksesoris & finishing 2 muka.'
  },
  {
    id: 'rsp-4',
    code: 'RSP-PNT-02',
    name: 'Pintu Engineering (90x210)',
    categoryName: 'Pintu',
    subVariantName: 'Pintu Engineering',
    sellingUnit: 'unit',
    thicknessCm: 4,
    widthCm: 10,
    lengthCmPerSellingUnit: 580,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-9',
    supportingComponents: [
      { id: 'sc-41', materialRateId: 'mr-aks-5', materialName: 'Teakwood / Plywood Skin 3-4mm (Pintu Engineering)', group: 'aksesoris', unit: 'lembar', qtyPerSellingUnit: 2, fallbackUnitPrice: 245000 },
      { id: 'sc-42', materialRateId: 'mr-aks-1', materialName: 'Engsel Pintu Heavy Duty 4"', group: 'aksesoris', unit: 'pcs', qtyPerSellingUnit: 3, fallbackUnitPrice: 45000 },
      { id: 'sc-43', materialRateId: 'mr-aks-2', materialName: 'Body Kunci & Cylinder Solid', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 225000 },
      { id: 'sc-44', materialRateId: 'mr-aks-3', materialName: 'Handel Pintu Stainless / Lever', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 185000 },
      { id: 'sc-45', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.5, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-41', materialRateId: 'mr-uph-3', materialName: 'Upah Fabrikasi Daun Pintu', group: 'upah_kerja', unit: 'unit', qtyPerSellingUnit: 0.85, fallbackUnitPrice: 450000 },
      { id: 'lc-42', materialRateId: 'mr-uph-8', materialName: 'Upah Finishing Semprot per m2 / Unit', group: 'upah_kerja', unit: 'm2', qtyPerSellingUnit: 2, fallbackUnitPrice: 135000 }
    ],
    transportCostPerUnit: 35000,
    targetMarginPct: 30,
    notes: 'Pintu rangka kayu solid isi grid + 2 lembar skin teakwood/plywood.'
  },
  {
    id: 'rsp-5',
    code: 'RSP-JND-01',
    name: 'Jendela Swing / Casement (60x150)',
    categoryName: 'Jendela',
    subVariantName: 'Jendela Swing (Casement)',
    sellingUnit: 'unit',
    thicknessCm: 3.5,
    widthCm: 8,
    lengthCmPerSellingUnit: 420,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-8',
    supportingComponents: [
      { id: 'sc-51', materialRateId: 'mr-aks-4', materialName: 'Friction Stay / Engsel Casement Jendela', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 75000 },
      { id: 'sc-52', materialRateId: 'mr-fin-1', materialName: 'Woodfiller Impra / Propan', group: 'finishing', unit: 'kg', qtyPerSellingUnit: 0.15, fallbackUnitPrice: 65000 },
      { id: 'sc-53', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.25, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-51', materialRateId: 'mr-uph-4', materialName: 'Upah Fabrikasi Daun Jendela', group: 'upah_kerja', unit: 'unit', qtyPerSellingUnit: 1, fallbackUnitPrice: 220000 },
      { id: 'lc-52', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 4.2, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 25000,
    targetMarginPct: 30,
    notes: 'Daun jendela ram kayu keliling 4.2 m1 per unit + casement stay.'
  },
  {
    id: 'rsp-6',
    code: 'RSP-KSI-01',
    name: 'Kisi-Kisi Kayu Solid (4x6)',
    categoryName: 'Kisi-Kisi',
    subVariantName: 'Kisi-Kisi Kayu Solid',
    sellingUnit: 'm1',
    thicknessCm: 4,
    widthCm: 6,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-8',
    supportingComponents: [
      { id: 'sc-61', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 0.4, fallbackUnitPrice: 9000 },
      { id: 'sc-62', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.06, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-61', materialRateId: 'mr-uph-2', materialName: 'Upah Fabrikasi Kusen', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 0.7, fallbackUnitPrice: 45000 },
      { id: 'lc-62', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 5000,
    targetMarginPct: 30,
    notes: 'Kisi-kisi partisi kayu solid profil 4x6 cm per meter lari.'
  },
  {
    id: 'rsp-7',
    code: 'RSP-DCK-01',
    name: 'Decking Kayu Outdoor (Tebal 2.5cm)',
    categoryName: 'Decking',
    subVariantName: 'Decking Kayu Outdoor',
    sellingUnit: 'm2',
    thicknessCm: 2.5,
    widthCm: 100,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 10,
    defaultWoodMaterialId: 'mr-wood-10',
    supportingComponents: [
      { id: 'sc-71', materialRateId: 'mr-aks-6', materialName: 'Skrup, Pasak & Fisher Pemasangan', group: 'aksesoris', unit: 'set', qtyPerSellingUnit: 1, fallbackUnitPrice: 25000 },
      { id: 'sc-72', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 2, fallbackUnitPrice: 9000 },
      { id: 'sc-73', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.2, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-71', materialRateId: 'mr-uph-5', materialName: 'Upah Fabrikasi Decking / Kisi-Kisi', group: 'upah_kerja', unit: 'm2', qtyPerSellingUnit: 1, fallbackUnitPrice: 125000 },
      { id: 'lc-72', materialRateId: 'mr-uph-8', materialName: 'Upah Finishing Semprot per m2 / Unit', group: 'upah_kerja', unit: 'm2', qtyPerSellingUnit: 1, fallbackUnitPrice: 135000 }
    ],
    transportCostPerUnit: 25000,
    targetMarginPct: 30,
    notes: 'Decking kayu outdoor Ulin/Merbau tebal 2.5cm per m2 dengan alur anti-slip.'
  },
  {
    id: 'rsp-8',
    code: 'RSP-TRP-01',
    name: 'Trap Tangga Kayu Solid (3.5x30x100)',
    categoryName: 'Trap Tangga',
    subVariantName: 'Trap Tangga Kayu Solid',
    sellingUnit: 'unit',
    thicknessCm: 3.5,
    widthCm: 30,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 10,
    defaultWoodMaterialId: 'mr-wood-7',
    supportingComponents: [
      { id: 'sc-81', materialRateId: 'mr-fin-1', materialName: 'Woodfiller Impra / Propan', group: 'finishing', unit: 'kg', qtyPerSellingUnit: 0.15, fallbackUnitPrice: 65000 },
      { id: 'sc-82', materialRateId: 'mr-fin-2', materialName: 'Lem Korea / Epoksi Kayu', group: 'finishing', unit: 'pcs', qtyPerSellingUnit: 1, fallbackUnitPrice: 12000 },
      { id: 'sc-83', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.2, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-81', materialRateId: 'mr-uph-6', materialName: 'Upah Fabrikasi Trap Tangga & Handrailing', group: 'upah_kerja', unit: 'unit', qtyPerSellingUnit: 1, fallbackUnitPrice: 165000 },
      { id: 'lc-82', materialRateId: 'mr-uph-8', materialName: 'Upah Finishing Semprot per m2 / Unit', group: 'upah_kerja', unit: 'm2', qtyPerSellingUnit: 0.6, fallbackUnitPrice: 135000 }
    ],
    transportCostPerUnit: 20000,
    targetMarginPct: 30,
    notes: 'Anak tangga kayu solid 3.5 x 30 x 100 cm waste 10% = 0,01155 m3 per trap.'
  },
  {
    id: 'rsp-9',
    code: 'RSP-HDR-01',
    name: 'Handrailing Tangga (5x7)',
    categoryName: 'Handrailing',
    subVariantName: 'Handrailing Tangga',
    sellingUnit: 'm1',
    thicknessCm: 5,
    widthCm: 7,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-2',
    supportingComponents: [
      { id: 'sc-91', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 0.6, fallbackUnitPrice: 9000 },
      { id: 'sc-92', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.08, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-91', materialRateId: 'mr-uph-6', materialName: 'Upah Fabrikasi Trap Tangga & Handrailing', group: 'upah_kerja', unit: 'unit', qtyPerSellingUnit: 0.5, fallbackUnitPrice: 165000 },
      { id: 'lc-92', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 1, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 8500,
    targetMarginPct: 30,
    notes: 'Handrailing pegangan tangga profil 5x7 cm per m1.'
  },
  {
    id: 'rsp-10',
    code: 'RSP-LST-01',
    name: 'Profil List / Architrave (1.5x7)',
    categoryName: 'Profil List',
    subVariantName: 'Profil List / Architrave',
    sellingUnit: 'm1',
    thicknessCm: 1.5,
    widthCm: 7,
    lengthCmPerSellingUnit: 100,
    woodCoefficient: 1,
    wastePct: 8,
    defaultWoodMaterialId: 'mr-wood-8',
    supportingComponents: [
      { id: 'sc-101', materialRateId: 'mr-fin-3', materialName: 'Amplas 180 / 240 / 400 (Paket Halus)', group: 'finishing', unit: 'lembar', qtyPerSellingUnit: 0.3, fallbackUnitPrice: 9000 },
      { id: 'sc-102', materialRateId: 'mr-fin-5', materialName: 'Sanding Sealer & Top Coat PU', group: 'finishing', unit: 'liter', qtyPerSellingUnit: 0.04, fallbackUnitPrice: 145000 }
    ],
    laborComponents: [
      { id: 'lc-101', materialRateId: 'mr-uph-2', materialName: 'Upah Fabrikasi Kusen', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 0.4, fallbackUnitPrice: 45000 },
      { id: 'lc-102', materialRateId: 'mr-uph-7', materialName: 'Upah Finishing Semprot per m1', group: 'upah_kerja', unit: 'm1', qtyPerSellingUnit: 0.7, fallbackUnitPrice: 35000 }
    ],
    transportCostPerUnit: 3500,
    targetMarginPct: 30,
    notes: 'Lis architrave penutup kusen 1.5x7 cm per meter lari.'
  }
];

export const initialMasterProducts: MasterProduct[] = [
  {
    id: 'mp-1',
    name: 'Kayu Jati Perhutani Grade A (Oven)',
    category: 'Kusen',
    code: 'KY-JTI-01',
    defaultThickness: 6,
    defaultWidth: 15,
    defaultLength: 240,
    lengthUnit: 'cm',
    rawMaterialCostPerM3: 14500000,
    overheadPercentage: 0,
    marginPercentage: 0,
    unit: 'm3',
    description: 'Balok kayu jati TPK perhutani oven kering anti rayap untuk kusen & pintu utama.'
  },
  {
    id: 'mp-2',
    name: 'Kayu Merbau Papua (Oven)',
    category: 'Jendela',
    code: 'KY-MRB-02',
    defaultThickness: 5,
    defaultWidth: 12,
    defaultLength: 200,
    lengthUnit: 'cm',
    rawMaterialCostPerM3: 12000000,
    overheadPercentage: 0,
    marginPercentage: 0,
    unit: 'm3',
    description: 'Kayu merbau Papua kuat tahan cuaca luar ruangan untuk jendela & kusen.'
  },
  {
    id: 'mp-3',
    name: 'Kayu Kamper Samarinda (Oven)',
    category: 'Wall Moulding',
    code: 'KY-KMP-03',
    defaultThickness: 2,
    defaultWidth: 8,
    defaultLength: 240,
    lengthUnit: 'cm',
    rawMaterialCostPerM3: 8500000,
    overheadPercentage: 0,
    marginPercentage: 0,
    unit: 'm1',
    description: 'Bahan kayu kamper samarinda kering untuk lis profil dan panel wall moulding.'
  },
  {
    id: 'mp-4',
    name: 'Multiplek Meranti 18mm + HPL',
    category: 'Interior',
    code: 'BHN-MLT-04',
    defaultThickness: 1.8,
    defaultWidth: 122,
    defaultLength: 244,
    lengthUnit: 'cm',
    rawMaterialCostPerM3: 6500000,
    overheadPercentage: 0,
    marginPercentage: 0,
    unit: 'm2',
    description: 'Papan multiplek meranti ukuran bahan baku standar 122×244cm untuk kabinet interior.'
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

export const initialProjects: Project[] = [];

export const initialDailyReports: DailyReport[] = [];
