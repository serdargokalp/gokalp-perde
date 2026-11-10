"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useCart, AVAILABLE_COUPONS } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { Product } from "@/types";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Gift,
  Sparkles,
  Tag,
  Check,
  AlertCircle,
  ShieldCheck,
  PackagePlus,
} from "lucide-react";

const UPSELL_PRODUCTS: Product[] = [
  {
    id: "upsell-rulet",
    slug: "kornise-kolay-gecmeli-rulet-seti",
    name: {
      tr: "Kolay Geçmeli Korniş Rulet Seti (50 Adet)",
      en: "Snap-on Curtain Rail Gliders (50 Pcs)",
    },
    subtitle: {
      tr: "Kırılmaz teflon ruletler, sessiz kayma mekanizması",
      en: "Unbreakable silent glide teflon rollers",
    },
    category: "Aksesuar",
    curtainType: "tul",
    price: 90,
    currency: "TRY",
    images: ["https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80"],
    colors: ["Standart Beyaz"],
    sizes: [1],
    material: {
      tr: "Teflon Plastik",
      en: "Teflon Polymer",
    },
    description: {
      tr: "Tüm standart korniş tipleriyle uyumlu, perdenizi zahmetsizce takmanızı sağlayan rulet seti.",
      en: "Compatible with all ceiling tracks.",
    },
    features: {
      tr: ["50 adet geçmeli rulet", "2 adet korniş stoperi dahil"],
      en: ["50 gliders", "2 end stops included"],
    },
    inStock: true,
  },
  {
    id: "upsell-bracol",
    slug: "luks-orgu-ipek-bracol-fon-bagi",
    name: {
      tr: "Lüks Örgülü Çift İpek Braçol (Fon Bağı)",
      en: "Luxury Braided Silk Curtain Tieback Pair",
    },
    subtitle: {
      tr: "Fon perdeleriniz için el örgüsü püsküllü bağlama",
      en: "Hand-braided tassel tieback pair",
    },
    category: "Aksesuar",
    curtainType: "fon",
    price: 180,
    currency: "TRY",
    images: ["https://images.unsplash.com/photo-1540518614846-7ede433c4b12?auto=format&fit=crop&w=400&q=80"],
    colors: ["Altın Varak", "Gümüş Gri", "Antrasit"],
    sizes: [1],
    material: {
      tr: "İpek İplik & Kristal Başlık",
      en: "Silk Thread & Crystal Finial",
    },
    description: {
      tr: "Fon perdelerinize saray şıklığı katacak çiftli braçol takımı.",
      en: "Luxury tieback pair for drapery.",
    },
    features: {
      tr: ["2 adet braçol", "Duvar L askı kancaları hediye"],
      en: ["2 tiebacks", "Wall hooks included"],
    },
    inStock: true,
  },
];

