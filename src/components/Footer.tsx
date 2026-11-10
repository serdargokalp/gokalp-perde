"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ShieldCheck, Ruler, Package, Lock, CreditCard, MessageCircle } from "lucide-react";
import FitFinderModal from "./FitFinderModal";

export default function Footer() {
  const [isMeasureGuideOpen, setIsMeasureGuideOpen] = useState(false);

  return (
    <>
      <footer id="iletisim" className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            
            {/* Marka Bilgisi */}
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="inline-block">
                <span className="font-serif text-2xl font-bold tracking-tight text-white block">
                  GÖKALP PERDE
                </span>
                <span className="text-[10px] tracking-widest uppercase text-emerald-400 block font-semibold">
                  Özel Ölçü Dikim Atölyesi
                </span>
              </Link>
              <p className="text-xs text-slate-400 font-normal leading-relaxed max-w-sm">
                Türkiye'nin dört bir yanındaki evler ve projeler için özel ölçü dikilmiş tül, stor, zebra ve fon perdeler üretiyoruz. Ruletleri takılı ve montaja hazır teslimat.
              </p>

              <div className="flex items-center gap-2 pt-1 text-xs text-emerald-400 font-medium">
                <Lock className="w-3.5 h-3.5" />
                <span>256-Bit SSL ile %100 Güvenli Alışveriş</span>
              </div>
            </div>

            {/* Perde Kategorileri */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs uppercase tracking-wider text-white font-bold mb-3">
                Perde Kategorileri
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#katalog" className="hover:text-white transition">Ütü İstemez Tül Perdeler</a></li>
                <li><a href="#katalog" className="hover:text-white transition">Blackout Karartma Stor Perde</a></li>
                <li><a href="#katalog" className="hover:text-white transition">Bambu & Kasetli Zebra Perdeler</a></li>
                <li><a href="#katalog" className="hover:text-white transition">Amerikan Pile Fon Perdeler</a></li>
                <li><a href="#katalog" className="hover:text-white transition">Doğal Ahşap & Metal Jaluzi</a></li>
                <li><a href="#katalog" className="hover:text-white transition">Cam Balkon Katlanır Plise</a></li>
              </ul>
            </div>

            {/* Rehberler & Destek */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs uppercase tracking-wider text-white font-bold mb-3">
                Yardım & Rehberler
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setIsMeasureGuideOpen(true)}
                    className="hover:text-white transition text-left flex items-center gap-1 text-emerald-400 font-medium"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Ölçü Nasıl Alınır?</span>
                  </button>
                </li>
                <li><Link href="/siparis-takip" className="hover:text-white transition">Siparişi Sorgula</Link></li>
                <li><a href="#hakkimizda" className="hover:text-white transition">Hakkımızda</a></li>
                <li><a href="#kurumsal" className="hover:text-white transition">Toplu Sipariş & Proje</a></li>
                <li><a href="#" className="hover:text-white transition">Gizlilik Politikası</a></li>
                <li><a href="#" className="hover:text-white transition">Mesafeli Satış Sözleşmesi</a></li>
              </ul>
            </div>

            {/* İletişim Bilgileri */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs uppercase tracking-wider text-white font-bold mb-3">
                İletişim & Atölye
              </h4>
              <div className="space-y-2.5 text-xs text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Gökalp Perde Dikim & Tasarım Merkezi</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a href="tel:08503460224" className="hover:text-white text-slate-200 font-semibold">
                    0850 346 02 24
                  </a>
                </div>

                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a
                    href="https://api.whatsapp.com/send?phone=905394419849"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-300 text-emerald-400 font-semibold"
                  >
                    0539 441 98 49 (WhatsApp Sipariş)
                  </a>
                </div>

                <div className="flex items-center gap-2.5 text-slate-500 text-[11px] pt-1">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Pazartesi - Cumartesi: 09:00 - 19:30</span>
                </div>
              </div>
            </div>

          </div>

          {/* Alt Telif & Ödeme */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              © 2026 Gökalp Perde. Tüm hakları saklıdır.
            </div>

            <div className="flex items-center gap-3 text-slate-400 text-[11px]">
              <span className="flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                <span>Vade Farksız 3 Taksit İmkanı</span>
              </span>
              <span>•</span>
              <span>Güvenli Ödeme Altyapısı</span>
              <span>•</span>
              <span>Yurtiçi Kargo Güvencesi</span>
            </div>
          </div>

        </div>
      </footer>

      {isMeasureGuideOpen && (
        <FitFinderModal 
          isOpen={isMeasureGuideOpen} 
          onClose={() => setIsMeasureGuideOpen(false)} 
        />
      )}
    </>
  );
}
