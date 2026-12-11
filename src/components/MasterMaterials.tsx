import React, { useMemo, useState } from 'react';
import { MaterialRateGroup, MaterialRateItem, MaterialRateUnit } from '../types';
import { formatIDR } from '../utils/formatters';
import {
  Check,
  Edit3,
  Hammer,
  Layers,
  Paintbrush,
  Plus,
  Search,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';

interface MasterMaterialsProps {
  rates: MaterialRateItem[];
  onAddRate: (rate: MaterialRateItem) => void | Promise<void>;
  onUpdateRate: (rate: MaterialRateItem) => void | Promise<void>;
  onDeleteRate: (id: string) => void | Promise<void>;
}

const GROUP_TABS: Array<{
  id: MaterialRateGroup;
  label: string;
  shortLabel: string;
  defaultUnit: MaterialRateUnit;
  icon: React.FC<{ className?: string }>;
  description: string;
}> = [
  {
    id: 'kayu_solid',
    label: 'Jenis Kayu (Basis m³)',
    shortLabel: 'Jenis Kayu',
    defaultUnit: 'm3',
    icon: Layers,
    description: 'Standar harga kayu solid per meter kubik (m³) untuk seluruh resep HPP.',
  },
  {
    id: 'upah_kerja',
    label: 'Upah Kerja',
    shortLabel: 'Upah Kerja',
    defaultUnit: 'm1',
    icon: Hammer,
    description: 'Standar upah olah kayu, fabrikasi, dan finishing per m³, m¹, m², atau unit.',
  },
  {
    id: 'finishing',
    label: 'Bahan Finishing',
    shortLabel: 'Finishing',
    defaultUnit: 'liter',
    icon: Paintbrush,
    description: 'Woodfiller, Lem Korea, Amplas 180/240/400, Thinner, Sanding Sealer & PU.',
  },
  {
    id: 'aksesoris',
    label: 'Aksesoris',
    shortLabel: 'Aksesoris',
    defaultUnit: 'pcs',
    icon: Wrench,
    description: 'Engsel, body kunci, handel, friction stay, skin pintu, dan kelengkapan pasang.',
  },
  {
    id: 'transportasi',
    label: 'Transportasi',
    shortLabel: 'Transportasi',
    defaultUnit: 'unit',
    icon: Truck,
    description: 'Alokasi ongkos kirim armada workshop ke lokasi proyek.',
  },
];

const ALL_UNITS: MaterialRateUnit[] = [
  'm3',
  'm1',
  'm2',
  'unit',
  'set',
  'pcs',
  'liter',
  'kg',
  'lembar',
  'kaleng',
  'trip',
];

export const MasterMaterials: React.FC<MasterMaterialsProps> = ({
  rates,
  onAddRate,
  onUpdateRate,
  onDeleteRate,
}) => {
  const [activeGroup, setActiveGroup] = useState<MaterialRateGroup>('kayu_solid');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick inline price editor
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<number>(0);

  // Add/Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MaterialRateItem | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [group, setGroup] = useState<MaterialRateGroup>('kayu_solid');
  const [unit, setUnit] = useState<MaterialRateUnit>('m3');
  const [pricePerUnit, setPricePerUnit] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeTabMeta = useMemo(
    () => GROUP_TABS.find((t) => t.id === activeGroup) || GROUP_TABS[0],
    [activeGroup]
  );

  const countByGroup = useMemo(() => {
    const counts: Record<MaterialRateGroup, number> = {
      kayu_solid: 0,
      upah_kerja: 0,
      finishing: 0,
      aksesoris: 0,
      transportasi: 0,
    };
    rates.forEach((r) => {
      if (counts[r.group] !== undefined) counts[r.group] += 1;
    });
    return counts;
  }, [rates]);

  const filteredRates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rates.filter((r) => {
      if (r.group !== activeGroup) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q)
      );
    });
  }, [rates, activeGroup, searchQuery]);

  const handleOpenModal = (item?: MaterialRateItem, presetGroup?: MaterialRateGroup) => {
    const targetGroup = item ? item.group : presetGroup || activeGroup;
    const meta = GROUP_TABS.find((t) => t.id === targetGroup) || GROUP_TABS[0];

    if (item) {
      setEditingItem(item);
      setCode(item.code);
      setName(item.name);
      setGroup(item.group);
      setUnit(item.unit);
      setPricePerUnit(item.pricePerUnit);
      setNotes(item.notes);
    } else {
      const prefix =
        targetGroup === 'kayu_solid'
          ? 'KY'
          : targetGroup === 'upah_kerja'
          ? 'UPH'
          : targetGroup === 'finishing'
          ? 'FIN'
          : targetGroup === 'aksesoris'
          ? 'AKS'
          : 'TRP';
      setEditingItem(null);
      setCode(`${prefix}-${String(countByGroup[targetGroup] + 1).padStart(2, '0')}`);
      setName('');
      setGroup(targetGroup);
      setUnit(meta.defaultUnit);
      setPricePerUnit(targetGroup === 'kayu_solid' ? 12000000 : 0);
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: MaterialRateItem = {
      id: editingItem ? editingItem.id : `mr-${Date.now()}`,
      code: code.trim() || `MAT-${Date.now()}`,
      name: name.trim(),
      group,
      unit,
      pricePerUnit: Math.max(0, Number(pricePerUnit) || 0),
      notes: notes.trim(),
    };

    if (editingItem) {
      await onUpdateRate(payload);
    } else {
      await onAddRate(payload);
    }
    setActiveGroup(group);
    setIsModalOpen(false);
  };

  const handleSaveInlinePrice = async (item: MaterialRateItem) => {
    await onUpdateRate({
      ...item,
      pricePerUnit: Math.max(0, Number(editingPriceValue) || 0),
    });
    setEditingPriceId(null);
  };

  const handleConfirmDelete = async (id: string) => {
    await onDeleteRate(id);
    setConfirmDeleteId(null);
  };

  const addButtonLabel =
    activeGroup === 'kayu_solid'
      ? '+ Tambah Jenis Kayu'
      : `+ Tambah ${activeTabMeta.shortLabel}`;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 mb-1">Menu Master 1 · Pusat Harga</p>
          <h1 className="text-2xl font-bold text-slate-900">
            Jenis Kayu & Standar Harga Komponen
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Perubahan harga kayu, upah, finishing, aksesoris, atau transportasi di sini langsung memperbarui seluruh Resep HPP secara otomatis.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal(undefined, activeGroup)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{addButtonLabel}</span>
        </button>
      </div>

      {/* Group Segmented Tabs & Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {GROUP_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeGroup === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveGroup(tab.id);
                  setEditingPriceId(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span className="text-[11px] font-mono text-slate-400">
                  ({countByGroup[tab.id]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari ${activeTabMeta.shortLabel.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Active Tab Info Line */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <span>{activeTabMeta.description}</span>
        <span className="font-mono">{filteredRates.length} item ditampilkan</span>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                <th className="py-3.5 px-5 w-32">Kode</th>
                <th className="py-3.5 px-5">
                  {activeGroup === 'kayu_solid' ? 'Jenis Kayu' : 'Nama Komponen'}
                </th>
                <th className="py-3.5 px-5 w-28 text-center">Satuan</th>
                <th className="py-3.5 px-5 w-60 text-right">
                  {activeGroup === 'kayu_solid' ? 'Harga / m³' : 'Harga Satuan'}
                </th>
                <th className="py-3.5 px-5">Keterangan</th>
                <th className="py-3.5 px-5 w-32 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRates.map((item) => {
                const isEditingPrice = editingPriceId === item.id;
                const isConfirmDelete = confirmDeleteId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-blue-700">
                      {item.code}
                    </td>

                    <td className="py-3.5 px-5 font-semibold text-slate-900">
                      {item.name}
                    </td>

                    <td className="py-3.5 px-5 text-center font-mono text-xs text-slate-600">
                      {item.unit === 'm3' ? 'm³' : item.unit === 'm2' ? 'm²' : item.unit}
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {isEditingPrice ? (
                        <div className="flex items-center justify-end space-x-1.5">
                          <input
                            type="number"
                            min="0"
                            step={activeGroup === 'kayu_solid' ? 100000 : 1000}
                            value={editingPriceValue}
                            onChange={(e) => setEditingPriceValue(Number(e.target.value))}
                            className="w-36 border border-blue-500 rounded-lg px-2.5 py-1 text-right font-mono text-xs font-bold focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveInlinePrice(item)}
                            className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 cursor-pointer"
                            title="Simpan Harga"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPriceId(null)}
                            className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 cursor-pointer"
                            title="Batal"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(item.id);
                              setEditingPriceValue(item.pricePerUnit);
                            }}
                            className="font-mono tabular-nums font-bold text-slate-900 hover:text-blue-600 cursor-pointer"
                            title="Klik untuk edit harga cepat"
                          >
                            {formatIDR(item.pricePerUnit)}
                          </button>
                          {item.group === 'kayu_solid' && item.unit === 'm3' && (
                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                              6×15: {formatIDR(Math.round(item.pricePerUnit * 0.009))}/m¹ · +7%: {formatIDR(Math.round(item.pricePerUnit * 0.00963))}/m¹
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-xs text-slate-500 max-w-xs truncate">
                      {item.notes || '-'}
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {isConfirmDelete ? (
                        <div className="flex items-center justify-end space-x-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item.id)}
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
                            onClick={() => handleOpenModal(item)}
                            className="p-2 text-slate-500 hover:text-blue-600 cursor-pointer"
                            title="Edit Detail"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredRates.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    Tidak ada data pada kategori ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem
                  ? 'Edit Data Bahan / Tarif'
                  : group === 'kayu_solid'
                  ? 'Tambah Jenis Kayu Baru'
                  : 'Tambah Komponen Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelompok Komponen
                  </label>
                  <select
                    value={group}
                    onChange={(e) => {
                      const nextG = e.target.value as MaterialRateGroup;
                      setGroup(nextG);
                      const m = GROUP_TABS.find((t) => t.id === nextG);
                      if (m && !editingItem) setUnit(m.defaultUnit);
                    }}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                  >
                    {GROUP_TABS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="KY-JT1"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {group === 'kayu_solid' ? 'Nama Jenis Kayu' : 'Nama Komponen / Upah'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    group === 'kayu_solid'
                      ? 'cth: Jati Jateng KW 1 / Bengkirai'
                      : 'cth: Woodfiller / Upah Kusen'
                  }
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Satuan
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as MaterialRateUnit)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-600"
                  >
                    {ALL_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u === 'm3' ? 'm³ (Meter Kubik)' : u === 'm2' ? 'm²' : u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Harga per Satuan (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step={group === 'kayu_solid' ? 50000 : 500}
                    required
                    value={pricePerUnit}
                    onChange={(e) => setPricePerUnit(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono font-bold focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / Catatan
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Spesifikasi atau catatan penggunaan..."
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
