"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { useCustomer } from "@/context/CustomerContext";
import {
  X,
  CreditCard,
  Building,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Smartphone,
  UserCheck,
  MapPin,
  Plus,
  Check,
  FileText,
  AlertCircle,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import PayTrInstallmentTable from "@/components/PayTrInstallmentTable";
import PayTrPaymentModal from "@/components/PayTrPaymentModal";

export default function CheckoutModal() {
  const {
    items,
    isCheckoutOpen,
    setIsCheckoutOpen,
    subtotal,
    shipping,
    total,
    createOrder,
    giftWrap,
  } = useCart();
  const { language, formatPrice, t } = useLanguage();
  const {
    customer,
    isCustomerLoggedIn,
    saveCustomerInfo,
    setIsAuthModalOpen,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    recognizeCustomerByPhone,
    restoreCheckoutDraft,
    saveCheckoutDraft,
    clearCheckoutDraft,
  } = useCustomer();

  // Recognized returning customer state
  const [recognizedCustomer, setRecognizedCustomer] = useState<any | null>(null);

  // Guest or fallback fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [guestAddress, setGuestAddress] = useState("");
  const [guestCity, setGuestCity] = useState("İstanbul");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "bank_transfer">(
    "credit_card"
  );

  // Card fields simulation
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  // Legal compliance checkboxes
  const [agreeContracts, setAgreeContracts] = useState(false);
  const [agreeKvkk, setAgreeKvkk] = useState(false);
  const [legalModal, setLegalModal] = useState<"contract" | "kvkk" | null>(null);

  // Address switcher modals
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isNewAddressModalOpen, setIsNewAddressModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAddressText, setNewAddressText] = useState("");
  const [newCity, setNewCity] = useState("İstanbul");

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);

  // PayTR Integration states
  const [isInstallmentTableOpen, setIsInstallmentTableOpen] = useState(false);
  const [selectedInstallmentPlan, setSelectedInstallmentPlan] = useState<{
    cardFamily: string;
    installments: number;
    monthlyAmount: number;
    totalAmount: number;
    ratePercent: number;
  } | null>(null);
  const [isPayTrModalOpen, setIsPayTrModalOpen] = useState(false);
  const [payTrTokenData, setPayTrTokenData] = useState<{
    token?: string;
    isTestMode: boolean;
    orderId: string;
    amount: number;
  } | null>(null);

  const effectiveTotal = selectedInstallmentPlan?.totalAmount ?? total;

  // Sync state if customer changes
  useEffect(() => {
    if (customer) {
      if (customer.name && !fullName) setFullName(customer.name);
      if (customer.phone && !phone) setPhone(customer.phone);
      if (customer.email && !email) setEmail(customer.email);
    }
  }, [customer, fullName, phone, email]);

  // Restore checkout draft on modal open for uninterrupted mobile checkout
  useEffect(() => {
    if (isCheckoutOpen) {
      const draft = restoreCheckoutDraft();
      if (draft) {
        if (draft.customerPhone && !phone) setPhone(draft.customerPhone);
        if (draft.customerName && !fullName) setFullName(draft.customerName);
        if (draft.customerEmail && !email) setEmail(draft.customerEmail);
        if (draft.notes && !notes) setNotes(draft.notes);
        if (
          draft.paymentMethod === "credit_card" ||
          draft.paymentMethod === "bank_transfer"
        ) {
          setPaymentMethod(draft.paymentMethod);
        }
        if (draft.selectedAddress) {
          if (!guestAddress) setGuestAddress(draft.selectedAddress.address);
          if (!guestCity) setGuestCity(draft.selectedAddress.city);
        }
      }
    }
  }, [isCheckoutOpen, restoreCheckoutDraft]);

  // Smart instant phone recognition for returning / VIP customers
  const handlePhoneChange = (val: string) => {
    setPhone(val);
    saveCheckoutDraft({ customerPhone: val });

    const digits = val.replace(/\D/g, "");
    if (digits.length >= 10) {
      const recognized = recognizeCustomerByPhone(val);
      if (recognized) {
        setRecognizedCustomer(recognized);
        if (recognized.name) {
          setFullName(recognized.name);
          saveCheckoutDraft({ customerName: recognized.name });
        }
        if (recognized.email) {
          setEmail(recognized.email);
          saveCheckoutDraft({ customerEmail: recognized.email });
        }
        const defAddr =
          recognized.addresses?.find((a) => a.isDefault) ||
          recognized.addresses?.[0];
        if (defAddr) {
          setGuestAddress(defAddr.address);
          setGuestCity(defAddr.city);
          selectAddress(defAddr.id);
          saveCheckoutDraft({
            selectedAddressId: defAddr.id,
            selectedAddress: defAddr,
          });
        }
      }
    }
  };

  const handleNameChange = (val: string) => {
    setFullName(val);
    saveCheckoutDraft({ customerName: val });
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    saveCheckoutDraft({ customerEmail: val });
  };

  const handleAddressChange = (val: string) => {
    setGuestAddress(val);
    saveCheckoutDraft({
      selectedAddress: {
        id: "draft-addr",
        title: "Teslimat Adresi",
        address: val,
        city: guestCity,
        recipientName: fullName,
        phone,
      },
    });
  };

  const handleCityChange = (val: string) => {
    setGuestCity(val);
    saveCheckoutDraft({
      selectedAddress: {
        id: "draft-addr",
        title: "Teslimat Adresi",
        address: guestAddress,
        city: val,
        recipientName: fullName,
        phone,
      },
    });
  };

  const handleNotesChange = (val: string) => {
    setNotes(val);
    saveCheckoutDraft({ notes: val });
  };

  if (!isCheckoutOpen) return null;

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setCompletedOrder(null);
    setFormError(null);
  };

  const handleCreateNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressText.trim()) return;

    addAddress({
      title: newTitle.trim() || "Teslimat Adresi",
      address: newAddressText.trim(),
      city: newCity.trim() || "İstanbul",
      isDefault: true,
    });

    setNewTitle("");
    setNewAddressText("");
    setIsNewAddressModalOpen(false);
    setIsAddressModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate legal compliance
    if (!agreeContracts || !agreeKvkk) {
      setFormError(
        language === "tr"
          ? "Lütfen siparişinizi tamamlamak için Mesafeli Satış Sözleşmesi ve KVKK onay kutularını işaretleyiniz."
          : "Please agree to the Distance Selling Agreement and KVKK Terms to continue."
      );
      return;
    }

    const finalName = isCustomerLoggedIn && customer?.name ? customer.name : fullName;
    const finalPhone = isCustomerLoggedIn && customer?.phone ? customer.phone : phone;
    const finalEmail = isCustomerLoggedIn && customer?.email ? customer.email : email;
    const finalAddress = isCustomerLoggedIn && selectedAddress ? selectedAddress.address : guestAddress;
    const finalCity = isCustomerLoggedIn && selectedAddress ? selectedAddress.city : guestCity;

    if (!finalName || !finalPhone || !finalAddress) {
      setFormError(
        language === "tr"
          ? "Lütfen tüm zorunlu teslimat alanlarını eksiksiz doldurunuz."
          : "Please complete all mandatory delivery fields."
      );
      return;
    }

    setIsSubmitting(true);

    // If guest, store customer profile for fast future login
    if (!isCustomerLoggedIn) {
      saveCustomerInfo({
        phone: finalPhone,
        name: finalName,
        email: finalEmail,
        address: finalAddress,
        city: finalCity,
      });
    }

    if (paymentMethod === "credit_card") {
      setIsSubmitting(false);
      const generatedOrderId = `ORD-${Date.now().toString().slice(-6)}`;
      setPayTrTokenData({
        token: `paytr_sandbox_${Date.now()}`,
        isTestMode: true,
        orderId: generatedOrderId,
        amount: effectiveTotal,
      });
      setIsPayTrModalOpen(true);
      return;
    }

    setTimeout(() => {
      const order = createOrder({
        customerName: finalName,
        email: finalEmail,
        phone: finalPhone,
        address: finalAddress,
        city: finalCity,
        items,
        subtotal,
        shipping,
        total,
        paymentMethod,
      });

      clearCheckoutDraft();
      setCompletedOrder(order);
      setIsSubmitting(false);
    }, 1200);
  };

  const handlePayTrSuccess = (details: {
    orderId: string;
    transactionId: string;
    paidAmount: number;
    installments: number;
    cardBrand: string;
  }) => {
    setIsPayTrModalOpen(false);
    const finalName = isCustomerLoggedIn && customer?.name ? customer.name : fullName;
    const finalPhone = isCustomerLoggedIn && customer?.phone ? customer.phone : phone;
    const finalEmail = isCustomerLoggedIn && customer?.email ? customer.email : email;
    const finalAddress = isCustomerLoggedIn && selectedAddress ? selectedAddress.address : guestAddress;
    const finalCity = isCustomerLoggedIn && selectedAddress ? selectedAddress.city : guestCity;

    const order = createOrder({
      customerName: finalName,
      email: finalEmail,
      phone: finalPhone,
      address: finalAddress,
      city: finalCity,
      items,
      subtotal,
      shipping,
      total: details.paidAmount,
      paymentMethod: "credit_card",
    });

    clearCheckoutDraft();
    setCompletedOrder(order);
  };

  return (
    /* Modal Backdrop - Backdrop dismiss intentionally disabled to prevent accidental exit on mobile */
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      {/* Main Dialog Box */}
      <div className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] max-w-3xl bg-white sm:rounded-2xl border-0 sm:border sm:border-slate-200 shadow-2xl flex flex-col overflow-hidden text-slate-900">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50 flex-shrink-0 z-10">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-700" />
            <h2 className="font-serif text-lg sm:text-xl text-slate-900 font-bold tracking-wide uppercase">
              {t.checkout.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 sm:bg-transparent rounded-lg hover:bg-slate-200 transition"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6 bg-white">
          {completedOrder ? (
            /* Success Screen */
            <div className="py-8 text-center flex flex-col items-center max-w-md mx-auto">
              <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 rounded-full flex items-center justify-center text-emerald-700 mb-5">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-[11px] uppercase tracking-wider text-emerald-700 font-bold mb-2">
                GÖKALP PERDE ATÖLYESİ
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-slate-900 font-bold mb-3">
                {t.checkout.successTitle}
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm mb-6 leading-relaxed">
                Özel dikim perde siparişiniz atölyemize iletilmiştir. Usta terzilerimiz ölçülerinizi inceleyerek en kısa sürede üretime başlayacaktır.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 w-full text-left mb-6 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.checkout.orderNumber}:</span>
                  <span className="font-mono font-bold text-slate-900">{completedOrder.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.checkout.fullName}:</span>
                  <span className="text-slate-800 font-semibold">{completedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{language === "tr" ? "Teslimat:" : "Delivery:"}</span>
                  <span className="text-slate-800 truncate max-w-[200px]">{completedOrder.address}, {completedOrder.city}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="text-slate-500">{language === "tr" ? "Tutar:" : "Total:"}</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">{formatPrice(completedOrder.total)}</span>
                </div>
              </div>

              <a
                href={`https://api.whatsapp.com/send?phone=905394419849&text=${encodeURIComponent(
                  `Merhaba Gökalp Perde, ${completedOrder.id} numaralı özel ölçü siparişim hakkında bilgi almak istiyorum.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-wider font-bold rounded-xl flex items-center justify-center gap-2 mb-3 shadow-md transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Atölye Destek & Ölçü Teyit Hattı</span>
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="text-xs uppercase tracking-wider text-slate-500 hover:text-slate-900 py-2 font-semibold"
              >
                {language === "tr" ? "Alışverişe Devam Et" : "Continue Shopping"}
              </button>
            </div>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Order Items Summary */}
              <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2.5 overflow-hidden">
                    {items.slice(0, 3).map((item, i) => (
                      <div
                        key={i}
                        className="relative w-11 h-11 rounded-lg border border-slate-200 overflow-hidden bg-slate-200"
                      >
                        <Image src={item.product.images[0]} alt="thumb" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                  <div>
                    <span className="text-xs text-slate-900 font-bold block">
                      {items.length} {language === "tr" ? "Parça Perde" : "Pieces"}
                    </span>
                    {giftWrap && (
                      <span className="text-[10px] text-emerald-700 flex items-center gap-1 font-semibold">
                        + {language === "tr" ? "Özel Koruma Paketi" : "Gift Wrapping"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                    {t.cart.total}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-emerald-700 font-mono">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* Customer Status & Address Section */}
              {isCustomerLoggedIn && customer ? (
                /* Registered Customer Card */
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900 tracking-wide">
                        {language === "tr" ? "Kayıtlı Teslimat Adresim" : "Saved Shipping Address"}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 font-bold">
                      {customer.name || customer.phone}
                    </span>
                  </div>

                  {selectedAddress ? (
                    <div className="bg-white border border-emerald-200 rounded-lg p-3.5 flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900">
                            {selectedAddress.title || (language === "tr" ? "Teslimat Adresi" : "Address")}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {customer.name} • {customer.phone}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed break-words">
                          {selectedAddress.address}
                        </p>
                        <p className="text-slate-700 font-bold mt-0.5">{selectedAddress.city}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 italic">
                      {language === "tr" ? "Kayıtlı adres bulunamadı. Lütfen yeni adres ekleyin." : "No saved address found."}
                    </div>
                  )}

                  {/* Address Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddressModalOpen(true)}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                    >
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      {language === "tr" ? "Adres Değiştir" : "Change Address"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsNewAddressModalOpen(true)}
                      className="px-3 py-1.5 bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {language === "tr" ? "Yeni Adres Ekle" : "Add New Address"}
                    </button>
                  </div>
                </div>
              ) : (
                /* Guest Checkout & Login Banner */
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5 text-slate-600">
                      <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <span className="text-slate-900 block font-bold">
                          {language === "tr" ? "Kayıtlı Müşteri Girişi" : "Registered Customer Login"}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {language === "tr"
                            ? "Telefonunuzla giriş yapın, kayıtlı adresinizi tek tıkla kullanın."
                            : "Sign in with SMS to use your saved addresses."}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAuthModalOpen(true)}
                      className="px-3.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold transition shrink-0 shadow-xs"
                    >
                      {language === "tr" ? "Giriş Yap" : "Sign In"}
                    </button>
                  </div>

                  {/* Returning Customer Banner */}
                  {recognizedCustomer && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs animate-in fade-in duration-200">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-serif font-bold text-xs flex items-center justify-center shrink-0">
                          GP
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-900 font-bold">
                              {language === "tr"
                                ? `Tekrar Hoş Geldiniz, ${recognizedCustomer.name || "Değerli Müşterimiz"}!`
                                : `Welcome back, ${recognizedCustomer.name || "Valued Customer"}!`}
                            </span>
                            <span className="text-[10px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold tracking-wider">
                              Kayıtlı
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-600 block mt-0.5">
                            {language === "tr"
                              ? "Kayıtlı adresiniz ve iletişim bilgileriniz otomatik dolduruldu."
                              : "Your saved address and contact details have been automatically filled."}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRecognizedCustomer(null);
                          setFullName("");
                          setEmail("");
                          setGuestAddress("");
                        }}
                        className="text-[11px] text-slate-500 hover:text-slate-900 underline ml-3 shrink-0 transition"
                      >
                        {language === "tr" ? "Farklı Kişi" : "Different Person"}
                      </button>
                    </div>
                  )}

                  {/* Guest Input Form */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                    <span className="block text-xs uppercase tracking-wider text-slate-800 font-bold mb-2">
                      {language === "tr" ? "Teslimat & İletişim Bilgileri" : "Shipping & Contact Details"}
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.phone} *
                        </label>
                        <input
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="0532 000 00 00"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.fullName} *
                        </label>
                        <input
                          required
                          type="text"
                          value={fullName}
                          onChange={(e) => handleNameChange(e.target.value)}
                          placeholder="Ahmet Yılmaz"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.email} *
                        </label>
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          placeholder="ornek@email.com"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.address} *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={guestAddress}
                          onChange={(e) => handleAddressChange(e.target.value)}
                          placeholder="Mahalle, Cadde, Sokak, No, Daire"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.city} *
                        </label>
                        <input
                          required
                          type="text"
                          value={guestCity}
                          onChange={(e) => handleCityChange(e.target.value)}
                          placeholder="İstanbul"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.notes}
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => handleNotesChange(e.target.value)}
                          placeholder="Kargo notu veya montaj notu"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 font-medium transition"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods */}
              <div className="space-y-3 pt-1">
                <label className="block text-xs uppercase tracking-wider text-slate-800 font-bold">
                  {t.checkout.paymentMethod}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("credit_card")}
                    className={`p-3.5 text-left border rounded-xl transition flex flex-col justify-between ${
                      paymentMethod === "credit_card"
                        ? "bg-emerald-50/60 border-emerald-600 text-slate-900 shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-emerald-700 mb-2" />
                    <span className="text-xs font-bold block leading-tight text-slate-900">
                      Kredi Kartı / Banka Kartı
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold mt-1">PayTR 3D Secure & Taksit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("bank_transfer")}
                    className={`p-3.5 text-left border rounded-xl transition flex flex-col justify-between ${
                      paymentMethod === "bank_transfer"
                        ? "bg-emerald-50/60 border-emerald-600 text-slate-900 shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <Building className="w-4 h-4 text-emerald-700 mb-2" />
                    <span className="text-xs font-bold block leading-tight text-slate-900">
                      Havale / EFT
                    </span>
                    <span className="text-[10px] text-slate-500 mt-1">Banka Transferi (%0 Komisyon)</span>
                  </button>
                </div>

                {/* Concierge Inquiry Box */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-[11px] font-medium">Ölçü veya kumaş danışmanlığı mı gerekiyor?</span>
                  </div>
                  <a
                    href="https://wa.me/905394419849?text=Merhaba%20G%C3%B6kalp%20Perde%2C%20sipari%C5%9F%20%C3%B6ncesi%20perde%20%C3%B6l%C3%A7%C3%BCs%C3%BC%20ve%20kuma%C5%9F%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline text-[11px] shrink-0"
                  >
                    WhatsApp Atölye Hattı
                  </a>
                </div>

                {/* Conditional Payment Details */}
                {paymentMethod === "credit_card" && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3.5 animate-in fade-in">
                    {/* PayTR Taksit Tablosu Trigger & Selected Plan */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-1.5 text-xs text-slate-700">
                        <CreditCard className="w-4 h-4 text-emerald-700" />
                        <span className="font-bold text-slate-900">PayTR 3D Secure & Taksit</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsInstallmentTableOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold transition shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                        <span>💳 PayTR Taksit Oranları Tablosu</span>
                      </button>
                    </div>

                    {/* Selected Installment Notice */}
                    {selectedInstallmentPlan && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs animate-in fade-in">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <div>
                            <span className="font-bold text-slate-900 block">
                              Seçilen Plan: {selectedInstallmentPlan.installments === 1 ? "Tek Çekim (Peşin)" : `${selectedInstallmentPlan.installments} Taksit`} • {formatPrice(selectedInstallmentPlan.monthlyAmount)}/ay
                            </span>
                            <span className="text-[10px] text-slate-500">
                              Toplam Ödeme: {formatPrice(selectedInstallmentPlan.totalAmount)} {selectedInstallmentPlan.ratePercent > 0 ? `(+%${selectedInstallmentPlan.ratePercent} vade)` : "(Vade Farksız)"}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsInstallmentTableOpen(true)}
                          className="text-[11px] text-emerald-800 hover:underline font-bold"
                        >
                          Değiştir
                        </button>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                        {t.checkout.cardNumber}
                      </label>
                      <input
                        required
                        type="text"
                        maxLength={19}
                        placeholder="•••• •••• •••• ••••"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 font-semibold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.cardExp}
                        </label>
                        <input
                          required
                          type="text"
                          maxLength={5}
                          placeholder="MM/YY"
                          value={cardExp}
                          onChange={(e) => setCardExp(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                          {t.checkout.cardCvc}
                        </label>
                        <input
                          required
                          type="text"
                          maxLength={4}
                          placeholder="CVC"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "bank_transfer" && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                    <span className="font-bold text-slate-900 block">Garanti BBVA - Gökalp Perde</span>
                    <p className="font-mono text-emerald-800 font-bold">TR44 0006 2000 1234 5678 9012 34</p>
                    <p className="text-[11px] text-slate-500">
                      Sipariş onayından sonra havale açıklamanıza adınızı yazmanız yeterlidir.
                    </p>
                  </div>
                )}
              </div>

              {/* Legal Checkboxes */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <span className="block text-[11px] uppercase tracking-wider text-slate-700 font-bold mb-1">
                  {language === "tr" ? "Yasal Onaylar ve Sözleşmeler" : "Legal Terms & Consents"}
                </span>

                {/* Checkbox 1: Distance Selling Contract */}
                <label className="flex items-start gap-2.5 cursor-pointer text-xs group">
                  <input
                    type="checkbox"
                    checked={agreeContracts}
                    onChange={(e) => setAgreeContracts(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-0 focus:ring-offset-0 cursor-pointer h-4 w-4"
                  />
                  <span className="text-slate-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLegalModal("contract");
                      }}
                      className="text-emerald-700 underline hover:text-emerald-900 mr-1 font-semibold"
                    >
                      Ön Bilgilendirme Koşulları
                    </button>
                    ve
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLegalModal("contract");
                      }}
                      className="text-emerald-700 underline hover:text-emerald-900 mx-1 font-semibold"
                    >
                      Uzaktan Satış Sözleşmesi
                    </button>
                    &apos;ni okudum, kabul ediyorum. *
                  </span>
                </label>

                {/* Checkbox 2: KVKK */}
                <label className="flex items-start gap-2.5 cursor-pointer text-xs group">
                  <input
                    type="checkbox"
                    checked={agreeKvkk}
                    onChange={(e) => setAgreeKvkk(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-0 focus:ring-offset-0 cursor-pointer h-4 w-4"
                  />
                  <span className="text-slate-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLegalModal("kvkk");
                      }}
                      className="text-emerald-700 underline hover:text-emerald-900 mr-1 font-semibold"
                    >
                      KVKK Aydınlatma Metni
                    </button>
                    &apos;ni ve kampanya iletişimini onaylıyorum. *
                  </span>
                </label>
              </div>

              {/* Form Error Alert */}
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Sticky Bottom Bar / CTA */}
        {!completedOrder && (
          <div className="sticky bottom-0 bg-white/95 border-t border-slate-200 p-4 sm:p-5 backdrop-blur-md z-20 shrink-0 shadow-md">
            <div className="space-y-1.5 mb-3 text-xs">
              {selectedInstallmentPlan && selectedInstallmentPlan.installments > 1 && (
                <div className="flex items-center justify-between text-slate-600 text-[11px] pb-1 border-b border-slate-200">
                  <span className="flex items-center gap-1 font-medium">
                    <CreditCard className="w-3 h-3 text-emerald-700" />
                    <span>Seçilen Taksit:</span>
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedInstallmentPlan.installments} Taksit x {formatPrice(selectedInstallmentPlan.monthlyAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">
                  {language === "tr" ? "Toplam Ödenecek:" : "Total Payable:"}
                </span>
                <span className="text-base font-bold text-emerald-700 font-mono">
                  {formatPrice(effectiveTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 text-white text-xs uppercase tracking-wider font-bold rounded-xl hover:bg-emerald-700 transition duration-300 flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? t.checkout.processing
                  : paymentMethod === "credit_card"
                  ? `PayTR 3D Secure ile Öde (${formatPrice(effectiveTotal)})`
                  : `${t.checkout.placeOrder} (${formatPrice(effectiveTotal)})`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Address Switcher Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {language === "tr" ? "Kayıtlı Adresleriniz" : "Your Saved Addresses"}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      selectAddress(addr.id);
                      setIsAddressModalOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-start justify-between ${
                      isSelected
                        ? "bg-emerald-50 border-emerald-600 text-slate-900"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs block text-slate-900">
                        {addr.title}
                      </span>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                        {addr.address}
                      </p>
                      <span className="text-[10px] text-slate-500 font-semibold">{addr.city}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAddressModalOpen(false);
                setIsNewAddressModalOpen(true);
              }}
              className="w-full py-2.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              {language === "tr" ? "Yeni Bir Adres Ekle" : "Add Another Address"}
            </button>
          </div>
        </div>
      )}

      {/* New Address Modal */}
      {isNewAddressModalOpen && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNewAddress}
            className="bg-white border border-slate-200 rounded-2xl p-5 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {language === "tr" ? "Yeni Teslimat Adresi Ekle" : "Add New Delivery Address"}
              </h3>
              <button
                type="button"
                onClick={() => setIsNewAddressModalOpen(false)}
                className="text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                {language === "tr" ? "Adres Başlığı (Örn: Ev, Ofis, Yazlık)" : "Address Title"}
              </label>
              <input
                required
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ev veya Ofis"
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                {language === "tr" ? "Açık Adres" : "Full Address"}
              </label>
              <textarea
                required
                rows={3}
                value={newAddressText}
                onChange={(e) => setNewAddressText(e.target.value)}
                placeholder="Mahalle, Cadde, Sokak, Kapı No, Daire"
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-600 mb-1 font-semibold">
                {language === "tr" ? "Şehir" : "City"}
              </label>
              <input
                required
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="İstanbul"
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:bg-white rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none font-medium"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsNewAddressModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
              >
                {language === "tr" ? "İptal" : "Cancel"}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
              >
                {language === "tr" ? "Kaydet ve Seç" : "Save & Use"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Legal Contract & KVKK Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-70 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 max-w-lg w-full max-h-[80vh] flex flex-col space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {legalModal === "contract"
                    ? "Mesafeli Satış Sözleşmesi & Ön Bilgilendirme"
                    : "KVKK Aydınlatma Metni"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto text-xs text-slate-600 leading-relaxed space-y-3 pr-2">
              {legalModal === "contract" ? (
                <>
                  <p className="font-bold text-slate-900">1. TARAFLAR VE KONU</p>
                  <p>
                    İşbu Sözleşme, ALICI&apos;nın GÖKALP PERDE platformu üzerinden siparişini verdiği özel dikim tül perde, stor, zebra, jaluzi ve fon perde ürünlerinin satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerini kapsar.
                  </p>
                  <p className="font-bold text-slate-900">2. TESLİMAT VE KARGO</p>
                  <p>
                    Özel ölçüye göre dikilen ve hazırlanan perde sistemleri sipariş tarihinden itibaren ortalama 3-5 iş günü içerisinde anlaşmalı sigortalı kargo şirketi ile ALICI&apos;nın belirttiği adrese montaja hazır aksesuarlarıyla birlikte sevk edilir.
                  </p>
                  <p className="font-bold text-slate-900">3. ÖLÇÜ GARANTİSİ VE DEĞİŞİM</p>
                  <p>
                    Gökalp Perde atölye standartları gereğince verilen ölçülere %100 uyum garantisi sağlanır. Atölye kaynaklı her türlü ölçü veya dikiş uyumsuzluğunda ücretsiz tadilat ve revizyon derhal uygulanır.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-bold text-slate-900">1. VERİ SORUMLUSU</p>
                  <p>
                    Gökalp Perde olarak 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) kapsamında veri sorumlusu sıfatıyla, tarafımıza sağladığınız ad, soyad, telefon numarası, teslimat adresi gibi kişisel verilerinizi sipariş yönetimi, atölye dikiş süreci ve kargo teslimatı doğrultusunda işlemekteyiz.
                  </p>
                  <p className="font-bold text-slate-900">2. KİŞİSEL VERİLERİN AKTARIMI</p>
                  <p>
                    Kişisel verileriniz yalnızca siparişinizin güvenle ulaştırılması amacıyla anlaşmalı kargo firmaları ile ve yasal zorunluluk halinde yetkili kamu kurum ve kuruluşları ile paylaşılmaktadır.
                  </p>
                  <p className="font-bold text-slate-900">3. HAKLARINIZ</p>
                  <p>
                    KVKK&apos;nın 11. maddesi uyarınca dilediğiniz zaman verilerinizin işlenip işlenmediğini öğrenme veya silinmesini talep etme hakkına sahipsiniz.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (legalModal === "contract") setAgreeContracts(true);
                if (legalModal === "kvkk") setAgreeKvkk(true);
                setLegalModal(null);
              }}
              className="w-full py-2.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
            >
              {language === "tr" ? "Okudum ve Onaylıyorum" : "I Agree & Accept"}
            </button>
          </div>
        </div>
      )}

      {/* PayTR Installment Rates Table Modal */}
      <PayTrInstallmentTable
        amount={total}
        isOpen={isInstallmentTableOpen}
        onClose={() => setIsInstallmentTableOpen(false)}
        selectedPlan={selectedInstallmentPlan}
        onSelectPlan={(plan) => setSelectedInstallmentPlan(plan)}
      />

      {/* PayTR 3D Secure / Test Sandbox Modal */}
      {isPayTrModalOpen && payTrTokenData && (
        <PayTrPaymentModal
          isOpen={isPayTrModalOpen}
          isTestMode={payTrTokenData.isTestMode}
          token={payTrTokenData.token}
          orderId={payTrTokenData.orderId}
          amount={payTrTokenData.amount}
          customerName={isCustomerLoggedIn && customer?.name ? customer.name : fullName}
          installments={selectedInstallmentPlan?.installments || 1}
          onClose={() => setIsPayTrModalOpen(false)}
          onPaymentSuccess={handlePayTrSuccess}
        />
      )}
    </div>
  );
}
