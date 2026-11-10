import { Order } from "@/types";

export type RFMSegmentKey =
  | "champions"
  | "loyal"
  | "potential_loyalist"
  | "recent"
  | "promising"
  | "need_attention"
  | "about_to_sleep"
  | "at_risk"
  | "cant_lose"
  | "hibernating";

export interface RFMSegmentInfo {
  key: RFMSegmentKey;
  name: string;
  tag: string;
  description: string;
  strategy: string;
  badgeClasses: string;
  borderClasses: string;
  textClasses: string;
  colorHex: string;
}

export interface RFMCustomer {
  phone: string;
  cleanPhone: string;
  name: string;
  email: string;
  city: string;
  address: string;
  recencyDays: number;
  frequency: number;
  monetary: number;
  rScore: number; // 1-5
  fScore: number; // 1-5
  mScore: number; // 1-5
  rfmScore: string; // e.g. "R:5 F:4 M:5"
  rfScoreNumber: number; // e.g. 54
  segment: RFMSegmentInfo;
  lastOrderDate: string;
  orderIds: string[];
}

export const RFM_SEGMENTS: Record<RFMSegmentKey, RFMSegmentInfo> = {
  champions: {
    key: "champions",
    name: "Şampiyonlar",
    tag: "🏆 Şampiyon",
    description: "En yakın zamanda, en sık ve en yüksek tutarda alışveriş yapan VIP müşterileriniz.",
    strategy: "VIP erken erişim, ön sipariş önceliği ve kişiye özel tasarım hediyesi gönderin. Özel davetlerle marka elçisi yapın.",
    badgeClasses: "bg-amber-50 text-amber-800 border-amber-300",
    borderClasses: "border-amber-300",
    textClasses: "text-amber-800",
    colorHex: "#d97706",
  },
  loyal: {
    key: "loyal",
    name: "Sadık Müşteriler",
    tag: "💎 Sadık",
    description: "Düzenli sipariş veren ve markanıza yüksek bağlılık gösteren değerli kitle.",
    strategy: "Özel sadakat ayrıcalıkları sunun. Yeni sezon tül ve stor perde koleksiyonlarında pencereye uygun tamamlayıcı fon perdeler önerin.",
    badgeClasses: "bg-emerald-50 text-emerald-800 border-emerald-300",
    borderClasses: "border-emerald-300",
    textClasses: "text-emerald-800",
    colorHex: "#059669",
  },
  potential_loyalist: {
    key: "potential_loyalist",
    name: "Potansiyel Sadık",
    tag: "✨ Potansiyel Sadık",
    description: "Son dönemde birden fazla alışveriş yapmış, sadık müşteri olma potansiyeli yüksek kitle.",
    strategy: "Atelier kulüp üyeliği veya bir sonraki alışverişe özel VIP davetiye ile Şampiyonlar segmentine taşıyın.",
    badgeClasses: "bg-indigo-50 text-indigo-800 border-indigo-300",
    borderClasses: "border-indigo-300",
    textClasses: "text-indigo-800",
    colorHex: "#4f46e5",
  },
  recent: {
    key: "recent",
    name: "Yeni Müşteriler",
    tag: "🌱 Yeni Müşteri",
    description: "Çok yakın zamanda ilk alışverişini tamamlamış taze alıcılar.",
    strategy: "Kişisel teşekkür mesajı, el işçiliği bakım rehberi ve ikinci siparişe özel stilist danışmanlığı sunun.",
    badgeClasses: "bg-cyan-50 text-cyan-800 border-cyan-300",
    borderClasses: "border-cyan-300",
    textClasses: "text-cyan-800",
    colorHex: "#0891b2",
  },
  promising: {
    key: "promising",
    name: "Umut Verenler",
    tag: "⭐ Umut Veren",
    description: "Yakın zamanda alışveriş yapmış ancak henüz tek siparişte kalmış potansiyel müşteriler.",
    strategy: "Kişiselleştirilmiş ürün tavsiyeleri ve sınırlı süreli özel atelier daveti ile ikinci siparişi tetikleyin.",
    badgeClasses: "bg-teal-50 text-teal-800 border-teal-300",
    borderClasses: "border-teal-300",
    textClasses: "text-teal-800",
    colorHex: "#0d9488",
  },
  need_attention: {
    key: "need_attention",
    name: "Dikkat Gerektirenler",
    tag: "⚠️ Dikkat Gerekli",
    description: "Ortalama recency ve sıklığa sahip; harekete geçilmezse uykuya geçebilecek kitle.",
    strategy: "Sınırlı süreli özel avantaj, anket ve yeni sezon lookbook kataloğu ileterek ilgiyi canlandırın.",
    badgeClasses: "bg-yellow-50 text-yellow-900 border-yellow-300",
    borderClasses: "border-yellow-300",
    textClasses: "text-yellow-900",
    colorHex: "#ca8a04",
  },
  about_to_sleep: {
    key: "about_to_sleep",
    name: "Uyumak Üzere",
    tag: "⏳ Uyumak Üzere",
    description: "Alışverişinin üzerinden uzun zaman geçmiş ve sipariş sayısı düşük müşteriler.",
    strategy: "Popüler imza modelleri ve 'Sizi Özledik' temalı özel hediye çeki ile yeniden etkileşim kurun.",
    badgeClasses: "bg-orange-50 text-orange-800 border-orange-300",
    borderClasses: "border-orange-300",
    textClasses: "text-orange-800",
    colorHex: "#ea580c",
  },
  at_risk: {
    key: "at_risk",
    name: "Riskli Müşteriler",
    tag: "🔥 Riskli",
    description: "Geçmişte yüksek sıklıkta alışveriş yapmış fakat uzun süredir sipariş vermemiş değerli kitle.",
    strategy: "Kişisel WhatsApp concierge araması, özel gala/lansman daveti ve güçlü geri kazanma teklifleri uygulayın.",
    badgeClasses: "bg-rose-50 text-rose-800 border-rose-300",
    borderClasses: "border-rose-300",
    textClasses: "text-rose-800",
    colorHex: "#e11d48",
  },
  cant_lose: {
    key: "cant_lose",
    name: "Kaybedilemezler",
    tag: "🚨 Kaybedilemez",
    description: "Eskiden en sık ve en çok harcayan VIP'ler; acil müdahale edilmezse tamamen kaybedilecekler.",
    strategy: "Üst düzey yönetici araması, adrese özel couture hediye ve doğrudan özel indirim kodu sağlayın.",
    badgeClasses: "bg-red-50 text-red-800 border-red-300",
    borderClasses: "border-red-300",
    textClasses: "text-red-800",
    colorHex: "#dc2626",
  },
  hibernating: {
    key: "hibernating",
    name: "Kış Uykusunda",
    tag: "❄️ Kış Uykusunda",
    description: "Uzun zamandır sipariş vermemiş ve geçmiş aktivitesi çok düşük olan pasif müşteriler.",
    strategy: "Büyük sezon sonu outlet veya temizleme kampanyaları ile düşük maliyetli e-bülten duyuruları yapın.",
    badgeClasses: "bg-slate-100 text-slate-700 border-slate-300",
    borderClasses: "border-slate-300",
    textClasses: "text-slate-700",
    colorHex: "#64748b",
  },
};

