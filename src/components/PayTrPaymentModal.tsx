"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  X,
  Smartphone,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

interface PayTrPaymentModalProps {
  isOpen: boolean;
  isTestMode: boolean;
  token?: string;
  orderId: string;
  amount: number;
  customerName: string;
  installments?: number;
  onClose: () => void;
  onPaymentSuccess: (transactionDetails: {
    orderId: string;
    transactionId: string;
    paidAmount: number;
    installments: number;
    cardBrand: string;
  }) => void;
}

export default function PayTrPaymentModal({
  isOpen,
  isTestMode,
  token,
  orderId,
  amount,
  customerName,
  installments = 1,
  onClose,
  onPaymentSuccess,
}: PayTrPaymentModalProps) {
  // Test sandbox interactive states
  const [step, setStep] = useState<"card_details" | "sms_3d_secure" | "processing">("card_details");
  const [selectedTestCard, setSelectedTestCard] = useState<"success" | "insufficient" | "fail">("success");
  const [testCardNumber, setTestCardNumber] = useState("5400 0000 0000 0001");
  const [testCardExp, setTestCardExp] = useState("12/28");
  const [testCardCvc, setTestCardCvc] = useState("123");
  const [smsCode, setSmsCode] = useState("123456");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 2,
    }).format(val);

  const handleSelectPredefinedCard = (type: "success" | "insufficient" | "fail") => {
    setSelectedTestCard(type);
    setErrorMsg(null);
    if (type === "success") {
      setTestCardNumber("5400 0000 0000 0001");
    } else if (type === "insufficient") {
      setTestCardNumber("5400 0000 0000 0002");
    } else {
      setTestCardNumber("5400 0000 0000 0003");
    }
  };

  const handleProceedTo3DSecure = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedTestCard === "insufficient") {
      setErrorMsg("PayTR Test Simülasyonu: Kart bakiyesi yetersiz (Hata Kodu: 51).");
      return;
    }

    setStep("sms_3d_secure");
  };

  const handleConfirm3DSecure = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedTestCard === "fail") {
      setErrorMsg("PayTR Test Simülasyonu: 3D Secure doğrulaması başarısız oldu (Hata Kodu: 3D_FAIL).");
      return;
    }

    if (smsCode !== "123456") {
      setErrorMsg("Hatalı SMS doğrulama kodu. Test şifresi: 123456");
      return;
    }

    setStep("processing");

    setTimeout(() => {
      onPaymentSuccess({
        orderId,
        transactionId: `PTR-TEST-${Date.now().toString().slice(-6)}`,
        paidAmount: amount,
        installments,
        cardBrand: "Mastercard (Test)",
      });
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto text-slate-900"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
              <Lock className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-base text-slate-900 font-bold">PayTR Güvenli Ödeme</span>
                {isTestMode && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                    Test Sandbox
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 font-mono">
                Sipariş No: {orderId} • Tutar: {formatPrice(amount)}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live PayTR iframe mode */}
        {!isTestMode && token ? (
          <div className="w-full h-[620px] bg-white">
            <iframe
              src={`https://www.paytr.com/odeme/guvenli/${token}`}
              id="paytriframe"
              className="w-full h-full border-0"
              title="PayTR Ödeme Ekranı"
            />
          </div>
        ) : (
          /* Test Sandbox Mode */
          <div className="p-6 space-y-6">
            {/* Agreement Notice Banner */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 leading-relaxed">
                <span className="font-bold text-slate-900 block">PayTR Entegrasyonu Test Modunda</span>
                Canlı mağaza onayına kadar aşağıdaki test kartları ve simülasyon adımlarıyla ödeme ve 3D Secure akışını eksiksiz test edebilirsiniz.
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {step === "card_details" && (
              <form onSubmit={handleProceedTo3DSecure} className="space-y-4">
                {/* Predefined Test Cards */}
                <div>
                  <label className="block text-[11px] uppercase font-mono tracking-wider text-slate-600 mb-2 font-semibold">
                    Test Kartı Seçeneği:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectPredefinedCard("success")}
                      className={`p-2.5 rounded-xl text-left border transition text-xs flex flex-col justify-between ${
                        selectedTestCard === "success"
                          ? "bg-emerald-50 border-emerald-600 text-emerald-900 shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="font-bold text-emerald-700">✓ Başarılı</span>
                      <span className="text-[10px] text-slate-500 font-mono">Bakiye Var</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectPredefinedCard("insufficient")}
                      className={`p-2.5 rounded-xl text-left border transition text-xs flex flex-col justify-between ${
                        selectedTestCard === "insufficient"
                          ? "bg-amber-50 border-amber-600 text-amber-900 shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="font-bold text-amber-700">⚠️ Yetersiz</span>
                      <span className="text-[10px] text-slate-500 font-mono">Limit Hatası</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectPredefinedCard("fail")}
                      className={`p-2.5 rounded-xl text-left border transition text-xs flex flex-col justify-between ${
                        selectedTestCard === "fail"
                          ? "bg-rose-50 border-rose-600 text-rose-900 shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="font-bold text-rose-700">✕ 3D Hata</span>
                      <span className="text-[10px] text-slate-500 font-mono">Reddedildi</span>
                    </button>
                  </div>
                </div>

                {/* Card Inputs */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-600 mb-1 font-semibold">
                      Kart Numarası
                    </label>
                    <input
                      type="text"
                      value={testCardNumber}
                      onChange={(e) => setTestCardNumber(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-600 mb-1 font-semibold">
                        Son Kullanma
                      </label>
                      <input
                        type="text"
                        value={testCardExp}
                        onChange={(e) => setTestCardExp(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-600 mb-1 font-semibold">
                        CVV / Güvenlik Kodu
                      </label>
                      <input
                        type="text"
                        value={testCardCvc}
                        onChange={(e) => setTestCardCvc(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Installment Badge */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Seçilen Taksit Planı:</span>
                  <span className="font-bold text-emerald-800 font-mono">
                    {installments > 1 ? `${installments} Taksit (${formatPrice(amount / installments)}/ay)` : "Tek Çekim (Peşin)"}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-md"
                >
                  <span>PayTR 3D Secure Doğrulamaya Geç</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {step === "sms_3d_secure" && (
              <form onSubmit={handleConfirm3DSecure} className="space-y-5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center mx-auto mb-2">
                    <Smartphone className="w-6 h-6 text-emerald-700" />
                  </div>
                  <h4 className="font-serif text-base text-slate-900 font-bold">3D Secure SMS Doğrulaması</h4>
                  <p className="text-xs text-slate-600">
                    Ödemeyi onaylamak için telefonunuza gönderilen tek kullanımlık şifreyi giriniz.
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Test Kodu: <strong className="text-emerald-700">123456</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-mono tracking-wider text-slate-600 mb-1 text-center font-semibold">
                    6 Haneli Doğrulama Kodu
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value)}
                    className="w-full max-w-[200px] mx-auto block text-center bg-white border border-slate-300 focus:border-emerald-600 rounded-xl px-4 py-3 text-lg font-mono tracking-[0.3em] text-slate-900 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("card_details")}
                    className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                  >
                    Geri Dön
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ödemeyi Onayla ({formatPrice(amount)})</span>
                  </button>
                </div>
              </form>
            )}

            {step === "processing" && (
              <div className="py-12 text-center space-y-4">
                <RefreshCw className="w-8 h-8 text-emerald-700 animate-spin mx-auto" />
                <h4 className="font-serif text-base text-slate-900 font-bold">
                  PayTR İşleminiz Onaylanıyor...
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Banka ve PayTR 3D Secure yanıtı doğrulanıyor, lütfen sayfayı kapatmayınız.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>PayTR Ödeme ve Elektronik Para Kuruluşu A.Ş.</span>
          </div>
          <span className="font-mono text-slate-400">SSL 256-Bit</span>
        </div>
      </div>
    </div>
  );
}
