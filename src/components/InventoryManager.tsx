import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { formatIDR } from '../utils/formatters';
import { Package, Plus, AlertTriangle, Truck, Edit3, Trash2 } from 'lucide-react';

interface InventoryManagerProps {
  inventory: InventoryItem[];
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({
  inventory,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Kayu Log/Balok' | 'Kayu Olahan' | 'Aksesoris & Besi' | 'Kaca' | 'Finishing & Cat'>('Kayu Log/Balok');
  const [unit, setUnit] = useState<'m3' | 'm1' | 'pcs' | 'liter' | 'lembar'>('m3');
  const [stock, setStock] = useState(10);
  const [minStock, setMinStock] = useState(2);
  const [buyPrice, setBuyPrice] = useState(12000000);
  const [supplier, setSupplier] = useState('');

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setName(item.name);
      setCategory(item.category);
      setUnit(item.unit);
      setStock(item.stock);
      setMinStock(item.minStock);
      setBuyPrice(item.buyPrice);
      setSupplier(item.supplier);
    } else {
      setEditingItem(null);
      setName('');
      setCategory('Kayu Log/Balok');
      setUnit('m3');
      setStock(10);
      setMinStock(2);
      setBuyPrice(12000000);
      setSupplier('');
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const itemData: InventoryItem = {
      id: editingItem ? editingItem.id : `inv-${Date.now()}`,
      name,
      category,
      unit,
      stock: Number(stock),
      minStock: Number(minStock),
      buyPrice: Number(buyPrice),
      supplier,
    };

    if (editingItem) {
      onUpdateItem(itemData);
    } else {
      onAddItem(itemData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <Package className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Gudang & Belanja Bahan Baku</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Manajemen stok kayu kubikasi (m³), multiplek, kaca, cat finishing, dan aksesoris workshop Maja Living.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center justify-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Stok / Item Baru</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Stok Bahan Baku Aktif</h2>
          <span className="text-xs text-slate-500 font-medium">Total {inventory.length} Jenis Material</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <th className="py-4 px-6">Nama Material & Kategori</th>
                <th className="py-4 px-6">Supplier</th>
                <th className="py-4 px-6">Stok Saat Ini</th>
                <th className="py-4 px-6">Harga Beli / Satuan</th>
                <th className="py-4 px-6">Total Valuasi</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {inventory.map((item) => {
                const isLow = item.stock <= item.minStock;
                const valuation = item.stock * item.buyPrice;
                return (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900 flex items-center space-x-2">
                        <span>{item.name}</span>
                        {isLow && (
                          <span className="bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full flex items-center space-x-1 font-medium">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Stok Menipis</span>
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{item.category}</div>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600 flex items-center space-x-1 mt-1">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.supplier || 'Supplier Umum'}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className={`font-mono font-bold ${isLow ? 'text-rose-600' : 'text-slate-900'}`}>
                        {item.stock} {item.unit}
                      </div>
                      <div className="text-xs text-slate-400">Min: {item.minStock} {item.unit}</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-700">
                      {formatIDR(item.buyPrice)}
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-blue-700">
                      {formatIDR(valuation)}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenModal(item)}
                        className="p-2 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="p-2 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Hapus Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {editingItem ? 'Edit Item Gudang' : 'Tambah Bahan Baku Baru'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Material</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  placeholder="Contoh: Balok Kayu Jati TPK"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    <option value="Kayu Log/Balok">Kayu Log/Balok (m³)</option>
                    <option value="Kayu Olahan">Kayu Olahan</option>
                    <option value="Aksesoris & Besi">Aksesoris & Besi</option>
                    <option value="Kaca">Kaca</option>
                    <option value="Finishing & Cat">Finishing & Cat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    <option value="m3">Kubik (m³)</option>
                    <option value="m1">Meter Lari (m')</option>
                    <option value="pcs">Pcs / Batang</option>
                    <option value="liter">Liter</option>
                    <option value="lembar">Lembar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stok Saat Ini</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stok Minimum</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={minStock}
                    onChange={(e) => setMinStock(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Beli / Satuan</label>
                  <input
                    type="number"
                    required
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier / Toko</label>
                <input
                  type="text"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  placeholder="Contoh: Perhutani TPK Cepu"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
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
                  Simpan Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