/**
 * Determine the 10-tier RFM segment using R and F scores (1-5)
 */
export function determineRFMSegment(r: number, f: number): RFMSegmentInfo {
  // 1. Champions: R >= 4 && F >= 4
  if (r >= 4 && f >= 4) {
    return RFM_SEGMENTS.champions;
  }
  // 2. Can't Lose Them: R === 1 && F >= 4
  if (r === 1 && f >= 4) {
    return RFM_SEGMENTS.cant_lose;
  }
  // 3. At Risk: R <= 2 && F >= 3
  if (r <= 2 && f >= 3) {
    return RFM_SEGMENTS.at_risk;
  }
  // 4. Loyal Customers: R >= 2 && F >= 3
  if (r >= 2 && f >= 3) {
    return RFM_SEGMENTS.loyal;
  }
  // 5. Potential Loyalist: R >= 3 && F >= 2
  if (r >= 3 && f >= 2) {
    return RFM_SEGMENTS.potential_loyalist;
  }
  // 6. Need Attention: R === 3 && (F === 2 || F === 3)
  if (r === 3 && (f === 2 || f === 3)) {
    return RFM_SEGMENTS.need_attention;
  }
  // 7. Recent / New: R >= 4 && F === 1
  if (r >= 4 && f === 1) {
    return RFM_SEGMENTS.recent;
  }
  // 8. Promising: R === 3 && F === 1
  if (r === 3 && f === 1) {
    return RFM_SEGMENTS.promising;
  }
  // 9. About to Sleep: R === 2 && F <= 2
  if (r === 2 && f <= 2) {
    return RFM_SEGMENTS.about_to_sleep;
  }
  // 10. Hibernating: R <= 2 && F <= 2 or fallback
  return RFM_SEGMENTS.hibernating;
}

