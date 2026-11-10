"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Category } from "@/types";
import { Plus, Tag, Pencil, Trash2, X, CheckCircle2 } from "lucide-react";

export default function CategoryManager() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useCart();

  // Modals & form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // New category form
  const [nameTr, setNameTr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [descTr, setDescTr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Edit category form
  const [editNameTr, setEditNameTr] = useState("");
  const [editNameEn, setEditNameEn] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescTr, setEditDescTr] = useState("");
  const [editDescEn, setEditDescEn] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const generateSlug = (text: string) => {
    const trMap: Record<string, string> = {
      ç: "c",
      Ç: "c",
      ğ: "g",
      Ğ: "g",
      ı: "i",
      I: "i",
      İ: "i",
      ö: "o",
      Ö: "o",
      ş: "s",
      Ş: "s",
      ü: "u",
      Ü: "u",
    };
    return text
      .split("")
      .map((char) => trMap[char] || char)
      .join("")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameTr.trim()) {
      showToast("Lütfen kategori adını giriniz.");
      return;
    }
    const slugToUse = slug.trim() || generateSlug(nameTr);
    if (categories.some((c) => c.slug === slugToUse)) {
      showToast(`"${slugToUse}" URL koduyla bir kategori zaten mevcut.`);
      return;
    }

    addCategory({
      slug: slugToUse,
      name: {
        tr: nameTr.trim(),
        en: nameEn.trim() || nameTr.trim(),
      },
      description: {
        tr: descTr.trim(),
        en: descEn.trim() || descTr.trim(),
      },
      isActive,
    });

    setShowAddModal(false);
    setNameTr("");
    setNameEn("");
    setSlug("");
    setDescTr("");
    setDescEn("");
    setIsActive(true);
    showToast(`"${nameTr}" kategorisi başarıyla eklendi.`);
  };

  const handleStartEdit = (cat: Category) => {
    setEditingCategory(cat);
    setEditNameTr(cat.name.tr);
    setEditNameEn(cat.name.en || cat.name.tr);
    setEditSlug(cat.slug);
    setEditDescTr(cat.description?.tr || "");
    setEditDescEn(cat.description?.en || "");
    setEditIsActive(cat.isActive !== false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    updateCategory(editingCategory.id, {
      name: {
        tr: editNameTr.trim(),
        en: editNameEn.trim() || editNameTr.trim(),
      },
      slug: editSlug.trim() || editingCategory.slug,
      description: {
        tr: editDescTr.trim(),
        en: editDescEn.trim() || editDescTr.trim(),
      },
      isActive: editIsActive,
    });
    setEditingCategory(null);
    showToast(`"${editNameTr}" kategorisi güncellendi.`);
  };

  const handleDelete = (cat: Category) => {
    const productCount = products.filter((p) => p.category === cat.slug).length;
    if (productCount > 0) {
      const confirmDelete = window.confirm(
        `"${cat.name.tr}" kategorisine bağlı ${productCount} adet ürün var. Silmek istediğinize emin misiniz?`
      );
      if (!confirmDelete) return;
    } else {
      const confirmDelete = window.confirm(`"${cat.name.tr}" kategorisini silmek istiyor musunuz?`);
      if (!confirmDelete) return;
    }

    deleteCategory(cat.id);
    showToast(`"${cat.name.tr}" kategorisi silindi.`);
  };

  const handleToggleActive = (cat: Category) => {
    updateCategory(cat.id, { isActive: !cat.isActive });
    showToast(`"${cat.name.tr}" kategorisi ${!cat.isActive ? "aktif" : "pasif"} yapıldı.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl font-medium text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm">
        <div>
          <h3 className="font-serif text-lg text-slate-900 font-medium">Tasarım & Koleksiyon Kategorileri</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mağaza vitrininde ve ürün yönetiminde kullanılan kategorileri yönetin. Pasif kategoriler vitrin filtrelerinde gizlenir.
          </p>
        </div>

        <button
          onClick={() => {
            setNameTr("");
            setNameEn("");
            setSlug("");
            setDescTr("");
            setDescEn("");
            setIsActive(true);
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm"
        >
          <Plus className="w-4 h-4 text-luxury-gold" />
          <span>Yeni Kategori Ekle</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
              <tr>
                <th className="py-4 px-5">Kategori Adı (TR / EN)</th>
                <th className="py-4 px-5">URL / Slug Kodu</th>
                <th className="py-4 px-5">Tasarım Sayısı</th>
                <th className="py-4 px-5">Durum</th>
                <th className="py-4 px-5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Henüz kategori tanımlanmadı.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const productCount = products.filter((p) => p.category === cat.slug).length;
                  const isCatActive = cat.isActive !== false;

                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/80 transition">
                      {/* Name TR & EN */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-xs border border-amber-200/80">
                            <Tag className="w-4 h-4 text-luxury-gold" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 block text-sm">
                              {cat.name.tr}
                            </span>
                            <span className="text-[11px] text-slate-500 block">
                              EN: {cat.name.en || cat.name.tr}
                            </span>
                            {cat.description?.tr && (
                              <span className="text-[10px] text-slate-500 block line-clamp-1 max-w-xs mt-0.5">
                                {cat.description.tr}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Slug */}
                      <td className="py-4 px-5 font-mono text-slate-700 font-medium">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800">
                          {cat.slug}
                        </span>
                      </td>

                      {/* Product Count */}
                      <td className="py-4 px-5">
                        <span className="font-semibold text-slate-900 font-mono text-sm block">
                          {productCount}
                        </span>
                        <span className="text-[10px] text-slate-500 block">çift ayakkabı</span>
                      </td>

                      {/* Status Toggle */}
                      <td className="py-4 px-5">
                        <button
                          onClick={() => handleToggleActive(cat)}
                          className={`px-3 py-1 text-[11px] font-semibold rounded-full border transition ${
                            isCatActive
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                              : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200"
                          }`}
                        >
                          {isCatActive ? "Aktif (Vitrinde)" : "Pasif (Gizli)"}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleStartEdit(cat)}
                            className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition"
                            title="Düzenle"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(cat)}
                            className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Yeni Kategori Ekle */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 sm:p-8 space-y-5 text-slate-900 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <h3 className="font-serif text-xl font-medium tracking-wide text-slate-900">
                Yeni Kategori Ekle
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Kategori Adı (Türkçe) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Tül Perdeler"
                  value={nameTr}
                  onChange={(e) => {
                    setNameTr(e.target.value);
                    if (!slug) setSlug(generateSlug(e.target.value));
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Kategori Adı (İngilizce)
                </label>
                <input
                  type="text"
                  placeholder="Örn: Sheer Curtains"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  URL Kodu / Slug *
                </label>
                <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm focus-within:border-luxury-gold focus-within:bg-white focus-within:ring-1 focus-within:ring-luxury-gold">
                  <span className="text-slate-400 font-mono text-xs pr-1">category/</span>
                  <input
                    type="text"
                    required
                    placeholder="tul-perdeler"
                    value={slug}
                    onChange={(e) => setSlug(generateSlug(e.target.value))}
                    className="w-full bg-transparent font-mono text-slate-900 focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Açıklama (Türkçe - İsteğe Bağlı)
                </label>
                <textarea
                  rows={2}
                  placeholder="Özel tasarım heykelsi topuk koleksiyonu."
                  value={descTr}
                  onChange={(e) => setDescTr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="catActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-luxury-gold focus:ring-luxury-gold"
                />
                <label htmlFor="catActive" className="text-xs text-slate-700">
                  Bu kategori vitrinde aktif ve görünür olsun
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition shadow-sm"
                >
                  Kategoriyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Kategori Düzenle */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 sm:p-8 space-y-5 text-slate-900 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <h3 className="font-serif text-xl font-medium tracking-wide text-slate-900">
                Kategoriyi Düzenle: {editingCategory.name.tr}
              </h3>
              <button
                onClick={() => setEditingCategory(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Kategori Adı (Türkçe) *
                </label>
                <input
                  type="text"
                  required
                  value={editNameTr}
                  onChange={(e) => setEditNameTr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Kategori Adı (İngilizce)
                </label>
                <input
                  type="text"
                  value={editNameEn}
                  onChange={(e) => setEditNameEn(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  URL Kodu / Slug *
                </label>
                <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm focus-within:border-luxury-gold focus-within:bg-white focus-within:ring-1 focus-within:ring-luxury-gold">
                  <span className="text-slate-400 font-mono text-xs pr-1">category/</span>
                  <input
                    type="text"
                    required
                    value={editSlug}
                    onChange={(e) => setEditSlug(generateSlug(e.target.value))}
                    className="w-full bg-transparent font-mono text-slate-900 focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 mb-1.5 font-medium">
                  Açıklama (Türkçe)
                </label>
                <textarea
                  rows={2}
                  value={editDescTr}
                  onChange={(e) => setEditDescTr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editCatActive"
                  checked={editIsActive}
                  onChange={(e) => setEditIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-luxury-gold focus:ring-luxury-gold"
                />
                <label htmlFor="editCatActive" className="text-xs text-slate-700">
                  Bu kategori vitrinde aktif ve görünür olsun
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition shadow-sm"
                >
                  Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
