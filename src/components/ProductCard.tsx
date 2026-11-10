"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Product } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { Heart, Sliders, Sparkles, Star, ChevronRight } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { language, formatPrice } = useLanguage();
  const cart = useCart() as any;
  const { setQuickViewProduct } = cart;
  const [localWishlist, setLocalWishlist] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        return JSON.parse(localStorage.getItem("gokalp_wishlist") || "[]");
      } catch {
        return [];
      }
    }
    return [];
  });

  const isFavorite = cart?.isInWishlist
    ? cart.isInWishlist(product.id)
    : localWishlist.includes(product.id);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cart?.toggleWishlist) {
      cart.toggleWishlist(product.id);
    }
    setLocalWishlist((prev) => {
      const next = prev.includes(product.id)
        ? prev.filter((id: string) => id !== product.id)
        : [...prev, product.id];
      try {
        localStorage.setItem("gokalp_wishlist", JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  const getUnitLabel = () => {
    switch (product.curtainType) {
      case 'tul':
        return '/ metre tül';
      case 'stor':
      case 'zebra':
      case 'jaluzi':
      case 'plise':
        return '/ m²';
      case 'fon':
        return '/ kanat';
      default:
        return '';
    }
  };

  const getCurtainBadge = () => {
    switch (product.curtainType) {
      case 'tul':
        return 'Ütü İstemez';
      case 'stor':
        return '%100 Karartma';
      case 'zebra':
        return 'Çift Mekanizma';
      case 'fon':
        return 'Amerikan Pile';
      case 'jaluzi':
        return 'Doğal Ahşap';
      case 'plise':
        return 'Cam Balkon';
      default:
        return 'Özel Dikim';
    }
  };

  return (
    <div
      onClick={() => setQuickViewProduct(product)}
      className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-300 hover:border-emerald-600 hover:shadow-xl shadow-xs"
    >
      {/* Ürün Görsel Sahnesi */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        <Image
          src={product.images[0] || '/images/perde/tul-1.jpg'}
          alt={product.name[language]}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Favori Butonu */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 z-30 p-2 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 hover:bg-white transition shadow-sm text-slate-700"
          aria-label={isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"}
        >
          <Heart
            className={`w-4 h-4 transition ${
              isFavorite
                ? "fill-rose-500 text-rose-500"
                : "text-slate-600 hover:text-rose-500"
            }`}
          />
        </button>

        {/* Rozetler */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isBestSeller && (
            <span className="bg-amber-400 text-slate-900 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Çok Satan
            </span>
          )}
          <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-medium tracking-wide px-2 py-0.5 rounded-md">
            {getCurtainBadge()}
          </span>
        </div>

        {/* Puan Rozeti */}
        {product.rating && (
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-md text-xs flex items-center gap-1 border border-slate-200 shadow-xs">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">{product.rating}</span>
            <span className="text-slate-500 text-[10px]">({product.reviewCount || 0})</span>
          </div>
        )}

        {/* Hızlı Ölçü Butonu (Hover) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setQuickViewProduct(product);
          }}
          className="absolute bottom-3 right-3 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-emerald-700 shadow-md"
          aria-label="Ölçü ve Konfigüratör"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Ölçü Seç</span>
        </button>
      </div>

      {/* Ürün Bilgileri */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between bg-white">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="uppercase tracking-wider text-[10px] text-emerald-800 font-semibold">
              {product.category.replace('-perdeler', ' PERDE').replace('-modelleri', '').toUpperCase()}
            </span>
            <span className="text-[11px] text-slate-500">
              {product.colors.length} Renk Seçeneği
            </span>
          </div>

          <h3 className="font-serif text-base font-semibold text-slate-900 group-hover:text-emerald-700 transition line-clamp-1">
            {product.name[language]}
          </h3>

          {product.subtitle && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-normal">
              {product.subtitle[language]}
            </p>
          )}

          {/* Özellik hapları */}
          <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-slate-600">
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-medium">
              Kornişe Hazır
            </span>
            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-medium">
              Özel Ölçü
            </span>
          </div>
        </div>

        {/* Fiyat ve Buton */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Başlangıç</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                {formatPrice(product.price)}
              </span>
              <span className="text-[11px] text-slate-500">
                {getUnitLabel()}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through ml-1">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>
          
          <button
            type="button"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition flex items-center gap-0.5"
          >
            <span>Ölçü Gir</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
