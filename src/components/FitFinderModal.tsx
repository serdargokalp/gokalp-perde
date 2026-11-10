"use client";

import React, { useState } from "react";
import { X, Ruler, CheckCircle2, Home, Sun, Eye, Layers } from "lucide-react";

interface FitFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FitFinderModal({ isOpen, onClose }: FitFinderModalProps) {
  const [activeTab, setActiveTab] = useState<'tul' | 'stor' | 'fon' | 'plise'>('tul');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="measure-guide-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Ruler className="w-4 h-4 text-emerald-700" />
            </div>
            <div>
              <h2 id="measure-guide-title" className="text-base font-bold text-slate-900 font-serif">
                Perde Ölçüsü Nasıl Alınır?
              </h2>
              <span className="text-[11px] text-slate-500 font-medium block">
                Gökalp Perde Atölye Ölçüm ve Kesim Kılavuzu
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-white px-6 gap-2 overflow-x-auto">
          {[
            { id: 'tul' as const, label: 'Tül Perde', icon: Layers },
            { id: 'stor' as const, label: 'Stor & Zebra', icon: Sun },
            { id: 'fon' as const, label: 'Fon Perde', icon: Eye },
            { id: 'plise' as const, label: 'Cam Balkon Plise', icon: Home },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition shrink-0 ${
                  isActive
                    ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-700 text-sm bg-white">
          {activeTab === 'tul' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                💡 <strong>Altın Kural:</strong> Tül perdelerde kumaş eni seçtiğiniz pile sıklığına göre (1x2.0, 1x2.5, 1x3.0) atölyemizde otomatik olarak geniş kesilip büzülür. Siz yalnızca <u>pencerenizin / kornişinizin net enini</u> girmelisiniz.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>1. En (Genişlik) Ölçüsü</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tül perdenin takılacağı korniş kanalının başlangıcından bitişine kadar olan mesafeyi çelik metreyle ölçünüz. Korniş tüm duvarı kaplıyorsa duvardan duvara ölçü alabilirsiniz.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>2. Boy (Yükseklik) Ölçüsü</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tavandaki korniş kanalından başlayıp süpürgeliğe veya yere kadar ölçünüz. Yere sürtünmemesi ve rahat akması için ölçtüğünüz boydan <strong>2-3 cm düşerek</strong> sipariş veriniz.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <h5 className="font-bold text-slate-900 mb-2">Pile Sıklığı Rehberi:</h5>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• <strong>Seyrek Pile (1x2.0):</strong> Ekonomik, daha az dalgalı, sade ortamlar için.</li>
                  <li>• <strong>Normal Pile (1x2.5):</strong> Standart ve en çok tavsiye edilen pile sıklığıdır. Zarafeti ve dökümü tam dengelidir.</li>
                  <li>• <strong>Sık Pile (1x3.0):</strong> Salon ve gösterişli odalar için zengin ve derin kumaş katmanları oluşturur.</li>
                  <li>• <strong>Kruvaze Dikim:</strong> Ortadan iki yana çekmeli saray havası veren kruvaze mekanizma.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'stor' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                ⚠️ <strong>Kritik Uyarı:</strong> Stor ve Zebra perdelerde <u>kumaş eni</u>, üst kasa ve zincir mekanizma payı nedeniyle sipariş verdiğiniz kasa eninden <strong>yaklaşık 3.5 - 4 cm daha dar</strong> olacaktır.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Pencereye Montaj (En Ölçüsü)</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pencere camının kenarından kenarına ölçünüz. Yanlardan ışık sızmasını önlemek için eğer duvar boşluğunuz uygunsa sağdan 10 cm, soldan 10 cm olmak üzere <strong>toplam 20 cm taşma payı</strong> eklemeniz önerilir.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Boy Ölçüsü & Mermer Payı</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tavandan pencere mermerine kadar ölçünüz. Stor rulo borusunda en az 1-2 tur kumaş kalması gerektiğinden, mermere kadar olan net mesafeye <strong>10 cm ilave</strong> etmeniz önerilir.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                📌 <strong>Kolay Montaj Aparatı:</strong> Siparişinizle birlikte kornişe vidalama yapmadan takılabilen çelik kilit mandalları ücretsiz gönderilir. Matkap kullanmadan kornişinize 2 dakikada takabilirsiniz.
              </div>
            </div>
          )}

          {activeTab === 'fon' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h4 className="font-bold text-slate-900 mb-2 text-xs">Fon Perde Ölçüm İpuçları</h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  Fon perdeler genellikle pencerelerin sağına ve soluna dekoratif veya güneş kırıcı olarak asılır. Standart kanat enleri 70 cm, 80 cm, 90 cm veya 100 cm olarak dikilir.
                </p>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">•</span>
                    <span><strong>Tek Kanat:</strong> Dar pencereler veya tek tarafı açık odalar için tek kanat (Sağ veya Sol) tercih edebilirsiniz.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">•</span>
                    <span><strong>Çift Kanat:</strong> Salon ve geniş pencereler için sağ ve sol olmak üzere 2 kanat dikilir.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">•</span>
                    <span><strong>Boy:</strong> Kornişten yere kadar olan net mesafeden 1-2 cm kısa ölçü asil ve dökümlü duruş sağlar.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'plise' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h4 className="font-bold text-slate-900 mb-2 text-xs">Cam Balkon ve PVC Pencere İçi Net Ölçü</h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  Plise perdeler camın üzerine monte edildiği için milimetrik hassasiyet önemlidir.
                </p>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li>• <strong>En:</strong> Camın siyah fitilinden fitiline olan net genişliğini ölçün.</li>
                  <li>• <strong>Boy:</strong> Üst siyah fitilden alt siyah fitile kadar olan yüksekliği ölçün.</li>
                  <li>• Katlanır cam balkon kanatları üst üste binerken plise perde profilleri engel teşkil etmez.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Hala emin değil misiniz? Pencere fotoğrafınızı WhatsApp'tan iletebilirsiniz.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition shadow-sm"
          >
            Anladım, Ölçü Seçimine Dön
          </button>
        </div>
      </div>
    </div>
  );
}
