"use client";

import React, { useState } from "react";
import { Factory, MessageCircle, Send, CheckCircle2 } from "lucide-react";

export default function WholesaleSection() {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("Konut & Villa");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const b2bWhatsapp = encodeURIComponent(
    `Merhaba Gökalp Perde, toplu perde projemiz için (Firma: ${companyName || 'Yetkili'}, İletişim: ${contactName || ''}) mimari kartela ve teklif talep ediyoruz.`
  );

  return (
    <section id="kurumsal" className="py-20 bg-slate-50 text-slate-900 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white p-6 sm:p-12 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Sol Kolon */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <Factory className="w-3.5 h-3.5" />
              MİMARİ PROJE & TOPLU SİPARİŞ HATTI
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
              Otel, Villa ve Projeleriniz İçin Doğrudan Atölyeden Perde
            </h2>

            <p className="text-slate-600 text-xs sm:text-sm font-normal leading-relaxed">
              İç mimarlar, inşaat projeleri ve kurumsal işletmeler için alev almaz kumaşlar, motorlu akıllı storlar ve mekana özel dikim desteği sağlıyoruz.
            </p>

            <div className="space-y-2.5 pt-1 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Otel ve ticari alanlara özel alev almaz (FR) kumaş seçenekleri</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Motorlu, uzaktan kumandalı akıllı stor & ray sistemleri</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Mimari kumaş kartelası ve yerinde ölçü desteği</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={`https://api.whatsapp.com/send?phone=905394419849&text=${b2bWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] border border-[#25D366]/40 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Proje Sorumlusuyla WhatsApp'tan Görüş</span>
              </a>
            </div>
          </div>

          {/* Sağ Kolon: Form */}
          <div className="lg:col-span-6 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
            {submitted ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-slate-900">Talebiniz Alındı</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Atölye proje ekibimiz en kısa sürede teknik şartname ve toptan kartela fiyatlarıyla sizinle iletişime geçecektir.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Kartela & Proje Fiyat Teklifi Formu
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Firma / Proje Adı
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Firma veya Proje Adı"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Yetkili Adı Soyadı
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ad Soyad"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      E-Posta
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="proje@firma.com"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 font-medium block mb-1">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-600 font-medium block mb-1">
                    Yaklaşık İhtiyaç / Metraj Detayı
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Örn: 12 pencere tül ve blackout stor perde..."
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Teklif Talebini Gönder</span>
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
