"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  ShieldCheck,
  Sparkles,
  X,
  CheckCircle2,
  RefreshCw,
  Info,
} from "lucide-react";

interface InstallmentOption {
  installments: number;
  ratePercent: number;
  monthlyAmount: number;
  totalAmount: number;
}

interface CardFamily {
  id: string;
  name: string;
  color: string;
  banks: string[];
  options: InstallmentOption[];
}

interface PayTrRatesResponse {
  amount: number;
  currency: string;
  cardFamilies: CardFamily[];
  lastUpdated: string;
  source: string;
}

interface PayTrInstallmentTableProps {
  amount: number;
  isOpen: boolean;
  onClose: () => void;
  selectedPlan?: { cardFamily: string; installments: number } | null;
  onSelectPlan?: (plan: {
    cardFamily: string;
    installments: number;
    monthlyAmount: number;
    totalAmount: number;
    ratePercent: number;
  }) => void;
}

export default function PayTrInstallmentTable({
  amount,
  isOpen,
  onClose,
  selectedPlan,
  onSelectPlan,
}: PayTrInstallmentTableProps) {
  const [data, setData] = useState<PayTrRatesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCardId, setActiveCardId] = useState<string>("bonus");
  const [refreshing, setRefreshing] = useState(false);

  const fetchRates = async (forceRefresh = false) => {
    if (!amount || amount <= 0) return;
    setLoading(!data);
    if (forceRefresh) setRefreshing(true);
    setError(null);

    try {
      const url = `/api/paytr/rates?amount=${amount}${forceRefresh ? "&refresh=1" : ""}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error("PayTR oranları alınamadı.");
      }
      const json: PayTrRatesResponse = await res.json();
      setData(json);
      if (json.cardFamilies.length > 0 && !activeCardId) {
        setActiveCardId(json.cardFamilies[0].id);
      }
    } catch (err) {
      console.error(err);
      setError("Taksit oranları yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchRates();
    }
  }, [isOpen, amount]);

  if (!isOpen) return null;

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 2,
    }).format(val);

  const activeFamily =
    data?.cardFamilies.find((f) => f.id === activeCardId) ||
    data?.cardFamilies[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
              <CreditCard className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg text-slate-900 font-bold">
                  PayTR Taksit Seçenekleri
                </h3>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> 3D Secure
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Sipariş Tutarı:{" "}
                <strong className="text-emerald-700 font-mono text-sm font-bold">
                  {formatPrice(amount)}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchRates(true)}
              disabled={refreshing}
              title="PayTR'den Canlı Oranları Yenile"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition disabled:opacity-50 text-xs flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-emerald-700" : ""}`} />
              <span className="hidden sm:inline text-[11px] font-semibold">Oranları Yenile</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Card Brand Tabs */}
        {data && (
          <div className="flex items-center gap-1.5 overflow-x-auto p-3 sm:px-6 bg-slate-50 border-b border-slate-200 no-scrollbar">
            {data.cardFamilies.map((family) => {
              const isActive = activeFamily?.id === family.id;
              return (
                <button
                  key={family.id}
                  onClick={() => setActiveCardId(family.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 border ${
                    isActive
                      ? "bg-white border-emerald-600 text-emerald-800 shadow-xs"
                      : "bg-white/60 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: family.color }}
                  />
                  <span>{family.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-5 bg-white">
          {loading && (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-6 h-6 text-emerald-700 animate-spin mx-auto" />
              <p className="text-xs text-slate-500">PayTR taksit oranları güncelleniyor...</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {!loading && activeFamily && (
            <>
              {/* Active Bank Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: activeFamily.color }}
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {activeFamily.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-mono">
                      Geçerli Bankalar: {activeFamily.banks.join(", ")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-700" /> Tek Çekim Vade Farksız
                  </span>
                </div>
              </div>

              {/* Installment Rates Table */}
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 text-[10px] uppercase tracking-wider font-mono border-b border-slate-200 font-bold">
                    <tr>
                      <th className="py-3 px-4">Taksit Sayısı</th>
                      <th className="py-3 px-4">Aylık Tutar</th>
                      <th className="py-3 px-4">Toplam Tutar</th>
                      <th className="py-3 px-4 text-center">Vade Oranı</th>
                      <th className="py-3 px-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {activeFamily.options.map((opt) => {
                      const isSelected =
                        selectedPlan?.cardFamily === activeFamily.id &&
                        selectedPlan?.installments === opt.installments;

                      return (
                        <tr
                          key={opt.installments}
                          className={`hover:bg-slate-50 transition cursor-pointer ${
                            isSelected ? "bg-emerald-50/70" : ""
                          }`}
                          onClick={() => {
                            if (onSelectPlan) {
                              onSelectPlan({
                                cardFamily: activeFamily.id,
                                installments: opt.installments,
                                monthlyAmount: opt.monthlyAmount,
                                totalAmount: opt.totalAmount,
                                ratePercent: opt.ratePercent,
                              });
                            }
                          }}
                        >
                          <td className="py-3.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                            {opt.installments === 1 ? (
                              <span className="font-bold text-emerald-700">Tek Çekim (Peşin)</span>
                            ) : (
                              <span>{opt.installments} Taksit</span>
                            )}
                            {isSelected && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                            {formatPrice(opt.monthlyAmount)}
                            {opt.installments > 1 && (
                              <span className="text-[10px] text-slate-500 font-normal ml-1">/ay</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-800 font-semibold">
                            {formatPrice(opt.totalAmount)}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono">
                            {opt.ratePercent === 0 ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                %0 (Vade Farksız)
                              </span>
                            ) : (
                              <span className="text-slate-600 text-[11px] font-medium">
                                +%{opt.ratePercent.toFixed(2)}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onSelectPlan) {
                                  onSelectPlan({
                                    cardFamily: activeFamily.id,
                                    installments: opt.installments,
                                    monthlyAmount: opt.monthlyAmount,
                                    totalAmount: opt.totalAmount,
                                    ratePercent: opt.ratePercent,
                                  });
                                }
                                onClose();
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                isSelected
                                  ? "bg-emerald-700 text-white"
                                  : "bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700"
                              }`}
                            >
                              {isSelected ? "Seçildi" : "Bu Planı Seç"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* PayTR Information Footnote */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed space-y-1">
              <p>
                <strong className="text-slate-900">PayTR Bilgilendirmesi:</strong> Belirtilen taksit oranları PayTR sanal pos altyapısı üzerinden dinamik olarak hesaplanmaktadır.
              </p>
              {data && (
                <p className="text-[10px] text-slate-500 font-mono">
                  Son Senkronizasyon: {new Date(data.lastUpdated).toLocaleDateString("tr-TR")} {new Date(data.lastUpdated).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-600 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>256-Bit SSL & BDDK Lisanslı PayTR Ödeme Hizmetleri A.Ş.</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