export default function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    subtotal,
    shipping,
    total,
    freeShippingThreshold,
    giftWrap,
    setGiftWrap,
    setIsCheckoutOpen,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
    discountAmount,
  } = useCart();
  const { language, formatPrice, t } = useLanguage();

  const [couponInput, setCouponInput] = useState("");

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      setCouponInput("");
    }
  };

  const handleApplySuggestedCoupon = (code: string) => {
    setCouponInput(code);
    applyCoupon(code);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setIsCartOpen(false)}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div 
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:w-[460px] max-w-full bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300 text-slate-900"
        >
          {/* Drawer Header */}
          <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-emerald-700" />
              </div>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                {t.cart.title}
              </h2>
              <span className="text-xs text-slate-500 font-semibold">({items.length})</span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 transition rounded-lg hover:bg-slate-200"
              aria-label="Sepeti Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-emerald-50 px-5 sm:px-6 py-3 border-b border-emerald-100">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider mb-1.5">
              {remainingForFreeShipping > 0 ? (
                <span className="text-slate-600">
                  <strong className="text-emerald-700 font-bold">{formatPrice(remainingForFreeShipping)}</strong>{" "}
                  {t.cart.freeShippingRemaining}
                </span>
              ) : (
                <span className="text-emerald-800 flex items-center gap-1 font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> {t.cart.freeShippingQualified}
                </span>
              )}
              <span className="text-slate-500 font-mono text-[10px]">{progressPercent}%</span>
            </div>
            <div className="w-full bg-emerald-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items & Upsell Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-white">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-4">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-base font-bold text-slate-800 mb-1">{t.cart.empty}</h3>
                <p className="text-xs text-slate-500 max-w-xs mb-6">{t.cart.emptySubtitle}</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold hover:bg-emerald-700 transition rounded-xl shadow-sm"
                >
                  {t.cart.startShopping}
                </button>
              </div>
            ) : (
              <>
                {/* Product List */}
                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const itemId = item.id || `${item.product.id}-${idx}`;
                    const config = item.curtainConfig;
                    const itemUnitPrice = item.unitPrice || item.product.price;
                    const itemTotalPrice = itemUnitPrice * item.quantity;

                    return (
                      <div
                        key={itemId}
                        className="flex gap-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <div className="relative w-20 h-24 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200">
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name[language]}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-serif text-xs sm:text-sm text-slate-900 font-bold line-clamp-1">
                                {item.product.name[language]}
                              </h4>
                              <button
                                onClick={() => removeFromCart(itemId)}
                                className="text-slate-400 hover:text-rose-600 p-1 transition"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Perde Ölçü ve Konfigürasyon Bilgileri */}
                            {config ? (
                              <div className="text-[11px] text-slate-600 mt-1 space-y-0.5">
                                <div className="text-emerald-700 font-bold font-mono">
                                  {config.width} cm (En) × {config.height} cm (Boy)
                                </div>
                                <div className="text-slate-500">
                                  {item.color}
                                  {config.pleat && ` • ${config.pleat.toUpperCase()} Pile`}
                                  {config.caseType === 'aluminyum_kapali_kaset' && ` • Kapalı Kaset`}
                                  {config.mechanismSide && ` • ${config.mechanismSide === 'sol' ? 'Sol' : 'Sağ'} Zincir`}
                                  {config.wing && ` • ${config.wing === 'cift_kanat' ? 'Çift Kanat' : 'Tek Kanat'}`}
                                </div>
                                {item.customNote && (
                                  <div className="text-[10px] text-slate-500 italic line-clamp-1">
                                    Not: {item.customNote}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-[11px] text-slate-500 mt-1">
                                <span>{item.color}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-200">
                            <div className="flex items-center border border-slate-200 rounded-md bg-white">
                              <button
                                onClick={() =>
                                  updateQuantity(itemId, item.quantity - 1)
                                }
                                className="px-2 py-1 text-slate-500 hover:text-slate-900 text-xs"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 text-xs font-mono text-slate-900 font-bold">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(itemId, item.quantity + 1)
                                }
                                className="px-2 py-1 text-slate-500 hover:text-slate-900 text-xs"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-xs sm:text-sm font-bold text-slate-900">
                              {formatPrice(itemTotalPrice)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Kupon Kodu Giriş Alanı */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <Tag className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{language === "tr" ? "İndirim Kuponu" : "Discount Coupon"}</span>
                    </div>
                    {appliedCoupon && (
                      <span className="text-[10px] text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                        <Check className="w-3 h-3" /> Aktif
                      </span>
                    )}
                  </div>

                  {appliedCoupon ? (
                    /* Active Coupon Badge */
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-xs animate-in fade-in">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-800 tracking-wider">
                            {appliedCoupon.code}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            ({appliedCoupon.description})
                          </span>
                        </div>
                        {discountAmount > 0 ? (
                          <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">
                            -{formatPrice(discountAmount)} indirim uygulandı
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-700 mt-0.5 block">
                            Sepet tutarınız kupon bareminin altına düştü.
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-md hover:bg-slate-200 transition"
                        title="Kuponu Kaldır"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    /* Coupon Input Form */
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={language === "tr" ? "Kupon kodu (örn: GOKALP10)" : "Promo code"}
                        className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition"
                      >
                        {language === "tr" ? "Uygula" : "Apply"}
                      </button>
                    </form>
                  )}

                  {/* Coupon Error */}
                  {couponError && (
                    <div className="flex items-center gap-1.5 text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}

                  {/* Quick Coupon Suggestions */}
                  {!appliedCoupon && (
                    <div className="pt-1">
                      <span className="text-[10px] text-slate-500 block mb-1.5 uppercase tracking-wider font-medium">
                        {language === "tr" ? "Önerilen Kuponlar:" : "Suggested Coupons:"}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {AVAILABLE_COUPONS.map((cp) => (
                          <button
                            key={cp.code}
                            type="button"
                            onClick={() => handleApplySuggestedCoupon(cp.code)}
                            className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-emerald-600 text-[10px] text-slate-700 hover:text-emerald-800 rounded font-mono transition"
                          >
                            +{cp.code} ({cp.type === "percentage" ? `%${cp.value}` : `₺${cp.value}`})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sepet İçi Çapraz Satış (Perde Tamamlayıcıları) */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-slate-700 font-bold flex items-center gap-1.5">
                      <PackagePlus className="w-3.5 h-3.5 text-emerald-700" />
                      {language === "tr" ? "Perde Aksesuarları & Ruletler" : "Curtain Accessories"}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      {language === "tr" ? "Özel Fiyat" : "Special Price"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {UPSELL_PRODUCTS.map((upsell) => {
                      const isAlreadyInCart = items.some((i) => i.product.id === upsell.id);

                      return (
                        <div
                          key={upsell.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 pr-2">
                            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center flex-shrink-0 text-emerald-700 font-bold">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 text-left">
                              <span className="text-[11px] font-bold text-slate-900 block truncate">
                                {upsell.name[language]}
                              </span>
                              <span className="text-[10px] text-emerald-700 font-bold font-mono">
                                {formatPrice(upsell.price)}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isAlreadyInCart}
                            onClick={() => addToCart(upsell, 1, "Standart", 1)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex-shrink-0 flex items-center gap-1 ${
                              isAlreadyInCart
                                ? "bg-emerald-100 text-emerald-800 cursor-default"
                                : "bg-slate-900 hover:bg-emerald-700 text-white"
                            }`}
                          >
                            {isAlreadyInCart ? (
                              <>
                                <Check className="w-3 h-3" /> Eklendi
                              </>
                            ) : (
                              "+ Ekle"
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Drawer Footer & Checkout Trigger */}
          {items.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-slate-200 bg-white space-y-4 flex-shrink-0 shadow-lg">
              {/* Gift Wrap Toggle */}
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none hover:text-slate-900">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <Gift className="w-3.5 h-3.5 text-emerald-700" />
                <span>Özel hediye / koruma kılıfı ambalajı</span>
              </label>

              {/* Subtotal, Discounts, and Total */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-semibold text-slate-900">{formatPrice(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>
                      {language === "tr" ? "Kupon İndirimi" : "Coupon Discount"} ({appliedCoupon?.code})
                    </span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.shipping}</span>
                  <span className="text-emerald-700 font-semibold">{shipping === 0 ? "Ücretsiz Kargo" : formatPrice(shipping)}</span>
                </div>

                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>{t.cart.total}</span>
                  <span className="text-emerald-700 font-mono text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-4 bg-slate-900 hover:bg-emerald-700 text-white text-xs uppercase tracking-widest font-bold rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-md"
              >
                <span>{t.cart.checkout}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
