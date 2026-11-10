import { Order, Product, AnalyticsSummary, DailySalesMetric, MonthlySalesMetric, TopProductMetric } from "@/types";

export const calculateAnalytics = (orders: Order[], products: Product[]): AnalyticsSummary => {
  const nonCancelledOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = nonCancelledOrders.reduce((acc, o) => acc + o.total, 0);
  const totalOrders = orders.length;
  const averageOrderValue =
    nonCancelledOrders.length > 0 ? Math.round(totalRevenue / nonCancelledOrders.length) : 0;

  const totalItemsSold = nonCancelledOrders.reduce(
    (acc, o) => acc + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  const deliveredOrdersCount = orders.filter((o) => o.status === "delivered").length;
  const processingOrdersCount = orders.filter(
    (o) => o.status === "processing" || o.status === "pending"
  ).length;
  const shippedOrdersCount = orders.filter((o) => o.status === "shipped").length;
  const cancelledOrdersCount = orders.filter((o) => o.status === "cancelled").length;

  // Helper for consistent local YYYY-MM-DD formatting
  const toLocalDateStr = (d: Date): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // 1. Last 7 Days (Daily Sales)
  const dailySales: DailySalesMetric[] = [];
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  for (let i = 6; i >= 0; i--) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() - i);
    const dateStr = toLocalDateStr(targetDate);
    const dayLabel = `${targetDate.getDate()} ${
      ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"][
        targetDate.getMonth()
      ]
    } (${dayNames[targetDate.getDay()]})`;

    // Filter non-cancelled orders created on this date
    const matchingOrders = nonCancelledOrders.filter((o) => {
      const orderDateStr = toLocalDateStr(new Date(o.createdAt));
      return orderDateStr === dateStr;
    });

    const dayRevenue = matchingOrders.reduce((acc, o) => acc + o.total, 0);

    dailySales.push({
      date: dateStr,
      label: dayLabel,
      revenue: dayRevenue,
      orderCount: matchingOrders.length,
    });
  }

  // 2. Last 4 Weeks / Monthly Metric
  // Group last 28 days into 4 non-overlapping rolling weeks
  const monthlySales: MonthlySalesMetric[] = [];
  const weekBuckets = [
    { label: "3 Hafta Önce", daysAgoStart: 28, daysAgoEnd: 21 },
    { label: "2 Hafta Önce", daysAgoStart: 21, daysAgoEnd: 14 },
    { label: "Geçen Hafta", daysAgoStart: 14, daysAgoEnd: 7 },
    { label: "Bu Hafta (Son 7 Gün)", daysAgoStart: 7, daysAgoEnd: 0 },
  ];

  weekBuckets.forEach((bucket, idx) => {
    const now = new Date();
    const startDate = new Date();
    startDate.setDate(now.getDate() - bucket.daysAgoStart);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date();
    endDate.setDate(now.getDate() - bucket.daysAgoEnd);
    endDate.setHours(23, 59, 59, 999);

    const matchingOrders = nonCancelledOrders.filter((o) => {
      const d = new Date(o.createdAt);
      return idx === 3 ? d >= startDate && d <= endDate : d >= startDate && d < endDate;
    });

    monthlySales.push({
      month: `W-${idx + 1}`,
      label: bucket.label,
      revenue: matchingOrders.reduce((acc, o) => acc + o.total, 0),
      orderCount: matchingOrders.length,
    });
  });

  // 3. Yearly Sales (Past 12 Calendar Months)
  const yearlySales: MonthlySalesMetric[] = [];
  const monthNames = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"
  ];

  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const targetYear = target.getFullYear();
    const targetMonth = target.getMonth(); // 0-11

    const monthStart = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
    const monthEnd = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

    const matchingOrders = nonCancelledOrders.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= monthStart && d <= monthEnd;
    });

    const monthLabel = `${monthNames[targetMonth]} '${String(targetYear).slice(2)}`;

    yearlySales.push({
      month: `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}`,
      label: monthLabel,
      revenue: matchingOrders.reduce((acc, o) => acc + o.total, 0),
      orderCount: matchingOrders.length,
    });
  }

  // 4. Top Selling Products
  const productSalesMap: Record<
    string,
    { product: Product; quantitySold: number; revenue: number }
  > = {};

  // Initialize with catalog products
  products.forEach((p) => {
    productSalesMap[p.id] = {
      product: p,
      quantitySold: 0,
      revenue: 0,
    };
  });

  // Aggregate orders
  nonCancelledOrders.forEach((o) => {
    o.items.forEach((item) => {
      const prodId = item.product.id;
      if (!productSalesMap[prodId]) {
        productSalesMap[prodId] = {
          product: item.product,
          quantitySold: 0,
          revenue: 0,
        };
      }
      productSalesMap[prodId].quantitySold += item.quantity;
      productSalesMap[prodId].revenue += item.quantity * (item.product.price || 0);
    });
  });

  const topSellingProducts = Object.values(productSalesMap).sort(
    (a, b) => b.revenue - a.revenue || b.quantitySold - a.quantitySold
  );

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    totalItemsSold,
    deliveredOrdersCount,
    processingOrdersCount,
    shippedOrdersCount,
    cancelledOrdersCount,
    dailySales,
    monthlySales,
    yearlySales,
    topSellingProducts,
  };
};

