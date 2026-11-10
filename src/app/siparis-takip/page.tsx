"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { Order } from "@/types";
import { getCarrierTrackingUrl } from "@/utils/analytics";
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Package,
  ArrowLeft,
  MessageCircle,
  ExternalLink,
  MapPin,
  Calendar,
  ShieldCheck,
  ChevronRight,
  Scissors,
  Ruler,
  AlertCircle,
  RotateCcw,
  Check,
  Sparkles,
} from "lucide-react";

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  items: Array<{
    productName: string;
    size: number;
    color: string;
    quantity: number;
    price: number;
  }>;
  type: "refund" | "exchange";
  reason: string;
  customerNote?: string;
  agreementCode: string;
  carrier: string;
  status: "pending" | "approved" | "completed" | "rejected";
  createdAt: string;
}

function OrderTrackingContent() {
  const { orders } = useCart();
  const { formatPrice } = useLanguage();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [matchedOrders, setMatchedOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [isRmaModalOpen, setIsRmaModalOpen] = useState(false);
  const [rmaStep, setRmaStep] = useState<"form" | "success">("form");
  const [rmaSelectedIndices, setRmaSelectedIndices] = useState<number[]>([]);
  const [rmaType, setRmaType] = useState<"refund" | "exchange">("refund");
  const [rmaReason, setRmaReason] = useState<string>("Ölçü Uygun Gelmedi (Tadilat İsteği)");
  const [rmaNote, setRmaNote] = useState<string>("");
  const [createdRmaRequest, setCreatedRmaRequest] = useState<ReturnRequest | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gokalp_perde_return_requests");
      if (saved) {
        setReturnRequests(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Return requests parse error:", e);
    }
  }, []);

  const handleOpenRmaModal = () => {
    if (!selectedOrder) return;
    setRmaSelectedIndices(selectedOrder.items.map((_, i) => i));
    setRmaType("refund");
    setRmaReason("Ölçü Uygun Gelmedi (Tadilat İsteği)");
    setRmaNote("");
    setRmaStep("form");
    setIsRmaModalOpen(true);
  };

  const toggleItemSelection = (index: number) => {
    setRmaSelectedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleSubmitRma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || rmaSelectedIndices.length === 0) return;

    const rmaCodeNumber = Math.floor(100000 + Math.random() * 900000);
    const agreementCode = `GK-TADILAT-${rmaCodeNumber}`;

    const itemsToReturn = rmaSelectedIndices.map((idx) => {
      const item = selectedOrder.items[idx];
      return {
        productName: item.product.name.tr,
        size: item.size || 1,
        color: item.color,
        quantity: item.quantity,
        price: item.product.price,
      };
    });

    const newRequest: ReturnRequest = {
      id: agreementCode,
      orderId: selectedOrder.id,
      customerName: selectedOrder.customerName,
      phone: selectedOrder.phone,
      email: selectedOrder.email,
      items: itemsToReturn,
      type: rmaType,
      reason: rmaReason,
      customerNote: rmaNote.trim() || undefined,
      agreementCode,
      carrier: "Yurtiçi Kargo",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const updated = [newRequest, ...returnRequests];
    setReturnRequests(updated);
    try {
      localStorage.setItem("gokalp_perde_return_requests", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    setCreatedRmaRequest(newRequest);
    setRmaStep("success");
  };

  const handleSearch = (searchTerm: string) => {
    const clean = searchTerm.trim().toLowerCase();
    if (!clean) {
      setMatchedOrders([]);
      setSelectedOrder(null);
      setHasSearched(false);
      return;
    }

    setHasSearched(true);
    const matches = orders.filter((o) => {
      const matchId = o.id.toLowerCase().includes(clean);
      const matchPhone = o.phone ? o.phone.replace(/\s+/g, "").includes(clean.replace(/\s+/g, "")) : false;
      const matchName = o.customerName ? o.customerName.toLowerCase().includes(clean) : false;
      const matchTracking = o.trackingNumber ? o.trackingNumber.toLowerCase().includes(clean) : false;
      return matchId || matchPhone || matchName || matchTracking;
    });

    setMatchedOrders(matches);
    if (matches.length === 1) {
      setSelectedOrder(matches[0]);
    } else if (matches.length === 0) {
      setSelectedOrder(null);
    }
  };

  useEffect(() => {
    const q = searchParams.get("query") || searchParams.get("id") || searchParams.get("phone");
    if (q) {
      setQuery(q);
      handleSearch(q);
    }
  }, [searchParams, orders]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 px-6 py-4 shadow-xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-600 hover:text-emerald-700 font-semibold transition group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition" />
            <span>Mağazaya Dön</span>
          </Link>

          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-serif text-base font-bold shadow-xs">
              G
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif text-base font-bold tracking-tight text-slate-900">
                GÖKALP PERDE
              </span>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-medium">
                Özel Ölçü Dikim & Kargo Takibi
              </span>
            </div>
          </Link>

          <a
            href="https://api.whatsapp.com/send?phone=905394419849&text=Merhaba%20G%C3%B6kalp%20Perde%2C%20sipari%C5%9Fim%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum."
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-800 font-semibold transition"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Atölye Destek: 0539 441 98 49</span>
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-6 py-12 w-full flex-1 space-y-10">
        {/* Hero & Search Box */}
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <Scissors className="w-3.5 h-3.5 text-emerald-600" />
            <span>Özel Dikim & Kargo Takip Portalı</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-slate-900 font-bold tracking-tight">
            Perde Siparişinizin Durumunu Öğrenin
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
            Sipariş numaranızı (Örn: <strong className="text-emerald-700 font-mono">GP-982144</strong>) veya sipariş esnasında verdiğiniz telefon numaranızı girerek atölye dikim ve kargo takip durumuna ulaşabilirsiniz.
          </p>

          <form onSubmit={onSubmit} className="pt-4 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Örn: GP-982144 veya 0532..."
                className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition shadow-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 bg-slate-900 hover:bg-emerald-700 text-white font-semibold uppercase tracking-wider text-xs rounded-xl transition duration-200 shadow-sm flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Sorgula</span>
            </button>
          </form>
        </div>

        {/* Multiple Matches Selector */}
        {hasSearched && matchedOrders.length > 1 && !selectedOrder && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <h3 className="font-serif text-lg text-slate-900 font-bold">
              Eşleşen Siparişler ({matchedOrders.length})
            </h3>
            <p className="text-xs text-slate-500">
              Telefon numaranıza ait birden fazla perde siparişi bulundu. İncelemek istediğiniz siparişi seçiniz:
            </p>
            <div className="divide-y divide-slate-100">
              {matchedOrders.map((ord) => (
                <button
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className="w-full py-3.5 flex items-center justify-between text-left hover:bg-slate-50 px-3 rounded-lg transition group"
                >
                  <div>
                    <span className="font-mono text-emerald-700 font-bold text-sm group-hover:underline">
                      #{ord.id}
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      {new Date(ord.createdAt).toLocaleDateString("tr-TR")} • {ord.items.length} Kalem Perde • {formatPrice(ord.total)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full border ${
                        ord.status === "delivered"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : ord.status === "shipped"
                          ? "bg-sky-50 text-sky-800 border-sky-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {ord.status === "delivered" ? "Teslim Edildi" : ord.status === "shipped" ? "Kargoda" : "Atölyede Dikimde"}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Order Details */}
        {selectedOrder && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {matchedOrders.length > 1 && (
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-xs text-emerald-700 hover:underline inline-flex items-center gap-1 font-semibold"
              >
                &larr; Diğer Siparişlere Dön
              </button>
            )}

            {/* Status Stepper Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8 shadow-sm relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xl sm:text-2xl text-slate-900">
                      #{selectedOrder.id}
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full border ${
                        selectedOrder.status === "delivered"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : selectedOrder.status === "shipped"
                          ? "bg-sky-50 text-sky-800 border-sky-200"
                          : selectedOrder.status === "cancelled"
                          ? "bg-rose-50 text-rose-800 border-rose-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {selectedOrder.status === "delivered"
                        ? "Teslim Edildi"
                        : selectedOrder.status === "shipped"
                        ? "Kargoya Verildi"
                        : selectedOrder.status === "cancelled"
                        ? "İptal Edildi"
                        : "Atölyede Dikimde"}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Sipariş Tarihi: {new Date(selectedOrder.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                {/* Tracking Link Action */}
                {selectedOrder.trackingNumber && (
                  <div className="flex flex-col items-start sm:items-end gap-1">
                    <span className="text-[11px] text-slate-500">
                      Kargo: <strong className="text-slate-900">{selectedOrder.trackingCarrier || "Yurtiçi Kargo"}</strong>
                    </span>
                    <span className="text-xs font-mono text-emerald-700 font-bold">
                      Takip No: {selectedOrder.trackingNumber}
                    </span>
                    {getCarrierTrackingUrl(selectedOrder.trackingCarrier, selectedOrder.trackingNumber) && (
                      <a
                        href={getCarrierTrackingUrl(selectedOrder.trackingCarrier, selectedOrder.trackingNumber)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-xs font-semibold transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Kargo Web Sitesinde Sorgula</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* 4-Step Visual Progress Stepper (Perde Dikim Süreci) */}
              <div>
                <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-6">
                  Özel Ölçü Atölye & Kargo Süreç Akışı
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
                  {/* Step 1: Onaylandı */}
                  <div className="p-4 rounded-xl border bg-emerald-50/50 border-emerald-200 space-y-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Sipariş Alındı</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Ölçüler ve kumaş kesim planı teyit edildi
                      </span>
                    </div>
                  </div>

                  {/* Step 2: Dikimde */}
                  <div
                    className={`p-4 rounded-xl border space-y-2 transition ${
                      selectedOrder.status !== "cancelled"
                        ? "bg-amber-50/40 border-amber-200"
                        : "bg-slate-50 border-slate-200 opacity-60"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.status === "processing"
                          ? "bg-amber-100 text-amber-700 animate-pulse"
                          : selectedOrder.status === "shipped" || selectedOrder.status === "delivered"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Scissors className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Atölyede Dikimde</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Pile dikişi ve kurşun etek ağırlığı yapılıyor
                      </span>
                    </div>
                  </div>

                  {/* Step 3: Kargoda */}
                  <div
                    className={`p-4 rounded-xl border space-y-2 transition ${
                      selectedOrder.status === "shipped" || selectedOrder.status === "delivered"
                        ? "bg-sky-50/50 border-sky-200"
                        : "bg-slate-50 border-slate-200 opacity-60"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.status === "shipped"
                          ? "bg-sky-100 text-sky-700 animate-pulse"
                          : selectedOrder.status === "delivered"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Kargoya Verildi</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5 truncate">
                        {selectedOrder.trackingCarrier ? `${selectedOrder.trackingCarrier}` : "Kuryeye teslim edildi"}
                      </span>
                    </div>
                  </div>

                  {/* Step 4: Teslim Edildi */}
                  <div
                    className={`p-4 rounded-xl border space-y-2 transition ${
                      selectedOrder.status === "delivered"
                        ? "bg-emerald-50 border-emerald-300"
                        : "bg-slate-50 border-slate-200 opacity-60"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        selectedOrder.status === "delivered"
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Montaja Hazır Teslim</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Korniş ruletleri üzerinde kapınıza ulaştı
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items & Delivery Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                {/* Items */}
                <div className="space-y-3">
                  <h5 className="text-xs uppercase tracking-wider text-slate-600 font-bold">
                    Siparişteki Perdeler ({selectedOrder.items.length})
                  </h5>
                  <div className="space-y-2.5">
                    {selectedOrder.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0 border border-slate-300">
                          <Image
                            src={it.product.images[0] || "/images/perde/tul-1.jpg"}
                            alt={it.product.name.tr}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold text-slate-900 truncate block">
                            {it.product.name.tr}
                          </span>
                          <span className="text-[11px] text-slate-500 block mt-0.5">
                            Renk: <strong className="text-slate-800">{it.color}</strong> • Adet: {it.quantity}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-700 mt-1 block">
                            {formatPrice(it.product.price * it.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Info */}
                <div className="space-y-4">
                  <div>
                    <h5 className="text-xs uppercase tracking-wider text-slate-600 font-bold mb-3">
                      Teslimat Bilgileri
                    </h5>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs text-slate-700">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Alıcı Adı:</span>
                        <strong className="text-slate-900">{selectedOrder.customerName}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Telefon:</span>
                        <span className="font-mono text-slate-800">{selectedOrder.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Şehir:</span>
                        <span className="text-slate-800">{selectedOrder.city}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-slate-500 block mb-1">Adres:</span>
                        <span className="text-slate-700 block text-[11px] leading-relaxed">
                          {selectedOrder.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between shadow-sm">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Toplam Tutar</span>
                      <span className="text-[10px] text-emerald-400 font-medium">
                        Korniş Ruletleri Dahil • Ücretsiz Kargo
                      </span>
                    </div>
                    <span className="font-serif text-xl text-amber-400 font-bold font-mono">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Need Help WhatsApp banner */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>Özel ölçü dikişiniz veya kargo teslimatınız hakkında ustalarımıza WhatsApp'tan anında danışabilirsiniz.</span>
                </div>
                <a
                  href={`https://api.whatsapp.com/send?phone=905394419849&text=${encodeURIComponent(
                    `Merhaba Gökalp Perde, #${selectedOrder.id} nolu siparişim hakkında bilgi almak istiyorum.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold inline-flex items-center justify-center gap-1.5 transition flex-shrink-0 whitespace-nowrap shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Atölye Hattı</span>
                </a>
              </div>

              {/* Tadilat & Ölçü Desteği Butonu */}
              {selectedOrder.status === "delivered" && (
                <div className="p-5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between">
                  <div>
                    <h5 className="font-serif text-sm font-bold text-slate-900">
                      Ölçü Uyumu veya Dikiş Tadilatı mı Gerekiyor?
                    </h5>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Gökalp Perde güvencesiyle perdeleriniz için ücretsiz boy kısaltma ve tadilat desteği sunuyoruz.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenRmaModal}
                    className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition"
                  >
                    Tadilat Talebi Oluştur
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-800">© {new Date().getFullYear()} GÖKALP PERDE • Tüm Hakları Saklıdır.</p>
        <span className="text-[11px] text-slate-500 block mt-1 tracking-wider uppercase">
          Özel Ölçü Perde Dikim Atölyesi &bull; WhatsApp Destek: 0539 441 98 49
        </span>
      </footer>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
          <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <OrderTrackingContent />
    </Suspense>
  );
}