/**
 * Assign Quintile Score (1-5) based on sorted values
 * For Recency: lower is better (ascending order -> highest score 5)
 * For Frequency & Monetary: higher is better (ascending order -> highest score 5)
 */
function assignQuintileScore(
  val: number,
  sortedUniqueValues: number[],
  isLowerBetter: boolean
): number {
  if (sortedUniqueValues.length === 0) return 3;
  if (sortedUniqueValues.length === 1) return 5;

  const total = sortedUniqueValues.length;
  const index = sortedUniqueValues.indexOf(val);
  const position = index >= 0 ? index : 0;
  const percentile = (position + 1) / total;

  let score: number;
  if (percentile <= 0.2) score = 1;
  else if (percentile <= 0.4) score = 2;
  else if (percentile <= 0.6) score = 3;
  else if (percentile <= 0.8) score = 4;
  else score = 5;

  return isLowerBetter ? 6 - score : score;
}

/**
 * Perform complete RFM calculation on orders
 * Only delivered orders are included.
 */
export function calculateRFM(orders: Order[]): RFMCustomer[] {
  // Filter only delivered orders (ignore cancelled or refunded)
  const deliveredOrders = orders.filter((o) => o.status === "delivered");

  // Fallback: if no orders are explicitly marked delivered, use non-cancelled orders to prevent empty CRM
  const targetOrders =
    deliveredOrders.length > 0
      ? deliveredOrders
      : orders.filter((o) => o.status !== "cancelled");

  if (targetOrders.length === 0) {
    return [];
  }

  const now = new Date();

  // 1. Group by customer key (clean phone or name)
  const customerMap: Record<
    string,
    {
      phone: string;
      cleanPhone: string;
      name: string;
      email: string;
      city: string;
      address: string;
      orders: Order[];
      lastDeliveredDate: Date;
      totalRevenue: number;
    }
  > = {};

  targetOrders.forEach((o) => {
    const cleanPhone = o.phone.replace(/\D/g, "") || o.customerName.toLowerCase().replace(/\s+/g, "");
    const orderDate = new Date(o.createdAt);

    if (!customerMap[cleanPhone]) {
      customerMap[cleanPhone] = {
        phone: o.phone,
        cleanPhone,
        name: o.customerName,
        email: o.email,
        city: o.city,
        address: o.address,
        orders: [],
        lastDeliveredDate: orderDate,
        totalRevenue: 0,
      };
    }

    const c = customerMap[cleanPhone];
    c.orders.push(o);
    c.totalRevenue += o.total;

    if (orderDate > c.lastDeliveredDate) {
      c.lastDeliveredDate = orderDate;
      // Keep freshest address/contact
      if (o.address) c.address = o.address;
      if (o.city) c.city = o.city;
      if (o.email) c.email = o.email;
      if (o.customerName) c.name = o.customerName;
    }
  });

  const rawList = Object.values(customerMap).map((c) => {
    const diffMs = Math.max(0, now.getTime() - c.lastDeliveredDate.getTime());
    const recencyDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const frequency = c.orders.length;
    const monetary = c.totalRevenue;

    return {
      c,
      recencyDays,
      frequency,
      monetary,
    };
  });

  // Extract unique sorted arrays for quintile computation
  const uniqueRecencies = Array.from(new Set(rawList.map((x) => x.recencyDays))).sort((a, b) => a - b);
  const uniqueFrequencies = Array.from(new Set(rawList.map((x) => x.frequency))).sort((a, b) => a - b);
  const uniqueMonetaries = Array.from(new Set(rawList.map((x) => x.monetary))).sort((a, b) => a - b);

  // 2. Score each customer
  const scoredCustomers: RFMCustomer[] = rawList.map((item) => {
    let rScore = assignQuintileScore(item.recencyDays, uniqueRecencies, true);
    let fScore = assignQuintileScore(item.frequency, uniqueFrequencies, false);
    let mScore = assignQuintileScore(item.monetary, uniqueMonetaries, false);

    // Business rule adjustments for small sample edge-cases
    if (item.recencyDays <= 15) rScore = Math.max(rScore, 4);
    if (item.frequency >= 4) fScore = Math.max(fScore, 4);
    if (item.frequency === 1) fScore = Math.min(fScore, 2);

    const segment = determineRFMSegment(rScore, fScore);

    return {
      phone: item.c.phone,
      cleanPhone: item.c.cleanPhone,
      name: item.c.name,
      email: item.c.email,
      city: item.c.city,
      address: item.c.address,
      recencyDays: item.recencyDays,
      frequency: item.frequency,
      monetary: item.monetary,
      rScore,
      fScore,
      mScore,
      rfmScore: `R:${rScore} F:${fScore} M:${mScore}`,
      rfScoreNumber: rScore * 10 + fScore,
      segment,
      lastOrderDate: item.c.lastDeliveredDate.toISOString(),
      orderIds: item.c.orders.map((o) => o.id),
    };
  });

  // Sort by Monetary DESC, then Frequency DESC
  return scoredCustomers.sort((a, b) => b.monetary - a.monetary || b.frequency - a.frequency);
}