export type TimeFilterPeriod = "7d" | "30d" | "3m" | "6m" | "1y" | "last_year" | "custom";

export interface ChartBarMetric {
  key: string;
  label: string;
  subLabel?: string;
  revenue: number;
  orderCount: number;
}

export interface PeriodAnalyticsResult {
  period: TimeFilterPeriod;
  title: string;
  subtitle: string;
  startDate: Date;
  endDate: Date;
  totalRevenue: number;
  orderCount: number;
  totalUnitsSold: number;
  averageOrderValue: number;
  deliveredCount: number;
  shippedCount: number;
  processingCount: number;
  chartBars: ChartBarMetric[];
  matchingOrders: Order[];
}

export const calculatePeriodAnalytics = (
  orders: Order[],
  period: TimeFilterPeriod,
  customStartStr?: string,
  customEndStr?: string
): PeriodAnalyticsResult => {
  const nonCancelledOrders = orders.filter((o) => o.status !== "cancelled");
  const now = new Date();
  const monthNames = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

  let startDate: Date;
  let endDate: Date;
  let title = "";
  let subtitle = "";
  const chartBars: ChartBarMetric[] = [];

  if (period === "7d") {
    title = "Son 7 Günlük Satış & Ciro Grafiği";
    subtitle = "Günlük ciro ve sipariş hacmi";
    startDate = new Date(now);
    startDate.setDate(now.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= dayStart && od <= dayEnd;
      });

      chartBars.push({
        key: dayStart.toISOString(),
        label: `${d.getDate()} ${monthNames[d.getMonth()]}`,
        subLabel: dayNames[d.getDay()],
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    }
  } else if (period === "30d") {
    title = "Son 30 Günlük Satış & Ciro Grafiği";
    subtitle = "Haftalık ciro ve sipariş hacmi";
    startDate = new Date(now);
    startDate.setDate(now.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    const weekBuckets = [
      { label: "4 Hafta Önce", startDaysAgo: 29, endDaysAgo: 22 },
      { label: "3 Hafta Önce", startDaysAgo: 21, endDaysAgo: 15 },
      { label: "Geçen Hafta", startDaysAgo: 14, endDaysAgo: 8 },
      { label: "Bu Hafta", startDaysAgo: 7, endDaysAgo: 0 },
    ];

    weekBuckets.forEach((b, idx) => {
      const bStart = new Date(now);
      bStart.setDate(now.getDate() - b.startDaysAgo);
      bStart.setHours(0, 0, 0, 0);

      const bEnd = new Date(now);
      bEnd.setDate(now.getDate() - b.endDaysAgo);
      bEnd.setHours(23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= bStart && od <= bEnd;
      });

      chartBars.push({
        key: `W-${idx + 1}`,
        label: b.label,
        subLabel: `${bStart.getDate()} ${monthNames[bStart.getMonth()]} - ${bEnd.getDate()} ${monthNames[bEnd.getMonth()]}`,
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    });
  } else if (period === "3m") {
    title = "Son 3 Aylık Satış & Ciro Grafiği";
    subtitle = "Son 3 ayın aylık ciro ve sipariş hacmi";

    const startMonthDate = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0, 0);
    startDate = startMonthDate;
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    for (let i = 2; i >= 0; i--) {
      const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart = new Date(target.getFullYear(), target.getMonth(), 1, 0, 0, 0, 0);
      const mEnd = new Date(target.getFullYear(), target.getMonth() + 1, 0, 23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= mStart && od <= mEnd;
      });

      chartBars.push({
        key: `${target.getFullYear()}-${target.getMonth()}`,
        label: `${monthNames[target.getMonth()]} '${String(target.getFullYear()).slice(2)}`,
        subLabel: `${target.getFullYear()}`,
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    }
  } else if (period === "6m") {
    title = "Son 6 Aylık Satış & Ciro Grafiği";
    subtitle = "Son 6 ayın aylık ciro ve sipariş hacmi";

    const startMonthDate = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
    startDate = startMonthDate;
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    for (let i = 5; i >= 0; i--) {
      const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart = new Date(target.getFullYear(), target.getMonth(), 1, 0, 0, 0, 0);
      const mEnd = new Date(target.getFullYear(), target.getMonth() + 1, 0, 23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= mStart && od <= mEnd;
      });

      chartBars.push({
        key: `${target.getFullYear()}-${target.getMonth()}`,
        label: `${monthNames[target.getMonth()]} '${String(target.getFullYear()).slice(2)}`,
        subLabel: `${target.getFullYear()}`,
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    }
  } else if (period === "1y") {
    title = "Son 1 Yıllık (12 Ay) Satış & Ciro Grafiği";
    subtitle = "Son 12 ayın toplam ciro ve sipariş adetleri";

    const startMonthDate = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);
    startDate = startMonthDate;
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    for (let i = 11; i >= 0; i--) {
      const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart = new Date(target.getFullYear(), target.getMonth(), 1, 0, 0, 0, 0);
      const mEnd = new Date(target.getFullYear(), target.getMonth() + 1, 0, 23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= mStart && od <= mEnd;
      });

      chartBars.push({
        key: `${target.getFullYear()}-${target.getMonth()}`,
        label: `${monthNames[target.getMonth()]} '${String(target.getFullYear()).slice(2)}`,
        subLabel: `${target.getFullYear()}`,
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    }
  } else if (period === "last_year") {
    const prevYear = now.getFullYear() - 1;
    title = `Geçen Sene (${prevYear}) Satış & Ciro Grafiği`;
    subtitle = `${prevYear} Yılı Ocak - Aralık Tüm 12 Ayın Satış Performansı`;

    startDate = new Date(prevYear, 0, 1, 0, 0, 0, 0);
    endDate = new Date(prevYear, 11, 31, 23, 59, 59, 999);

    for (let m = 0; m < 12; m++) {
      const mStart = new Date(prevYear, m, 1, 0, 0, 0, 0);
      const mEnd = new Date(prevYear, m + 1, 0, 23, 59, 59, 999);

      const matching = nonCancelledOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= mStart && od <= mEnd;
      });

      chartBars.push({
        key: `${prevYear}-${m}`,
        label: `${monthNames[m]} '${String(prevYear).slice(2)}`,
        subLabel: `${prevYear}`,
        revenue: matching.reduce((s, o) => s + o.total, 0),
        orderCount: matching.length,
      });
    }
  } else {
    // custom
    const defaultStart = new Date(now.getFullYear(), 0, 1);
    const parsedStart = customStartStr ? new Date(customStartStr + "T00:00:00") : defaultStart;
    const parsedEnd = customEndStr ? new Date(customEndStr + "T23:59:59.999") : now;

    startDate = isNaN(parsedStart.getTime()) ? defaultStart : parsedStart;
    endDate = isNaN(parsedEnd.getTime()) ? now : parsedEnd;

    const diffDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const formatDateTr = (d: Date) => `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    title = `Özel Tarih Aralığı Satış Grafiği`;
    subtitle = `${formatDateTr(startDate)} — ${formatDateTr(endDate)} (${diffDays} gün)`;

    if (diffDays <= 14) {
      // Daily bars
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
        const dEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

        const matching = nonCancelledOrders.filter((o) => {
          const od = new Date(o.createdAt);
          return od >= dStart && od <= dEnd;
        });

        chartBars.push({
          key: dStart.toISOString(),
          label: `${d.getDate()} ${monthNames[d.getMonth()]}`,
          subLabel: dayNames[d.getDay()],
          revenue: matching.reduce((s, o) => s + o.total, 0),
          orderCount: matching.length,
        });
      }
    } else if (diffDays <= 70) {
      // Weekly buckets
      const cur = new Date(startDate);
      while (cur <= endDate) {
        const wStart = new Date(cur);
        const wEnd = new Date(cur);
        wEnd.setDate(wEnd.getDate() + 6);
        wEnd.setHours(23, 59, 59, 999);
        const actualEnd = wEnd > endDate ? endDate : wEnd;

        const matching = nonCancelledOrders.filter((o) => {
          const od = new Date(o.createdAt);
          return od >= wStart && od <= actualEnd;
        });

        chartBars.push({
          key: wStart.toISOString(),
          label: `${wStart.getDate()} ${monthNames[wStart.getMonth()]}`,
          subLabel: `${actualEnd.getDate()} ${monthNames[actualEnd.getMonth()]}`,
          revenue: matching.reduce((s, o) => s + o.total, 0),
          orderCount: matching.length,
        });

        cur.setDate(cur.getDate() + 7);
      }
    } else {
      // Monthly buckets
      let cur = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      const endLimit = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

      while (cur <= endLimit) {
        const mStart = new Date(cur.getFullYear(), cur.getMonth(), 1, 0, 0, 0, 0);
        const mEnd = new Date(cur.getFullYear(), cur.getMonth() + 1, 0, 23, 59, 59, 999);

        const actualStart = mStart < startDate ? startDate : mStart;
        const actualEnd = mEnd > endDate ? endDate : mEnd;

        const matching = nonCancelledOrders.filter((o) => {
          const od = new Date(o.createdAt);
          return od >= actualStart && od <= actualEnd;
        });

        chartBars.push({
          key: `${cur.getFullYear()}-${cur.getMonth()}`,
          label: `${monthNames[cur.getMonth()]} '${String(cur.getFullYear()).slice(2)}`,
          subLabel: `${cur.getFullYear()}`,
          revenue: matching.reduce((s, o) => s + o.total, 0),
          orderCount: matching.length,
        });

        cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
      }
    }
  }

  const matchingOrders = nonCancelledOrders.filter((o) => {
    const d = new Date(o.createdAt);
    return d >= startDate && d <= endDate;
  });

  const totalRevenue = matchingOrders.reduce((sum, o) => sum + o.total, 0);
  const orderCount = matchingOrders.length;
  const totalUnitsSold = matchingOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );
  const averageOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;
  const deliveredCount = matchingOrders.filter((o) => o.status === "delivered").length;
  const shippedCount = matchingOrders.filter((o) => o.status === "shipped").length;
  const processingCount = matchingOrders.filter((o) => o.status === "processing" || o.status === "pending").length;

  return {
    period,
    title,
    subtitle,
    startDate,
    endDate,
    totalRevenue,
    orderCount,
    totalUnitsSold,
    averageOrderValue,
    deliveredCount,
    shippedCount,
    processingCount,
    chartBars,
    matchingOrders,
  };
};

