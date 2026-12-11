import React, { useMemo, useState } from 'react';
import { HppRecipe, ProductCategory } from '../types';
import { Edit3, Plus, Trash2, X } from 'lucide-react';

interface MasterCategoriesProps {
  categories: ProductCategory[];
  recipes: HppRecipe[];
  onAddCategory: (category: ProductCategory) => void | Promise<void>;
  onUpdateCategory: (category: ProductCategory) => void | Promise<void>;
  onDeleteCategory: (id: string) => void | Promise<void>;
}

export const MasterCategories: React.FC<MasterCategoriesProps> = ({
  categories,
  recipes,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subVariants, setSubVariants] = useState<string[]>([]);
  const [newVariantText, setNewVariantText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [inlineInputs, setInlineInputs] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const recipeCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    recipes.forEach((r) => {
      const k = r.categoryName.trim().toLowerCase();
      map[k] = (map[k] || 0) + 1;
    });
    return map;
  }, [recipes]);

  const handleOpenModal = (cat?: ProductCategory) => {
    setFormError(null);
    setNewVariantText('');
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setDescription(cat.description || '');
      setSubVariants(cat.subVariants || []);
    } else {
      setEditingCategory(null);
      setName('');
      setDescription('');
      setSubVariants([]);
    }
    setIsModalOpen(true);
  };

  const handleAddVariantToModal = () => {
    const trimmed = newVariantText.trim();
    if (!trimmed) return;
    if (!subVariants.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setSubVariants((prev) => [...prev, trimmed]);
    }
    setNewVariantText('');
  };

  const handleRemoveVariantFromModal = (idx: number) => {
    setSubVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Nama kategori pekerjaan wajib diisi.');
      return;
    }

    const dup = categories.some(
      (c) =>
        c.name.trim().toLowerCase() === trimmed.toLowerCase() &&
        c.id !== editingCategory?.id
    );
    if (dup) {
      setFormError(`Kategori "${trimmed}" sudah terdaftar.`);
      return;
    }

    const pendingVariant = newVariantText.trim();
    const finalVariants =
      pendingVariant && !subVariants.some((v) => v.toLowerCase() === pendingVariant.toLowerCase())
        ? [...subVariants, pendingVariant]
        : subVariants;

    const payload: ProductCategory = {
      id: editingCategory ? editingCategory.id : `cat-${Date.now()}`,
      name: trimmed,
      description: description.trim(),
      subVariants: finalVariants,
    };

    if (editingCategory) {
      await onUpdateCategory(payload);
    } else {
      await onAddCategory(payload);
    }
    setIsModalOpen(false);
  };

  const handleQuickAddVariant = async (cat: ProductCategory) => {
    const val = (inlineInputs[cat.id] || '').trim();
    if (!val) return;
    const current = cat.subVariants || [];
    if (current.some((v) => v.toLowerCase() === val.toLowerCase())) {
      setInlineInputs((prev) => ({ ...prev, [cat.id]: '' }));
      return;
    }
    await onUpdateCategory({
      ...cat,
      subVariants: [...current, val],
    });
    setInlineInputs((prev) => ({ ...prev, [cat.id]: '' }));
  };

  const handleQuickRemoveVariant = async (cat: ProductCategory, idx: number) => {
    const current = cat.subVariants || [];
    await onUpdateCategory({
      ...cat,
      subVariants: current.filter((_, i) => i !== idx),
    });
  };

  const handleDeleteCategory = async (cat: ProductCategory) => {
    await onDeleteCategory(cat.id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 mb-1">
            Menu Master 2 · Taksonomi Pekerjaan
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Kategori & Jenis Pekerjaan Workshop
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola kategori utama (Kusen, Pintu, Jendela, Kisi-Kisi, Decking, Trap Tangga, Handrailing, Profil List) beserta sub-variannya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Jenis Pekerjaan</span>
        </button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categories.map((cat, idx) => {
          const variants = cat.subVariants || [];
          const recipeCount = recipeCountByCategory[cat.name.trim().toLowerCase()] || 0;
          const isConfirmDelete = confirmDeleteId === cat.id;

          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mb-0.5">
                      <span className="font-mono font-semibold text-blue-700">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{variants.length} sub-varian</span>
                      <span aria-hidden="true">·</span>
                      <span>{recipeCount} resep aktif</span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
                    {cat.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                    )}
                  </div>

                  {isConfirmDelete ? (
                    <div className="flex items-center space-x-1.5 text-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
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
                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(cat)}
                        className="p-2 text-slate-400 hover:text-blue-600 cursor-pointer"
                        title="Edit Kategori & Varian"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cat.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Hapus Kategori"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Sub-variants list */}
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  {variants.length > 0 ? (
                    variants.map((variant, vIdx) => (
                      <div
                        key={`${cat.id}-${vIdx}`}
                        className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 text-slate-800"
                      >
                        <span className="font-medium">{variant}</span>
                        <button
                          type="button"
                          onClick={() => handleQuickRemoveVariant(cat, vIdx)}
                          className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                          title="Hapus sub-varian"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Belum ada sub-varian. Tambahkan di bawah.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick add sub-variant */}
              <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={inlineInputs[cat.id] || ''}
                  onChange={(e) =>
                    setInlineInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQuickAddVariant(cat);
                    }
                  }}
                  placeholder={`Tambah sub-varian ${cat.name}...`}
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => handleQuickAddVariant(cat)}
                  className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  + Varian
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCategory ? 'Edit Jenis Pekerjaan' : 'Tambah Jenis Pekerjaan Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kategori Pekerjaan
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="cth: Partisi, Pergola, Kabinet"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Penjelasan singkat lingkup pekerjaan..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Sub-Varian Jenis Pekerjaan
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newVariantText}
                    onChange={(e) => setNewVariantText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddVariantToModal();
                      }
                    }}
                    placeholder="cth: Kusen Standar (6x15 / 6x12)"
                    className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddVariantToModal}
                    className="bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1">
                  {subVariants.map((v, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                    >
                      <span>{v}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariantFromModal(i)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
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
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
