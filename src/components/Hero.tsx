"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { Sparkles, Ruler, ShieldCheck, Truck, Layers, PhoneCall, CheckCircle2, ChevronRight } from "lucide-react";
import FitFinderModal from "@/components/FitFinderModal";

export default function Hero() {
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);

  return (
    <>
      <section className="relative bg-gradient-to-b from-slate-50 via-white to-slate-50 py-12 sm:py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Sol Taraf: Başlık ve Açıklamalar */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>2026 Yeni Sezon Özel Ölçü Koleksiyonu</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.2]">
                Pencerelerinize Özel Dikim <br />
                <span className="text-emerald-700 font-serif italic">Tül, Stor ve Zebra</span> Perdeler
              </h1>

              <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-xl">
                Ütü istemez dökümlü keten tüller, %100 blackout karartma storlar ve modern çift katmanlı zebra perdeler. Pencerenizin santimetrik en ve boyuna göre atölyemizde dikilir, korniş ruletleri üzerinde montaja hazır gönderilir.
              </p>

              {/* Aksiyon Butonları */}
              <div className="flex flex-col sm:flex-row items-center gap-3.5 pt-2">
                <a
                  href="#katalog"
                  className="w-full sm:w-auto px-7 py-3.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs uppercase tracking-wider font-semibold rounded-xl transition duration-200 shadow-sm flex items-center justify-center gap-2"
                >
                  <span>Perde Modellerini İncele</span>
                  <ChevronRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => setIsMeasureGuideOpen(true)}
                  className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-semibold rounded-xl transition duration-200 shadow-xs flex items-center justify-center gap-2"
                >
                  <Ruler className="w-4 h-4 text-emerald-700" />
                  <span>Ölçü Nasıl Alınır?</span>
                </button>
              </div>

              {/* 3 Güven Maddesi */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Korniş Ruletleri Takılı</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>%100 Ölçü Uyumu</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Ücretsiz Kargo</span>
                </div>
              </div>

            </div>

            {/* Sağ Taraf: Gerçek Perde Banner Görseli */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-white">
                <Image
                  src="/images/perde/lookbook-salon.jpg"
                  alt="Gökalp Perde Özel Dikim Tül ve Stor Perde"
                  fill
                  priority
                  className="object-cover"
                />
                
                {/* İndirim Rozeti */}
                <div className="absolute top-4 left-4 bg-amber-400 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs shadow-md uppercase tracking-wider">
                  Sepette Net %50 İndirim
                </div>

                {/* WhatsApp Canlı Destek Rozeti */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-slate-200 shadow-lg flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">Ölçünüzden Emin Değil misiniz?</div>
                      <div className="text-[11px] text-slate-500">Pencere fotoğrafınızı gönderin, ustamız onaylasın.</div>
                    </div>
                  </div>
                  <a
                    href="https://api.whatsapp.com/send?phone=905394419849"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] shrink-0"
                  >
                    Danış
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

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