export const exportOrdersToCSV = (orders: Order[]): void => {
  if (typeof window === "undefined") return;

  const headers = [
    "Sipariş No",
    "Tarih",
    "Müşteri Adı",
    "E-posta",
    "Telefon",
    "Teslimat İli",
    "Teslimat Adresi",
    "Ürünler",
    "Toplam Adet",
    "Ödeme Yöntemi",
    "Ara Toplam (TL)",
    "Kargo (TL)",
    "Genel Toplam (TL)",
    "Durum",
    "Kargo Firması",
    "Kargo Takip No",
  ];

  const escapeCSV = (val: any) => {
    if (val === undefined || val === null) return "";
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = orders.map((o) => {
    const itemsSummary = o.items
      .map((i) => `${i.product.name.tr} (Beden: ${i.size}, Adet: ${i.quantity})`)
      .join(" | ");
    const totalQty = o.items.reduce((s, i) => s + i.quantity, 0);
    const dateFormatted = new Date(o.createdAt).toLocaleString("tr-TR");
    const paymentLabel =
      o.paymentMethod === "credit_card"
        ? "Kredi Kartı (İyzico)"
        : o.paymentMethod === "whatsapp"
        ? "WhatsApp Direct"
        : "Havale / EFT";
    const statusLabel =
      o.status === "delivered"
        ? "Teslim Edildi"
        : o.status === "shipped"
        ? "Kargoda"
        : o.status === "cancelled"
        ? "İptal Edildi"
        : "Hazırlanıyor";

    return [
      escapeCSV(o.id),
      escapeCSV(dateFormatted),
      escapeCSV(o.customerName),
      escapeCSV(o.email),
      escapeCSV(o.phone),
      escapeCSV(o.city),
      escapeCSV(o.address),
      escapeCSV(itemsSummary),
      escapeCSV(totalQty),
      escapeCSV(paymentLabel),
      escapeCSV(o.subtotal),
      escapeCSV(o.shipping),
      escapeCSV(o.total),
      escapeCSV(statusLabel),
      escapeCSV(o.trackingCarrier || "-"),
      escapeCSV(o.trackingNumber || "-"),
    ].join(";");
  });

  const csvContent = "\uFEFF" + [headers.join(";"), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStr = new Date().toISOString().split("T")[0];
  link.setAttribute("href", url);
  link.setAttribute("download", `gokalp-perde-orders-${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getCarrierTrackingUrl = (carrier?: string, trackingNum?: string): string | null => {
  if (!trackingNum) return null;
  const c = (carrier || "").toLowerCase();
  if (c.includes("yurtiçi") || c.includes("yurtici")) {
    return `https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code=${trackingNum}`;
  }
  if (c.includes("aras")) {
    return `https://www.araskargo.com.tr/kargotakip?code=${trackingNum}`;
  }
  if (c.includes("mng")) {
    return `https://kargotakip.mngkargo.com.tr/?k=${trackingNum}`;
  }
  if (c.includes("kolay gelsin")) {
    return `https://kolaygelsin.com/takip?no=${trackingNum}`;
  }
  if (c.includes("ptt")) {
    return `https://gonderitakip.ptt.gov.tr/Track/Verify?q=${trackingNum}`;
  }
  return null;
};

