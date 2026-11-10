"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { calculateCurtainPrice } from "@/utils/curtainCalculator";
import { CurtainConfiguration, PleatType, MechanismSide, CaseType, BottomBarType, WingType, ProfileColor, HangingType } from "@/types/curtain";
import FitFinderModal from "@/components/FitFinderModal";
import {
  X,
  Check,
  Shield,
  Truck,
  MessageCircle,
  Ruler,
  Sparkles,
  Maximize2,
  Layers,
  ChevronRight,
  HelpCircle,
  Info
} from "lucide-react";

const PLEAT_DETAILS: Record<string, { name: string; multiplier: string; desc: string }> = {
  normal: {
    name: 'Normal Pile (1x2.5)',
    multiplier: '1 metre kornişe 2.5 m kumaş',
    desc: 'En çok tercih edilen atölye standardıdır. Dengeli, şık ve dökümlü görünüm sunar.',
  },
  seyrek: {
    name: 'Seyrek Pile (1x2.0)',
    multiplier: '1 metre kornişe 2.0 m kumaş',
    desc: 'Daha az kumaş harcayan ekonomik ve hafif dalgalı pile modelidir.',
  },
  sik: {
    name: 'Sık Pile (1x3.0)',
    multiplier: '1 metre kornişe 3.0 m kumaş',
    desc: 'Salonlar ve geniş pencereler için yoğun kumaş katmanlı, zengin ve dolgun görünüm.',
  },
  amerikan: {
    name: 'Amerikan Pile (1x4.0)',
    multiplier: '1 metre kornişe 4.0 m kumaş',
    desc: 'Üstten dikişli, lüks otel tipi kalıplı ve nizami katlama modelidir.',
  },
  s_pile: {
    name: 'S Pile (Dalga) (1x4.0)',
    multiplier: '1 metre kornişe 4.0 m kumaş',
    desc: 'Tavandan yere kesintisiz akıcı dalgalar oluşturan modern mimari pile tasarımı.',
  },
  pilesiz: {
    name: 'Pilesiz / Düz Dikim (1x1.0)',
    multiplier: 'Korniş ölçüsünde net kumaş',
    desc: 'Kumaş büzülmeden düz şekilde dikilir. Rustik veya sade tasarımlar için uygundur.',
  },
};

