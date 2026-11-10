"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import {
  ShoppingBag,
  Menu,
  X,
  Phone,
  ShieldCheck,
  User,
  LogOut,
  ChevronDown,
  Package,
  Heart,
  Ruler,
  MessageCircle,
  Search,
  Sparkles,
  Scissors
} from "lucide-react";
import FitFinderModal from "@/components/FitFinderModal";

export default function Header() {
  const { language } = useLanguage();
  const {
    totalItemCount,
    setIsCartOpen,
    wishlist,
    setIsWishlistOpen,
    selectedCategory,
    setSelectedCategory,
    catalogSearch,
    setCatalogSearch,
  } = useCart();
  const { customer, setIsAuthModalOpen, logout } = useCustomerAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);

  const headerCategories = [
    { key: "all", label: "Tüm Perdeler" },
    { key: "tul-perdeler", label: "Tül Perdeler" },
    { key: "stor-perdeler", label: "Stor Perdeler" },
    { key: "zebra-perdeler", label: "Zebra Perdeler" },
    { key: "fon-perdeler", label: "Fon Perdeler" },
    { key: "jaluzi-perdeler", label: "Jaluzi Modelleri" },
    { key: "plise-perdeler", label: "Cam Balkon Plise" },
  ];

  const handleSelectCategory = (catKey: string) => {
    setSelectedCategory(catKey);
    setMobileMenuOpen(false);
    const el = document.getElementById("katalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("modal=guide")) {
      setIsMeasureGuideOpen(true);
    }
  }, []);

  return (
    <>
      {/* 1. Top Bar: Kurumsal Güven & İletişim */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>%100 Ölçü Uyumu ve Atölye Dikiş Garantisi</span>
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-slate-400">Tüm Türkiye'ye Ücretsiz Hızlı Kargo</span>
          </div>

          <div className="flex items-center space-x-4 text-xs font-medium">
            <a
              href="https://api.whatsapp.com/send?phone=905394419849&text=Merhaba%20G%C3%B6kalp%20Perde%2C%20%C3%B6l%C3%A7%C3%BC%20ve%20sipari%C5%9F%20hakk%C4%B1nda%20dan%C4%B1%C5%9Fmak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-slate-300"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp: 0539 441 98 49</span>
            </a>
            <span className="text-slate-600">|</span>
            <Link
              href="/siparis-takip"
              className="hover:text-amber-400 transition-colors flex items-center gap-1 text-slate-300"
            >
              <Package className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Siparişimi Sorgula</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Header Bar: Logo, Arama ve Kullanıcı Aksiyonları */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 sm:gap-8">
          
          {/* Mobil Menü Butonu */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-emerald-700 focus:outline-none"
              aria-label="Menüyü Aç/Kapat"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Logo (Sol Taraf - Asla Çakışmaz) */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-serif text-xl font-bold shadow-sm group-hover:bg-emerald-700 transition">
              G
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900 group-hover:text-emerald-700 transition">
                GÖKALP PERDE
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-medium">
                Özel Ölçü Dikim Atölyesi
              </span>
            </div>
          </Link>

          {/* Orta: Arama Çubuğu */}
          <div className="hidden lg:flex flex-1 max-w-lg relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tül perde, stor, zebra, blackout veya fon perde ara..."
              value={catalogSearch}
              onChange={(e) => {
                setCatalogSearch(e.target.value);
                const el = document.getElementById("katalog");
                if (el && e.target.value.trim().length > 1) {
                  el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="w-full bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-600 rounded-full pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition shadow-xs font-medium"
            />
          </div>

          {/* Sağ: Aksiyon Butonları (Ölçü Rehberi, Giriş, Favoriler, Sepet) */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            
            {/* Ölçü Rehberi Butonu */}
            <button
              type="button"
              onClick={() => setIsMeasureGuideOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition shadow-xs"
            >
              <Ruler className="w-3.5 h-3.5 text-emerald-700" />
              <span>Ölçü Rehberi</span>
            </button>

            {/* Kullanıcı Giriş / Profil */}
            {customer ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full hover:border-slate-400 transition bg-white"
                  aria-label="Kullanıcı Menüsü"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px]">
                    {customer.name ? customer.name.slice(0, 1) : <User className="w-3 h-3" />}
                  </div>
                  <span className="text-xs font-medium max-w-[100px] truncate">
                    {customer.name || customer.phone}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-800">{customer.name || "Değerli Müşterimiz"}</p>
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">{customer.phone}</p>
                    </div>
                    <Link
                      href="/siparis-takip"
                      onClick={() => setUserDropdownOpen(false)}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition"
                    >
                      <Package className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Siparişlerim & Ölçü Durumu</span>
                    </Link>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-600" />
                      <span>Çıkış Yap</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full hover:border-slate-300 transition"
              >
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>Giriş Yap</span>
              </button>
            )}

            {/* Favorilerim Butonu */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-slate-700 hover:text-emerald-700 transition"
              aria-label="Favorilerim"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Sepetim Butonu */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white hover:bg-emerald-700 transition text-xs font-semibold shadow-xs"
              aria-label="Sepeti Aç"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {totalItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-amber-400 text-slate-900 text-[10px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {totalItemCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Sepetim</span>
            </button>
          </div>

        </div>

        {/* 3. Kategori Navigasyon Çubuğu (Temiz & Beyaz) */}
        <div className="border-t border-slate-100 bg-slate-50/70 hidden md:block">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between text-xs font-medium text-slate-700 py-2 overflow-x-auto scrollbar-none gap-4">
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
              {headerCategories.map((cat) => {
                const isActive = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => handleSelectCategory(cat.key)}
                    className={`px-3 py-1.5 rounded-full text-xs transition whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white font-bold shadow-xs"
                        : "text-slate-700 hover:text-emerald-800 hover:bg-slate-200/70 font-semibold"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center space-x-4 shrink-0 text-slate-600">
              <button
                type="button"
                onClick={() => setIsMeasureGuideOpen(true)}
                className="hover:text-emerald-700 transition flex items-center gap-1 text-emerald-800 font-semibold cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5 text-emerald-700" />
                <span>Nasıl Ölçü Alınır?</span>
              </button>
              <Link href="/siparis-takip" className="hover:text-emerald-700 transition">
                Sipariş Takibi
              </Link>
            </div>
          </div>
        </div>

        {/* Mobil Açılır Menü */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 p-5 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Perde modeli ara..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="w-full bg-slate-100 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium"
              />
            </div>

            <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-800">
              {headerCategories.map((cat) => {
                const isActive = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => handleSelectCategory(cat.key)}
                    className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? "bg-slate-900 text-white font-bold"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsMeasureGuideOpen(true);
                  }}
                  className="w-full py-2 px-3 text-left text-emerald-700 font-semibold flex items-center gap-1.5 hover:bg-emerald-50 rounded-xl text-xs"
                >
                  <Ruler className="w-4 h-4" />
                  <span>Ölçü Alma Rehberi</span>
                </button>
                <Link
                  href="/siparis-takip"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2 px-3 text-slate-700 hover:text-emerald-700 flex items-center gap-1.5 hover:bg-slate-50 rounded-xl text-xs font-semibold"
                >
                  <Package className="w-4 h-4 text-amber-500" />
                  <span>Siparişimi Sorgula</span>
                </Link>
              </div>
            </nav>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>0850 346 02 24</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700 font-medium">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp: 0539 441 98 49</span>
              </div>
            </div>
          </div>
        )}
      </header>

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
