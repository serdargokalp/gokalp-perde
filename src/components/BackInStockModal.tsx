"use client";

import React, { useState, useEffect } from "react";
import { X, Bell, CheckCircle2, Sparkles, Send } from "lucide-react";
import { Product } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

interface BackInStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  selectedSize: number | null;
}

export default function BackInStockModal({
  isOpen,
  onClose,
  product,
  selectedSize,
}: BackInStockModalProps) {
  const { language } = useLanguage();
  const isTr = language === "tr";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
      setSubmitted(false);
      try {
        const savedCustomer = localStorage.getItem("gokalp_customer");
        if (savedCustomer) {
          const parsed = JSON.parse(savedCustomer);
          if (parsed.name) setFullName(parsed.name);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.email) setEmail(parsed.email);
        }
      } catch (e) {
        console.error(e);
      }
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const existingRaw = localStorage.getItem("gokalp_back_in_stock");
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];

      const requestEntry = {
        id: `bis-${Date.now()}`,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name.tr,
        size: selectedSize || product.sizes[0],
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        createdAt: new Date().toISOString(),
      };

      existingList.push(requestEntry);
      localStorage.setItem("gokalp_back_in_stock", JSON.stringify(existingList));

      setTimeout(() => {
        setLoading(false);
        setSubmitted(true);
      }, 500);
    } catch (err) {
      console.error("Back in stock save error:", err);
      setLoading(false);
      setSubmitted(true);
    }
  };

  const currentSize = selectedSize || product.sizes[0];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 text-slate-900 my-8"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200 relative z-10">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold block">
                Atölye Bildirim Kaydı
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-slate-900 font-bold">
                {isTr ? "Talebiniz Alındı" : "Request Received"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto pt-1">
                {isTr
                  ? "Talebiniz atölyemize iletildi. Model stoğa girdiği an SMS ile bilgilendirileceksiniz."
                  : "Your request has been forwarded to our atelier. You will be notified via SMS as soon as this item is restocked."}
              </p>
            </div>

            <div className="pt-4">
              <button
                onClick={onClose}
                className="w-full py-3 bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                {isTr ? "Tamam" : "Close"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 relative z-10">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="p-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <Bell className="w-4 h-4 text-emerald-700" />
                </span>
                <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold">
                  Atölye Stok Bildirimi
                </span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {isTr ? "Stoğa Girdiğinde İlk Sizin Haberiniz Olsun" : "Be The First to Know When Back in Stock"}
              </h2>

              {/* Target Product & Size Badge */}
              <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-900 font-bold block">
                    {product.name[language]}
                  </span>
                  <span className="text-emerald-700 font-mono text-[11px] font-semibold">
                    Ölçü / Varyant: {currentSize}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-rose-100 border border-rose-200 text-rose-700">
                  {isTr ? "Tükendi" : "Out of Stock"}
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1.5 font-semibold">
                  {isTr ? "Adınız Soyadınız *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isTr ? "Örn: Ahmet Yılmaz" : "e.g. John Doe"}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1.5 font-semibold">
                  {isTr ? "Telefon Numarası (SMS Bildirimi İçin) *" : "Phone Number (For SMS Alert) *"}
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+90 532 000 00 00"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1.5 font-semibold">
                  {isTr ? "E-Posta Adresi (Opsiyonel)" : "Email Address (Optional)"}
                </label>
                <input
                  type="email"
                  placeholder="isim@ornek.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-slate-900 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-md"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{isTr ? "Bildirim Talebi Oluştur" : "Notify Me When Restocked"}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-slate-500 text-center leading-normal">
                {isTr
                  ? "Atölyemizde kumaş dokuma ve dikim tamamlandığında numaranıza öncelikli sipariş bağlantısı gönderilecektir."
                  : "You will receive an exclusive priority purchase link via SMS as soon as this item finishes tailoring."}
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