export default function ProductQuickView() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useCart();
  const { language, formatPrice } = useLanguage();

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [added, setAdded] = useState(false);
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);
  const [customNote, setCustomNote] = useState("");

  // Ölçü ve Konfigürasyon Durumu
  const [width, setWidth] = useState<number>(200);
  const [height, setHeight] = useState<number>(260);
  const [pleat, setPleat] = useState<PleatType>('normal');
  const [bottomFinish, setBottomFinish] = useState<'kursunlu' | 'islemeli' | 'dantelli'>('kursunlu');
  const [mechanismSide, setMechanismSide] = useState<MechanismSide>('sag');
  const [caseType, setCaseType] = useState<CaseType>('standart_acik');
  const [bottomBar, setBottomBar] = useState<BottomBarType>('duz_cita');
  const [wing, setWing] = useState<WingType>('cift_kanat');
  const [wingWidth, setWingWidth] = useState<number>(80);
  const [hangingType, setHangingType] = useState<HangingType>('kornis');
  const [fonTieBack, setFonTieBack] = useState<'kusak' | 'halat_bracol' | 'miknatisli_magnet'>('kusak');
  const [slatSize, setSlatSize] = useState<'16mm' | '25mm' | '50mm'>('25mm');
  const [tapeType, setTapeType] = useState<'ipli' | 'kumaskord'>('ipli');
  const [profileColor, setProfileColor] = useState<ProfileColor>('beyaz');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedColor(quickViewProduct.colors?.[0] || 'Kırık Beyaz');
      setSelectedImage(0);
      setAdded(false);
      setCustomNote("");

      const def = quickViewProduct.defaultConfig || {};
      setWidth(def.width || (quickViewProduct.curtainType === 'plise' ? 60 : quickViewProduct.curtainType === 'fon' ? 80 : 200));
      setHeight(def.height || 260);
      setPleat(def.pleat || 'normal');
      setBottomFinish(def.bottomFinish || 'kursunlu');
      setMechanismSide(def.mechanismSide || 'sag');
      setCaseType(def.caseType || 'standart_acik');
      setBottomBar(def.bottomBar || 'duz_cita');
      setWing(def.wing || 'cift_kanat');
      setWingWidth(def.wingWidth || (quickViewProduct.curtainType === 'fon' ? 80 : 80));
      setHangingType(def.hangingType || 'kornis');
      setFonTieBack(def.fonTieBack || 'kusak');
      setSlatSize(def.slatSize || '25mm');
      setTapeType(def.tapeType || 'ipli');
      setProfileColor(def.profileColor || 'beyaz');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;
  const product = quickViewProduct;

  const currentConfig: CurtainConfiguration = {
    curtainType: product.curtainType,
    width: product.curtainType === 'fon' ? wingWidth : width,
    height,
    pleat,
    bottomFinish,
    mechanismSide,
    caseType,
    bottomBar,
    wing,
    wingWidth,
    hangingType,
    fonTieBack,
    slatSize,
    tapeType,
    profileColor,
    customNote,
  };

  const calculation = calculateCurtainPrice(currentConfig, product.price);

  const handleAddToCart = () => {
    addToCart(
      product,
      currentConfig,
      selectedColor,
      1,
      calculation.finalPrice,
      customNote
    );
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      setQuickViewProduct(null);
    }, 1200);
  };

  const whatsappMessage = encodeURIComponent(
    `Merhaba Gökalp Perde, "${product.name.tr}" ürünü için ölçü danışmanlığı almak istiyorum:\n\n` +
    `• Model: ${product.name.tr}\n` +
    `• Kategori: ${product.category}\n` +
    `• Renk: ${selectedColor}\n` +
    `• Ölçü: ${product.curtainType === 'fon' ? wingWidth : width} cm (En) x ${height} cm (Boy)\n` +
    (product.curtainType === 'tul' ? `• Pile Sıklığı: ${pleat.toUpperCase()}\n` : '') +
    (product.curtainType === 'fon' ? `• Kanat: ${wing}, Montaj: ${hangingType}, Pile: ${pleat}\n` : '') +
    (product.curtainType === 'stor' || product.curtainType === 'zebra' ? `• Kasa: ${caseType}, Zincir: ${mechanismSide}\n` : '') +
    `• Hesaplanan Fiyat: ${formatPrice(calculation.finalPrice)}\n` +
    (customNote ? `• Özel Notum: ${customNote}\n` : '') +
    `\nPenceremin fotoğrafını göndersem uygunluğu kontrol edebilir misiniz?`
  );

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
        onClick={() => setQuickViewProduct(null)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="curtain-configurator-title"
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <h2 id="curtain-configurator-title" className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                Özel Ölçü & Canlı Perde Konfigüratörü
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMeasureGuideOpen(true)}
                className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-800 font-semibold bg-emerald-100/60 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition"
              >
                <Ruler className="w-3.5 h-3.5 text-emerald-700" />
                <span>Ölçü Nasıl Alınır?</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sol: Görsel & Simülatör (5 Kolon) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
                <Image
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.name[language]}
                  fill
                  className="object-cover"
                />

                {/* Ölçü Rozeti */}
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs text-slate-900 font-semibold border border-slate-200 flex items-center gap-1.5 shadow-sm">
                  <Maximize2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{width} cm × {height} cm</span>
                </div>

                {product.curtainType === 'tul' && (
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-700 flex items-center justify-between shadow-sm">
                    <span>Harcanacak Kumaş:</span>
                    <span className="font-bold text-emerald-800">{calculation.fabricUsageMeters} Metre Tül</span>
                  </div>
                )}

                {(product.curtainType === 'stor' || product.curtainType === 'zebra') && (
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-700 flex items-center justify-between shadow-sm">
                    <span>Fatura Edilen Alan:</span>
                    <span className="font-bold text-emerald-800">{calculation.calculatedM2} m² (Min. 2 m²)</span>
                  </div>
                )}
              </div>

              {/* Küçük Resimler */}
              {product.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                        selectedImage === idx ? 'border-emerald-600' : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Image src={img} alt={`Görsel ${idx + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Güven ve Garanti Rozetleri */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2 text-xs text-slate-700">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>%100 Ölçü Uyumu ve Atölye Dikiş Garantisi</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Truck className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Özel dikim: 2-3 iş gününde ücretsiz kargo</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>Korniş ruletleri takılı gelir, hemen asılır</span>
                </div>
              </div>
            </div>

            {/* Sağ: Dinamik Konfigüratör (7 Kolon) */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              
              <div>
                {/* Başlık ve Kategori */}
                <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold mb-1">
                  <span>{product.category.toUpperCase().replace('-', ' ')}</span>
                  <span>•</span>
                  <span>KOD: {product.id.toUpperCase()}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                  {product.name[language]}
                </h1>
                {product.subtitle && (
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {product.subtitle[language]}
                  </p>
                )}

                {/* Renk Seçimi */}
                <div className="mt-4">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                    Kumaş Rengi: <span className="text-emerald-700 normal-case font-bold">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          selectedColor === color
                            ? 'bg-slate-900 text-white border-slate-900 font-semibold shadow-xs'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* En ve Boy Ayar Kutusu */}
                <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Ruler className="w-4 h-4 text-emerald-700" />
                      1. Ölçü Bilgileri (Santimetre)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsMeasureGuideOpen(true)}
                      className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <HelpCircle className="w-3 h-3" />
                      Nasıl Ölçü Alınır?
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* EN */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-700 mb-1.5">
                        <label htmlFor="curtain-width" className="font-semibold">
                          {product.curtainType === 'fon' ? 'Kanat Eni (Genişlik)' : 'En (Genişlik)'}
                        </label>
                        <span className="text-emerald-800 font-bold">
                          {product.curtainType === 'fon' ? wingWidth : width} cm
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id="curtain-width"
                          type="range"
                          min={product.curtainType === 'plise' ? 20 : product.curtainType === 'fon' ? 40 : 40}
                          max={product.curtainType === 'plise' ? 140 : product.curtainType === 'fon' ? 250 : 650}
                          step={5}
                          value={product.curtainType === 'fon' ? wingWidth : width}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (product.curtainType === 'fon') {
                              setWingWidth(val);
                            } else {
                              setWidth(val);
                            }
                          }}
                          className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                        />
                        <input
                          type="number"
                          aria-label="En değeri"
                          value={product.curtainType === 'fon' ? wingWidth : width}
                          onChange={(e) => {
                            const val = Math.max(30, Math.min(650, Number(e.target.value)));
                            if (product.curtainType === 'fon') {
                              setWingWidth(val);
                            } else {
                              setWidth(val);
                            }
                          }}
                          className="w-16 bg-white border border-slate-300 rounded-md px-2 py-1 text-xs text-slate-900 text-center font-mono font-semibold"
                        />
                      </div>
                    </div>

                    {/* BOY */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-700 mb-1.5">
                        <label htmlFor="curtain-height" className="font-semibold">
                          Boy (Yükseklik)
                        </label>
                        <span className="text-emerald-800 font-bold">{height} cm</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id="curtain-height"
                          type="range"
                          min={product.curtainType === 'plise' ? 30 : 100}
                          max={300}
                          step={5}
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                        />
                        <input
                          type="number"
                          aria-label="Boy değeri"
                          value={height}
                          onChange={(e) => setHeight(Math.max(30, Math.min(350, Number(e.target.value))))}
                          className="w-16 bg-white border border-slate-300 rounded-md px-2 py-1 text-xs text-slate-900 text-center font-mono font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* TÜL PERDE ÖZEL SEÇENEKLERİ */}
                {product.curtainType === 'tul' && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                      2. Pile Sıklığı Seçimi
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'seyrek' as PleatType, name: 'Seyrek Pile' },
                        { id: 'normal' as PleatType, name: 'Normal Pile', popular: true },
                        { id: 'sik' as PleatType, name: 'Sık Pile' },
                        { id: 'amerikan' as PleatType, name: 'Amerikan Pile' },
                        { id: 's_pile' as PleatType, name: 'S Pile (Dalga)' },
                        { id: 'pilesiz' as PleatType, name: 'Pilesiz / Düz' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPleat(item.id)}
                          className={`px-3 py-2.5 rounded-lg border text-left transition relative flex items-center justify-between ${
                            pleat === item.id
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold ring-1 ring-emerald-500 shadow-xs'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/50'
                          }`}
                        >
                          <span className="text-xs font-semibold">{item.name}</span>
                          {item.popular && (
                            <span className="shrink-0 text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                              Çok Satan
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Pile Açıklama ve Kumaş Bilgi Kutusu */}
                    {PLEAT_DETAILS[pleat] && (
                      <div className="mt-2.5 p-3 rounded-lg bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5 animate-in fade-in duration-150">
                        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-emerald-900">{PLEAT_DETAILS[pleat].name}</span>
                            <span className="text-emerald-400">•</span>
                            <span className="text-emerald-800 font-medium font-mono text-[11px] bg-emerald-100/70 px-1.5 py-0.5 rounded">
                              {PLEAT_DETAILS[pleat].multiplier}
                            </span>
                          </div>
                          <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                            {PLEAT_DETAILS[pleat].desc}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* FON PERDE ÖZEL SEÇENEKLERİ */}
                {product.curtainType === 'fon' && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                    {/* 1. Kanat Seçimi */}
                    <div>
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                        2. Kanat Seçeneği
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'tek_sol' as WingType, name: 'Sol Kanat', sub: '1 Adet' },
                          { id: 'tek_sag' as WingType, name: 'Sağ Kanat', sub: '1 Adet' },
                          { id: 'cift_kanat' as WingType, name: 'Çift Kanat (Sağ & Sol)', sub: '2 Adet Takım' },
                        ].map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => setWing(w.id)}
                            className={`p-2.5 rounded-lg border text-left transition ${
                              wing === w.id
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold ring-1 ring-emerald-500'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs">{w.name}</div>
                            <div className="text-[10px] text-emerald-700">{w.sub}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. Nereye Takılacak */}
                    <div>
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                        3. Nereye Takılacak (Montaj Tipi)
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'kornis' as HangingType, name: 'Korniş', price: 'Dahil' },
                          { id: 'rustik_halkali' as HangingType, name: 'Rustik (Halkalı)', price: '+90 TL/kanat' },
                          { id: 'rustik_borulu' as HangingType, name: 'Rustik (Boruya Geçmeli)', price: '+60 TL/kanat' },
                        ].map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => setHangingType(h.id)}
                            className={`p-2.5 rounded-lg border text-left transition ${
                              hangingType === h.id
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold ring-1 ring-emerald-500'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs">{h.name}</div>
                            <div className="text-[10px] text-emerald-700 font-mono">{h.price}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3. Fon Pile Sıklığı */}
                    <div>
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                        4. Pile Sıklığı
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { id: 'pilesiz' as PleatType, name: 'Pilesiz / Düz' },
                          { id: 'seyrek' as PleatType, name: 'Seyrek Pile' },
                          { id: 'normal' as PleatType, name: 'Normal Pile', popular: true },
                          { id: 'sik' as PleatType, name: 'Sık Pile' },
                          { id: 'amerikan' as PleatType, name: 'Amerikan Pile' },
                          { id: 's_pile' as PleatType, name: 'S Pile (Dalga)' },
                        ].map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPleat(p.id)}
                            className={`px-3 py-2.5 rounded-lg border text-left transition relative flex items-center justify-between ${
                              pleat === p.id
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold ring-1 ring-emerald-500 shadow-xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/50'
                            }`}
                          >
                            <span className="text-xs font-semibold">{p.name}</span>
                            {p.popular && (
                              <span className="shrink-0 text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                                Önerilen
                              </span>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* Pile Açıklama ve Kumaş Bilgi Kutusu */}
                      {PLEAT_DETAILS[pleat] && (
                        <div className="mt-2.5 p-3 rounded-lg bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5 animate-in fade-in duration-150">
                          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-emerald-900">{PLEAT_DETAILS[pleat].name}</span>
                              <span className="text-emerald-400">•</span>
                              <span className="text-emerald-800 font-medium font-mono text-[11px] bg-emerald-100/70 px-1.5 py-0.5 rounded">
                                {PLEAT_DETAILS[pleat].multiplier}
                              </span>
                            </div>
                            <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                              {PLEAT_DETAILS[pleat].desc}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 4. Kuşak & Aksesuar */}
                    <div>
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                        5. Fon Kuşağı / Aksesuarı
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'kusak', name: 'Kendi Kumaşından Kuşak', price: 'Dahil' },
                          { id: 'halat_bracol', name: 'Lüks Halat Braçol', price: '+160 TL/adet' },
                          { id: 'miknatisli_magnet', name: 'Mıknatıslı Fon Magneti', price: '+140 TL/adet' },
                        ].map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => setFonTieBack(acc.id as any)}
                            className={`p-2 rounded-lg border text-left transition ${
                              fonTieBack === acc.id
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-semibold ring-1 ring-emerald-500'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs">{acc.name}</div>
                            <div className="text-[10px] text-emerald-700 font-mono">{acc.price}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STOR / ZEBRA ÖZEL SEÇENEKLERİ */}
                {(product.curtainType === 'stor' || product.curtainType === 'zebra') && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 block mb-1.5">Zincir Yönü</span>
                        <div className="grid grid-cols-2 gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => setMechanismSide('sag')}
                            className={`p-2 rounded-lg border text-center ${mechanismSide === 'sag' ? 'bg-slate-900 text-white font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}
                          >
                            Sağ Taraf
                          </button>
                          <button
                            type="button"
                            onClick={() => setMechanismSide('sol')}
                            className={`p-2 rounded-lg border text-center ${mechanismSide === 'sol' ? 'bg-slate-900 text-white font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}
                          >
                            Sol Taraf
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-semibold text-slate-700 block mb-1.5">Kasa Modeli</span>
                        <div className="grid grid-cols-2 gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => setCaseType('standart_acik')}
                            className={`p-2 rounded-lg border text-left ${caseType === 'standart_acik' ? 'bg-slate-900 text-white font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}
                          >
                            <div>Açık Profil</div>
                            <div className="text-[10px] text-slate-400">Dahil</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCaseType('aluminyum_kapali_kaset')}
                            className={`p-2 rounded-lg border text-left ${caseType === 'aluminyum_kapali_kaset' ? 'bg-slate-900 text-white font-semibold' : 'bg-white border-slate-200 text-slate-700'}`}
                          >
                            <div>Kapalı Kaset</div>
                            <div className="text-[10px] text-amber-300">+280 TL</div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Özel Not */}
                <div className="mt-3">
                  <label htmlFor="modal-custom-note" className="text-xs font-semibold text-slate-600 block mb-1">
                    Atölye Dikiş / Montaj Notu (İsteğe Bağlı)
                  </label>
                  <input
                    id="modal-custom-note"
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Örn: Sol pencere kolu için 2 cm pay bırakılsın..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </div>

              </div>

              {/* Alt Buton ve Fiyat Alanı */}
              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col gap-3">
                {/* Şeffaf Fiyat Dağılımı (Atölye Detayı) */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                  <div className="font-semibold text-slate-800 flex items-center justify-between pb-1 border-b border-slate-200 text-[11px] uppercase tracking-wider">
                    <span>Atölye Hesap Özeti</span>
                    <span className="text-emerald-700 font-bold">{calculation.fabricUsageMeters} m kumaş</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                    {calculation.breakdown.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-slate-600 text-[11px]">
                        <span>{item.label}: <strong className="text-slate-800">{item.value}</strong></span>
                        {item.extraPrice ? (
                          <span className="text-amber-700 font-semibold ml-1">+{item.extraPrice} TL</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-100 rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 block">Hesaplanan Fiyat:</span>
                    <span className="text-2xl font-bold text-slate-900">
                      {formatPrice(calculation.finalPrice)}
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-600">
                    <span className="text-emerald-700 font-semibold block">Ücretsiz Kargo</span>
                    <span>Korniş Ruletleri Dahil</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 bg-slate-900 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-sm"
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Sepete Eklendi!</span>
                      </>
                    ) : (
                      <>
                        <span>Bu Ölçülerle Sepete Ekle</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?phone=905394419849&text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] border border-[#25D366]/40 px-5 py-3.5 rounded-xl font-semibold text-xs sm:text-sm transition"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Ölçüyü Ustaya Danış</span>
                  </a>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {isMeasureGuideOpen && (
        <FitFinderModal 
          isOpen={isMeasureGuideOpen} 
          onClose={() => setIsMeasureGuideOpen(false)} 
        />
      )}
    </>
  );
}
