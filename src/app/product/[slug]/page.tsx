"use client";

import React, { useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { initialProducts } from "@/data/products";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { calculateCurtainPrice } from "@/utils/curtainCalculator";
import { CurtainConfiguration, PleatType, MechanismSide, CaseType, BottomBarType, WingType, ProfileColor } from "@/types/curtain";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import FitFinderModal from "@/components/FitFinderModal";
import {
  ArrowLeft,
  Check,
  Shield,
  Truck,
  MessageCircle,
  Ruler,
  Share2,
  Sparkles,
  Layers,
  ChevronRight,
  Maximize2
} from "lucide-react";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const product = initialProducts.find((p) => p.slug === slug || p.id === slug);

  if (!product) {
    notFound();
  }

  const { language, formatPrice } = useLanguage();
  const { addToCart } = useCart();

  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || 'Kırık Beyaz');
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);
  const [customNote, setCustomNote] = useState("");

  // Ölçü ve Konfigürasyon
  const def = product.defaultConfig || {};
  const [width, setWidth] = useState<number>(def.width || (product.curtainType === 'plise' ? 60 : product.curtainType === 'fon' ? 80 : 200));
  const [height, setHeight] = useState<number>(def.height || 260);
  const [pleat, setPleat] = useState<PleatType>(def.pleat || 'normal');
  const [bottomFinish, setBottomFinish] = useState<'kursunlu' | 'islemeli' | 'dantelli'>(def.bottomFinish || 'kursunlu');
  const [mechanismSide, setMechanismSide] = useState<MechanismSide>(def.mechanismSide || 'sag');
  const [caseType, setCaseType] = useState<CaseType>(def.caseType || 'standart_acik');
  const [bottomBar, setBottomBar] = useState<BottomBarType>(def.bottomBar || 'duz_cita');
  const [wing, setWing] = useState<WingType>(def.wing || 'cift_kanat');
  const [wingWidth, setWingWidth] = useState<number>(def.wingWidth || 80);
  const [fonTieBack, setFonTieBack] = useState<'kusak' | 'halat_bracol' | 'miknatisli_magnet'>(def.fonTieBack || 'kusak');
  const [profileColor, setProfileColor] = useState<ProfileColor>(def.profileColor || 'beyaz');

  const currentConfig: CurtainConfiguration = {
    curtainType: product.curtainType,
    width,
    height,
    pleat,
    bottomFinish,
    mechanismSide,
    caseType,
    bottomBar,
    wing,
    wingWidth,
    fonTieBack,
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
    setTimeout(() => setAdded(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name[language],
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const relatedProducts = initialProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const whatsappMessage = encodeURIComponent(
    `Merhaba Gökalp Perde, "${product.name.tr}" modeli hakkında bilgi almak istiyorum.\n` +
    `• Seçtiğim Ölçü: ${width} cm (En) x ${height} cm (Boy)\n` +
    `• Renk: ${selectedColor}\n` +
    `• Hesaplanan Tutar: ${formatPrice(calculation.finalPrice)}\n` +
    (customNote ? `• Özel Not: ${customNote}\n` : '') +
    `Bu ölçü için pencere fotoğrafı atsam teyit edebilir misiniz?`
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-8 w-full">
        {/* Back Link & Breadcrumbs */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500 hover:text-emerald-700 font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Koleksiyonlara Dön</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 transition bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? "Link Kopyalandı!" : "Paylaş"}</span>
          </button>
        </div>

        {/* Product Configurator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Visual Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
              <Image
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name[language]}
                fill
                priority
                className="object-cover"
              />
              <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white border border-slate-700 flex items-center gap-1.5 shadow-sm">
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{width} cm × {height} cm</span>
              </div>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                      selectedImage === idx ? 'border-emerald-600 ring-2 ring-emerald-600/30' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Atölye Güven Rozetleri */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-xs text-slate-700">
              <div className="flex items-center gap-2.5 text-emerald-800 font-semibold">
                <Shield className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>%100 Ölçü Uyumu ve Dikiş Garantisi</span>
              </div>
              <p className="text-slate-500 leading-relaxed text-[11px]">
                Ölçü konusunda tereddüt ederseniz sipariş sonrası ustalarımız telefon veya WhatsApp ile sizinle irtibata geçerek pencere paylarını tekrar teyit etmektedir.
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Configurator */}
          <div className="lg:col-span-6 space-y-6">
            
            <div>
              <span className="text-xs uppercase tracking-wider text-emerald-700 font-bold">
                {product.category.toUpperCase().replace('-', ' ')}
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1">
                {product.name[language]}
              </h1>
              {product.subtitle && (
                <p className="text-sm text-slate-500 mt-1 font-light">
                  {product.subtitle[language]}
                </p>
              )}
            </div>

            {/* Renk Seçimi */}
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                Kumaş Rengi: <span className="text-emerald-700 font-bold normal-case">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                      selectedColor === c
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* En & Boy Ayarı */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-emerald-700" />
                  Ölçüleri Giriniz (cm)
                </span>
                <button
                  type="button"
                  onClick={() => setIsMeasureGuideOpen(true)}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Nasıl Ölçü Alınır?
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-700 mb-1">
                    <span>En (Genişlik):</span>
                    <strong className="text-emerald-700 font-mono text-sm">{width} cm</strong>
                  </div>
                  <input
                    type="range"
                    min={product.curtainType === 'plise' ? 20 : 50}
                    max={product.curtainType === 'plise' ? 140 : 600}
                    step={5}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full accent-emerald-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-700 mb-1">
                    <span>Boy (Yükseklik):</span>
                    <strong className="text-emerald-700 font-mono text-sm">{height} cm</strong>
                  </div>
                  <input
                    type="range"
                    min={product.curtainType === 'plise' ? 30 : 100}
                    max={300}
                    step={5}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full accent-emerald-700"
                  />
                </div>
              </div>
            </div>

            {/* Tül Pile Seçeneği */}
            {product.curtainType === 'tul' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Pile Sıklığı Tercihi
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {[
                    { id: 'seyrek' as PleatType, name: 'Seyrek Pile (1x2.0)' },
                    { id: 'normal' as PleatType, name: 'Normal Pile (1x2.5)' },
                    { id: 'sik' as PleatType, name: 'Sık Pile (1x3.0)' },
                    { id: 'kruvaze' as PleatType, name: 'Kruvaze (+250 TL)' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPleat(p.id)}
                      className={`p-2 rounded-lg border text-left transition ${
                        pleat === p.id
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stor / Zebra Mekanizma */}
            {(product.curtainType === 'stor' || product.curtainType === 'zebra') && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Kasa & Mekanizma
                </span>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Zincir Yönü</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMechanismSide('sag')}
                        className={`p-2 rounded-lg border text-center transition ${mechanismSide === 'sag' ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600'}`}
                      >
                        Sağ
                      </button>
                      <button
                        type="button"
                        onClick={() => setMechanismSide('sol')}
                        className={`p-2 rounded-lg border text-center transition ${mechanismSide === 'sol' ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600'}`}
                      >
                        Sol
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Üst Kasa</span>
                    <button
                      type="button"
                      onClick={() => setCaseType(caseType === 'standart_acik' ? 'aluminyum_kapali_kaset' : 'standart_acik')}
                      className={`w-full p-2 rounded-lg border text-left transition ${caseType === 'aluminyum_kapali_kaset' ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                      {caseType === 'aluminyum_kapali_kaset' ? 'Kapalı Kaset (+280 TL)' : 'Açık Kasa (Standart)'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Özel Montaj Notu */}
            <div>
              <label htmlFor="custom-note" className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1">
                Atölye Dikiş / Kesim Notunuz (Opsiyonel)
              </label>
              <input
                id="custom-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Örn: Sol pencere kolu için 2 cm boşluk bırakılsın..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 shadow-xs"
              />
            </div>

            {/* Canlı Fiyat Barı & Sepete Ekle */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4 shadow-lg">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Hesaplanan Fiyat:</span>
                  <div className="text-2xl sm:text-3xl font-bold text-amber-400 tracking-tight">
                    {formatPrice(calculation.finalPrice)}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-300">
                  <span className="text-emerald-400 font-semibold block">Ücretsiz Kargo</span>
                  <span>Korniş Ruletleri Dahil</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-md"
                >
                  {added ? <Check className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <span>{added ? "Sepete Eklendi!" : "Bu Ölçülerle Sepete Ekle"}</span>
                </button>

                <a
                  href={`https://api.whatsapp.com/send?phone=905394419849&text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3.5 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ustaya Danış</span>
                </a>
              </div>
            </div>

          </div>

        </div>

        {/* Benzer Perde Modelleri */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-slate-200">
            <h3 className="font-serif text-2xl font-bold text-slate-900 mb-6">Benzer Perde Modelleri</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </main>

      <Footer />

      {isMeasureGuideOpen && (
        <FitFinderModal 
          isOpen={isMeasureGuideOpen} 
          onClose={() => setIsMeasureGuideOpen(false)} 
        />
      )}
    </div>
  );
}
