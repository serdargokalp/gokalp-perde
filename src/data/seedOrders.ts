import { Order, OrderStatus, Product, CartItem, CurtainConfiguration } from "@/types";
import { initialProducts } from "./products";

// High-profile luxury clientele pool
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

const PAYMENT_METHODS: ('credit_card' | 'bank_transfer' | 'whatsapp')[] = [
  "credit_card",
  "credit_card",
  "credit_card",
  "whatsapp",
  "whatsapp",
  "bank_transfer",
];

const SIZES = [36, 37, 37, 38, 38, 38, 39, 39, 40, 41];

// Helper to format past ISO string based on days and hours ago
function createPastDate(daysAgo: number, hour = 14, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, Math.floor(Math.random() * 60), 0);
  return d.toISOString();
}

// Generate 1 full year of realistic luxury footwear orders (~160 orders)
export const getInitialOrders = (): Order[] => {
  const prods = initialProducts;
  if (!prods || prods.length === 0) return [];

  const orders: Order[] = [];

  // Seasonal distribution schedule across 2 full years (725 days):
  // 2026 Sezonu (Son 1 Yıl / Days 0..364):
  // Days 0..30 (Son 1 Ay / Ekim 2026): ~18 sipariş
  // Days 31..60 (Eylül 2026): ~16 sipariş
  // Days 61..90 (Ağustos 2026): ~12 sipariş
  // Days 91..120 (Temmuz 2026): ~14 sipariş
  // Days 121..150 (Haziran 2026): ~18 sipariş
  // Days 151..180 (Mayıs 2026): ~17 sipariş
  // Days 181..210 (Nisan 2026): ~15 sipariş
  // Days 211..240 (Mart 2026): ~12 sipariş
  // Days 241..270 (Şubat 2026): ~15 sipariş
  // Days 271..300 (Ocak 2026): ~12 sipariş
  // Days 301..330 (Aralık 2025): ~20 sipariş
  // Days 331..364 (Kasım 2025): ~14 sipariş
  //
  // 2025 Geçen Sene & Arşiv (Days 365..725):
  // Days 365..395 (Ekim 2025): ~16 sipariş
  // Days 396..425 (Eylül 2025): ~15 sipariş
  // Days 426..455 (Ağustos 2025): ~13 sipariş
  // Days 456..485 (Temmuz 2025): ~14 sipariş
  // Days 486..515 (Haziran 2025): ~17 sipariş
  // Days 516..545 (Mayıs 2025): ~16 sipariş
  // Days 546..575 (Nisan 2025): ~14 sipariş
  // Days 576..605 (Mart 2025): ~12 sipariş
  // Days 606..635 (Şubat 2025): ~13 sipariş
  // Days 636..665 (Ocak 2025): ~15 sipariş
  // Days 666..695 (Aralık 2024): ~18 sipariş
  // Days 696..725 (Kasım 2024): ~14 sipariş

  const intervals = [
    // 2026 Sezonu (Son 1 Yıl)
    { start: 0, end: 30, count: 18 },
    { start: 31, end: 60, count: 16 },
    { start: 61, end: 90, count: 12 },
    { start: 91, end: 120, count: 14 },
    { start: 121, end: 150, count: 18 },
    { start: 151, end: 180, count: 17 },
    { start: 181, end: 210, count: 15 },
    { start: 211, end: 240, count: 12 },
    { start: 241, end: 270, count: 15 },
    { start: 271, end: 300, count: 12 },
    { start: 301, end: 330, count: 20 },
    { start: 331, end: 364, count: 14 },

    // 2025 Geçen Sene Sezonu (Ocak 2025 - Aralık 2025 & 2024 Sonu)
    { start: 365, end: 395, count: 16 },
    { start: 396, end: 425, count: 15 },
    { start: 426, end: 455, count: 13 },
    { start: 456, end: 485, count: 14 },
    { start: 486, end: 515, count: 17 },
    { start: 516, end: 545, count: 16 },
    { start: 546, end: 575, count: 14 },
    { start: 576, end: 605, count: 12 },
    { start: 606, end: 635, count: 13 },
    { start: 636, end: 665, count: 15 },
    { start: 666, end: 695, count: 18 },
    { start: 696, end: 725, count: 14 },
  ];

  let orderSeq = 982340;

  intervals.forEach((interval) => {
    for (let i = 0; i < interval.count; i++) {
      orderSeq -= Math.floor(Math.random() * 45) + 20;

      // Random day in interval
      const daysAgo = Math.floor(
        interval.start + (i / interval.count) * (interval.end - interval.start)
      );
      const hour = 10 + Math.floor(Math.random() * 12); // Between 10:00 and 22:00
      const minute = Math.floor(Math.random() * 60);
      const createdAt = createPastDate(daysAgo, hour, minute);

      // Customer
      const customer = CUSTOMERS[(orderSeq + i) % CUSTOMERS.length];

      // Products selection: mostly 1 item, ~25% chance of 2 items
      const isMultiItem = i % 4 === 0;
      const primaryProduct = prods[(i * 3 + orderSeq) % prods.length];
      const primaryColor = primaryProduct.colors?.[0] || "Kırık Beyaz";
      const config1: CurtainConfiguration = {
        curtainType: primaryProduct.curtainType,
        width: 240,
        height: 260,
        pleat: 'normal',
        mechanismSide: 'sag',
        caseType: 'standart_acik',
      };
      const price1 = primaryProduct.price * 2.5;

      const items: CartItem[] = [
        {
          id: `item-${orderSeq}-1`,
          product: primaryProduct,
          color: primaryColor,
          size: 1,
          quantity: 1,
          curtainConfig: config1,
          unitPrice: price1,
          totalPrice: price1,
        },
      ];

      if (isMultiItem) {
        const secondaryProduct = prods[(i * 5 + 1) % prods.length];
        const secondaryColor = secondaryProduct.colors?.[1] || secondaryProduct.colors?.[0] || "Krem";
        const config2: CurtainConfiguration = {
          curtainType: secondaryProduct.curtainType,
          width: 160,
          height: 200,
          pleat: 'normal',
          mechanismSide: 'sol',
          caseType: 'aluminyum_kapali_kaset',
        };
        const price2 = secondaryProduct.price * 2.0;
        items.push({
          id: `item-${orderSeq}-2`,
          product: secondaryProduct,
          color: secondaryColor,
          size: 1,
          quantity: 1,
          curtainConfig: config2,
          unitPrice: price2,
          totalPrice: price2,
        });
      }

      const subtotal = items.reduce((sum, item) => sum + (item.totalPrice || item.product.price) * item.quantity, 0);
      const shipping = subtotal >= 2500 ? 0 : 150;
      const total = subtotal + shipping;

      // Realistic Payment Method
      const paymentMethod = PAYMENT_METHODS[(orderSeq + i) % PAYMENT_METHODS.length];

      // Realistic Status workflow based on recency
      let status: OrderStatus = "delivered";
      if (daysAgo === 0) {
        status = i % 3 === 0 ? "processing" : "delivered";
      } else if (daysAgo <= 2) {
        status = i % 2 === 0 ? "shipped" : "processing";
      } else if (daysAgo <= 5) {
        status = i % 3 === 0 ? "shipped" : "delivered";
      } else {
        // Older than 5 days: overwhelmingly delivered, with 3% cancelled
        if (i === 7 && interval.start > 100) {
          status = "cancelled";
        } else {
          status = "delivered";
        }
      }

      // Realistic tracking details for shipped and delivered orders
      let trackingCarrier: string | undefined = undefined;
      let trackingNumber: string | undefined = undefined;
      let shippedAt: string | undefined = undefined;
      let deliveredAt: string | undefined = undefined;

      if (status === "shipped" || status === "delivered") {
        const CARRIERS = ["Yurtiçi Kargo", "Aras Kargo", "MNG Kargo", "Kolay Gelsin", "PTT Kargo"];
        trackingCarrier = CARRIERS[orderSeq % CARRIERS.length];
        const prefixes: Record<string, string> = {
          "Yurtiçi Kargo": "YK",
          "Aras Kargo": "AR",
          "MNG Kargo": "MN",
          "Kolay Gelsin": "KG",
          "PTT Kargo": "PT",
        };
        const pfx = prefixes[trackingCarrier] || "DL";
        trackingNumber = `${pfx}${Math.floor(100000000 + (orderSeq * 9871) % 900000000)}`;

        const shipDate = new Date(createdAt);
        shipDate.setHours(shipDate.getHours() + 12);
        shippedAt = shipDate.toISOString();

        if (status === "delivered") {
          const delDate = new Date(shipDate);
          delDate.setHours(delDate.getHours() + 32);
          deliveredAt = delDate.toISOString();
        }
      }

      orders.push({
        id: `DL-${orderSeq}`,
        customerName: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        items,
        subtotal,
        shipping,
        total,
        paymentMethod,
        status,
        createdAt,
        trackingCarrier,
        trackingNumber,
        shippedAt,
        deliveredAt,
      });
    }
  });

  // Sort orders descending (newest first)
  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