/**
 * Export RFM segmented customers to Excel/UTF-8 BOM CSV
 */
export function exportRFMCustomersToCSV(
  customers: RFMCustomer[],
  segmentLabel = "Tumu"
): void {
  const headers = [
    "Müşteri Adı",
    "Telefon",
    "E-posta",
    "Şehir",
    "Adres",
    "Recency (Gün)",
    "Frequency (Adet)",
    "Monetary (Ciro ₺)",
    "R Skoru",
    "F Skoru",
    "M Skoru",
    "RFM Skoru",
    "Segment",
    "Pazarlama Stratejisi Tavsiyesi",
    "Son Teslim Tarihi",
  ];

  const rows = customers.map((c) => {
    return [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      `"${c.email}"`,
      `"${c.city}"`,
      `"${c.address.replace(/"/g, '""')}"`,
      c.recencyDays,
      c.frequency,
      c.monetary,
      c.rScore,
      c.fScore,
      c.mScore,
      `"${c.rfmScore}"`,
      `"${c.segment.name}"`,
      `"${c.segment.strategy.replace(/"/g, '""')}"`,
      `"${new Date(c.lastOrderDate).toLocaleDateString("tr-TR")}"`,
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const cleanLabel = segmentLabel.toLowerCase().replace(/[^a-z0-9]/g, "_");
  const filename = `gokalp_perde_rfm_${cleanLabel}_${new Date().toISOString().slice(0, 10)}.csv`;

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
