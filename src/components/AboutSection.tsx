"use client";

import React from "react";
import Image from "next/image";
import { Scissors, Award, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function AboutSection() {
  return (
    <section id="hakkimizda" className="py-20 bg-slate-50 text-slate-900 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Sol Kolon: Atölye Görseli */}
          <div className="lg:col-span-5 relative max-w-lg lg:max-w-none mx-auto lg:mx-0 w-full">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-white">
              <Image
                src="/images/perde/fon-1.jpg"
                alt="Gökalp Perde Dikim Atölyesi"
                fill
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white border border-slate-200 p-5 rounded-2xl shadow-xl max-w-xs hidden sm:block">
              <div className="flex items-center gap-2 text-emerald-700 mb-1.5 font-bold text-xs uppercase tracking-wider">
                <Scissors className="w-4 h-4" />
                <span>Usta Terzilik & Zanaat</span>
              </div>
              <p className="text-xs text-slate-600 font-normal leading-relaxed">
                Her sipariş, verdiğiniz en ve boy ölçüsüne göre atölyemizde tek tek kesilir ve dikilir.
              </p>
            </div>
          </div>

          {/* Sağ Kolon: Hikaye ve Değerler */}
          <div className="lg:col-span-7 flex flex-col justify-center max-w-2xl lg:max-w-none mx-auto lg:mx-0 w-full lg:pl-6">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-8 h-[2px] bg-emerald-600" />
              <span className="text-xs uppercase tracking-widest font-bold text-emerald-800">
                GÖKALP PERDE ATELIER
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
              Özel Ölçü Ustalığı, Güvenilir E-Ticaret Deneyimiyle Buluştu
            </h2>

            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mb-4">
              Gökalp Perde olarak, hazır ve kalitesiz seri üretim perdelerin aksine; müşterilerimizin pencere ölçülerine santimetrik olarak tam oturan tül, stor, zebra ve fon perdeler üretiyoruz.
            </p>

            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mb-6">
              Siparişiniz atölyemize ulaştığı andan itibaren, usta ellerde pile hesabı yapılır, orijinal ağırlık kurşunları eteğe dikilir ve korniş ruletleri montaja hazır şekilde kargoya verilir.
            </p>

            {/* Alıntı Kutusu */}
            <blockquote className="border-l-4 border-emerald-600 pl-4 py-2.5 my-3 italic text-slate-700 font-serif text-base bg-emerald-50/60 rounded-r-xl">
              "Biz sadece perde satmıyoruz; evinize huzur, ferahlık ve pencerenize tam oturan estetik bir görünüm kazandırıyoruz."
              <footer className="text-xs uppercase tracking-wider text-emerald-800 not-italic mt-1.5 font-sans font-bold">
                — Gökalp Perde Usta Ekibi
              </footer>
            </blockquote>

            {/* 3 Değer Maddesi */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Kusursuz Uyum</span>
                </div>
                <p className="text-xs text-slate-500">Santimetrik özel dikim garantisi</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 text-xs font-bold">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>1. Kalite İplik</span>
                </div>
                <p className="text-xs text-slate-500">Güneşte sararmaz, solmaz</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-900 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Hemen Asılabilir</span>
                </div>
                <p className="text-xs text-slate-500">Ruletleri üzerinde takılı gelir</p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
