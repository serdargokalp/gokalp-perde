"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { getSizeStock, getFirstInStockSize } from "@/utils/stock";
import {
  X,
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function WishlistModal() {
  const {
    wishlist,
    toggleWishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    products,
    addToCart,
    setIsCartOpen,
  } = useCart();
  const { language, formatPrice, t } = useLanguage();

  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  if (!isWishlistOpen) return null;

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleSelectSize = (productId: string, size: number) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCartFromWishlist = (product: (typeof products)[0]) => {
    const sizeToUse =
      selectedSizes[product.id] ||
      getFirstInStockSize(product.id, product.sizes) ||
      product.sizes[0];

    addToCart(product, sizeToUse, undefined, 1);
    setAddedNotice(product.id);
    setTimeout(() => {
      setAddedNotice(null);
    }, 1500);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setIsWishlistOpen(false)}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div 
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:w-[460px] max-w-full bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-white z-10">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20" />
              <h2 className="font-serif text-lg tracking-wider text-slate-900 uppercase font-semibold">
                {language === "tr" ? "Favorilerim" : "My Wishlist"}
              </h2>
              <span className="text-xs text-slate-500 font-medium">({wishlistProducts.length})</span>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-2 text-slate-400 hover:text-slate-800 transition rounded-full hover:bg-slate-100"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Subheader Banner */}
          <div className="bg-slate-50 px-5 sm:px-6 py-2.5 border-b border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              {language === "tr" ? "Özel Perde Seçkileriniz" : "Your Curated Favorites"}
            </span>
            {wishlistProducts.length > 0 && (
              <span className="text-emerald-700 font-mono text-[11px] font-bold">
                {wishlistProducts.length} {language === "tr" ? "Ürün" : "Items"}
              </span>
            )}
          </div>

          {/* Product List or Empty State */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {wishlistProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-4">
                  <Heart className="w-7 h-7 text-slate-400" />
                </div>
                <h3 className="font-serif text-base text-slate-900 font-bold mb-1.5">
                  {language === "tr" ? "Favoriler Listeniz Henüz Boş" : "Your Wishlist is Empty"}
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mb-6 leading-relaxed">
                  {language === "tr"
                    ? "Perde modellerimizi incelerken kalp ikonuna dokunarak beğendiklerinizi buraya kaydedebilirsiniz."
                    : "Save your favorite curtain models by tapping the heart icon as you explore the collection."}
                </p>
                <button
                  type="button"
                  onClick={() => setIsWishlistOpen(false)}
                  className="px-6 py-2.5 bg-slate-900 text-white text-xs uppercase tracking-widest font-semibold hover:bg-emerald-700 transition rounded-lg shadow-md"
                >
                  {language === "tr" ? "Koleksiyonu Keşfet" : "Explore Collections"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {wishlistProducts.map((product) => {
                  const currentSize =
                    selectedSizes[product.id] ||
                    getFirstInStockSize(product.id, product.sizes) ||
                    product.sizes[0];

                  const isAdded = addedNotice === product.id;

                  return (
                    <div
                      key={product.id}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3"
                    >
                      <div className="flex gap-3.5 items-start">
                        {/* Image */}
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={() => setIsWishlistOpen(false)}
                          className="relative w-20 h-20 bg-slate-200 rounded-lg overflow-hidden shrink-0 group border border-slate-200"
                        >
                          <Image
                            src={product.images[0]}
                            alt={product.name[language]}
                            fill
                            className="object-cover group-hover:scale-105 transition duration-300"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium block">
                                {product.category}
                              </span>
                              <Link
                                href={`/product/${product.slug}`}
                                onClick={() => setIsWishlistOpen(false)}
                                className="font-serif text-sm text-slate-900 font-bold hover:text-emerald-700 transition line-clamp-1 block"
                              >
                                {product.name[language]}
                              </Link>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 transition"
                              title={language === "tr" ? "Favorilerden Çıkar" : "Remove"}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-sm font-bold text-emerald-700 font-mono">
                              {formatPrice(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-slate-400 line-through">
                                {formatPrice(product.originalPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Add to Cart CTA */}
                      <button
                        type="button"
                        onClick={() => handleAddToCartFromWishlist(product)}
                        className={`w-full py-2.5 rounded-lg text-xs uppercase tracking-wider font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                          isAdded
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900 hover:bg-emerald-700 text-white"
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {isAdded
                            ? (language === "tr" ? "Sepete Eklendi!" : "Added to Cart!")
                            : t.product.addToCart}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {wishlistProducts.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-slate-200 bg-slate-50 space-y-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsWishlistOpen(false);
                  setIsCartOpen(true);
                }}
                className="w-full py-3.5 bg-slate-900 text-white text-xs uppercase tracking-widest font-bold rounded-xl hover:bg-emerald-700 transition flex items-center justify-center gap-2 shadow-md"
              >
                <span>{language === "tr" ? "Sepetime Git" : "Go to Cart"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-900 uppercase tracking-widest py-1 transition font-semibold"
              >
                {language === "tr" ? "Alışverişe Devam Et" : "Continue Shopping"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
