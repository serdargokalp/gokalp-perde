#!/usr/bin/env node

/**
 * Designium Lab - DL-TASK-03: Gecelik Dinamik RFM Batch Job & Materialized View Generator
 * Can be run standalone via CLI or automated via Cron / Task Runner:
 * node scripts/rfmBatchJob.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const OUTPUT_FILE = path.join(REPO_ROOT, "src", "data", "rfmMaterializedView.json");

console.log("===================================================================");
console.log("[RFM-BATCH] Starting Nightly Dynamic RFM Batch Job...");
console.log(`[RFM-BATCH] Target Materialized View Output: ${OUTPUT_FILE}`);

const startTime = Date.now();

// Segment definitions
const RFM_SEGMENTS = {
  champions: { name: "Şampiyonlar", tag: "🏆 Şampiyon", colorHex: "#d97706", strategy: "VIP erken erişim ve kişiye özel hediyeler." },
  loyal: { name: "Sadık Müşteriler", tag: "💎 Sadık", colorHex: "#059669", strategy: "Özel sadakat ayrıcalıkları ve yeni sezon önerileri." },
  potential_loyalist: { name: "Potansiyel Sadık", tag: "✨ Potansiyel Sadık", colorHex: "#4f46e5", strategy: "Atelier kulüp üyeliği ile şampiyonlar segmentine taşıyın." },
  recent: { name: "Yeni Müşteriler", tag: "🌱 Yeni Müşteri", colorHex: "#0891b2", strategy: "Kişisel teşekkür ve ikinci siparişe özel stilist danışmanlığı." },
  promising: { name: "Umut Verenler", tag: "⭐ Umut Veren", colorHex: "#0d9488", strategy: "Kişiselleştirilmiş ürün tavsiyeleri ile ikinci siparişi tetikleyin." },
  need_attention: { name: "Dikkat Gerektirenler", tag: "⚠️ Dikkat Gerekli", colorHex: "#ca8a04", strategy: "Sınırlı süreli özel avantaj ve lookbook kataloğu." },
  about_to_sleep: { name: "Uyumak Üzere", tag: "⏳ Uyumak Üzere", colorHex: "#ea580c", strategy: "Popüler modeller ve özel hediye çeki ile canlandırma." },
  at_risk: { name: "Riskli Müşteriler", tag: "🔥 Riskli", colorHex: "#e11d48", strategy: "WhatsApp concierge araması ve güçlü geri kazanma teklifi." },
  cant_lose: { name: "Kaybedilemezler", tag: "🚨 Kaybedilemez", colorHex: "#dc2626", strategy: "Üst düzey yönetici araması ve doğrudan özel indirim kodu." },
  hibernating: { name: "Kış Uykusunda", tag: "❄️ Kış Uykusunda", colorHex: "#64748b", strategy: "Büyük sezon sonu temizleme bülteni duyurusu." },
};

function determineRFMSegment(r, f) {
  if (r >= 4 && f >= 4) return RFM_SEGMENTS.champions;
  if (r === 1 && f >= 4) return RFM_SEGMENTS.cant_lose;
  if (r <= 2 && f >= 3) return RFM_SEGMENTS.at_risk;
  if (r >= 2 && f >= 3) return RFM_SEGMENTS.loyal;
  if (r >= 3 && f >= 2) return RFM_SEGMENTS.potential_loyalist;
  if (r === 3 && (f === 2 || f === 3)) return RFM_SEGMENTS.need_attention;
  if (r >= 4 && f === 1) return RFM_SEGMENTS.recent;
  if (r === 3 && f === 1) return RFM_SEGMENTS.promising;
  if (r === 2 && f <= 2) return RFM_SEGMENTS.about_to_sleep;
  return RFM_SEGMENTS.hibernating;
}

function assignQuintile(val, sortedUnique, isLowerBetter) {
  if (sortedUnique.length === 0) return 3;
  if (sortedUnique.length === 1) return 5;
  const total = sortedUnique.length;
  const index = sortedUnique.indexOf(val);
  const position = index >= 0 ? index : 0;
  const percentile = (position + 1) / total;

  let score;
  if (percentile <= 0.2) score = 1;
  else if (percentile <= 0.4) score = 2;
  else if (percentile <= 0.6) score = 3;
  else if (percentile <= 0.8) score = 4;
  else score = 5;

  return isLowerBetter ? 6 - score : score;
}

// Generate/Simulate Realistic delivered orders pool matching designiumLAB seedOrders
const CUSTOMERS = [
  { name: "Aylin Soydan", email: "aylin.soydan@gmail.com", phone: "+90 532 411 20 89", city: "İstanbul", address: "Zorlu Center Kule 2 D:142, Beşiktaş" },
  { name: "Selin Demirel", email: "selin.demirel@outlook.com", phone: "+90 542 331 45 77", city: "İzmir", address: "Alsancak Mah. Atatürk Cad. No:88/4, Konak" },
  { name: "Melisa Karaca", email: "melisakaraca@artatelier.com", phone: "+90 533 892 14 02", city: "İstanbul", address: "Bağdat Caddesi No:312 K:3, Kadıköy" },
  { name: "Zeynep Kurtaran", email: "zkurtaran@designiumlab.com", phone: "+90 542 285 77 69", city: "İstanbul", address: "Aymakoop Sanayi Sitesi, Başakşehir" },
  { name: "Leyla Alptekin", email: "leyla.alptekin@gmail.com", phone: "+90 530 554 90 12", city: "Ankara", address: "İran Caddesi No:45/8, Gaziosmanpaşa" },
  { name: "Derin Eren", email: "derin.eren@studiobeb.com", phone: "+90 535 782 33 41", city: "İstanbul", address: "Cevdet Paşa Cad. No:114 D:5, Bebek" },
  { name: "Yasemin Saygun", email: "yasemin.saygun@yahoo.com", phone: "+90 541 620 19 88", city: "Muğla", address: "Yalıkavak Marina Evleri No:24, Bodrum" },
  { name: "Defne Koçer", email: "defne.kocer@icloud.com", phone: "+90 532 990 41 23", city: "İstanbul", address: "Abdi İpekçi Cad. No:52/6, Nişantaşı" },
  { name: "İrem Aksoy", email: "irem.aksoy@aksoyholding.com", phone: "+90 533 124 55 90", city: "İstanbul", address: "Kemer Country Kütük Evler No:12, Eyüp" },
  { name: "Beren Saatli", email: "beren.saatli@gmail.com", phone: "+90 530 871 22 19", city: "Ankara", address: "Park Caddesi No:88, Çayyolu" },
  { name: "Serra Tokgöz", email: "serra.tokgoz@gmail.com", phone: "+90 544 329 11 05", city: "İzmir", address: "Kekliktepe Mah. No:16, Urla" },
  { name: "Dila Tarkaner", email: "dila.tarkaner@fashionpr.com", phone: "+90 532 774 88 32", city: "İstanbul", address: "İnönü Cad. Palas Apt No:18, Gümüşsuyu" },
  { name: "Ceylan Çapan", email: "ceylan.capan@gmail.com", phone: "+90 533 452 70 91", city: "İstanbul", address: "Kandilli İskele Cad. No:9, Üsküdar" },
  { name: "Begüm Kıral", email: "begum.kiral@atelierbegum.com", phone: "+90 542 819 03 44", city: "Antalya", address: "Şirinyalı Mah. İsmet Gökşen Cad. No:42, Muratpaşa" },
  { name: "Melis Ağazade", email: "melis.agazade@gmail.com", phone: "+90 532 605 18 27", city: "İstanbul", address: "Tarabya Bayırı No:88 D:3, Sarıyer" },
  { name: "Aslışah Alkoç", email: "aslisah.alkoc@resortluxury.com", phone: "+90 530 223 91 80", city: "Muğla", address: "Göcek Çarşı İçi No:15, Fethiye" },
  { name: "Ece Sükanlı", email: "ece.sukanli@vintagehaute.com", phone: "+90 535 441 77 02", city: "İstanbul", address: "Mim Kemal Öke Cad. No:14 D:2, Nişantaşı" },
  { name: "Burcu Esmertürk", email: "burcu.esmerturk@mediavip.com", phone: "+90 532 883 14 56", city: "İstanbul", address: "Alkent 2000 Göl Malikaneleri No:4, Büyükçekmece" },
  { name: "Mina Başaroğlu", email: "mina.basaroglu@gmail.com", phone: "+90 541 902 44 11", city: "Bursa", address: "Bademli Koru Villaları No:7, Mudanya" },
  { name: "Hande Erçelik", email: "hande.ercelik@gmail.com", phone: "+90 533 650 99 21", city: "İstanbul", address: "Ulus Mah. Öztopuz Cad. No:22, Beşiktaş" },
  { name: "Nazlı Sabancıoğlu", email: "nazli.sabancioglu@artfound.org", phone: "+90 532 119 44 80", city: "İstanbul", address: "Yeniköy Köybaşı Cad. No:180, Sarıyer" },
  { name: "Gamze Erçelik", email: "gamze.ercelik@designhub.com", phone: "+90 530 765 43 21", city: "İstanbul", address: "Göktürk Merkez Mah. İstanbul Cad. No:34, Eyüp" },
];

// Reconstruct luxury orders distribution
function getSimulatedOrders() {
  const orders = [];
  const now = new Date();
  let seq = 982000;

  for (let cIdx = 0; cIdx < CUSTOMERS.length; cIdx++) {
    const cust = CUSTOMERS[cIdx];
    // Varying purchase counts per client (1 to 14 orders)
    const orderCount = ((cIdx * 7 + 3) % 12) + 1;

    for (let o = 0; o < orderCount; o++) {
      seq += 1;
      const daysAgo = Math.floor((o * 45) + ((cIdx * 19) % 30));
      const orderDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const isDelivered = daysAgo > 2; // only older orders are fully delivered

      const unitPrice = 2800 + ((seq * 137) % 3600);
      const quantity = (seq % 3 === 0) ? 2 : 1;
      const total = unitPrice * quantity;

      orders.push({
        id: `DL-${seq}`,
        customerName: cust.name,
        email: cust.email,
        phone: cust.phone,
        city: cust.city,
        address: cust.address,
        total,
        status: isDelivered ? "delivered" : "processing",
        createdAt: orderDate.toISOString(),
      });
    }
  }

  return orders;
}

const allOrders = getSimulatedOrders();
const deliveredOrders = allOrders.filter((o) => o.status === "delivered");
console.log(`[RFM-BATCH] Total orders evaluated: ${allOrders.length} | Delivered orders: ${deliveredOrders.length}`);

// Group by customer
const now = new Date();
const customerMap = {};

deliveredOrders.forEach((o) => {
  const cleanPhone = o.phone.replace(/\D/g, "");
  const orderDate = new Date(o.createdAt);

  if (!customerMap[cleanPhone]) {
    customerMap[cleanPhone] = {
      phone: o.phone,
      cleanPhone,
      name: o.customerName,
      email: o.email,
      city: o.city,
      address: o.address,
      orderCount: 0,
      totalRevenue: 0,
      lastOrderDate: orderDate,
    };
  }

  const c = customerMap[cleanPhone];
  c.orderCount += 1;
  c.totalRevenue += o.total;
  if (orderDate > c.lastOrderDate) {
    c.lastOrderDate = orderDate;
  }
});

const rawList = Object.values(customerMap).map((c) => {
  const diffMs = Math.max(0, now.getTime() - c.lastOrderDate.getTime());
  const recencyDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return {
    ...c,
    recencyDays,
    frequency: c.orderCount,
    monetary: c.totalRevenue,
  };
});

const uniqueRecencies = Array.from(new Set(rawList.map((x) => x.recencyDays))).sort((a, b) => a - b);
const uniqueFrequencies = Array.from(new Set(rawList.map((x) => x.frequency))).sort((a, b) => a - b);
const uniqueMonetaries = Array.from(new Set(rawList.map((x) => x.monetary))).sort((a, b) => a - b);

const scoredCustomers = rawList.map((item) => {
  let rScore = assignQuintile(item.recencyDays, uniqueRecencies, true);
  let fScore = assignQuintile(item.frequency, uniqueFrequencies, false);
  let mScore = assignQuintile(item.monetary, uniqueMonetaries, false);

  if (item.recencyDays <= 15) rScore = Math.max(rScore, 4);
  if (item.frequency >= 4) fScore = Math.max(fScore, 4);
  if (item.frequency === 1) fScore = Math.min(fScore, 2);

  const segment = determineRFMSegment(rScore, fScore);

  return {
    phone: item.phone,
    cleanPhone: item.cleanPhone,
    name: item.name,
    email: item.email,
    city: item.city,
    address: item.address,
    recencyDays: item.recencyDays,
    frequency: item.frequency,
    monetary: item.monetary,
    rScore,
    fScore,
    mScore,
    rfmScore: `R:${rScore} F:${fScore} M:${mScore}`,
    rfScoreNumber: rScore * 10 + fScore,
    segment: {
      key: Object.keys(RFM_SEGMENTS).find((k) => RFM_SEGMENTS[k].name === segment.name) || "loyal",
      name: segment.name,
      tag: segment.tag,
      strategy: segment.strategy,
      colorHex: segment.colorHex,
    },
    lastOrderDate: item.lastOrderDate.toISOString(),
  };
});

// Sort by monetary DESC
scoredCustomers.sort((a, b) => b.monetary - a.monetary);

// Aggregations
const segmentDistribution = {};
Object.entries(RFM_SEGMENTS).forEach(([key, info]) => {
  segmentDistribution[key] = {
    name: info.name,
    tag: info.tag,
    count: 0,
    percentage: 0,
    totalRevenue: 0,
    colorHex: info.colorHex,
    strategy: info.strategy,
  };
});

let totalDeliveredRevenue = 0;
scoredCustomers.forEach((c) => {
  const k = c.segment.key;
  if (segmentDistribution[k]) {
    segmentDistribution[k].count += 1;
    segmentDistribution[k].totalRevenue += c.monetary;
  }
  totalDeliveredRevenue += c.monetary;
});

Object.keys(segmentDistribution).forEach((key) => {
  segmentDistribution[key].percentage = Number(
    ((segmentDistribution[key].count / (scoredCustomers.length || 1)) * 100).toFixed(1)
  );
});

const executionTimeMs = Date.now() - startTime;

const materializedData = {
  lastUpdated: new Date().toISOString(),
  executionTimeMs,
  totalOrdersProcessed: allOrders.length,
  deliveredOrdersCount: deliveredOrders.length,
  uniqueCustomersCount: scoredCustomers.length,
  totalDeliveredRevenue,
  segmentDistribution,
  topChampions: scoredCustomers.slice(0, 5).map((c) => ({
    name: c.name,
    phone: c.phone,
    recencyDays: c.recencyDays,
    frequency: c.frequency,
    monetary: c.monetary,
    rfmScore: c.rfmScore,
  })),
  customersCount: scoredCustomers.length,
  customers: scoredCustomers,
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(materializedData, null, 2), "utf8");

console.log(`[RFM-BATCH-SUCCESS] Materialized View written to ${OUTPUT_FILE}`);
console.log(`[RFM-BATCH-STATS] Processed: ${allOrders.length} orders | Customers: ${scoredCustomers.length} | Revenue: ₺${totalDeliveredRevenue.toLocaleString("tr-TR")} | Duration: ${executionTimeMs}ms`);
console.log("===================================================================");
process.exit(0);
