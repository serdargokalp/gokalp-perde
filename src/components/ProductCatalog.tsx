"use client";

import React, { useState, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import ProductCard from "./ProductCard";
import { Search, Filter, Ruler, Sparkles, CheckCircle2 } from "lucide-react";
import FitFinderModal from "./FitFinderModal";

export default function ProductCatalog() {
  const { language } = useLanguage();
  const {
    products,
    categories: dynamicCategories,
    selectedCategory,
    setSelectedCategory,
    catalogSearch,
    setCatalogSearch,
  } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "newest">("featured");
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);

  // Kategori Listesi (Sadece Perde Kategorileri)
  const categoryFilters = useMemo(() => {
    const list = [{ key: "all", label: "Tüm Perde Modelleri" }];
    const activeCats = (dynamicCategories || []).filter(
      (c) => c.isActive !== false && !c.slug.includes("stiletto") && !c.slug.includes("bot") && !c.slug.includes("sand")
    );
    activeCats.forEach((c) => {
      const label = c.name[language] || c.name.tr || c.slug;
      list.push({ key: c.slug, label });
    });
    return list;
  }, [dynamicCategories, language]);

  // Filtreleme
  const filteredProducts = products.filter((p) => {
    // Ayakkabı ürünleri varsa kesinlikle hariç tut
    if ((p as any).heelHeight && !(p as any).curtainType) return false;

    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const effectiveSearch = (searchQuery || catalogSearch).trim().toLowerCase();
    const matchesSearch =
      !effectiveSearch ||
      p.name[language].toLowerCase().includes(effectiveSearch) ||
      (p.subtitle && p.subtitle[language].toLowerCase().includes(effectiveSearch)) ||
      (p.curtainType && p.curtainType.toLowerCase().includes(effectiveSearch));
    return matchesCategory && matchesSearch;
  });

  // Sıralama
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price_asc") return a.price - b.price;
    if (sortBy === "price_desc") return b.price - a.price;
    if (sortBy === "newest") return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
  });

  return (
    <>
      <section id="katalog" className="py-16 bg-white text-slate-900 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          {/* Bölüm Başlığı */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-widest font-semibold text-emerald-700 block mb-2">
              ÖZEL ÖLÇÜ PERDE DİKİM KATALOĞU
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2.5">
              Pencerenize Göre Dikilen Perde Modelleri
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm font-normal leading-relaxed">
              Her pencerenin ölçüsü, korniş boyu ve ışık açısı farklıdır. Beğendiğiniz modelin üzerine tıklayarak santimetrik en, boy ve pile sıklığınızı belirleyip anlık fiyatı görebilirsiniz.
            </p>
          </div>

          {/* Filtre ve Arama Alanı */}
          <div className="mb-8 space-y-4">
            
            {/* Kategori Butonları (Açık Gri / Emerald) */}
            <div className="flex items-center justify-start sm:justify-center overflow-x-auto pb-2 scrollbar-none gap-2">
              {categoryFilters.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all border ${
                    selectedCategory === cat.key
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Arama & Sıralama Kontrolleri */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Model adı, kumaş türü veya perde ara..."
                  value={searchQuery || catalogSearch}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCatalogSearch(e.target.value);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition font-medium"
                />
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsMeasureGuideOpen(true)}
                  className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 transition flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl"
                >
                  <Ruler className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Ölçü Alma Rehberi</span>
                </button>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-emerald-600 shadow-xs"
                  >
                    <option value="featured">Öne Çıkanlar</option>
                    <option value="newest">En Yeniler</option>
                    <option value="price_asc">Fiyat: Düşükten Yükseğe</option>
                    <option value="price_desc">Fiyat: Yüksekten Düşüğe</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Ürün Kartları Gridi */}
          {sortedProducts.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
              <p className="text-slate-500 text-sm mb-2">Bu filtreye uygun perde modeli bulunamadı.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                  setCatalogSearch("");
                }}
                className="text-xs text-emerald-700 font-semibold underline hover:text-emerald-800"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Atölye Destek Bandı */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Özel Pencere Ölçünüz mü Var?</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Standart dışı, yüksek tavan veya geniş cephe pencereleriniz için atölyemiz istediğiniz ölçüde kesim ve dikim yapmaktadır.
                </p>
              </div>
            </div>
            <a
              href="https://api.whatsapp.com/send?phone=905394419849&text=Merhaba%2C%20özel%20pencere%20ölçüm%20için%20fiyat%20öğrenmek%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap shadow-sm transition"
            >
              WhatsApp'tan Fiyat Sor →
            </a>
          </div>

        </div>
      </section>

      {/* Ölçü Rehberi Modalı */}
      {isMeasureGuideOpen && (
        <FitFinderModal 
          isOpen={isMeasureGuideOpen} 
          onClose={() => setIsMeasureGuideOpen(false)} 
        />
      )}
    </>
  );
}
