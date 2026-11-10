"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { Sliders } from "lucide-react";

interface InteriorRoom {
  id: string;
  roomTag: string;
  title: string;
  subtitle: string;
  image: string;
  productId: string;
  description: string;
  features: string[];
}

export default function LookbookSection() {
  const { language } = useLanguage();
  const { products, setQuickViewProduct } = useCart();
  const [activeRoomId, setActiveRoomId] = useState<string>("room-1");

  const rooms: InteriorRoom[] = [
    {
      id: "room-1",
      roomTag: "SALON & OTURMA ODASI",
      title: "Keten Tül ve Amerikan Pile Pano Fon Uyumu",
      subtitle: "Geniş salon pencereleri için ferah ışık yayılımı",
      image: "/images/perde/lookbook-salon.jpg",
      productId: "prod-tul-01",
      description: "Dökümlü keten tül perde gün ışığını süzerken, yan kanatlarda kullanılan jakarlı fonlar mekana zarafet ve akustik konfor kazandırır.",
      features: ["Normal Pile (1x2.5) döküm", "Yerden 2 cm süpürgelik payı", "Kurşunlu ağırlıklı etek"],
    },
    {
      id: "room-2",
      roomTag: "YATAK ODASI",
      title: "%100 Blackout Karartma Termal Stor",
      subtitle: "Sabah ışığını tamamen engelleyen konforlu uyku alanı",
      image: "/images/perde/lookbook-yatak.jpg",
      productId: "prod-stor-01",
      description: "Güneş ışığını %100 kesen 3 katmanlı termal stor kumaşı, yazın sıcağı dışarıda tutar ve odayı tamamen karanlık hale getirir.",
      features: ["Sıfır ışık sızıntısı", "Alüminyum kapalı kaset kasa", "Kornişe kolay mandal montaj"],
    },
    {
      id: "room-3",
      roomTag: "MUTFAK & ÇALIŞMA ODASI",
      title: "Bambu Dokulu Kasetli Zebra Perde",
      subtitle: "Gündüz tül, gece stor pratikliği",
      image: "/images/perde/lookbook-zebra.jpg",
      productId: "prod-zebra-01",
      description: "Çift katmanlı hareketli kumaş yapısı sayesinde zincirini hafifçe çekerek hem tül hem de tam güneşlik moduna geçiş yapabilirsiniz.",
      features: ["Kolay temizlenebilir kumaş", "Zincir sağ veya sol yön seçimi", "Kornişe klipsli montaj"],
    },
    {
      id: "room-4",
      roomTag: "CAM BALKON & KIŞ BAHÇESİ",
      title: "Çift Yönlü Katlanır Plise Perde",
      subtitle: "Cam kanatlarının katlanmasını engellemeyen ince profil",
      image: "/images/perde/lookbook-plise.jpg",
      productId: "prod-plise-01",
      description: "Cam çıtasına monte edilen ultra ince profil sistemi sayesinde balkon camları katlanırken hiçbir engel oluşturmaz.",
      features: ["Aşağıdan yukarı bağımsız açılma", "Antrasit ve beyaz profil seçenekleri", "Yıkanabilir petek kumaş"],
    },
  ];

  const currentRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];
  const linkedProduct = products.find((p) => p.id === currentRoom.productId);

  return (
    <section id="ilham" className="py-20 bg-white text-slate-900 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Başlık */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest font-semibold text-emerald-800 block mb-2">
              MEKAN & KOMBİN İLHAMLARI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Evinizin Her Odası İçin Doğru Perde Çözümü
            </h2>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm font-normal max-w-md">
            Salon, yatak odası, mutfak veya cam balkon... Atölyemizin özel dikim perde modelleriyle mekanınıza en uygun tercihi yapın.
          </p>
        </div>

        {/* Oda Seçim Sekmeleri */}
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none mb-8">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setActiveRoomId(room.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                activeRoomId === room.id
                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                  : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
              }`}
            >
              {room.roomTag}
            </button>
          ))}
        </div>

        {/* Vitrin Bloğu */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs">
          
          <div className="lg:col-span-7 relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
            <Image
              src={currentRoom.image}
              alt={currentRoom.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-800 bg-white/95 px-2.5 py-1 rounded-md shadow-xs">
                {currentRoom.roomTag}
              </span>
              <h3 className="text-lg sm:text-xl font-serif text-white font-semibold mt-2 drop-shadow-sm">
                {currentRoom.title}
              </h3>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Atölye Tasarım Notu</span>
              <h4 className="text-xl sm:text-2xl font-serif text-slate-900 font-bold mt-1 mb-2.5">
                {currentRoom.subtitle}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-5">
                {currentRoom.description}
              </p>

              <div className="space-y-2 mb-6">
                {currentRoom.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {linkedProduct && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                    <Image
                      src={linkedProduct.images[0]}
                      alt={linkedProduct.name[language]}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {linkedProduct.name[language]}
                    </h5>
                    <span className="text-xs font-bold text-emerald-700">
                      {linkedProduct.price} TL
                      <span className="text-[10px] text-slate-500 font-normal"> / başlangıç</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setQuickViewProduct(linkedProduct)}
                  className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition shrink-0 flex items-center gap-1.5 shadow-xs"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Ölçü Seç</span>
                </button>
              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
