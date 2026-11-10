"use client";

import React, { useState, useEffect, useRef } from "react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { X, Phone, ShieldCheck, KeyRound, ArrowRight, ArrowLeft, CheckCircle2, Sparkles, RefreshCw } from "lucide-react";

export default function CustomerAuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen, sendOtp, verifyOtp } = useCustomerAuth();
  const { language } = useLanguage();

  const [step, setStep] = useState<"phone" | "otp" | "success">("phone");
  const [phoneRaw, setPhoneRaw] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(60);
  const [demoOtpCode, setDemoOtpCode] = useState("123456");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successAnimation, setSuccessAnimation] = useState(false);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Reset state whenever modal opens or closes
  useEffect(() => {
    if (isAuthModalOpen) {
      setStep("phone");
      setOtpDigits(["", "", "", "", "", ""]);
      setErrorMessage("");
      setSuccessAnimation(false);
    }
  }, [isAuthModalOpen]);

  // Countdown timer for resending OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "otp" && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAuthModalOpen) {
        setIsAuthModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, setIsAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  // Format phone number as 5XX XXX XX XX
  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    const clean = digits.startsWith("0") ? digits.slice(1, 11) : digits.slice(0, 10);
    setPhoneRaw(clean);
  };

  const displayPhoneFormatted = () => {
    if (!phoneRaw) return "";
    const p1 = phoneRaw.slice(0, 3);
    const p2 = phoneRaw.slice(3, 6);
    const p3 = phoneRaw.slice(6, 8);
    const p4 = phoneRaw.slice(8, 10);

    let res = p1;
    if (p2) res += ` ${p2}`;
    if (p3) res += ` ${p3}`;
    if (p4) res += ` ${p4}`;
    return res;
  };

  const getMaskedPhone = () => {
    if (phoneRaw.length < 10) return phoneRaw;
    return `0 (${phoneRaw.slice(0, 3)}) *** ** ${phoneRaw.slice(8, 10)}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (phoneRaw.length < 10) {
      setErrorMessage(
        language === "tr"
          ? "Lütfen geçerli bir 10 haneli telefon numarası giriniz."
          : "Please enter a valid 10-digit phone number."
      );
      return;
    }

    setIsSubmitting(true);
    const fullPhone = `+90${phoneRaw}`;
    const result = await sendOtp(fullPhone);
    setIsSubmitting(false);

    if (result.success) {
      if (result.debugCode) {
        setDemoOtpCode(result.debugCode);
      }
      setStep("otp");
      setCountdown(60);
    } else {
      setErrorMessage(result.message || "Doğrulama kodu gönderilemedi.");
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    const numericVal = val.replace(/\D/g, "");
    if (!numericVal) {
      const copy = [...otpDigits];
      copy[index] = "";
      setOtpDigits(copy);
      return;
    }

    if (numericVal.length === 6) {
      const split = numericVal.split("").slice(0, 6);
      setOtpDigits(split);
      otpInputRefs.current[5]?.focus();
      return;
    }

    const char = numericVal.slice(-1);
    const copy = [...otpDigits];
    copy[index] = char;
    setOtpDigits(copy);

    if (index < 5 && char) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDownOtp = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (paste.length > 0) {
      const copy = [...otpDigits];
      for (let i = 0; i < paste.length; i++) {
        copy[i] = paste[i];
      }
      setOtpDigits(copy);
      const targetIdx = Math.min(paste.length, 5);
      otpInputRefs.current[targetIdx]?.focus();
    }
  };

  const fillDemoOtp = () => {
    const code = demoOtpCode || "123456";
    setOtpDigits(code.slice(0, 6).split(""));
    otpInputRefs.current[5]?.focus();
  };

  const handleOtpSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");

    const code = otpDigits.join("");
    if (code.length < 6) {
      setErrorMessage(
        language === "tr"
          ? "Lütfen 6 haneli doğrulama kodunu eksiksiz giriniz."
          : "Please enter the 6-digit verification code."
      );
      return;
    }

    setIsSubmitting(true);
    const fullPhone = `+90${phoneRaw}`;
    const result = await verifyOtp(fullPhone, code);
    setIsSubmitting(false);

    if (result.success) {
      setStep("success");
      setSuccessAnimation(true);
      setTimeout(() => {
        setIsAuthModalOpen(false);
      }, 1500);
    } else {
      setErrorMessage(result.message || "Girdiğiniz kod hatalı.");
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setErrorMessage("");
    setIsSubmitting(true);
    const fullPhone = `+90${phoneRaw}`;
    const result = await sendOtp(fullPhone);
    setIsSubmitting(false);

    if (result.success) {
      setCountdown(60);
    } else {
      setErrorMessage(result.message || "Kod yeniden gönderilemedi.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300">
      {/* Click Outside overlay */}
      <div
        className="fixed inset-0"
        onClick={() => setIsAuthModalOpen(false)}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 sm:p-8 z-10 text-slate-900 overflow-hidden transition-all">
        {/* Close Button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-2 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: Phone Entry */}
        {step === "phone" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 mb-1">
                <Phone className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {language === "tr" ? "Müşteri Girişi" : "Customer Sign In"}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                {language === "tr"
                  ? "Siparişlerinizi ve dikiş aşamalarını takip etmek için telefon numaranızla hızlıca giriş yapın."
                  : "Sign in with your mobile phone to track orders and custom curtain tailoring."}
              </p>
            </div>

            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                  {language === "tr" ? "Cep Telefonu Numaranız" : "Mobile Phone Number"}
                </label>
                <div className="flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-emerald-600 focus-within:bg-white transition-colors px-3 py-2.5">
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 pr-2.5 border-r border-slate-200 select-none">
                    <span>🇹🇷</span>
                    <span>+90</span>
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoFocus
                    placeholder="5XX XXX XX XX"
                    value={displayPhoneFormatted()}
                    onChange={(e) => formatPhoneNumber(e.target.value)}
                    className="w-full bg-transparent pl-3 text-sm tracking-wider text-slate-900 placeholder-slate-400 focus:outline-none font-mono font-medium"
                  />
                </div>
              </div>

              {errorMessage && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || phoneRaw.length < 10}
                className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider text-xs transition duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{language === "tr" ? "Doğrulama Kodu Gönder" : "Send Verification Code"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {language === "tr"
                    ? "SMS ile şifresiz, tek kullanımlık güvenli giriş"
                    : "Passwordless, one-time secure SMS verification"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: 6-Digit SMS Verification */}
        {step === "otp" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 mb-1">
                <KeyRound className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {language === "tr" ? "SMS Doğrulama" : "Verify SMS Code"}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-mono font-semibold text-slate-800">{getMaskedPhone()}</span>
                {language === "tr"
                  ? " numarasına gönderilen 6 haneli kodu giriniz."
                  : " please enter the 6-digit code sent to your phone."}
              </p>
            </div>

            {/* Demo Helper Banner */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <span className="text-slate-600 font-medium">Demo SMS Kodu: </span>
                  <span className="font-mono font-bold tracking-widest text-emerald-800">{demoOtpCode}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={fillDemoOtp}
                className="px-2.5 py-1 text-[11px] bg-emerald-700 text-white rounded font-medium hover:bg-emerald-800 transition shadow-xs"
              >
                Kodu Doldur
              </button>
            </div>

            <form onSubmit={handleOtpSubmit} className="space-y-5">
              {/* 6 Digit Inputs */}
              <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePasteOtp}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDownOtp(idx, e)}
                    className="w-11 h-13 sm:w-12 sm:h-14 text-center font-mono text-lg font-bold bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl text-slate-900 outline-none transition-all shadow-inner"
                  />
                ))}
              </div>

              {errorMessage && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium text-center">
                  {errorMessage}
                </div>
              )}

              {/* Confirm Button */}
              <button
                type="submit"
                disabled={isSubmitting || otpDigits.join("").length < 6}
                className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider text-xs transition duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{language === "tr" ? "Onayla ve Giriş Yap" : "Verify & Sign In"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Countdown & Resend */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1 font-medium">
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{language === "tr" ? "Farklı Numara" : "Change Number"}</span>
              </button>

              {countdown > 0 ? (
                <span className="text-slate-400 font-mono">
                  {language === "tr" ? `Tekrar gönder (${countdown}s)` : `Resend in (${countdown}s)`}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isSubmitting}
                  className="text-emerald-700 hover:underline font-bold"
                >
                  {language === "tr" ? "Tekrar Kod Gönder" : "Resend Code"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Success Screen */}
        {step === "success" && (
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 mx-auto">
              <CheckCircle2 className="w-8 h-8 animate-bounce" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {language === "tr" ? "Giriş Başarılı" : "Welcome Back"}
              </h3>
              <p className="text-xs text-slate-500">
                {language === "tr"
                  ? "Gökalp Perde özel atölye dünyasına hoş geldiniz."
                  : "Welcome to Gökalp Perde atelier portal."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
