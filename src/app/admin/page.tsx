"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { Product, Order } from "@/types";
import {
  calculateAnalytics,
  calculatePeriodAnalytics,
  TimeFilterPeriod,
  exportOrdersToCSV,
  getCarrierTrackingUrl,
} from "@/utils/analytics";
import { getInitialOrders } from "@/data/seedOrders";
import CategoryManager from "@/components/admin/CategoryManager";
import {
  calculateRFM,
  exportRFMCustomersToCSV,
  RFMCustomer,
  RFMSegmentKey,
  RFM_SEGMENTS,
} from "@/utils/rfm";
import {
  Package,
  ShoppingBag,
  ArrowLeft,
  Plus,
  Check,
  MessageCircle,
  ExternalLink,
  Lock,
  LogOut,
  Pencil,
  ShieldCheck,
  User,
  X,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Download,
  Search,
  Filter,
  Users,
  Layers,
  BarChart3,
  Sparkles,
  Kanban,
  Truck,
  Clock,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Crown,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertTriangle,
  Tag,
  Table,
  Send,
  Eye,
  History,
  RotateCcw,
  RefreshCw,
  ShoppingCart,
  Copy,
  Upload,
  ImageIcon,
  Star,
  Trash2,
  Camera,
  Printer,
  Scissors,
  Ruler,
} from "lucide-react";

export interface AbandonedCart {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  items: Array<{
    name: string;
    size: number;
    color: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  total: number;
  abandonedAt: string;
  recovered?: boolean;
}

export interface AdminReturnRequest {
  id: string;
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  items: Array<{
    productName: string;
    size: number;
    color: string;
    quantity: number;
    price: number;
  }>;
  type: "refund" | "exchange";
  exchangeSize?: number;
  reason: string;
  customerNote?: string;
  agreementCode: string;
  carrier: string;
  status: "pending" | "approved" | "completed" | "rejected";
  createdAt: string;
}

const INITIAL_DEMO_ABANDONED_CARTS: AbandonedCart[] = [
  {
    id: "AC-8921",
    customerName: "Aylin Sönmez",
    phone: "0532 411 9823",
    email: "aylin.sonmez@gmail.com",
    city: "İstanbul",
    items: [
      {
        name: "Doğal Keten Dokulu Düz Tül Perde",
        size: 1,
        color: "Kırık Beyaz",
        price: 450,
        quantity: 1,
        image: "/images/perde/tul-1.jpg",
      },
    ],
    total: 2450,
    abandonedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    recovered: false,
  },
  {
    id: "AC-7842",
    customerName: "Derin Yalçın",
    phone: "0533 821 4455",
    email: "derin.yalcin@outlook.com",
    city: "İzmir",
    items: [
      {
        name: "Doğal Keten Dokulu Düz Tül Perde",
        size: 1,
        color: "Kırık Beyaz",
        price: 450,
        quantity: 1,
        image: "/images/perde/tul-1.jpg",
      },
      {
        name: "Lüks Blackout Karartma Stor Perde",
        size: 1,
        color: "Antrasit Gri",
        price: 580,
        quantity: 1,
        image: "/images/perde/stor-1.jpg",
      },
    ],
    total: 5800,
    abandonedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    recovered: false,
  },
  {
    id: "AC-6731",
    customerName: "Selin Karaca",
    phone: "0542 612 8899",
    email: "selin.karaca@hotmail.com",
    city: "Ankara",
    items: [
      {
        name: "Bambu Dokuma Çift Mekanizmalı Zebra Perde",
        size: 1,
        color: "Açık Bej",
        price: 520,
        quantity: 1,
        image: "/images/perde/zebra-1.jpg",
      },
    ],
    total: 3120,
    abandonedAt: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
    recovered: false,
  },
  {
    id: "AC-5419",
    customerName: "Ece Vural",
    phone: "0535 918 3322",
    email: "ece.vural@gmail.com",
    city: "Bursa",
    items: [
      {
        name: "Lüks Kadife Ağır Dökümlü Fon Perde",
        size: 1,
        color: "Zümrüt Yeşili",
        price: 780,
        quantity: 1,
        image: "/images/perde/fon-1.jpg",
      },
    ],
    total: 4680,
    abandonedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    recovered: true,
  },
];

const INITIAL_DEMO_RETURN_REQUESTS: AdminReturnRequest[] = [
  {
    id: "GP-RMA-849201",
    orderId: "GP-982144",
    customerName: "Elif Demir",
    phone: "0533 890 1234",
    email: "elif.demir@gmail.com",
    items: [
      {
        productName: "Doğal Keten Dokulu Düz Tül Perde",
        size: 1,
        color: "Kırık Beyaz",
        quantity: 1,
        price: 2450,
      },
    ],
    type: "exchange",
    exchangeSize: 1,
    reason: "Ölçü Uzun Geldi (Boy Kısaltma Talebi)",
    customerNote: "Tül harika dökümlü fakat yere 4 cm fazla sürtünüyor, boyunun 250 cm'e kısaltılmasını rica ediyorum.",
    agreementCode: "GP-RMA-849201",
    carrier: "Yurtiçi Kargo",
    status: "pending",
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: "GP-RMA-412953",
    orderId: "GP-734190",
    customerName: "Melis Kaya",
    phone: "0532 456 7890",
    email: "melis.kaya@yahoo.com",
    items: [
      {
        productName: "Bambu Dokuma Çift Mekanizmalı Zebra Perde",
        size: 1,
        color: "Açık Bej",
        quantity: 1,
        price: 3120,
      },
    ],
    type: "refund",
    reason: "Pencereye En Ölçüsü Uymadı",
    customerNote: "Korniş yerine tavan montajı yaparken sağ duvara çarptı, daraltma talep ediyorum.",
    agreementCode: "GP-RMA-412953",
    carrier: "Yurtiçi Kargo",
    status: "approved",
    createdAt: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
  },
  {
    id: "GP-RMA-902314",
    orderId: "GP-623812",
    customerName: "Zeynep Arslan",
    phone: "0535 678 1234",
    email: "zeynep.arslan@gmail.com",
    items: [
      {
        productName: "Lüks Kadife Ağır Dökümlü Fon Perde",
        size: 1,
        color: "Zümrüt Yeşili",
        quantity: 1,
        price: 3900,
      },
    ],
    type: "refund",
    reason: "Renk Tonu Koltukla Uyuşmadı",
    agreementCode: "GP-RMA-902314",
    carrier: "Yurtiçi Kargo",
    status: "completed",
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
  },
];

const CARRIERS_LIST = [
  "Yurtiçi Kargo",
  "Aras Kargo",
  "MNG Kargo",
  "Kolay Gelsin",
  "PTT Kargo",
];

export default function AdminPage() {
  const {
    products,
    setProducts,
    orders: contextOrders,
    updateOrderStatus,
    updateOrderShipping,
    categories,
    resetToYearlyDemoOrders,
  } = useCart();
  const { formatPrice } = useLanguage();

  // Authentication State
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Tabs: orders | analytics | inventory | customers | categories | abandoned_carts | returns
  const [activeTab, setActiveTab] = useState<
    "orders" | "analytics" | "inventory" | "customers" | "categories" | "abandoned_carts" | "returns"
  >("orders");

  // Time range for analytics: '7d' | '30d' | '3m' | '6m' | '1y' | 'last_year' | 'custom'
  const [analyticsRange, setAnalyticsRange] = useState<TimeFilterPeriod>("1y");
  const [customStartDate, setCustomStartDate] = useState<string>("2025-01-01");
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  });

  // Orders filters & pagination
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orderTimeFilter, setOrderTimeFilter] = useState<
    "all" | "7d" | "30d" | "3m" | "6m" | "1y" | "last_year" | "custom"
  >("all");
  const [orderCustomStartDate, setOrderCustomStartDate] = useState<string>("2025-01-01");
  const [orderCustomEndDate, setOrderCustomEndDate] = useState<string>(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  });

  // Orders pagination (high-performance slicing for 10k+ scalability)
  const [ordersPage, setOrdersPage] = useState<number>(1);
  const [ordersPerPage, setOrdersPerPage] = useState<number>(15);

  // Kargo İşlemleri Modalı & Hızlı Giriş State
  const [shippingModalOrder, setShippingModalOrder] = useState<Order | null>(null);
  const [carrierChoice, setCarrierChoice] = useState("Yurtiçi Kargo");
  const [trackingNoInput, setTrackingNoInput] = useState("");

  // Özel Ölçü & Atölye Kesim Detayı Pop-up State
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  const getPleatDetails = (pleat?: string) => {
    switch (pleat) {
      case "seyrek":
        return { label: "Seyrek Pile", ratio: 2.0, desc: "1x2.0 Seyrek Döküm" };
      case "normal":
        return { label: "Normal Pile", ratio: 2.5, desc: "1x2.5 Standart İdeal Döküm" };
      case "sik":
        return { label: "Sık Pile", ratio: 3.0, desc: "1x3.0 Yoğun Lüks Döküm" };
      case "amerikan":
        return { label: "Amerikan Pile", ratio: 4.0, desc: "1x4.0 Özel Salon Dikimi" };
      case "duz":
        return { label: "Pilesiz / Düz", ratio: 1.0, desc: "1x1.0 Düz Ekstraforlu" };
      default:
        return { label: "Normal Pile", ratio: 2.5, desc: "1x2.5 İdeal Döküm" };
    }
  };

  const [quickOrderSelect, setQuickOrderSelect] = useState("");
  const [quickCarrier, setQuickCarrier] = useState("Yurtiçi Kargo");
  const [quickTrackingNo, setQuickTrackingNo] = useState("");

  // Inventory View Mode: 'cards' | 'table'
  const [inventoryViewMode, setInventoryViewMode] = useState<"cards" | "table">("cards");

  // Comprehensive Sales List Filters (Tab 1)
  const [salesCategoryFilter, setSalesCategoryFilter] = useState("all");
  const [salesTimeFilter, setSalesTimeFilter] = useState<TimeFilterPeriod>("1y");
  const [salesSearchQuery, setSalesSearchQuery] = useState("");

  const handleSetPeriod = (p: TimeFilterPeriod) => {
    setAnalyticsRange(p);
    setSalesTimeFilter(p);
  };

  // Customer CRM Detail Modal & RFM Segmentation State (Tab 4)
  const [selectedCustomer, setSelectedCustomer] = useState<RFMCustomer | null>(null);
  const [selectedSegmentFilter, setSelectedSegmentFilter] = useState<string>("all");
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>("");
  const [showSegmentGuideModal, setShowSegmentGuideModal] = useState<boolean>(false);

  // Customer Pagination (high performance for 2000+ clientele)
  const [customersPage, setCustomersPage] = useState<number>(1);
  const [customersPerPage, setCustomersPerPage] = useState<number>(15);

  // Inventory stock by size local state (persisted in localStorage)
  const [stockLevels, setStockLevels] = useState<Record<string, Record<number, number>>>({});

  // Product Modals & Edits
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editNameTr, setEditNameTr] = useState("");
  const [editNameEn, setEditNameEn] = useState("");
  const [editCategory, setEditCategory] = useState<string>("tul-perdeler");
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editHeelHeight, setEditHeelHeight] = useState("");
  const [editMaterialTr, setEditMaterialTr] = useState("");
  const [editMaterialEn, setEditMaterialEn] = useState("");
  const [editDescriptionTr, setEditDescriptionTr] = useState("");
  const [editDescriptionEn, setEditDescriptionEn] = useState("");
  const [editInStock, setEditInStock] = useState<boolean>(true);
  const [editSizes, setEditSizes] = useState<number[]>([]);
  const [editSizeStocks, setEditSizeStocks] = useState<Record<number, number>>({});
  const [customSizeInput, setCustomSizeInput] = useState<string>("");
  const [editLangTab, setEditLangTab] = useState<"tr" | "en">("tr");
  const [editImages, setEditImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  // New product form
  const [newName, setNewName] = useState("");
  const [newNameEn, setNewNameEn] = useState("");
  const [newCategory, setNewCategory] = useState<string>("tul-perdeler");
  const [newPrice, setNewPrice] = useState<number>(450);
  const [newHeel, setNewHeel] = useState("");
  const [newMaterial, setNewMaterial] = useState("%100 Doğal Keten Dokuma");
  const [newMaterialEn, setNewMaterialEn] = useState("100% Natural Linen Weave");
  const [newDescription, setNewDescription] = useState("");
  const [newDescriptionEn, setNewDescriptionEn] = useState("");
  const [newLangTab, setNewLangTab] = useState<"tr" | "en">("tr");
  const [newSizes, setNewSizes] = useState<number[]>([1]);
  const [newSizeStocks, setNewSizeStocks] = useState<Record<number, number>>({ 1: 50 });
  const [newCustomSizeInput, setNewCustomSizeInput] = useState<string>("");
  const [newImages, setNewImages] = useState<string[]>(["/images/perde/tul-1.jpg"]);
  const [newProductImageUrl, setNewProductImageUrl] = useState("");

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Abandoned Carts State (Terk Edilmiş Sepetler)
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [abandonedSearchQuery, setAbandonedSearchQuery] = useState("");
  const [abandonedStatusFilter, setAbandonedStatusFilter] = useState<"all" | "pending" | "recovered">("all");

  // RMA / Return Requests State (İade & Değişim Talepleri)
  const [returnRequests, setReturnRequests] = useState<AdminReturnRequest[]>([]);
  const [rmaSearchQuery, setRmaSearchQuery] = useState("");
  const [rmaStatusFilter, setRmaStatusFilter] = useState<"all" | "pending" | "approved" | "completed" | "rejected">("all");

  // Check auth & load stock levels on mount
  useEffect(() => {
    setIsMounted(true);
    const savedAuth = localStorage.getItem("gokalp_perde_admin_auth") || localStorage.getItem("designium_admin_auth");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }

    try {
      const savedStock = localStorage.getItem("gokalp_perde_stock_levels");
      if (savedStock) {
        setStockLevels(JSON.parse(savedStock));
      } else {
        const initialStock: Record<string, Record<number, number>> = {
          "prod-tul-01": { 1: 50 },
          "prod-tul-02": { 1: 35 },
          "prod-stor-01": { 1: 40 },
          "prod-zebra-01": { 1: 28 },
          "prod-fon-01": { 1: 30 },
          "prod-jaluzi-01": { 1: 25 },
          "prod-plise-01": { 1: 45 },
          "prod-tul-03": { 1: 60 },
        };
        setStockLevels(initialStock);
        localStorage.setItem("gokalp_perde_stock_levels", JSON.stringify(initialStock));
      }
    } catch (e) {
      console.error("Failed to load stock levels", e);
    }

    // Load Abandoned Carts from localStorage
    try {
      const savedCarts = localStorage.getItem("gokalp_perde_abandoned_carts");
      if (savedCarts) {
        const parsed = JSON.parse(savedCarts);
        setAbandonedCarts(parsed.length > 0 ? parsed : INITIAL_DEMO_ABANDONED_CARTS);
      } else {
        setAbandonedCarts(INITIAL_DEMO_ABANDONED_CARTS);
        localStorage.setItem("gokalp_perde_abandoned_carts", JSON.stringify(INITIAL_DEMO_ABANDONED_CARTS));
      }
    } catch (e) {
      setAbandonedCarts(INITIAL_DEMO_ABANDONED_CARTS);
    }

    // Load Return Requests from localStorage
    try {
      const savedReturns = localStorage.getItem("gokalp_perde_return_requests");
      if (savedReturns) {
        const parsed = JSON.parse(savedReturns);
        setReturnRequests(parsed.length > 0 ? parsed : INITIAL_DEMO_RETURN_REQUESTS);
      } else {
        setReturnRequests(INITIAL_DEMO_RETURN_REQUESTS);
        localStorage.setItem("gokalp_perde_return_requests", JSON.stringify(INITIAL_DEMO_RETURN_REQUESTS));
      }
    } catch (e) {
      setReturnRequests(INITIAL_DEMO_RETURN_REQUESTS);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Abandoned Carts Handlers
  const handleMarkCartRecovered = (cartId: string) => {
    setAbandonedCarts((prev) => {
      const updated = prev.map((c) =>
        c.id === cartId ? { ...c, recovered: true } : c
      );
      try {
        localStorage.setItem("gokalp_perde_abandoned_carts", JSON.stringify(updated));
      } catch (err) {
        console.error("Error updating abandoned cart", err);
      }
      return updated;
    });
    showToast("Kuponlu kurtarma mesajı gönderildi olarak kaydedildi.");
  };

  const handleResetAbandonedCarts = () => {
    setAbandonedCarts(INITIAL_DEMO_ABANDONED_CARTS);
    try {
      localStorage.setItem("gokalp_perde_abandoned_carts", JSON.stringify(INITIAL_DEMO_ABANDONED_CARTS));
    } catch (err) {
      console.error(err);
    }
    showToast("Örnek terk edilmiş sepet kayıtları yenilendi.");
  };

  // RMA / Return Requests Handlers
  const handleUpdateRmaStatus = (
    requestId: string,
    newStatus: AdminReturnRequest["status"]
  ) => {
    setReturnRequests((prev) => {
      const updated = prev.map((r) =>
        r.id === requestId ? { ...r, status: newStatus } : r
      );
      try {
        localStorage.setItem("gokalp_perde_return_requests", JSON.stringify(updated));
      } catch (err) {
        console.error("Error updating return request", err);
      }
      return updated;
    });

    const labelMap: Record<AdminReturnRequest["status"], string> = {
      pending: "İade Bekleniyor",
      approved: "Kargo Bekleniyor (Onaylandı)",
      completed: "İade / Değişim Tamamlandı",
      rejected: "Talep Reddedildi",
    };
    showToast(`Talep #${requestId} durumu "${labelMap[newStatus]}" olarak güncellendi.`);
  };

  const handleResetReturnRequests = () => {
    setReturnRequests(INITIAL_DEMO_RETURN_REQUESTS);
    try {
      localStorage.setItem("gokalp_perde_return_requests", JSON.stringify(INITIAL_DEMO_RETURN_REQUESTS));
    } catch (err) {
      console.error(err);
    }
    showToast("Örnek iade ve tadilat talepleri yenilendi.");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();

    const isValid =
      (u === "admin" && (p === "Kripton-3534" || p === "admin" || p === "gokalp2026")) ||
      (u === "serdar_gokalp@hotmail.com" && p === "Kripton-3534") ||
      (u === "atakan" && p === "kurtaran");

    if (isValid) {
      setIsAuthenticated(true);
      localStorage.setItem("gokalp_perde_admin_auth", "true");
      setAuthError("");
    } else {
      setAuthError("Geçersiz kullanıcı adı veya şifre. Lütfen bilgilerinizi kontrol edin.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("gokalp_perde_admin_auth");
    localStorage.removeItem("designium_admin_auth");
    setUsername("");
    setPassword("");
    setAuthError("");
  };

  // Orders merged with seeds if context orders are empty
  const orders: Order[] = useMemo(() => {
    if (contextOrders && contextOrders.length > 0) {
      return contextOrders;
    }
    return getInitialOrders();
  }, [contextOrders]);

  // Analytics Engine
  const analytics = useMemo(() => {
    return calculateAnalytics(orders, products);
  }, [orders, products]);

  // Period-specific Analytics & Dynamic Bar Chart
  const periodAnalytics = useMemo(() => {
    return calculatePeriodAnalytics(orders, analyticsRange, customStartDate, customEndDate);
  }, [orders, analyticsRange, customStartDate, customEndDate]);

  // Filtered Orders (Search, Status and Date Range)
  const filteredOrders = useMemo(() => {
    const now = new Date();

    let startMs: number | null = null;
    let endMs: number | null = null;

    if (orderTimeFilter === "7d") {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      d.setHours(0, 0, 0, 0);
      startMs = d.getTime();
      endMs = new Date(now).setHours(23, 59, 59, 999);
    } else if (orderTimeFilter === "30d") {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      d.setHours(0, 0, 0, 0);
      startMs = d.getTime();
      endMs = new Date(now).setHours(23, 59, 59, 999);
    } else if (orderTimeFilter === "3m") {
      const d = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0, 0);
      startMs = d.getTime();
      endMs = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
    } else if (orderTimeFilter === "6m") {
      const d = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
      startMs = d.getTime();
      endMs = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
    } else if (orderTimeFilter === "1y") {
      const d = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);
      startMs = d.getTime();
      endMs = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
    } else if (orderTimeFilter === "last_year") {
      const prevYear = now.getFullYear() - 1;
      startMs = new Date(prevYear, 0, 1, 0, 0, 0, 0).getTime();
      endMs = new Date(prevYear, 11, 31, 23, 59, 59, 999).getTime();
    } else if (orderTimeFilter === "custom") {
      const parsedStart = orderCustomStartDate ? new Date(orderCustomStartDate + "T00:00:00").getTime() : null;
      const parsedEnd = orderCustomEndDate ? new Date(orderCustomEndDate + "T23:59:59.999").getTime() : null;
      startMs = parsedStart && !isNaN(parsedStart) ? parsedStart : null;
      endMs = parsedEnd && !isNaN(parsedEnd) ? parsedEnd : null;
    }

    return orders.filter((order) => {
      const q = orderSearchQuery.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.city.toLowerCase().includes(q) ||
        (order.trackingNumber && order.trackingNumber.toLowerCase().includes(q)) ||
        order.items.some((it) => it.product.name.tr.toLowerCase().includes(q));

      const matchesStatus =
        orderStatusFilter === "all" ? true : order.status === orderStatusFilter;

      let matchesDate = true;
      if (startMs !== null && endMs !== null) {
        const orderTime = new Date(order.createdAt).getTime();
        matchesDate = orderTime >= startMs && orderTime <= endMs;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, orderSearchQuery, orderStatusFilter, orderTimeFilter, orderCustomStartDate, orderCustomEndDate]);

  // Paginated Orders for high performance (Prevents DOM crash on 10k+ rows)
  const totalOrdersPages = Math.max(1, Math.ceil(filteredOrders.length / ordersPerPage));
  const safeOrdersPage = Math.min(Math.max(1, ordersPage), totalOrdersPages);

  const paginatedOrders = useMemo(() => {
    const startIdx = (safeOrdersPage - 1) * ordersPerPage;
    return filteredOrders.slice(startIdx, startIdx + ordersPerPage);
  }, [filteredOrders, safeOrdersPage, ordersPerPage]);

  // Dinamik RFM Analizi ve Segmentasyon Hesaplaması (Tab 4 CRM)
  const rfmCustomers = useMemo(() => {
    return calculateRFM(orders);
  }, [orders]);

  // Segment Dağılım Sayaçları
  const segmentCounts = useMemo(() => {
    const counts: Record<string, number> = { all: rfmCustomers.length };
    (Object.keys(RFM_SEGMENTS) as RFMSegmentKey[]).forEach((key) => {
      counts[key] = 0;
    });
    rfmCustomers.forEach((c) => {
      const segKey = c.segment.key;
      counts[segKey] = (counts[segKey] || 0) + 1;
    });
    return counts;
  }, [rfmCustomers]);

  // Filtrelenmiş RFM Müşteri Listesi
  const filteredRfmCustomers = useMemo(() => {
    return rfmCustomers.filter((c) => {
      const matchesSegment =
        selectedSegmentFilter === "all" || c.segment.key === selectedSegmentFilter;
      const matchesSearch =
        !customerSearchQuery.trim() ||
        c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
        c.phone.includes(customerSearchQuery) ||
        c.email.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
        c.city.toLowerCase().includes(customerSearchQuery.toLowerCase());
      return matchesSegment && matchesSearch;
    });
  }, [rfmCustomers, selectedSegmentFilter, customerSearchQuery]);

  // Customer Pagination (high-performance slicing for 2000+ clientele)
  const totalCustomerPages = Math.max(1, Math.ceil(filteredRfmCustomers.length / customersPerPage));
  const safeCustomerPage = Math.min(Math.max(1, customersPage), totalCustomerPages);

  const paginatedCustomers = useMemo(() => {
    const startIdx = (safeCustomerPage - 1) * customersPerPage;
    return filteredRfmCustomers.slice(startIdx, startIdx + customersPerPage);
  }, [filteredRfmCustomers, safeCustomerPage, customersPerPage]);

  // Portföy listesi takma adı
  const customersList = rfmCustomers;

  // Orders of the selected customer in CRM modal
  const selectedCustomerOrdersList = useMemo(() => {
    if (!selectedCustomer) return [];
    const cleanPhone = selectedCustomer.phone.replace(/\D/g, "");
    return orders.filter(
      (o) =>
        (cleanPhone && o.phone.replace(/\D/g, "") === cleanPhone) ||
        o.customerName.toLowerCase() === selectedCustomer.name.toLowerCase()
    );
  }, [selectedCustomer, orders]);

  // Filtered Abandoned Carts (Tab 6)
  const filteredAbandonedCarts = useMemo(() => {
    return abandonedCarts.filter((c) => {
      const matchesStatus =
        abandonedStatusFilter === "all"
          ? true
          : abandonedStatusFilter === "recovered"
          ? c.recovered
          : !c.recovered;
      const q = abandonedSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.customerName.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.items.some((it) => it.name.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [abandonedCarts, abandonedStatusFilter, abandonedSearchQuery]);

  // Filtered Return Requests (Tab 7 RMA)
  const filteredReturnRequests = useMemo(() => {
    return returnRequests.filter((r) => {
      const matchesStatus =
        rmaStatusFilter === "all" ? true : r.status === rmaStatusFilter;
      const q = rmaSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.items.some((it) => it.productName.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [returnRequests, rmaStatusFilter, rmaSearchQuery]);

  // Comprehensive Sales List for Tab 1 (All products, strictly filtered by active period)
  const comprehensiveSalesList = useMemo(() => {
    const relevantOrders = periodAnalytics.matchingOrders;

    return products
      .filter((prod) => {
        const matchesCat =
          salesCategoryFilter === "all" ? true : prod.category === salesCategoryFilter;
        const matchesSearch =
          salesSearchQuery.trim() === ""
            ? true
            : prod.name.tr.toLowerCase().includes(salesSearchQuery.toLowerCase()) ||
              prod.name.en.toLowerCase().includes(salesSearchQuery.toLowerCase());
        return matchesCat && matchesSearch;
      })
      .map((prod) => {
        let qtySold = 0;
        let revenue = 0;

        relevantOrders.forEach((o) => {
          o.items.forEach((it) => {
            if (it.product.id === prod.id) {
              qtySold += it.quantity;
              revenue += it.quantity * it.product.price;
            }
          });
        });

        const avgPrice = qtySold > 0 ? Math.round(revenue / qtySold) : prod.price;
        const prodStock = stockLevels[prod.id] || { 36: 3, 37: 3, 38: 3, 39: 3, 40: 3 };
        const totalStock = Object.values(prodStock).reduce((a, b) => a + b, 0);

        return {
          product: prod,
          qtySold,
          revenue,
          avgPrice,
          totalStock,
          inStock: prod.inStock,
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.qtySold - a.qtySold);
  }, [products, periodAnalytics.matchingOrders, stockLevels, salesCategoryFilter, salesSearchQuery]);

  // Top Selling Designs specifically for the active period
  const periodTopProducts = useMemo(() => {
    const map: Record<string, { product: Product; quantitySold: number; revenue: number }> = {};
    products.forEach((p) => {
      map[p.id] = { product: p, quantitySold: 0, revenue: 0 };
    });

    periodAnalytics.matchingOrders.forEach((o) => {
      o.items.forEach((it) => {
        if (!map[it.product.id]) {
          map[it.product.id] = { product: it.product, quantitySold: 0, revenue: 0 };
        }
        map[it.product.id].quantitySold += it.quantity;
        map[it.product.id].revenue += it.quantity * it.product.price;
      });
    });

    return Object.values(map).sort((a, b) => b.revenue - a.revenue || b.quantitySold - a.quantitySold);
  }, [products, periodAnalytics.matchingOrders]);

  // Dynamic set of all unique shoe sizes in inventory
  const allInventorySizes = useMemo(() => {
    const set = new Set<number>();
    products.forEach((p) => {
      (p.sizes || []).forEach((s) => set.add(s));
    });
    if (set.size === 0) [36, 37, 38, 39, 40].forEach((s) => set.add(s));
    return Array.from(set).sort((a, b) => a - b);
  }, [products]);

  // Update order status
  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    if (updateOrderStatus) {
      updateOrderStatus(orderId, newStatus);
    }
    showToast(`Sipariş #${orderId} durumu "${newStatus}" olarak güncellendi.`);
  };

  // Single-click Mark as Delivered
  const handleQuickDeliver = (orderId: string) => {
    if (updateOrderStatus) {
      updateOrderStatus(orderId, "delivered");
    }
    showToast(`Sipariş #${orderId} "Teslim Edildi" statüsüne alındı.`);
  };

  // Stock adjustments
  const handleStockChange = (productId: string, size: number, delta: number) => {
    setStockLevels((prev) => {
      const currentProd = prev[productId] || { 36: 3, 37: 3, 38: 3, 39: 3, 40: 3 };
      const currentQty = currentProd[size] !== undefined ? currentProd[size] : 3;
      const nextQty = Math.max(0, currentQty + delta);
      const updated = {
        ...prev,
        [productId]: {
          ...currentProd,
          [size]: nextQty,
        },
      };
      localStorage.setItem("gokalp_perde_stock_levels", JSON.stringify(updated));
      return updated;
    });
  };

  // CSV Export for Orders
  const exportOrdersCSV = () => {
    exportOrdersToCSV(filteredOrders);
    showToast("Siparişler CSV olarak başarıyla indirildi.");
  };

  // Open Shipping Modal
  const handleOpenShippingModal = (order: Order) => {
    setShippingModalOrder(order);
    setCarrierChoice(order.trackingCarrier || "Yurtiçi Kargo");
    setTrackingNoInput(order.trackingNumber || "");
  };

  // Save Shipping Info
  const handleSaveShipping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingModalOrder || !trackingNoInput.trim()) return;

    if (updateOrderShipping) {
      updateOrderShipping(shippingModalOrder.id, carrierChoice, trackingNoInput.trim());
    }
    showToast(
      `Sipariş #${shippingModalOrder.id} için kargo bilgileri (${carrierChoice} - ${trackingNoInput.trim()}) kaydedildi.`
    );
    setShippingModalOrder(null);
    setTrackingNoInput("");
  };

  // Bulk / Quick Shipping submission
  const handleQuickShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickOrderSelect || !quickTrackingNo.trim()) return;

    if (updateOrderShipping) {
      updateOrderShipping(quickOrderSelect, quickCarrier, quickTrackingNo.trim());
    }
    showToast(
      `Sipariş #${quickOrderSelect} kargoya verildi: ${quickCarrier} (${quickTrackingNo.trim()}).`
    );
    setQuickOrderSelect("");
    setQuickTrackingNo("");
  };

  // WhatsApp tracking message generator
  const getWhatsAppTrackingMsg = (order: Order) => {
    const carrierUrl = getCarrierTrackingUrl(order.trackingCarrier, order.trackingNumber);
    const siteUrl = `/siparis-takip?query=${order.id}`;

    return encodeURIComponent(
      `Sayın ${order.customerName}, Gökalp Perde atölyemizden verdiğiniz #${order.id} numaralı özel ölçü siparişiniz dikimi tamamlanarak kargoya teslim edilmiştir.\n\n` +
        `📦 Kargo Firması: ${order.trackingCarrier || "Kargo"}\n` +
        `🔢 Takip Numarası: ${order.trackingNumber || "-"}\n` +
        (carrierUrl ? `🌐 Kargo Takip Linki: ${carrierUrl}\n` : "") +
        `📱 Sitemizden Takip: ${siteUrl}\n\n` +
        `Perdelerinizi keyifli günlerde kullanmanız dileğiyle.`
    );
  };

  // Product edits
  const handleToggleStock = (productId: string) => {
    setProducts((prev) => {
      const updated = prev.map((p) => (p.id === productId ? { ...p, inStock: !p.inStock } : p));
      localStorage.setItem("gokalp_perde_products", JSON.stringify(updated));
      return updated;
    });
    showToast("Ürün satış durumu güncellendi.");
  };

  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setEditLangTab("tr");
    setEditNameTr(product.name.tr);
    setEditNameEn(product.name.en || product.name.tr);
    setEditCategory(product.category);
    setEditPrice(product.price);
    setEditHeelHeight(product.heelHeight || "280 cm (Maks. 300 cm Boy)");
    setEditMaterialTr(product.material.tr);
    setEditMaterialEn(product.material.en || product.material.tr);
    setEditDescriptionTr(product.description.tr);
    setEditDescriptionEn(product.description.en || product.description.tr);
    setEditInStock(product.inStock);

    // Load product fabric roll stock
    const prodStocks = stockLevels[product.id] || { 1: 40 };
    const rollStock = prodStocks[1] !== undefined
      ? prodStocks[1]
      : Object.values(prodStocks).reduce((a, b) => a + b, 0) || 40;
    setEditSizes([1]);
    setEditSizeStocks({ 1: rollStock });
    setCustomSizeInput("");

    // Load product gallery images
    const initialImages = (product.images && product.images.length > 0)
      ? [...product.images]
      : ["/images/perde/tul-1.jpg"];
    setEditImages(initialImages);
    setNewImageUrl("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        showToast("Lütfen sadece geçerli bir görsel dosyası (JPG, PNG, WEBP) seçiniz.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          if (isEdit) {
            setEditImages((prev) => [...prev, result]);
          } else {
            setNewImages((prev) => [...prev, result]);
          }
          showToast("Görsel başarıyla yüklendi.");
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleAddImageUrl = (isEdit: boolean) => {
    const url = isEdit ? newImageUrl.trim() : newProductImageUrl.trim();
    if (!url) {
      showToast("Lütfen geçerli bir görsel bağlantısı (URL) giriniz.");
      return;
    }
    if (isEdit) {
      setEditImages((prev) => [...prev, url]);
      setNewImageUrl("");
    } else {
      setNewImages((prev) => [...prev, url]);
      setNewProductImageUrl("");
    }
    showToast("Görsel galerisine eklendi.");
  };

  const handleSetCoverImage = (index: number, isEdit: boolean) => {
    if (index === 0) return;
    if (isEdit) {
      setEditImages((prev) => {
        const copy = [...prev];
        const [target] = copy.splice(index, 1);
        return [target, ...copy];
      });
    } else {
      setNewImages((prev) => {
        const copy = [...prev];
        const [target] = copy.splice(index, 1);
        return [target, ...copy];
      });
    }
    showToast("Ana kapak görseli güncellendi.");
  };

  const handleRemoveImage = (index: number, isEdit: boolean) => {
    if (isEdit) {
      if (editImages.length <= 1) {
        showToast("Tasarımda en az bir adet ürün görseli bulunmalıdır.");
        return;
      }
      setEditImages((prev) => prev.filter((_, i) => i !== index));
    } else {
      if (newImages.length <= 1) {
        showToast("Tasarımda en az bir adet ürün görseli bulunmalıdır.");
        return;
      }
      setNewImages((prev) => prev.filter((_, i) => i !== index));
    }
    showToast("Görsel galeriden kaldırıldı.");
  };

  const handleAddSizeToEdit = (sz: number) => {
    if (editSizes.includes(sz)) return;
    const nextSizes = [...editSizes, sz].sort((a, b) => a - b);
    setEditSizes(nextSizes);
    setEditSizeStocks((prev) => ({
      ...prev,
      [sz]: prev[sz] !== undefined ? prev[sz] : 40,
    }));
  };

  const handleRemoveSizeFromEdit = (sz: number) => {
    if (editSizes.length <= 1) {
      showToast("Tasarımda en az 1 kumaş stoğu tanımlı olmalıdır.");
      return;
    }
    setEditSizes((prev) => prev.filter((s) => s !== sz));
  };

  const handleCustomSizeAdd = () => {
    const parsed = parseFloat(customSizeInput.replace(",", "."));
    if (isNaN(parsed) || parsed < 1 || parsed > 500) {
      showToast("Lütfen geçerli bir rulo adedi giriniz.");
      return;
    }
    handleAddSizeToEdit(parsed);
    setCustomSizeInput("");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const savedImages = editImages.length > 0 ? editImages : (editingProduct.images || ["/images/perde/tul-1.jpg"]);

    setProducts((prev) => {
      const updated = prev.map((item) => {
        if (item.id === editingProduct.id) {
          return {
            ...item,
            name: { tr: editNameTr, en: editNameEn || editNameTr },
            category: editCategory,
            price: Number(editPrice),
            heelHeight: editHeelHeight || "280 cm (Maks. 300 cm Boy)",
            material: { tr: editMaterialTr, en: editMaterialEn || editMaterialTr },
            description: { tr: editDescriptionTr, en: editDescriptionEn || editDescriptionTr },
            inStock: editInStock,
            sizes: [1],
            images: savedImages,
          };
        }
        return item;
      });
      localStorage.setItem("gokalp_perde_products", JSON.stringify(updated));
      return updated;
    });

    // Also persist fabric roll stock levels
    setStockLevels((prev) => {
      const currentProdStock = prev[editingProduct.id] || {};
      const updatedProdStock = { ...currentProdStock, ...editSizeStocks, 1: editSizeStocks[1] ?? 40 };
      const updated = {
        ...prev,
        [editingProduct.id]: updatedProdStock,
      };
      localStorage.setItem("gokalp_perde_stock_levels", JSON.stringify(updated));
      return updated;
    });

    const savedName = editNameTr;
    setEditingProduct(null);
    showToast(`"${savedName}" modeli ve atölye kumaş stoğu başarıyla güncellendi.`);
  };

  const handleAddSizeToNew = (sz: number) => {
    if (newSizes.includes(sz)) return;
    const nextSizes = [...newSizes, sz].sort((a, b) => a - b);
    setNewSizes(nextSizes);
    setNewSizeStocks((prev) => ({
      ...prev,
      [sz]: prev[sz] !== undefined ? prev[sz] : 40,
    }));
  };

  const handleRemoveSizeFromNew = (sz: number) => {
    if (newSizes.length <= 1) {
      showToast("Tasarımda en az 1 kumaş stoğu tanımlı olmalıdır.");
      return;
    }
    setNewSizes((prev) => prev.filter((s) => s !== sz));
  };

  const handleNewCustomSizeAdd = () => {
    const parsed = parseFloat(newCustomSizeInput.replace(",", "."));
    if (isNaN(parsed) || parsed < 1 || parsed > 500) {
      showToast("Lütfen geçerli bir rulo adedi giriniz.");
      return;
    }
    handleAddSizeToNew(parsed);
    setNewCustomSizeInput("");
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `gp-${Date.now()}`;
    const newProduct: Product = {
      id: newId,
      slug: (newNameEn || newName).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: { tr: newName, en: newNameEn || newName },
      subtitle: { tr: "Yeni Sezon Özel Ölçü Seri", en: "New Season Bespoke Atelier Edition" },
      category: newCategory,
      curtainType: 'tul',
      price: Number(newPrice),
      currency: "TL",
      images: newImages.length > 0 ? newImages : ["/images/perde/tul-1.jpg"],
      sizes: [1],
      colors: ["Kırık Beyaz", "Krem", "Açık Gri"],
      heelHeight: newHeel || "280 cm (Maks. 300 cm Boy)",
      material: { tr: newMaterial, en: newMaterialEn || newMaterial },
      description: {
        tr: newDescription || "Gökalp Perde atölyesinde özel ölçü dikilen yüksek kaliteli perde.",
        en: newDescriptionEn || newDescription || "Gokalp Perde bespoke atelier custom crafted curtain.",
      },
      features: {
        tr: ["Özel ölçü milimetrik dikim", "Korniş ruletleri takılı ve hazır", "Ütü istemez kumaş dokusu"],
        en: ["Precision bespoke tailoring", "Rail gliders attached", "Easy-care non-iron fabric"],
      },
      inStock: true,
      isNew: true,
    };

    setProducts((prev) => {
      const updated = [newProduct, ...prev];
      localStorage.setItem("gokalp_perde_products", JSON.stringify(updated));
      return updated;
    });

    setStockLevels((prev) => {
      const updated = {
        ...prev,
        [newId]: { 1: newSizeStocks[1] ?? 40 },
      };
      localStorage.setItem("gokalp_perde_stock_levels", JSON.stringify(updated));
      return updated;
    });

    setShowAddModal(false);
    setNewName("");
    setNewNameEn("");
    setNewDescription("");
    setNewDescriptionEn("");
    setNewLangTab("tr");
    setNewSizes([1]);
    setNewSizeStocks({ 1: 40 });
    setNewImages(["/images/perde/tul-1.jpg"]);
    setNewProductImageUrl("");
    showToast(`"${newName}" perde modeli kataloğa başarıyla eklendi.`);
  };

  // Prevent hydration flash
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center text-slate-500">
        <div className="w-8 h-8 border-3 border-luxury-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // --- LUXURY LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col justify-center items-center p-6 text-slate-900">
        <div className="max-w-md w-full bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="text-center mb-8">
            <span className="text-[10px] tracking-[0.3em] uppercase text-emerald-700 font-bold block mb-2">
              Atölye Yönetim Portalı
            </span>
            <h2 className="font-serif text-2xl tracking-widest text-slate-900 font-bold">
              GÖKALP PERDE
            </h2>
            <span className="text-xs text-slate-500 block mt-1">
              Özel Ölçü & Sipariş Yönetim Paneli
            </span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-slate-600 mb-1.5 font-medium">
                Yönetici Kullanıcı Adı
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-slate-600 mb-1.5 font-medium">
                Şifre
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                required
              />
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-slate-900 hover:bg-black text-white font-semibold uppercase tracking-widest text-xs rounded-xl transition duration-200 shadow-md mt-2"
            >
              Giriş Yap
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Mağazaya Geri Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl font-medium text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-30 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="group flex flex-col">
              <span className="font-serif text-xl tracking-[0.2em] text-slate-900 uppercase group-hover:text-emerald-700 transition font-bold">
                GÖKALP PERDE
              </span>
              <span className="text-[9px] tracking-[0.25em] uppercase text-emerald-800 font-semibold">
                Özel Ölçü Atölye & Yönetim Paneli
              </span>
            </Link>
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-widest bg-emerald-50 text-emerald-800 border border-emerald-200">
              Atölye V2.0
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/siparis-takip"
              target="_blank"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full hover:bg-slate-100 transition"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-600" /> Müşteri Kargo Portalı
            </Link>

            <Link
              href="/"
              target="_blank"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full hover:bg-slate-100 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Canlı Mağaza
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-600 hover:text-rose-700 border border-rose-200 rounded-full hover:bg-rose-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Çıkış
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 border-t border-slate-200/80">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "orders"
                ? "bg-slate-900 text-white font-semibold shadow-md border-b-2 border-emerald-500"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sipariş Yönetimi ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "analytics"
                ? "bg-slate-900 text-white font-semibold shadow-md border-b-2 border-emerald-500"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Satış & Ciro Analitiği</span>
          </button>

          <button
            onClick={() => setActiveTab("inventory")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "inventory"
                ? "bg-slate-900 text-white font-semibold shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Stok & Envanter</span>
          </button>

          <button
            onClick={() => setActiveTab("customers")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "customers"
                ? "bg-slate-900 text-white font-semibold shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Müşteriler & CRM ({customersList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "categories"
                ? "bg-slate-900 text-white font-semibold shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Tag className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Kategoriler ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("abandoned_carts")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "abandoned_carts"
                ? "bg-slate-900 text-white font-semibold shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Terk Edilmiş Sepetler ({abandonedCarts.filter((c) => !c.recovered).length})</span>
          </button>

          <button
            onClick={() => setActiveTab("returns")}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-lg transition whitespace-nowrap ${
              activeTab === "returns"
                ? "bg-slate-900 text-white font-semibold shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 text-luxury-gold" />
            <span>İade & Değişim ({returnRequests.filter((r) => r.status === "pending").length})</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full space-y-8">
        {/* =========================================================================
            TAB 1: SATIŞ & CİRO ANALİTİĞİ & KAPSAMLI SATIŞ LİSTESİ
           ========================================================================= */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Analytics Header Toolbar with Sample Data Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-luxury-gold" />
                  <h3 className="font-serif text-lg text-slate-900 font-medium">Satış, Ciro & KPI Analitiği</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20">
                    Atelier 2025–2026 Sezonu
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Atelier koleksiyonunun tüm ciro, sepet ortalaması (AOV), sipariş ve teslimat metrikleri.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (resetToYearlyDemoOrders) {
                      resetToYearlyDemoOrders();
                      showToast("2 Yıllık örnek satış verileri başarıyla yenilendi (330+ sipariş).");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-medium transition shadow-sm"
                  title="2 Senelik (2025 - 2026) örnek sipariş ve ciro verilerini yeniden yükle"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Demo Veriyi Yenile (2 Yıl)</span>
                </button>
              </div>
            </div>

            {/* KPI METRIC CARDS WITH INTEGRATED DATE & QUICK RANGE SELECTOR */}
            <div className="bg-slate-50/80 border border-slate-200/90 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <h3 className="font-serif text-lg text-slate-900 font-semibold">
                      Performans & Finansal Metrikler
                    </h3>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                      {periodAnalytics.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {periodAnalytics.subtitle} — Kartlardaki tüm ciro, sepet ve adet rakamları seçilen döneme göre anlık hesaplanır.
                  </p>
                </div>

                {/* Quick Range Filter Pills + Custom Range */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-xs text-xs">
                    <button
                      onClick={() => handleSetPeriod("7d")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "7d"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Son 7 Gün
                    </button>
                    <button
                      onClick={() => handleSetPeriod("30d")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "30d"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Son 30 Gün
                    </button>
                    <button
                      onClick={() => handleSetPeriod("3m")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "3m"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Son 3 Ay
                    </button>
                    <button
                      onClick={() => handleSetPeriod("6m")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "6m"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Son 6 Ay
                    </button>
                    <button
                      onClick={() => handleSetPeriod("1y")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "1y"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Son 1 Yıl
                    </button>
                    <button
                      onClick={() => handleSetPeriod("last_year")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium ${
                        analyticsRange === "last_year"
                          ? "bg-slate-900 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Geçen Sene
                    </button>
                    <button
                      onClick={() => handleSetPeriod("custom")}
                      className={`px-3 py-1.5 rounded-xl transition text-xs font-medium flex items-center gap-1.5 ${
                        analyticsRange === "custom"
                          ? "bg-luxury-gold text-slate-900 font-bold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Tarih Aralığı</span>
                    </button>
                  </div>

                  {/* Custom Date Range Picker */}
                  {analyticsRange === "custom" && (
                    <div className="flex items-center gap-2 bg-white border border-luxury-gold px-3.5 py-1.5 rounded-2xl shadow-xs text-xs animate-in fade-in duration-200">
                      <span className="text-[11px] text-slate-500 font-medium">Başlangıç:</span>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 font-mono focus:outline-none focus:border-luxury-gold"
                      />
                      <span className="text-slate-400 font-bold">—</span>
                      <span className="text-[11px] text-slate-500 font-medium">Bitiş:</span>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 font-mono focus:outline-none focus:border-luxury-gold"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* 4 KPI Cards (Matching user's screenshot layout exactly) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. TOPLAM NET CİRO */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-luxury-gold/50 transition duration-200">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs uppercase tracking-wider font-medium">Toplam Net Ciro</span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      ₺
                    </div>
                  </div>
                  <div className="text-2xl font-serif text-slate-900 font-medium">
                    {formatPrice(periodAnalytics.totalRevenue)}
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block font-medium">
                      İptaller hariç ({periodAnalytics.orderCount} Sipariş)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Tüm: {formatPrice(analytics.totalRevenue)}
                    </span>
                  </div>
                </div>

                {/* 2. ORTALAMA SEPET (AOV) */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-luxury-gold/50 transition duration-200">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs uppercase tracking-wider font-medium">Ortalama Sepet (AOV)</span>
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-luxury-gold flex items-center justify-center font-bold">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-serif text-slate-900 font-medium">
                    {formatPrice(periodAnalytics.averageOrderValue)}
                  </div>
                  <span className="text-[11px] text-slate-500 block">
                    Sipariş başına ortalama harcama
                  </span>
                </div>

                {/* 3. TAMAMLANAN SİPARİŞLER */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-luxury-gold/50 transition duration-200">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs uppercase tracking-wider font-medium">Tamamlanan Siparişler</span>
                    <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-serif text-slate-900 font-medium">
                    {periodAnalytics.orderCount}
                  </div>
                  <span className="text-[11px] text-slate-500 block">
                    {periodAnalytics.deliveredCount} Teslim • {periodAnalytics.shippedCount} Kargoda
                  </span>
                </div>

                {/* 4. SATILAN PERDE */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-luxury-gold/50 transition duration-200">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs uppercase tracking-wider font-medium">Satılan Perde</span>
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                      <Package className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-serif text-slate-900 font-medium">
                    {periodAnalytics.totalUnitsSold} <span className="text-sm font-sans font-normal text-slate-500">Adet Perde</span>
                  </div>
                  <span className="text-[11px] text-slate-500 block">
                    {periodTopProducts.filter((p) => p.quantitySold > 0).length} model satış gördü ({products.filter((p) => p.inStock).length} model aktif)
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Charts: Dynamic Bar Chart & Best Sellers */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Dynamic Period Bar Chart */}
              <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-luxury-gold" />
                      <h3 className="font-serif text-lg text-slate-900 font-medium">
                        {periodAnalytics.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {periodAnalytics.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-xl bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20 self-start sm:self-auto">
                    {periodAnalytics.orderCount} Sipariş • {formatPrice(periodAnalytics.totalRevenue)}
                  </span>
                </div>

                <div className="h-64 flex items-end gap-1.5 sm:gap-2.5 pt-8 pb-2 border-b border-slate-100 overflow-x-auto">
                  {periodAnalytics.chartBars.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      Bu tarih aralığında sipariş kaydı bulunmamaktadır.
                    </div>
                  ) : (
                    periodAnalytics.chartBars.map((bar, idx) => {
                      const maxBarRev = Math.max(...periodAnalytics.chartBars.map((m) => m.revenue), 1);
                      const heightPercent = bar.revenue > 0 ? Math.max(Math.round((bar.revenue / maxBarRev) * 100), 10) : 4;

                      return (
                        <div key={idx} className="flex-1 min-w-[32px] sm:min-w-[40px] flex flex-col items-center h-full justify-end group">
                          <div className="text-[9px] text-slate-700 opacity-0 group-hover:opacity-100 transition mb-1 font-mono font-bold whitespace-nowrap">
                            {formatPrice(bar.revenue)}
                          </div>
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-t transition duration-200 relative cursor-pointer ${
                              bar.revenue > 0
                                ? "bg-slate-900 group-hover:bg-luxury-gold"
                                : "bg-slate-200"
                            }`}
                            title={`${bar.label} (${bar.subLabel || ""}): ${formatPrice(bar.revenue)} — ${bar.orderCount} sipariş`}
                          >
                            {bar.orderCount > 0 && (
                              <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-slate-700 bg-slate-100 px-1 rounded shadow-xs whitespace-nowrap">
                                {bar.orderCount}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-600 mt-2 truncate w-full text-center font-medium">
                            {bar.label}
                          </span>
                          {bar.subLabel && (
                            <span className="text-[8px] text-slate-400 -mt-0.5 truncate w-full text-center">
                              {bar.subLabel}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 pt-1 gap-2">
                  <span>* Sütunlar ciro hacmini, üzerindeki etiketler sipariş adetlerini temsil eder.</span>
                  <div className="flex items-center gap-3 font-medium">
                    <span>Satılan: <b className="text-slate-800">{periodAnalytics.totalUnitsSold} Adet Perde</b></span>
                    <span>Ort. Sepet: <b className="text-slate-800">{formatPrice(periodAnalytics.averageOrderValue)}</b></span>
                    <span className="text-slate-800 font-bold">Toplam Ciro: {formatPrice(periodAnalytics.totalRevenue)}</span>
                  </div>
                </div>
              </div>

              {/* Right: Best Selling Designs (for active period) */}
              <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6 shadow-sm">
                <div>
                  <h3 className="font-serif text-lg text-slate-900 font-medium">En Çok Satan Tasarımlar</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Seçili dönemdeki ciro ve adet payına göre sıralama</p>
                </div>

                <div className="space-y-4">
                  {periodTopProducts.slice(0, 5).map((item, idx) => {
                    const revPct =
                      periodAnalytics.totalRevenue > 0
                        ? Math.round((item.revenue / periodAnalytics.totalRevenue) * 100)
                        : 0;
                    const unitsPct =
                      periodAnalytics.totalUnitsSold > 0
                        ? Math.round((item.quantitySold / periodAnalytics.totalUnitsSold) * 100)
                        : 0;

                    return (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-900 truncate max-w-[180px]">
                            {item.product.name.tr}
                          </span>
                          <span className="text-luxury-gold font-mono font-semibold">
                            {formatPrice(item.revenue)}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div
                            style={{ width: `${Math.min(Math.max(revPct * 3.5, 10), 100)}%` }}
                            className="h-full bg-gradient-to-r from-luxury-gold/80 to-luxury-gold rounded-full transition-all duration-500"
                          />
                        </div>

                        <div className="flex justify-between text-[10px] text-slate-500">
                          <span>{item.quantitySold} adet satıldı (%{unitsPct} sipariş payı)</span>
                          <span className="font-semibold text-luxury-gold">%{revPct} Ciro Payı</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* TASK 4: TASARIM BAZLI SATIŞ PERFORMANSI VE KAPSAMLI SATIŞ LİSTESİ */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <Table className="w-5 h-5 text-luxury-gold" />
                    <h3 className="font-serif text-lg text-slate-900 font-semibold">
                      Tasarım Bazlı Satış Performansı & Kapsamlı Satış Listesi
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tüm atelier modellerinin seçilen dönemdeki (<b className="text-slate-700">{periodAnalytics.title}</b> — <span className="text-luxury-gold font-semibold">{periodAnalytics.orderCount} Sipariş</span>) satış adedi, cirosu ve performansı.
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Category Filter */}
                  <select
                    value={salesCategoryFilter}
                    onChange={(e) => setSalesCategoryFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:border-luxury-gold"
                  >
                    <option value="all">Tüm Kategoriler</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name.tr}
                      </option>
                    ))}
                  </select>

                  {/* Period Filter */}
                  <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                    <button
                      onClick={() => handleSetPeriod("7d")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "7d"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Son 7 Gün
                    </button>
                    <button
                      onClick={() => handleSetPeriod("30d")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "30d"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Son 30 Gün
                    </button>
                    <button
                      onClick={() => handleSetPeriod("3m")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "3m"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Son 3 Ay
                    </button>
                    <button
                      onClick={() => handleSetPeriod("6m")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "6m"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Son 6 Ay
                    </button>
                    <button
                      onClick={() => handleSetPeriod("1y")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "1y"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Son 1 Yıl
                    </button>
                    <button
                      onClick={() => handleSetPeriod("last_year")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium ${
                        salesTimeFilter === "last_year"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Geçen Sene
                    </button>
                    <button
                      onClick={() => handleSetPeriod("custom")}
                      className={`px-2 py-1 rounded-lg transition text-[11px] font-medium flex items-center gap-1 ${
                        salesTimeFilter === "custom"
                          ? "bg-white text-slate-900 shadow-sm font-semibold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Calendar className="w-3 h-3 text-luxury-gold" />
                      <span>Özel Tarih</span>
                    </button>
                  </div>

                  {salesTimeFilter === "custom" && (
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl text-xs">
                      <span className="text-[11px] text-slate-500 font-medium">Başlangıç:</span>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800 focus:outline-none focus:border-luxury-gold"
                      />
                      <span className="text-[11px] text-slate-400 font-bold">—</span>
                      <span className="text-[11px] text-slate-500 font-medium">Bitiş:</span>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800 focus:outline-none focus:border-luxury-gold"
                      />
                    </div>
                  )}

                  {/* Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Model ara..."
                      value={salesSearchQuery}
                      onChange={(e) => setSalesSearchQuery(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-luxury-gold"
                    />
                  </div>
                </div>
              </div>

              {/* Comprehensive Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Sıra</th>
                      <th className="py-3 px-4">Perde Modeli</th>
                      <th className="py-3 px-4">Kategori</th>
                      <th className="py-3 px-4">Satılan Miktar</th>
                      <th className="py-3 px-4">Dönem Cirosu</th>
                      <th className="py-3 px-4">Ort. Satış Fiyatı</th>
                      <th className="py-3 px-4">Kalan Stok</th>
                      <th className="py-3 px-4 text-right">Satış Durumu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {comprehensiveSalesList.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-400">
                          Seçilen filtrelere uygun perde modeli bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      comprehensiveSalesList.map((row, index) => {
                        const isCritical = row.totalStock < 5;

                        return (
                          <tr key={row.product.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3.5 px-4 font-mono font-semibold text-slate-400">
                              #{index + 1}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                  <Image
                                    src={row.product.images[0] || "/images/perde/tul-1.jpg"}
                                    alt={row.product.name.tr}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-900 block">
                                    {row.product.name.tr}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block">
                                    {row.product.curtainType ? `Tür: ${row.product.curtainType.toUpperCase()}` : "Özel Ölçü Atölye"}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200/60">
                                {row.product.category}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold text-slate-900 font-mono text-sm block">
                                {row.qtySold} <span className="text-xs font-normal text-slate-500">Adet</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold font-mono text-luxury-gold text-sm block">
                                {formatPrice(row.revenue)}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 font-mono">
                              {formatPrice(row.avgPrice)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono inline-flex items-center gap-1 border ${
                                  isCritical
                                    ? "bg-rose-50 text-rose-700 border-rose-200"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                }`}
                              >
                                {isCritical && <AlertTriangle className="w-3 h-3" />}
                                {row.totalStock} Top Kumaş
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                                  row.inStock
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : "bg-rose-50 border-rose-200 text-rose-800"
                                }`}
                              >
                                {row.inStock ? "Satışta Aktif" : "Satışa Kapalı"}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: SİPARİŞ YÖNETİMİ & KARGO İŞLEMLERİ
           ========================================================================= */}
        {activeTab === "orders" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* TASK 2: HIZLI / TOPLU KARGO GİRİŞİ KARTI */}
            <div className="bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-luxury-gold flex items-center justify-center font-bold border border-amber-200/60">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base text-slate-900 font-semibold">
                      Hızlı Kargo Girişi & Takip No Atama
                    </h3>
                    <p className="text-xs text-slate-500">
                      Sipariş seçin, kargo firması ve takip numarasını girip anında kargoya verin.
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex text-[11px] text-slate-400">
                  Otomatik &apos;Kargolandı&apos; statüsü atanır
                </span>
              </div>

              <form onSubmit={handleQuickShippingSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                {/* Select Order */}
                <div className="sm:col-span-5">
                  <label className="block text-slate-600 font-semibold mb-1">
                    Sipariş Seçimi *
                  </label>
                  <select
                    required
                    value={quickOrderSelect}
                    onChange={(e) => setQuickOrderSelect(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold"
                  >
                    <option value="">Kargolanacak siparişi seçiniz...</option>
                    {orders
                      .filter((o) => o.status !== "delivered" && o.status !== "cancelled")
                      .map((o) => (
                        <option key={o.id} value={o.id}>
                          #{o.id} • {o.customerName} ({o.city}) • {o.status === "shipped" ? "Kargoda" : "Hazırlanıyor"}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Carrier */}
                <div className="sm:col-span-3">
                  <label className="block text-slate-600 font-semibold mb-1">
                    Kargo Firması *
                  </label>
                  <select
                    value={quickCarrier}
                    onChange={(e) => setQuickCarrier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold"
                  >
                    {CARRIERS_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tracking No */}
                <div className="sm:col-span-3">
                  <label className="block text-slate-600 font-semibold mb-1">
                    Takip Numarası *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: YK98214489"
                    value={quickTrackingNo}
                    onChange={(e) => setQuickTrackingNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-luxury-gold"
                  />
                </div>

                {/* Submit Button */}
                <div className="sm:col-span-1 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-900 hover:bg-black text-white font-semibold text-xs rounded-xl transition duration-200 flex items-center justify-center gap-1 shadow-sm"
                    title="Kargoya Ver"
                  >
                    <Send className="w-3.5 h-3.5 text-luxury-gold" />
                  </button>
                </div>
              </form>
            </div>

            {/* Top Toolbar: Search, Status Filters, Date Range & Export */}
            <div className="bg-white border border-slate-200/90 p-4 rounded-2xl shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Sipariş no, kargo takip no, müşteri veya şehir ara..."
                    value={orderSearchQuery}
                    onChange={(e) => {
                      setOrderSearchQuery(e.target.value);
                      setOrdersPage(1);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                  />
                </div>

                {/* Status Filters & Export */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                    {["all", "pending", "processing", "shipped", "delivered"].map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          setOrderStatusFilter(st);
                          setOrdersPage(1);
                        }}
                        className={`px-3 py-1 rounded-lg capitalize transition text-[11px] ${
                          orderStatusFilter === st
                            ? "bg-white text-slate-900 font-semibold shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {st === "all"
                          ? "Tümü"
                          : st === "pending"
                          ? "Bekleyen"
                          : st === "processing"
                          ? "Hazırlanan"
                          : st === "shipped"
                          ? "Kargolanan"
                          : "Teslim"}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={exportOrdersCSV}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-medium transition shadow-sm"
                    title={`Filtrelenen ${filteredOrders.length} siparişi CSV formatında indir`}
                  >
                    <Download className="w-3.5 h-3.5 text-luxury-gold" />
                    <span>CSV İndir ({filteredOrders.length})</span>
                  </button>
                </div>
              </div>

              {/* Date Range & Quick Periods Filter Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-luxury-gold" />
                    Tarih Filtresi:
                  </span>

                  <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                    {[
                      { key: "all", label: "Tümü" },
                      { key: "7d", label: "Son 7 Gün" },
                      { key: "30d", label: "Son 30 Gün" },
                      { key: "3m", label: "Son 3 Ay" },
                      { key: "6m", label: "Son 6 Ay" },
                      { key: "1y", label: "Son 1 Yıl" },
                      { key: "last_year", label: "Geçen Sene" },
                      { key: "custom", label: "Özel Tarih" },
                    ].map((btn) => (
                      <button
                        key={btn.key}
                        onClick={() => {
                          setOrderTimeFilter(btn.key as any);
                          setOrdersPage(1);
                        }}
                        className={`px-2.5 py-1 rounded-lg transition text-[11px] font-medium ${
                          orderTimeFilter === btn.key
                            ? "bg-white text-slate-900 shadow-sm font-semibold"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  {orderTimeFilter === "custom" && (
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl text-xs">
                      <span className="text-[11px] text-slate-500 font-medium">Başlangıç:</span>
                      <input
                        type="date"
                        value={orderCustomStartDate}
                        onChange={(e) => {
                          setOrderCustomStartDate(e.target.value);
                          setOrdersPage(1);
                        }}
                        className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800 focus:outline-none focus:border-luxury-gold"
                      />
                      <span className="text-slate-400 font-bold">—</span>
                      <span className="text-[11px] text-slate-500 font-medium">Bitiş:</span>
                      <input
                        type="date"
                        value={orderCustomEndDate}
                        onChange={(e) => {
                          setOrderCustomEndDate(e.target.value);
                          setOrdersPage(1);
                        }}
                        className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs text-slate-800 focus:outline-none focus:border-luxury-gold"
                      />
                    </div>
                  )}
                </div>

                {/* Filter Summary Count */}
                <div className="text-xs text-slate-500">
                  Filtrelenen: <b className="text-slate-900">{filteredOrders.length}</b> sipariş
                  {filteredOrders.length > 0 && (
                    <span className="ml-2 text-slate-400">
                      (Net: {formatPrice(filteredOrders.reduce((sum, o) => sum + (o.status !== "cancelled" ? o.total : 0), 0))})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Orders Table Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                    <tr>
                      <th className="py-4 px-5">Sipariş No</th>
                      <th className="py-4 px-5">Müşteri & Adres</th>
                      <th className="py-4 px-5">Perde & Özel Ölçü (En × Boy • Pile)</th>
                      <th className="py-4 px-5">Ödeme & Tutar</th>
                      <th className="py-4 px-5">Kargo Takibi</th>
                      <th className="py-4 px-5">Durum</th>
                      <th className="py-4 px-5 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          Aramanıza veya seçilen tarih aralığına uygun sipariş bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      paginatedOrders.map((order) => {
                        const cleanPhone = order.phone.replace(/\D/g, "");
                        const waShippedMsg = getWhatsAppTrackingMsg(order);

                        return (
                          <tr key={order.id} className="hover:bg-slate-50/80 transition group/row">
                            {/* Order ID & Date */}
                            <td
                              onClick={() => setSelectedOrderDetail(order)}
                              className="py-4 px-5 cursor-pointer group/cell"
                              title="Tıkla: Atölye Kesim & Sipariş Detayını Aç"
                            >
                              <span className="font-mono text-emerald-700 font-bold block group-hover/cell:underline">
                                #{order.id}
                              </span>
                              <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Calendar className="w-3 h-3" />
                                {new Date(order.createdAt).toLocaleDateString("tr-TR", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </td>

                            {/* Customer Info */}
                            <td className="py-4 px-5">
                              <span className="font-semibold text-slate-900 block">
                                {order.customerName}
                              </span>
                              <span className="text-[11px] text-slate-500 font-mono block">
                                {order.phone}
                              </span>
                              <span className="text-[10px] text-slate-400 block truncate max-w-[160px]">
                                {order.city}
                              </span>
                            </td>

                            {/* Items (Curtain Specifications) */}
                            <td
                              onClick={() => setSelectedOrderDetail(order)}
                              className="py-4 px-5 cursor-pointer hover:bg-emerald-50/50 transition rounded-xl"
                              title="Tıkla: Özel Ölçü & Atölye Kesim Detayını Gör"
                            >
                              {order.items.map((it, i) => {
                                const width = it.curtainConfig?.width || 240;
                                const height = it.curtainConfig?.height || 260;
                                const pleatInfo = getPleatDetails(it.curtainConfig?.pleat);

                                return (
                                  <div key={i} className="mb-2 last:mb-0 border-b border-slate-100 last:border-b-0 pb-1.5 last:pb-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-slate-900 font-semibold block text-xs hover:text-emerald-700 transition">
                                        {it.product.name.tr}
                                      </span>
                                      {it.curtainConfig?.curtainType && (
                                        <span className="text-[9px] uppercase px-1 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                                          {it.curtainConfig.curtainType}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px]">
                                      <span className="font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                        📏 {width} × {height} cm
                                      </span>
                                      <span className="text-slate-600 text-[10px] bg-slate-100 px-1 py-0.5 rounded font-medium">
                                        Pile: <strong>{pleatInfo.label}</strong>
                                      </span>
                                      {it.color && (
                                        <span className="text-slate-500 text-[10px]">• {it.color}</span>
                                      )}
                                      <span className="text-slate-600 font-mono text-[10px] font-semibold">
                                        • {it.quantity} Adet
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                              <span className="text-[10px] text-emerald-600 font-semibold block mt-1 hover:underline">
                                🔍 Atölye Kesim Fişini Aç →
                              </span>
                            </td>

                            {/* Payment & Total */}
                            <td className="py-4 px-5">
                              <span className="font-bold text-slate-900 font-mono block">
                                {formatPrice(order.total)}
                              </span>
                              <span className="text-[10px] text-slate-400 uppercase tracking-wider block mt-0.5">
                                {order.paymentMethod === "credit_card"
                                  ? "Kredi Kartı"
                                  : order.paymentMethod === "bank_transfer"
                                  ? "Havale / EFT"
                                  : "WhatsApp"}
                              </span>
                            </td>

                            {/* Kargo Bilgisi */}
                            <td className="py-4 px-5">
                              {order.trackingNumber ? (
                                <div className="space-y-1">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                                    <Truck className="w-3 h-3" /> {order.trackingCarrier}
                                  </span>
                                  <span className="font-mono text-[11px] text-slate-700 block font-semibold">
                                    {order.trackingNumber}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  Kargo girilmedi
                                </span>
                              )}
                            </td>

                            {/* Status Selector */}
                            <td className="py-4 px-5">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleStatusChange(order.id, e.target.value as Order["status"])
                                }
                                className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border focus:outline-none transition ${
                                  order.status === "delivered"
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                    : order.status === "shipped"
                                    ? "bg-sky-50 border-sky-200 text-sky-700"
                                    : order.status === "processing"
                                    ? "bg-amber-50 border-amber-200 text-amber-700"
                                    : "bg-slate-100 border-slate-200 text-slate-700"
                                }`}
                              >
                                <option value="pending">Beklemede</option>
                                <option value="processing">Hazırlanıyor</option>
                                <option value="shipped">Kargolandı</option>
                                <option value="delivered">Teslim Edildi</option>
                                <option value="cancelled">İptal Edildi</option>
                              </select>

                              {order.status === "shipped" && (
                                <button
                                  onClick={() => handleQuickDeliver(order.id)}
                                  className="text-[10px] text-emerald-700 hover:text-emerald-900 block mt-1 underline font-medium"
                                  title="Tek tıkla teslim edildi yap"
                                >
                                  ✓ Teslim Edildi Yap
                                </button>
                              )}
                            </td>

                            {/* Row Actions */}
                            <td className="py-4 px-5 text-right space-y-1.5">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Detay Popup Açma Butonu */}
                                <button
                                  onClick={() => setSelectedOrderDetail(order)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition shadow-xs"
                                  title="Özel Ölçü ve Atölye Kesim Detaylarını Aç"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Ölçü Detayı</span>
                                </button>

                                {/* Kargo Girişi Butonu */}
                                <button
                                  onClick={() => handleOpenShippingModal(order)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[11px] font-medium transition"
                                  title="Kargo takip numarası gir veya düzenle"
                                >
                                  <Truck className="w-3.5 h-3.5 text-luxury-gold" />
                                  <span>{order.trackingNumber ? "Kargo" : "Kargo Girişi"}</span>
                                </button>

                                {/* WhatsApp ile Kargo Takip Linki Gönder */}
                                <a
                                  href={`https://wa.me/${cleanPhone}?text=${waShippedMsg}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-medium transition"
                                  title="WhatsApp ile Müşteriye Kargo Takip Linki Gönder"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Takip</span>
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* High-Performance Pagination Bar (Solves DOM lag for 10k+ sales) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-t border-slate-200 text-xs">
                {/* Left: Range and Totals Info */}
                <div className="text-slate-500">
                  Toplam <b className="text-slate-800">{filteredOrders.length}</b> siparişten{" "}
                  <b className="text-slate-800">
                    {filteredOrders.length === 0 ? 0 : (safeOrdersPage - 1) * ordersPerPage + 1}
                  </b>{" "}
                  -{" "}
                  <b className="text-slate-800">
                    {Math.min(safeOrdersPage * ordersPerPage, filteredOrders.length)}
                  </b>{" "}
                  arası gösteriliyor (Sayfa {safeOrdersPage} / {totalOrdersPages})
                </div>

                {/* Right: Per-Page Selector & Page Navigation Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <span className="text-[11px] font-medium">Sayfa Başına:</span>
                    <select
                      value={ordersPerPage}
                      onChange={(e) => {
                        setOrdersPerPage(Number(e.target.value));
                        setOrdersPage(1);
                      }}
                      className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 font-medium focus:outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value={15}>15</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setOrdersPage(1)}
                      disabled={safeOrdersPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="İlk Sayfa"
                    >
                      <ChevronsLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                      disabled={safeOrdersPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Önceki Sayfa"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Windowed Page Number Pills */}
                    {Array.from({ length: totalOrdersPages }, (_, i) => i + 1)
                      .filter((p) => {
                        if (totalOrdersPages <= 7) return true;
                        if (p === 1 || p === totalOrdersPages) return true;
                        return Math.abs(p - safeOrdersPage) <= 1;
                      })
                      .map((pageNum, idx, arr) => {
                        const prev = arr[idx - 1];
                        const showEllipsis = prev && pageNum - prev > 1;

                        return (
                          <React.Fragment key={pageNum}>
                            {showEllipsis && <span className="px-1 text-slate-400">...</span>}
                            <button
                              onClick={() => setOrdersPage(pageNum)}
                              className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                safeOrdersPage === pageNum
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                              }`}
                            >
                              {pageNum}
                            </button>
                          </React.Fragment>
                        );
                      })}

                    <button
                      onClick={() => setOrdersPage((p) => Math.min(totalOrdersPages, p + 1))}
                      disabled={safeOrdersPage === totalOrdersPages}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Sonraki Sayfa"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setOrdersPage(totalOrdersPages)}
                      disabled={safeOrdersPage === totalOrdersPages}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Son Sayfa"
                    >
                      <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: STOK & ENVANTER (KART MATRİSİ & KOMPAKT TABLO GÖRÜNÜMÜ)
           ========================================================================= */}
        {activeTab === "inventory" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm">
              <div>
                <h3 className="font-serif text-lg text-slate-900 font-semibold">Atelier Kumaş Rulo Stoğu & Perde Ölçü Yönetimi</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Model bazlı kumaş rulo stoğunu (Top) ve metre tül kapasitesini yönetin. 5 topun altındaki kumaşlar kritik stok uyarısı verir.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* TASK 3: Görünüm Seçici (View Toggle) */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setInventoryViewMode("cards")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      inventoryViewMode === "cards"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-luxury-gold" />
                    <span>Kart Matrisi</span>
                  </button>
                  <button
                    onClick={() => setInventoryViewMode("table")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      inventoryViewMode === "table"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Table className="w-3.5 h-3.5 text-luxury-gold" />
                    <span>Kompakt Liste / Tablo</span>
                  </button>
                </div>

                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition shadow-sm"
                >
                  <Plus className="w-4 h-4 text-luxury-gold" />
                  <span>Yeni Perde Modeli Ekle</span>
                </button>
              </div>
            </div>

            {/* VIEW 1: Cards Matrix */}
            {inventoryViewMode === "cards" ? (
              <div className="grid grid-cols-1 gap-6">
                {products.map((prod) => {
                  const prodStock = stockLevels[prod.id] || { 1: 40 };
                  const totalProdStock = prodStock[1] !== undefined
                    ? prodStock[1]
                    : Object.values(prodStock).reduce((a, b) => a + b, 0) || 40;
                  const isCritical = totalProdStock < 5;

                  return (
                    <div
                      key={prod.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 transition hover:border-slate-300 shadow-sm space-y-5"
                    >
                      {/* Header Row: Product Info & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                            <Image
                              src={prod.images[0] || "/images/perde/tul-1.jpg"}
                              alt={prod.name.tr}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                                {prod.category}
                              </span>
                              {isCritical && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 animate-pulse">
                                  <AlertTriangle className="w-3 h-3" /> Kritik Kumaş Stoğu
                                </span>
                              )}
                            </div>
                            <h4 className="font-serif text-lg text-slate-900 font-medium mt-0.5">
                              {prod.name.tr}
                            </h4>
                            <span className="text-xs text-slate-500 font-mono">
                              Birim Fiyat: <strong className="text-slate-900">{formatPrice(prod.price)} / m</strong> • Atölye Stoğu: <strong className="text-emerald-800">{totalProdStock} Top Kumaş</strong> (~{totalProdStock * 30} m)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleStock(prod.id)}
                            className={`px-3 py-1.5 text-xs rounded-xl font-medium border transition ${
                              prod.inStock
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-rose-50 border-rose-200 text-rose-800"
                            }`}
                          >
                            {prod.inStock ? "Satışta (Aktif)" : "Satışa Kapalı"}
                          </button>

                          <button
                            onClick={() => handleStartEdit(prod)}
                            className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition shadow-xs"
                            title="Ürünü Düzenle"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Curtain Parameters & Stock Controls */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/70">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">
                            Kumaş Rulo Eni / Yükseklik Limiti
                          </span>
                          <span className="text-sm font-bold text-slate-900 block mt-1">
                            {prod.heelHeight || "280 cm (Maks. 300 cm Boy)"}
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5 block">Tavan yüksekliği sınırıdır; eksiz dikilir.</span>
                        </div>

                        <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/70">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">
                            Özel Ölçü Kapasitesi
                          </span>
                          <span className="text-sm font-bold text-slate-900 block mt-1 font-mono">
                            En: 100-500 cm • Boy: 150-300 cm
                          </span>
                          <span className="text-[10px] text-emerald-700 mt-0.5 block font-medium">Pile: Seyrek, Normal (1x2.5), Sık, Amerikan</span>
                        </div>

                        <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                          isCritical ? "bg-rose-50/60 border-rose-200" : "bg-emerald-50/40 border-emerald-200/80"
                        }`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">
                              Atölye Kumaş Stoğu
                            </span>
                            <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${
                              isCritical ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-800"
                            }`}>
                              ~{totalProdStock * 30} m Tül
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleStockChange(prod.id, 1, -1)}
                                className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 flex items-center justify-center text-sm font-bold shadow-2xs transition"
                              >
                                -
                              </button>
                              <span className="font-mono font-bold text-base px-2 text-slate-900 min-w-10 text-center">
                                {totalProdStock} <span className="text-xs font-normal text-slate-500 font-sans">Top</span>
                              </span>
                              <button
                                onClick={() => handleStockChange(prod.id, 1, 1)}
                                className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 flex items-center justify-center text-sm font-bold shadow-2xs transition"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleStockChange(prod.id, 1, 5)}
                                className="px-2 py-1 rounded-md text-[11px] font-mono font-semibold bg-white hover:bg-emerald-100 text-slate-700 border border-slate-200 shadow-2xs transition"
                                title="5 Top Ekle"
                              >
                                +5
                              </button>
                              <button
                                onClick={() => handleStockChange(prod.id, 1, 10)}
                                className="px-2 py-1 rounded-md text-[11px] font-mono font-semibold bg-white hover:bg-emerald-100 text-slate-700 border border-slate-200 shadow-2xs transition"
                                title="10 Top Ekle"
                              >
                                +10
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* VIEW 2: TASK 3 - Kompakt Tablo / Liste Görünümü */
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                      <tr>
                        <th className="py-4 px-4">Görsel</th>
                        <th className="py-4 px-4">Perde Modeli</th>
                        <th className="py-4 px-4">Kategori</th>
                        <th className="py-4 px-4">Birim Fiyat</th>
                        <th className="py-4 px-4">Kumaş Rulo Eni</th>
                        <th className="py-4 px-4">Ölçü Kapasitesi</th>
                        <th className="py-4 px-4">Desteklenen Pileler</th>
                        <th className="py-4 px-4 text-center">Atölye Stoğu (Top & Metre)</th>
                        <th className="py-4 px-4 text-center">Satış Durumu</th>
                        <th className="py-4 px-4 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((prod) => {
                        const prodStock = stockLevels[prod.id] || { 1: 40 };
                        const totalProdStock = prodStock[1] !== undefined
                          ? prodStock[1]
                          : Object.values(prodStock).reduce((a, b) => a + b, 0) || 40;
                        const isCritical = totalProdStock < 5;

                        return (
                          <tr key={prod.id} className="hover:bg-slate-50/80 transition">
                            {/* Visual */}
                            <td className="py-3 px-4">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                <Image
                                  src={prod.images[0] || "/images/perde/tul-1.jpg"}
                                  alt={prod.name.tr}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            </td>

                            {/* Name */}
                            <td className="py-3 px-4">
                              <span className="font-semibold text-slate-900 block">
                                {prod.name.tr}
                              </span>
                              <span className="text-[10px] text-slate-400 block">
                                {prod.subtitle?.tr || "Özel Ölçü Atelier Dikim"}
                              </span>
                            </td>

                            {/* Category */}
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                                {prod.category}
                              </span>
                            </td>

                            {/* Price */}
                            <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                              {formatPrice(prod.price)} / m
                            </td>

                            {/* Roll Width */}
                            <td className="py-3 px-4 text-slate-700 font-mono text-[11px]">
                              {prod.heelHeight || "280 cm (Maks 300)"}
                            </td>

                            {/* Measurement Range */}
                            <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                              En 100-500 cm • Boy 150-300 cm
                            </td>

                            {/* Pleats */}
                            <td className="py-3 px-4">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-medium">
                                Seyrek, Normal, Sık, Amerikan
                              </span>
                            </td>

                            {/* Fabric Stock (Top & Metre) with interactive counter */}
                            <td className="py-3 px-4 text-center">
                              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl border border-slate-200 bg-slate-50">
                                <button
                                  onClick={() => handleStockChange(prod.id, 1, -1)}
                                  className="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold shadow-2xs"
                                >
                                  -
                                </button>
                                <span className={`font-mono font-bold text-xs px-2 ${
                                  isCritical ? "text-rose-600 font-black" : "text-slate-900"
                                }`}>
                                  {totalProdStock} Top <span className="text-[10px] font-normal text-slate-400">(~{totalProdStock * 30}m)</span>
                                </span>
                                <button
                                  onClick={() => handleStockChange(prod.id, 1, 1)}
                                  className="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold shadow-2xs"
                                >
                                  +
                                </button>
                                <button
                                  onClick={() => handleStockChange(prod.id, 1, 5)}
                                  className="ml-1 px-1.5 py-0.5 rounded bg-white hover:bg-emerald-50 text-[10px] font-mono text-emerald-800 border border-slate-200 font-bold"
                                  title="5 Top Ekle"
                                >
                                  +5
                                </button>
                              </div>
                            </td>

                            {/* Status */}
                            <td className="py-3 px-4 text-center">
                              <button
                                onClick={() => handleToggleStock(prod.id)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition ${
                                  prod.inStock
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : "bg-rose-50 border-rose-200 text-rose-800"
                                }`}
                              >
                                {prod.inStock ? "Satışta" : "Kapalı"}
                              </button>
                            </td>

                            {/* Actions */}
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => handleStartEdit(prod)}
                                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition"
                                title="Düzenle"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: MÜŞTERİLER & DINAMIK RFM CRM
           ========================================================================= */}
        {activeTab === "customers" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* CRM Header Card */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 sm:p-6 rounded-2xl shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-luxury-gold border border-amber-200">
                    <Crown className="w-4 h-4" />
                  </span>
                  <h3 className="font-serif text-lg text-slate-900 font-bold">
                    Müşteri İlişkileri & RFM VIP Segmentasyonu
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  Teslim edilen siparişler üzerinden Recency (Yenilik), Frequency (Sıklık) ve Monetary (Ciro) metrikleriyle 1-5 puanlı 10 kademeli segmentasyon analizi
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  Toplam Portföy: <strong className="text-slate-900 font-semibold">{rfmCustomers.length} Müşteri</strong>
                </span>

                <button
                  onClick={() => {
                    const label =
                      selectedSegmentFilter === "all"
                        ? "Tum_Portfoy"
                        : RFM_SEGMENTS[selectedSegmentFilter as RFMSegmentKey]?.name || selectedSegmentFilter;
                    exportRFMCustomersToCSV(filteredRfmCustomers, label);
                  }}
                  disabled={filteredRfmCustomers.length === 0}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold transition shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Görüntülenen segment listesini Excel uyumlu CSV formatında indir"
                >
                  <Download className="w-3.5 h-3.5 text-luxury-gold" />
                  <span>Segmente Göre CSV İndir</span>
                </button>
              </div>
            </div>

            {/* Quick KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Toplam Portföy
                  </span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-slate-900">
                    {rfmCustomers.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Müşteri</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    VIP & Sadık Kitle
                  </span>
                  <Crown className="w-4 h-4 text-amber-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-amber-700">
                    {(segmentCounts.champions || 0) + (segmentCounts.loyal || 0)}
                  </span>
                  <span className="text-[11px] text-slate-500">Şampiyon & Sadık</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    İlgi / Risk Grubu
                  </span>
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-rose-600">
                    {(segmentCounts.need_attention || 0) + (segmentCounts.at_risk || 0) + (segmentCounts.cant_lose || 0)}
                  </span>
                  <span className="text-[11px] text-slate-500">Müdahale Gerekli</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Portföy Hacmi
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-lg font-bold text-slate-900 truncate">
                    {formatPrice(rfmCustomers.reduce((acc, c) => acc + c.monetary, 0))}
                  </span>
                </div>
              </div>
            </div>

            {/* Segment Filter Pills & Search */}
            <div className="space-y-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <span className="text-xs uppercase tracking-wider font-semibold text-slate-700">
                    Segment Filtresi
                  </span>

                  {/* Segment Tablosu Butonu */}
                  <button
                    onClick={() => setShowSegmentGuideModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold transition shadow-2xs ml-1"
                    title="10 Segmentin RFM skor kuralları, müşteri davranışları ve aksiyon stratejileri rehberini görüntüle"
                  >
                    <Info className="w-3.5 h-3.5 text-luxury-gold" />
                    <span>Segment Tablosu</span>
                  </button>
                </div>

                {/* Customer Search Input */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearchQuery}
                    onChange={(e) => {
                      setCustomerSearchQuery(e.target.value);
                      setCustomersPage(1);
                    }}
                    placeholder="İsim, telefon, e-posta veya şehir ara..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                  />
                  {customerSearchQuery && (
                    <button
                      onClick={() => {
                        setCustomerSearchQuery("");
                        setCustomersPage(1);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Pills Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
                <button
                  onClick={() => {
                    setSelectedSegmentFilter("all");
                    setCustomersPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    selectedSegmentFilter === "all"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <span>Tümü</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      selectedSegmentFilter === "all"
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-700"
                    }`}
                  >
                    {segmentCounts.all}
                  </span>
                </button>

                {(Object.keys(RFM_SEGMENTS) as RFMSegmentKey[]).map((key) => {
                  const seg = RFM_SEGMENTS[key];
                  const count = segmentCounts[key] || 0;
                  const isActive = selectedSegmentFilter === key;

                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSelectedSegmentFilter(key);
                        setCustomersPage(1);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                        isActive
                          ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                          : `bg-white hover:bg-slate-50 text-slate-700 border-slate-200`
                      }`}
                    >
                      <span>{seg.tag}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customers Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    <tr>
                      <th className="py-4 px-5">Müşteri</th>
                      <th className="py-4 px-5">İletişim & Lokasyon</th>
                      <th className="py-4 px-5">Segment</th>
                      <th className="py-4 px-5">Sipariş Sayısı</th>
                      <th className="py-4 px-5">Toplam Harcama</th>
                      <th className="py-4 px-5">Son Sipariş (R)</th>
                      <th className="py-4 px-5 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRfmCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="text-sm font-medium text-slate-600">
                            Bu segmentte veya arama kriterinde müşteri bulunamadı.
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Filtreleri sıfırlayarak tüm portföyü inceleyebilirsiniz.
                          </p>
                          <button
                            onClick={() => {
                              setSelectedSegmentFilter("all");
                              setCustomerSearchQuery("");
                              setCustomersPage(1);
                            }}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                          >
                            Tüm Portföyü Göster
                          </button>
                        </td>
                      </tr>
                    ) : (
                      paginatedCustomers.map((c) => {
                        const cleanPhone = c.cleanPhone || c.phone.replace(/\D/g, "");

                        return (
                          <tr key={cleanPhone} className="hover:bg-slate-50/70 transition">
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-900 flex items-center justify-center font-bold text-xs border border-amber-200 flex-shrink-0">
                                  {c.name.slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-900 block">{c.name}</span>
                                  <span className="text-[10px] text-slate-400 block">
                                    Son Teslimat: {new Date(c.lastOrderDate).toLocaleDateString("tr-TR")}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-5">
                              <span className="font-mono text-slate-700 block">{c.phone}</span>
                              <span className="text-[10px] text-slate-400 block truncate max-w-[180px]">
                                {c.city} • {c.email}
                              </span>
                            </td>

                            {/* Segment Badge */}
                            <td className="py-4 px-5">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border shadow-2xs ${c.segment.badgeClasses}`}
                                title={c.segment.description}
                              >
                                {c.segment.tag}
                              </span>
                            </td>

                            <td className="py-4 px-5 font-mono text-slate-700">
                              {c.frequency} Sipariş
                            </td>

                            <td className="py-4 px-5 font-bold font-mono text-slate-900">
                              {formatPrice(c.monetary)}
                            </td>

                            <td className="py-4 px-5 text-slate-600">
                              <span className="font-medium">{c.recencyDays} gün önce</span>
                            </td>

                            {/* Actions (WhatsApp removed from list as requested, accessible inside detail modal) */}
                            <td className="py-4 px-5 text-right">
                              <button
                                onClick={() => setSelectedCustomer(c)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-[11px] font-medium transition shadow-xs"
                                title="Müşteri RFM puan kartını ve sipariş geçmişini görüntüle"
                              >
                                <Eye className="w-3.5 h-3.5 text-luxury-gold" />
                                <span>Detay & Profil</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* High-Performance Customer Pagination Bar (Scales seamlessly for 2000+ clientele) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-t border-slate-200 text-xs">
                {/* Left: Range and Totals Info */}
                <div className="text-slate-500">
                  Toplam <b className="text-slate-800">{filteredRfmCustomers.length}</b> müşteriden{" "}
                  <b className="text-slate-800">
                    {filteredRfmCustomers.length === 0 ? 0 : (safeCustomerPage - 1) * customersPerPage + 1}
                  </b>{" "}
                  -{" "}
                  <b className="text-slate-800">
                    {Math.min(safeCustomerPage * customersPerPage, filteredRfmCustomers.length)}
                  </b>{" "}
                  arası gösteriliyor (Sayfa {safeCustomerPage} / {totalCustomerPages})
                </div>

                {/* Right: Per-Page Selector & Page Navigation Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <span className="text-[11px] font-medium">Sayfa Başı:</span>
                    <select
                      value={customersPerPage}
                      onChange={(e) => {
                        setCustomersPerPage(Number(e.target.value));
                        setCustomersPage(1);
                      }}
                      className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 font-medium focus:outline-none focus:border-luxury-gold cursor-pointer"
                    >
                      <option value={15}>15</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCustomersPage(1)}
                      disabled={safeCustomerPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="İlk Sayfa"
                    >
                      <ChevronsLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setCustomersPage((p) => Math.max(1, p - 1))}
                      disabled={safeCustomerPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Önceki Sayfa"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Windowed Page Number Pills */}
                    {Array.from({ length: totalCustomerPages }, (_, i) => i + 1)
                      .filter((p) => {
                        if (totalCustomerPages <= 7) return true;
                        if (p === 1 || p === totalCustomerPages) return true;
                        return Math.abs(p - safeCustomerPage) <= 1;
                      })
                      .map((pageNum, idx, arr) => {
                        const prev = arr[idx - 1];
                        const showEllipsis = prev && pageNum - prev > 1;

                        return (
                          <React.Fragment key={pageNum}>
                            {showEllipsis && <span className="px-1 text-slate-400">...</span>}
                            <button
                              onClick={() => setCustomersPage(pageNum)}
                              className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${
                                safeCustomerPage === pageNum
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                              }`}
                            >
                              {pageNum}
                            </button>
                          </React.Fragment>
                        );
                      })}

                    <button
                      onClick={() => setCustomersPage((p) => Math.min(totalCustomerPages, p + 1))}
                      disabled={safeCustomerPage === totalCustomerPages}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Sonraki Sayfa"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setCustomersPage(totalCustomerPages)}
                      disabled={safeCustomerPage === totalCustomerPages}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      title="Son Sayfa"
                    >
                      <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 5: KATEGORİLER
           ========================================================================= */}
        {activeTab === "categories" && <CategoryManager />}

        {/* =========================================================================
            TAB 6: TERK EDİLMİŞ SEPETLER (ABANDONED CARTS)
           ========================================================================= */}
        {activeTab === "abandoned_carts" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header Card */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 sm:p-6 rounded-2xl shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-luxury-gold border border-amber-200">
                    <ShoppingCart className="w-4 h-4" />
                  </span>
                  <h3 className="font-serif text-lg text-slate-900 font-bold">
                    Terk Edilmiş Sepetler & Kurtarma Operasyonları
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  Ödeme aşamasına gelip siparişi tamamlamayan müşteriler için otomatik indirim kuponlu WhatsApp concierge kurtarma sistemi
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  Toplam: <strong className="text-slate-900 font-semibold">{abandonedCarts.length} Sepet</strong>
                </span>

                <button
                  onClick={handleResetAbandonedCarts}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold transition shadow-xs"
                  title="Örnek sepet verilerini yeniden yükle"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Örnek Sepetleri Yenile</span>
                </button>
              </div>
            </div>

            {/* Quick KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Toplam Terk Edilen
                  </span>
                  <ShoppingCart className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-slate-900">
                    {abandonedCarts.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Sepet</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Kurtarma Bekleyen
                  </span>
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-amber-700">
                    {abandonedCarts.filter((c) => !c.recovered).length}
                  </span>
                  <span className="text-[11px] text-slate-500">Müdahale Gerekli</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Potansiyel Ciro
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-lg font-bold text-slate-900 truncate">
                    {formatPrice(abandonedCarts.reduce((acc, c) => acc + c.total, 0))}
                  </span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Kurtarılan Sepetler
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-emerald-700">
                    {abandonedCarts.filter((c) => c.recovered).length}
                  </span>
                  <span className="text-[11px] text-slate-500">İletişim Kuruldu</span>
                </div>
              </div>
            </div>

            {/* Filter Pills & Search */}
            <div className="space-y-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <span className="text-xs uppercase tracking-wider font-semibold text-slate-700">
                    Durum Filtresi
                  </span>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={abandonedSearchQuery}
                    onChange={(e) => setAbandonedSearchQuery(e.target.value)}
                    placeholder="Müşteri adı, telefon, şehir veya tasarım ara..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                  />
                  {abandonedSearchQuery && (
                    <button
                      onClick={() => setAbandonedSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Pills Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
                <button
                  onClick={() => setAbandonedStatusFilter("all")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    abandonedStatusFilter === "all"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <span>Tümü</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      abandonedStatusFilter === "all"
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-700"
                    }`}
                  >
                    {abandonedCarts.length}
                  </span>
                </button>

                <button
                  onClick={() => setAbandonedStatusFilter("pending")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    abandonedStatusFilter === "pending"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>Kurtarma Bekleyenler</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      abandonedStatusFilter === "pending"
                        ? "bg-white/20 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {abandonedCarts.filter((c) => !c.recovered).length}
                  </span>
                </button>

                <button
                  onClick={() => setAbandonedStatusFilter("recovered")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    abandonedStatusFilter === "recovered"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>Mesaj İletilenler</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      abandonedStatusFilter === "recovered"
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {abandonedCarts.filter((c) => c.recovered).length}
                  </span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    <tr>
                      <th className="py-4 px-5">Müşteri</th>
                      <th className="py-4 px-5">İletişim & Lokasyon</th>
                      <th className="py-4 px-5">Sepetteki Tasarımlar</th>
                      <th className="py-4 px-5">Sepet Tutarı</th>
                      <th className="py-4 px-5">Terk Edilme Zamanı</th>
                      <th className="py-4 px-5">Durum</th>
                      <th className="py-4 px-5 text-right">Kurtarma Aksiyonu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAbandonedCarts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="text-sm font-medium text-slate-600">
                            Bu filtreye uygun terk edilmiş sepet kaydı bulunamadı.
                          </p>
                          <button
                            onClick={() => {
                              setAbandonedStatusFilter("all");
                              setAbandonedSearchQuery("");
                            }}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                          >
                            Tüm Sepetleri Göster
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredAbandonedCarts.map((c) => {
                        const cleanPhone = c.phone.replace(/\D/g, "");
                        const waMsg = encodeURIComponent(
                          `Sayın ${c.customerName}, Gökalp Perde sepetinizdeki özel ölçü perdeniz sizi bekliyor! Size özel %10 indirim kuponunuz: WELCOME10 ile siparişinizi tamamlayabilirsiniz.`
                        );

                        return (
                          <tr key={c.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-4 px-5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-900 flex items-center justify-center font-bold text-xs border border-amber-200 flex-shrink-0">
                                  {c.customerName.slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-900 block">{c.customerName}</span>
                                  <span className="text-[10px] text-slate-400 font-mono block">
                                    ID: #{c.id}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-5">
                              <span className="font-mono text-slate-700 block">{c.phone}</span>
                              <span className="text-[10px] text-slate-400 block truncate max-w-[180px]">
                                {c.city} • {c.email}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              <div className="space-y-1.5">
                                {c.items.map((it, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                      <Image
                                        src={it.image || "/images/perde/tul-1.jpg"}
                                        alt={it.name}
                                        fill
                                        className="object-cover"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-slate-800 font-medium block truncate max-w-[160px]">
                                        {it.name}
                                      </span>
                                      <span className="text-[10px] text-slate-500 block">
                                        📏 240 × 260 cm • {it.color} • {it.quantity} Adet
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>

                            <td className="py-4 px-5 font-bold font-mono text-slate-900">
                              {formatPrice(c.total)}
                            </td>

                            <td className="py-4 px-5 text-slate-600">
                              <span className="block font-medium">
                                {new Date(c.abandonedAt).toLocaleDateString("tr-TR", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              {c.recovered ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                                  <Check className="w-3 h-3 text-emerald-600" /> Mesaj İletildi
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
                                  <Clock className="w-3 h-3 text-amber-600" /> Kurtarma Bekliyor
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-5 text-right">
                              <a
                                href={`https://wa.me/${cleanPhone}?text=${waMsg}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => handleMarkCartRecovered(c.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition shadow-xs ${
                                  c.recovered
                                    ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                }`}
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>{c.recovered ? "Tekrar Mesaj Gönder" : "WhatsApp ile Kurtar (%10)"}</span>
                              </a>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 7: İADE & DEĞİŞİM YÖNETİMİ (RMA REQUESTS)
           ========================================================================= */}
        {activeTab === "returns" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header Card */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200/90 p-5 sm:p-6 rounded-2xl shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-50 text-luxury-gold border border-amber-200">
                    <RotateCcw className="w-4 h-4" />
                  </span>
                  <h3 className="font-serif text-lg text-slate-900 font-bold">
                    Self-Servis İade & Ölçü Revizyon Yönetimi (RMA)
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  Sipariş takip portalı üzerinden müşterilerin oluşturduğu Yurtiçi Kargo anlaşmalı iade ve değişim talepleri
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  Toplam: <strong className="text-slate-900 font-semibold">{returnRequests.length} Talep</strong>
                </span>

                <button
                  onClick={handleResetReturnRequests}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold transition shadow-xs"
                  title="Örnek iade ve değişim taleplerini yeniden yükle"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Örnek Talepleri Yenile</span>
                </button>
              </div>
            </div>

            {/* Quick KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Toplam Talep
                  </span>
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-slate-900">
                    {returnRequests.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Talep</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Onay Bekleyenler
                  </span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-amber-700">
                    {returnRequests.filter((r) => r.status === "pending").length}
                  </span>
                  <span className="text-[11px] text-slate-500">Müdahale Gerekli</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Kargo Bekleniyor
                  </span>
                  <Truck className="w-4 h-4 text-sky-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-sky-700">
                    {returnRequests.filter((r) => r.status === "approved").length}
                  </span>
                  <span className="text-[11px] text-slate-500">Yolda / Şubede</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Tamamlanan İadeler
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl font-bold text-emerald-700">
                    {returnRequests.filter((r) => r.status === "completed").length}
                  </span>
                  <span className="text-[11px] text-slate-500">İşlem Bitti</span>
                </div>
              </div>
            </div>

            {/* Filter Pills & Search */}
            <div className="space-y-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <span className="text-xs uppercase tracking-wider font-semibold text-slate-700">
                    Talep Filtresi
                  </span>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={rmaSearchQuery}
                    onChange={(e) => setRmaSearchQuery(e.target.value)}
                    placeholder="Talep No, Sipariş No, isim veya telefon ara..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold transition"
                  />
                  {rmaSearchQuery && (
                    <button
                      onClick={() => setRmaSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Pills Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
                <button
                  onClick={() => setRmaStatusFilter("all")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    rmaStatusFilter === "all"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <span>Tümü</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      rmaStatusFilter === "all"
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-700"
                    }`}
                  >
                    {returnRequests.length}
                  </span>
                </button>

                <button
                  onClick={() => setRmaStatusFilter("pending")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    rmaStatusFilter === "pending"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>İade Bekleyenler</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      rmaStatusFilter === "pending"
                        ? "bg-white/20 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {returnRequests.filter((r) => r.status === "pending").length}
                  </span>
                </button>

                <button
                  onClick={() => setRmaStatusFilter("approved")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    rmaStatusFilter === "approved"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>Kargo Bekleniyor</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      rmaStatusFilter === "approved"
                        ? "bg-white/20 text-white"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {returnRequests.filter((r) => r.status === "approved").length}
                  </span>
                </button>

                <button
                  onClick={() => setRmaStatusFilter("completed")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    rmaStatusFilter === "completed"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>Tamamlananlar</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      rmaStatusFilter === "completed"
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {returnRequests.filter((r) => r.status === "completed").length}
                  </span>
                </button>

                <button
                  onClick={() => setRmaStatusFilter("rejected")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition border ${
                    rmaStatusFilter === "rejected"
                      ? "bg-slate-900 text-white font-semibold border-slate-900 shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>Reddedilenler</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      rmaStatusFilter === "rejected"
                        ? "bg-white/20 text-white"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {returnRequests.filter((r) => r.status === "rejected").length}
                  </span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    <tr>
                      <th className="py-4 px-5">Talep No & Tarih</th>
                      <th className="py-4 px-5">Sipariş No</th>
                      <th className="py-4 px-5">Müşteri</th>
                      <th className="py-4 px-5">İşlem & Ürün</th>
                      <th className="py-4 px-5">Neden & Müşteri Notu</th>
                      <th className="py-4 px-5">Kargo Kodu</th>
                      <th className="py-4 px-5">Durum</th>
                      <th className="py-4 px-5 text-right">Durum Yönetimi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReturnRequests.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          <RotateCcw className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="text-sm font-medium text-slate-600">
                            Bu filtreye uygun iade veya değişim talebi bulunamadı.
                          </p>
                          <button
                            onClick={() => {
                              setRmaStatusFilter("all");
                              setRmaSearchQuery("");
                            }}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                          >
                            Tüm Talepleri Göster
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredReturnRequests.map((r) => {
                        const cleanPhone = r.phone.replace(/\D/g, "");

                        return (
                          <tr key={r.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-4 px-5">
                              <span className="font-mono font-bold text-slate-900 block">
                                {r.id}
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {new Date(r.createdAt).toLocaleDateString("tr-TR", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              <span className="font-mono font-semibold text-luxury-gold">
                                #{r.orderId}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              <span className="font-semibold text-slate-900 block">{r.customerName}</span>
                              <span className="font-mono text-slate-500 text-[11px] block mt-0.5">
                                {r.phone}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              <div className="space-y-1">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    r.type === "refund"
                                      ? "bg-slate-100 text-slate-800 border border-slate-200"
                                      : "bg-indigo-50 text-indigo-800 border border-indigo-200"
                                  }`}
                                >
                                  {r.type === "refund" ? "💳 Para İadesi" : r.exchangeSize ? `🔄 Ölçü Revizyonu: ${r.exchangeSize} cm` : "🔄 Boy / Etek Kısaltma Talebi"}
                                </span>
                                {r.items.map((it, idx) => (
                                  <span key={idx} className="text-[11px] text-slate-600 block truncate max-w-[180px]">
                                    {it.productName} ({it.size && it.size > 1 ? `${it.size} cm` : "Özel Ölçü"})
                                  </span>
                                ))}
                              </div>
                            </td>

                            <td className="py-4 px-5 max-w-[200px]">
                              <span className="font-medium text-slate-800 block">
                                {r.reason}
                              </span>
                              {r.customerNote && (
                                <span className="text-[11px] text-slate-400 block truncate italic mt-0.5">
                                  &quot;{r.customerNote}&quot;
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-5">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-[11px] font-bold border border-slate-200">
                                <span>{r.agreementCode}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {r.carrier}
                              </span>
                            </td>

                            <td className="py-4 px-5">
                              {r.status === "pending" && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
                                  <Clock className="w-3 h-3 text-amber-600" /> İade Bekleniyor
                                </span>
                              )}
                              {r.status === "approved" && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200 shadow-2xs">
                                  <Truck className="w-3 h-3 text-sky-600" /> Kargo Bekleniyor
                                </span>
                              )}
                              {r.status === "completed" && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                                  <Check className="w-3 h-3 text-emerald-600" /> Tamamlandı
                                </span>
                              )}
                              {r.status === "rejected" && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs">
                                  <X className="w-3 h-3 text-rose-600" /> Reddedildi
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-5 text-right space-x-1.5">
                              {r.status === "pending" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateRmaStatus(r.id, "approved")}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-[11px] font-medium transition shadow-xs"
                                    title="Talebi onayla ve kargo bekleyişine al"
                                  >
                                    Onayla
                                  </button>
                                  <button
                                    onClick={() => handleUpdateRmaStatus(r.id, "rejected")}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-medium transition"
                                  >
                                    Reddet
                                  </button>
                                </>
                              )}

                              {r.status === "approved" && (
                                <button
                                  onClick={() => handleUpdateRmaStatus(r.id, "completed")}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium transition shadow-xs"
                                  title="Ürün atölyeye ulaştı ve işlem tamamlandı"
                                >
                                  Teslim Alındı & Tamamla
                                </button>
                              )}

                              <a
                                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                                  `Sayın ${r.customerName}, Gökalp Perde #${r.orderId} nolu siparişinize ait ${r.id} nolu tadilat/değişim talebiniz hakkında atölye ekibimizden ulaşıyoruz.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 transition"
                                title="Müşteriye WhatsApp'tan yaz"
                              >
                                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                              </a>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
          MODAL 1: YENİ ÜRÜN EKLE
         ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 sm:p-8 space-y-5 text-slate-900 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="font-serif text-xl tracking-wider uppercase text-slate-900 font-bold">
                Yeni Tasarım Ekle
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-4">
              {/* Language Selector Bar */}
              <div className="flex items-center justify-between bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewLangTab("tr")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      newLangTab === "tr"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-base leading-none">🇹🇷</span>
                    <span>Türkçe (TR)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewLangTab("en")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      newLangTab === "en"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-base leading-none">🇬🇧</span>
                    <span>English (EN)</span>
                    {newNameEn && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="İngilizce içerik girildi" />
                    )}
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-3 pr-2">
                  {newLangTab === "en" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNameEn) setNewNameEn(newName);
                        if (!newMaterialEn) setNewMaterialEn(newMaterial);
                        if (!newDescriptionEn) setNewDescriptionEn(newDescription);
                        showToast("Türkçe metinler İngilizce alanlarına taslak olarak aktarıldı.");
                      }}
                      className="text-[11px] text-slate-600 hover:text-slate-900 font-semibold underline underline-offset-2"
                    >
                      Türkçe'den Kopyala
                    </button>
                  )}
                  <span className="text-[11px] text-slate-400 font-medium">
                    {newLangTab === "tr" ? "Türkçe Mağaza İçeriği" : "Global Storefront Content"}
                  </span>
                </div>
              </div>

              {/* Language Specific Fields */}
              {newLangTab === "tr" ? (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Model Adı (TR) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Doğal Keten Dokulu Tül Perde"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Model Name (EN - İngilizce Başlık)
                    </label>
                    <span className="text-[10px] text-slate-400">İngilizce dilde sitede bu başlık görünür</span>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Natural Linen Sheer Curtain"
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Kategori
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name.tr} ({c.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Fiyat (₺)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Kumaş Rulo Eni / Yükseklik Limiti
                    </label>
                    <span className="text-[10px] text-emerald-700 font-medium">Standart Rulo</span>
                  </div>
                  <input
                    type="text"
                    value={newHeel}
                    onChange={(e) => setNewHeel(e.target.value)}
                    placeholder="280 cm (Maks. 300 cm Boy)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Dikey dokuma sınırıdır; tavan yüksekliği bu ölçüye kadar eksiz dikilir.</span>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    {newLangTab === "tr" ? "Kumaş Materyali & Dokusu (TR)" : "Material & Texture (EN)"}
                  </label>
                  <input
                    type="text"
                    value={newLangTab === "tr" ? newMaterial : newMaterialEn}
                    onChange={(e) =>
                      newLangTab === "tr"
                        ? setNewMaterial(e.target.value)
                        : setNewMaterialEn(e.target.value)
                    }
                    placeholder={
                      newLangTab === "tr"
                        ? "%100 Keten Dokulu / Karartma Blackout / Jakarlı Örme"
                        : "100% Linen Textured / Thermal Blackout / Jacquard Weave"
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Yıkama talimatı ve kumaş dokusu</span>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                  {newLangTab === "tr" ? "Açıklama & Tasarım Hikayesi (TR)" : "Description & Editorial Story (EN)"}
                </label>
                <textarea
                  rows={3}
                  value={newLangTab === "tr" ? newDescription : newDescriptionEn}
                  onChange={(e) =>
                    newLangTab === "tr"
                      ? setNewDescription(e.target.value)
                      : setNewDescriptionEn(e.target.value)
                  }
                  placeholder={
                    newLangTab === "tr"
                      ? "Kumaş dokusu, döküm ve dikiş detayları..."
                      : "Fabric texture, drapery, bespoke sewing and care details..."
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              {/* ========================================================
                  ÖZEL ÖLÇÜ KAPASİTESİ, PİLE MODELLERİ & ATÖLYE BAŞLANGIÇ STOĞU
                 ======================================================== */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-900 font-bold flex items-center gap-2">
                      <span>📏 Özel Ölçü Kapasitesi & Pile Seçenekleri</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Bu perde modeli için desteklenen milimetrik korniş en-boy limitleri ve pile dikim oranları.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex-shrink-0">
                    Özel Ölçü Dikim Aktif
                  </span>
                </div>

                {/* Ölçü Limitleri Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Genişlik (Korniş Net Eni)
                    </span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-bold text-slate-900 font-mono">100 cm — 500 cm</span>
                      <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Milimetrik Kesim</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Yükseklik (Tavan - Süpürgelik Net Boyu)
                    </span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-bold text-slate-900 font-mono">150 cm — 300 cm</span>
                      <span className="text-[11px] text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded">Lazer Etek Dökümü</span>
                    </div>
                  </div>
                </div>

                {/* Desteklenen Pile Seçenekleri */}
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-600 font-bold block mb-2">
                    Desteklenen Pile Sıklığı Modelleri:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { name: "Seyrek Pile", ratio: "1x2.0", desc: "Hafif Döküm" },
                      { name: "Normal Pile", ratio: "1x2.5", desc: "En Çok Satan", badge: "Çok Satan" },
                      { name: "Sık Pile", ratio: "1x3.0", desc: "Zengin Döküm" },
                      { name: "Amerikan Pile", ratio: "1x4.0", desc: "Küp Pile" },
                      { name: "Pilesiz / Düz", ratio: "1x1.0", desc: "Düz Dikim" },
                    ].map((p) => (
                      <div
                        key={p.name}
                        className="p-2.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-emerald-500 transition relative"
                      >
                        {p.badge && (
                          <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase">
                            {p.badge}
                          </span>
                        )}
                        <span className="block text-xs font-bold text-slate-900">{p.name}</span>
                        <span className="text-[11px] font-mono text-emerald-700 font-bold">{p.ratio}</span>
                        <span className="block text-[9px] text-slate-400 mt-0.5">{p.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Atölye Kumaş Stoğu (Top & Metre Tül) */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-900 font-bold block">
                        🧵 Atölye Başlangıç Kumaş Stoğu (Top & Metre Tül)
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        1 Top kumaş ortalama 30 metre tüldür. Atölyedeki başlangıç rulo sayısını belirleyin.
                      </p>
                    </div>
                    {(() => {
                      const rolls = newSizeStocks[1] !== undefined ? newSizeStocks[1] : 40;
                      return (
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200">
                          ✓ Başlangıç: {rolls} Top (~{rolls * 30}m)
                        </span>
                      );
                    })()}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 font-medium">Kumaş Rulo (Top):</span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewSizeStocks((prev) => ({
                            ...prev,
                            1: Math.max(0, (prev[1] ?? 40) - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm transition"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={newSizeStocks[1] !== undefined ? newSizeStocks[1] : 40}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setNewSizeStocks((prev) => ({ ...prev, 1: val }));
                        }}
                        className="w-16 text-center font-mono font-bold text-sm bg-slate-50 border border-slate-200 rounded-lg py-1 text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setNewSizeStocks((prev) => ({
                            ...prev,
                            1: (prev[1] ?? 40) + 1,
                          }))
                        }
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm transition"
                      >
                        +
                      </button>
                    </div>

                    <div className="h-6 w-px bg-slate-200 hidden sm:block" />

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Hızlı Belirle:</span>
                      {[10, 25, 40, 50, 100].map((setQty) => (
                        <button
                          key={setQty}
                          type="button"
                          onClick={() =>
                            setNewSizeStocks((prev) => ({
                              ...prev,
                              1: setQty,
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 text-slate-700 border border-slate-200 transition"
                        >
                          {setQty} Top
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ========================================================
                  GÖRSEL & MEDYA YÖNETİMİ (PRODUCT IMAGES & GALLERY)
                 ======================================================== */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-900 font-bold">
                      Ürün Görselleri & Fotoğraf Galerisi
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Bilgisayar veya telefonunuzdan dosya yükleyebilir, görsel linki yapıştırabilir ya da koleksiyondan seçebilirsiniz.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-900 text-white flex-shrink-0">
                    {newImages.length} Görsel
                  </span>
                </div>

                {/* Existing Images Gallery Strip */}
                <div className="flex flex-wrap items-center gap-3">
                  {newImages.map((img, idx) => (
                    <div
                      key={idx}
                      className={`relative w-24 h-24 rounded-xl overflow-hidden bg-white border-2 transition group flex-shrink-0 shadow-xs ${
                        idx === 0
                          ? "border-luxury-gold ring-2 ring-luxury-gold/30"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`Görsel ${idx + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />

                      {/* Cover Badge */}
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-luxury-gold text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center gap-0.5 z-10">
                          ★ Kapak
                        </span>
                      )}

                      {/* Action Overlay */}
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1.5 z-20">
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(idx, false)}
                            className="px-2 py-0.5 bg-white hover:bg-luxury-gold hover:text-white text-slate-900 rounded text-[9px] font-bold transition shadow-xs"
                          >
                            Kapak Yap
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx, false)}
                          className="p-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] transition shadow-xs"
                          title="Görseli Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* File Upload Drop Area Button */}
                  <label className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 hover:border-luxury-gold hover:bg-amber-50/40 bg-white flex flex-col items-center justify-center gap-1 cursor-pointer transition text-slate-500 hover:text-luxury-gold shadow-2xs group">
                    <Upload className="w-5 h-5 group-hover:scale-110 transition" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-center px-1">
                      Fotoğraf Yükle
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Image URL Input & Presets */}
                <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                  {/* Link Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="Görsel URL bağlantısı yapıştırın (https://...)"
                      value={newProductImageUrl}
                      onChange={(e) => setNewProductImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddImageUrl(false);
                        }
                      }}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-luxury-gold"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddImageUrl(false)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition whitespace-nowrap"
                    >
                      + Link Ekle
                    </button>
                  </div>

                  {/* Quick Presets from Atelier Collection */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block mb-1.5">
                      Veya Atölye Koleksiyonundan Hızlı Seç:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: "Tül 1", path: "/images/perde/tul-1.jpg" },
                        { label: "Tül 2", path: "/images/perde/tul-2.jpg" },
                        { label: "Tül 3", path: "/images/perde/tul-3.jpg" },
                        { label: "Fon 1", path: "/images/perde/fon-1.jpg" },
                        { label: "Stor 1", path: "/images/perde/stor-1.jpg" },
                        { label: "Zebra 1", path: "/images/perde/zebra-1.jpg" },
                        { label: "Salon", path: "/images/perde/lookbook-salon.jpg" },
                        { label: "Yatak", path: "/images/perde/lookbook-yatak.jpg" },
                      ].map((preset) => {
                        const isAdded = newImages.includes(preset.path);
                        return (
                          <button
                            key={preset.path}
                            type="button"
                            disabled={isAdded}
                            onClick={() => {
                              setNewImages((prev) => [...prev, preset.path]);
                              showToast(`${preset.label} fotoğrafı eklendi.`);
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-mono font-medium transition ${
                              isAdded
                                ? "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed"
                                : "bg-white hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-200 shadow-2xs"
                            }`}
                          >
                            + {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-black transition shadow-sm"
                >
                  Kaydet ve Yayınla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: ÜRÜN DÜZENLEME MODALI
         ========================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 sm:p-8 space-y-5 text-slate-900 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="font-serif text-xl tracking-wider uppercase text-slate-900 font-bold">
                Tasarımı Düzenle: {editingProduct.name.tr}
              </h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Language Selector Bar */}
              <div className="flex items-center justify-between bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditLangTab("tr")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      editLangTab === "tr"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-base leading-none">🇹🇷</span>
                    <span>Türkçe (TR)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditLangTab("en")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      editLangTab === "en"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-base leading-none">🇬🇧</span>
                    <span>English (EN)</span>
                    {editNameEn && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="İngilizce içerik mevcut" />
                    )}
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-3 pr-2">
                  {editLangTab === "en" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!editNameEn) setEditNameEn(editNameTr);
                        if (!editMaterialEn) setEditMaterialEn(editMaterialTr);
                        if (!editDescriptionEn) setEditDescriptionEn(editDescriptionTr);
                        showToast("Türkçe metinler İngilizce alanlarına taslak olarak aktarıldı.");
                      }}
                      className="text-[11px] text-slate-600 hover:text-slate-900 font-semibold underline underline-offset-2"
                    >
                      Türkçe'den Kopyala
                    </button>
                  )}
                  <span className="text-[11px] text-slate-400 font-medium">
                    {editLangTab === "tr" ? "Türkçe Mağaza İçeriği" : "Global Storefront Content"}
                  </span>
                </div>
              </div>

              {/* Language Specific Fields */}
              {editLangTab === "tr" ? (
                <>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                      Model Adı (TR) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editNameTr}
                      onChange={(e) => setEditNameTr(e.target.value)}
                      placeholder="Örn: Keten Dokulu Jakarlı Tül Perde"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold">
                        Model Name (EN - İngilizce Başlık)
                      </label>
                      <span className="text-[10px] text-slate-400">İngilizce dilde sitede bu başlık görünür</span>
                    </div>
                    <input
                      type="text"
                      value={editNameEn}
                      onChange={(e) => setEditNameEn(e.target.value)}
                      placeholder="e.g. Linen Textured Jacquard Sheer Curtain"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                    />
                  </div>
                </>
              )}

              {/* Universal Shared Fields: Category & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Kategori
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name.tr} ({c.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Fiyat (₺)
                  </label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold font-mono"
                  />
                </div>
              </div>

              {/* Kumaş Rulo Eni & Materyal Dokusu */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold">
                      Kumaş Rulo Eni / Yükseklik Limiti
                    </label>
                    <span className="text-[10px] text-emerald-700 font-medium">Standart Dokuma</span>
                  </div>
                  <input
                    type="text"
                    value={editHeelHeight}
                    onChange={(e) => setEditHeelHeight(e.target.value)}
                    placeholder="280 cm (Maks. 300 cm Boy)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Dikey dokuma sınırıdır; tavan yüksekliği bu ölçüye kadar eksiz dikilir.</span>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    {editLangTab === "tr" ? "Kumaş Materyali & Dokusu (TR)" : "Material & Texture (EN)"}
                  </label>
                  <input
                    type="text"
                    value={editLangTab === "tr" ? editMaterialTr : editMaterialEn}
                    onChange={(e) =>
                      editLangTab === "tr"
                        ? setEditMaterialTr(e.target.value)
                        : setEditMaterialEn(e.target.value)
                    }
                    placeholder={
                      editLangTab === "tr"
                        ? "%100 Keten Dokulu / Karartma Blackout / Jakarlı Örme"
                        : "100% Linen Textured / Thermal Blackout / Jacquard Weave"
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Yıkama talimatı ve kumaş dokusu</span>
                </div>
              </div>

              {/* Açıklama (Language Dynamic) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                  {editLangTab === "tr" ? "Açıklama & Tasarım Hikayesi (TR)" : "Description & Editorial Story (EN)"}
                </label>
                <textarea
                  rows={3}
                  value={editLangTab === "tr" ? editDescriptionTr : editDescriptionEn}
                  onChange={(e) =>
                    editLangTab === "tr"
                      ? setEditDescriptionTr(e.target.value)
                      : setEditDescriptionEn(e.target.value)
                  }
                  placeholder={
                    editLangTab === "tr"
                      ? "Kumaş dokusu, döküm ve dikiş detayları..."
                      : "Fabric texture, drapery, bespoke sewing and care details..."
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>

              {/* ========================================================
                  ÖZEL ÖLÇÜ KAPASİTESİ, PİLE MODELLERİ & ATÖLYE KUMAŞ STOĞU
                 ======================================================== */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-900 font-bold flex items-center gap-2">
                      <span>📏 Özel Ölçü Kapasitesi & Pile Seçenekleri</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Bu perde modeli için desteklenen milimetrik korniş en-boy limitleri ve pile dikim oranları.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex-shrink-0">
                    Özel Ölçü Dikim Aktif
                  </span>
                </div>

                {/* Ölçü Limitleri Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Genişlik (Korniş Net Eni)
                    </span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-bold text-slate-900 font-mono">100 cm — 500 cm</span>
                      <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Milimetrik Kesim</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Yükseklik (Tavan - Süpürgelik Net Boyu)
                    </span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-bold text-slate-900 font-mono">150 cm — 300 cm</span>
                      <span className="text-[11px] text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded">Lazer Etek Dökümü</span>
                    </div>
                  </div>
                </div>

                {/* Desteklenen Pile Seçenekleri */}
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-600 font-bold block mb-2">
                    Desteklenen Pile Sıklığı Modelleri:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { name: "Seyrek Pile", ratio: "1x2.0", desc: "Hafif Döküm" },
                      { name: "Normal Pile", ratio: "1x2.5", desc: "En Çok Satan", badge: "Çok Satan" },
                      { name: "Sık Pile", ratio: "1x3.0", desc: "Zengin Döküm" },
                      { name: "Amerikan Pile", ratio: "1x4.0", desc: "Küp Pile" },
                      { name: "Pilesiz / Düz", ratio: "1x1.0", desc: "Düz Dikim" },
                    ].map((p) => (
                      <div
                        key={p.name}
                        className="p-2.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-emerald-500 transition relative"
                      >
                        {p.badge && (
                          <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase">
                            {p.badge}
                          </span>
                        )}
                        <span className="block text-xs font-bold text-slate-900">{p.name}</span>
                        <span className="text-[11px] font-mono text-emerald-700 font-bold">{p.ratio}</span>
                        <span className="block text-[9px] text-slate-400 mt-0.5">{p.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Atölye Kumaş Stoğu (Top & Metre Tül) */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-slate-900 font-bold block">
                        🧵 Atölye Kumaş Stoğu (Top & Metre Tül)
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        1 Top kumaş ortalama 30 metre tüldür. Atölyedeki rulo sayısını güncelleyin.
                      </p>
                    </div>
                    {(() => {
                      const rolls = editSizeStocks[1] !== undefined ? editSizeStocks[1] : 40;
                      const isLow = rolls < 5;
                      return (
                        <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${
                          isLow ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}>
                          {isLow ? `⚠️ Kritik Stok: ${rolls} Top` : `✓ Yeterli: ${rolls} Top (~${rolls * 30}m)`}
                        </span>
                      );
                    })()}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 font-medium">Kumaş Rulo (Top):</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditSizeStocks((prev) => ({
                            ...prev,
                            1: Math.max(0, (prev[1] ?? 40) - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm transition"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={editSizeStocks[1] !== undefined ? editSizeStocks[1] : 40}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          setEditSizeStocks((prev) => ({ ...prev, 1: val }));
                        }}
                        className="w-16 text-center font-mono font-bold text-sm bg-slate-50 border border-slate-200 rounded-lg py-1 text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditSizeStocks((prev) => ({
                            ...prev,
                            1: (prev[1] ?? 40) + 1,
                          }))
                        }
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm transition"
                      >
                        +
                      </button>
                    </div>

                    <div className="h-6 w-px bg-slate-200 hidden sm:block" />

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Hızlı Ekle:</span>
                      {[+5, +10, +25, +50].map((addQty) => (
                        <button
                          key={addQty}
                          type="button"
                          onClick={() =>
                            setEditSizeStocks((prev) => ({
                              ...prev,
                              1: (prev[1] ?? 40) + addQty,
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 text-slate-700 border border-slate-200 transition"
                        >
                          +{addQty} Top
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ========================================================
                  GÖRSEL & MEDYA YÖNETİMİ (PRODUCT IMAGES & GALLERY)
                 ======================================================== */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-900 font-bold">
                      Ürün Görselleri & Fotoğraf Galerisi
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Bilgisayar veya telefonunuzdan dosya yükleyebilir, görsel linki yapıştırabilir ya da koleksiyondan seçebilirsiniz.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-900 text-white flex-shrink-0">
                    {editImages.length} Görsel
                  </span>
                </div>

                {/* Existing Images Gallery Strip */}
                <div className="flex flex-wrap items-center gap-3">
                  {editImages.map((img, idx) => (
                    <div
                      key={idx}
                      className={`relative w-24 h-24 rounded-xl overflow-hidden bg-white border-2 transition group flex-shrink-0 shadow-xs ${
                        idx === 0
                          ? "border-luxury-gold ring-2 ring-luxury-gold/30"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`Görsel ${idx + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />

                      {/* Cover Badge */}
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-luxury-gold text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs flex items-center gap-0.5 z-10">
                          ★ Kapak
                        </span>
                      )}

                      {/* Action Overlay */}
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1.5 z-20">
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetCoverImage(idx, true)}
                            className="px-2 py-0.5 bg-white hover:bg-luxury-gold hover:text-white text-slate-900 rounded text-[9px] font-bold transition shadow-xs"
                          >
                            Kapak Yap
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx, true)}
                          className="p-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] transition shadow-xs"
                          title="Görseli Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* File Upload Drop Area Button */}
                  <label className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 hover:border-luxury-gold hover:bg-amber-50/40 bg-white flex flex-col items-center justify-center gap-1 cursor-pointer transition text-slate-500 hover:text-luxury-gold shadow-2xs group">
                    <Upload className="w-5 h-5 group-hover:scale-110 transition" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-center px-1">
                      Fotoğraf Yükle
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Image URL Input & Presets */}
                <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                  {/* Link Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="Görsel URL bağlantısı yapıştırın (https://...)"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddImageUrl(true);
                        }
                      }}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-luxury-gold"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddImageUrl(true)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition whitespace-nowrap"
                    >
                      + Link Ekle
                    </button>
                  </div>

                  {/* Quick Presets from Atelier Collection */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block mb-1.5">
                      Veya Atölye Koleksiyonundan Hızlı Seç:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: "Tül 1", path: "/images/perde/tul-1.jpg" },
                        { label: "Tül 2", path: "/images/perde/tul-2.jpg" },
                        { label: "Tül 3", path: "/images/perde/tul-3.jpg" },
                        { label: "Fon 1", path: "/images/perde/fon-1.jpg" },
                        { label: "Stor 1", path: "/images/perde/stor-1.jpg" },
                        { label: "Zebra 1", path: "/images/perde/zebra-1.jpg" },
                        { label: "Salon", path: "/images/perde/lookbook-salon.jpg" },
                        { label: "Yatak", path: "/images/perde/lookbook-yatak.jpg" },
                      ].map((preset) => {
                        const isAdded = editImages.includes(preset.path);
                        return (
                          <button
                            key={preset.path}
                            type="button"
                            disabled={isAdded}
                            onClick={() => {
                              setEditImages((prev) => [...prev, preset.path]);
                              showToast(`${preset.label} fotoğrafı eklendi.`);
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-mono font-medium transition ${
                              isAdded
                                ? "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed"
                                : "bg-white hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-200 shadow-2xs"
                            }`}
                          >
                            + {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="editInStock"
                  checked={editInStock}
                  onChange={(e) => setEditInStock(e.target.checked)}
                  className="rounded border-slate-300 text-luxury-gold focus:ring-luxury-gold"
                />
                <label htmlFor="editInStock" className="text-xs text-slate-700">
                  Ürün genel olarak stokta ve satışta olsun
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-black transition shadow-sm"
                >
                  Güncellemeleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ÖZEL ÖLÇÜ & ATÖLYE KESİM DETAYI POPUP
         ========================================================================= */}
      {selectedOrderDetail && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedOrderDetail(null)}
        >
          <div 
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl my-auto text-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Scissors className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-lg font-bold text-slate-900">
                      Atölye Kesim & Özel Ölçü Şartnamesi
                    </h3>
                    <span className="font-mono text-emerald-800 font-bold bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded text-xs">
                      #{selectedOrderDetail.id}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Sipariş Tarihi: {new Date(selectedOrderDetail.createdAt).toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold shadow-2xs transition"
                  title="Atölye Kesim Fişini Yazdır"
                >
                  <Printer className="w-4 h-4 text-slate-600" />
                  <span>Yazdır / Fiş</span>
                </button>
                <button
                  onClick={() => setSelectedOrderDetail(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Customer & Shipping Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer Card */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Müşteri & İletişim
                    </span>
                    <a
                      href={`https://wa.me/${selectedOrderDetail.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Ad Soyad:</span>
                      <strong className="text-slate-900 font-medium">{selectedOrderDetail.customerName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Telefon:</span>
                      <span className="font-mono text-slate-800 font-semibold">{selectedOrderDetail.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">E-posta:</span>
                      <span className="text-slate-600">{selectedOrderDetail.email || "Belirtilmedi"}</span>
                    </div>
                    <div className="pt-1 border-t border-slate-100 flex flex-col gap-0.5">
                      <span className="text-slate-500 text-[11px]">Teslimat Adresi:</span>
                      <span className="text-slate-800 font-medium leading-relaxed">
                        {selectedOrderDetail.address}, {selectedOrderDetail.city}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Shipping & Status Card */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      Sipariş & Kargo Durumu
                    </span>
                    <select
                      value={selectedOrderDetail.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as Order["status"];
                        handleStatusChange(selectedOrderDetail.id, newStatus);
                        setSelectedOrderDetail((prev) => (prev ? { ...prev, status: newStatus } : null));
                      }}
                      className="text-[11px] font-bold px-2 py-1 rounded-lg border bg-white focus:outline-none"
                    >
                      <option value="pending">Beklemede</option>
                      <option value="processing">Hazırlanıyor (Kesimde)</option>
                      <option value="shipped">Kargolandı</option>
                      <option value="delivered">Teslim Edildi</option>
                      <option value="cancelled">İptal Edildi</option>
                    </select>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Kargo Firması:</span>
                      <span className="font-semibold text-slate-900">{selectedOrderDetail.trackingCarrier || "Henüz atanmadı"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Takip No:</span>
                      <span className="font-mono font-bold text-sky-800">{selectedOrderDetail.trackingNumber || "—"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Ödeme Yöntemi:</span>
                      <span className="text-slate-800 font-medium">
                        {selectedOrderDetail.paymentMethod === "credit_card" ? "PayTR 3D Secure" : selectedOrderDetail.paymentMethod === "bank_transfer" ? "Havale / EFT" : "WhatsApp"}
                      </span>
                    </div>
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          handleOpenShippingModal(selectedOrderDetail);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 text-[11px] font-semibold transition"
                      >
                        {selectedOrderDetail.trackingNumber ? "Kargo Bilgilerini Güncelle" : "+ Kargo Takip No Gir"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Perde Özel Ölçü & Kesim Şartnamesi (Item Cards) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="text-xs uppercase tracking-wider text-slate-800 font-bold flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-emerald-600" />
                    <span>Atölye Kesim & Dikim Şartnamesi ({selectedOrderDetail.items.length} Kalem)</span>
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Milimetrik Atölye Kesim Verileri
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedOrderDetail.items.map((it, idx) => {
                    const width = it.curtainConfig?.width || 240;
                    const height = it.curtainConfig?.height || 260;
                    const pleat = it.curtainConfig?.pleat || "normal";
                    const pleatInfo = getPleatDetails(pleat);
                    const fabricMeters = ((width / 100) * pleatInfo.ratio + 0.30).toFixed(2);
                    const m2 = ((width / 100) * (height / 100)).toFixed(2);

                    return (
                      <div key={idx} className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3">
                        {/* Top Item Summary */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                              <Image
                                src={it.product.images[0] || "/images/perde/tul-1.jpg"}
                                alt={it.product.name.tr}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 text-sm block">
                                {idx + 1}. {it.product.name.tr}
                              </span>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                <span>Renk / Ton: <strong className="text-slate-800">{it.color || "Kırık Beyaz"}</strong></span>
                                <span>•</span>
                                <span>Adet: <strong className="font-mono text-slate-900 font-bold">{it.quantity} Adet</strong></span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-mono font-bold text-slate-900 text-sm block">
                              {formatPrice((it.totalPrice || it.unitPrice || it.product.price) * it.quantity)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Birim: {formatPrice(it.totalPrice || it.unitPrice || it.product.price)}
                            </span>
                          </div>
                        </div>

                        {/* Atelier Cut Specification Box */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200 text-xs">
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">1. Net En (Genişlik)</span>
                            <span className="font-mono text-base font-bold text-emerald-800 mt-0.5 block">
                              {width} cm
                            </span>
                            <span className="text-[10px] text-slate-500">Korniş net ölçüsü</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">2. Net Boy (Yükseklik)</span>
                            <span className="font-mono text-base font-bold text-emerald-800 mt-0.5 block">
                              {height} cm
                            </span>
                            <span className="text-[10px] text-slate-500">Tavandan süpürgeliğe</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">3. Pile Sıklığı</span>
                            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                              {pleatInfo.label}
                            </span>
                            <span className="text-[10px] text-slate-500">{pleatInfo.desc}</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 shadow-2xs">
                            <span className="text-[10px] uppercase font-bold text-emerald-700 block">✂️ Atölye Kesim Kumaşı</span>
                            <span className="font-mono text-base font-extrabold text-emerald-900 mt-0.5 block">
                              {fabricMeters} Metre
                            </span>
                            <span className="text-[10px] text-emerald-700">+30 cm yan katlama paylı</span>
                          </div>
                        </div>

                        {/* Secondary Specs (Mechanism / Case / Mounting) */}
                        <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600">
                          <div>
                            <span className="text-slate-400 text-[11px]">Alt Etek Bitişi: </span>
                            <strong className="text-slate-800 font-semibold">
                              {it.curtainConfig?.bottomFinish === "kursunlu" ? "Kurşunlu Ağırlık Şeridi" : it.curtainConfig?.bottomFinish === "dantelli" ? "Fransız Dantel Bordür" : "Standart Çift Katlama Dikiş"}
                            </strong>
                          </div>

                          {it.curtainConfig?.mechanismSide && (
                            <div>
                              <span className="text-slate-400 text-[11px]">Mekanizma: </span>
                              <strong className="text-slate-800 font-semibold">
                                {it.curtainConfig.mechanismSide === "sol" ? "Sol Zincir" : "Sağ Zincir"}
                              </strong>
                            </div>
                          )}

                          {it.curtainConfig?.caseType && (
                            <div>
                              <span className="text-slate-400 text-[11px]">Kaset Tipi: </span>
                              <strong className="text-slate-800 font-semibold">
                                {it.curtainConfig.caseType === "aluminyum_kapali_kaset" ? "Alüminyum Kapalı Kaset" : "Standart Açık Kaset"}
                              </strong>
                            </div>
                          )}

                          <div>
                            <span className="text-slate-400 text-[11px]">Montaj / Asım: </span>
                            <strong className="text-emerald-800 font-semibold">
                              Korniş Ruletleri Takılı (Asılmaya Hazır)
                            </strong>
                          </div>

                          <div>
                            <span className="text-slate-400 text-[11px]">Alan / Metrekare: </span>
                            <strong className="font-mono text-slate-700">{m2} m²</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Atelier Work Order Checklist */}
              <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-amber-900 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-amber-700" />
                  <span>Atölye İmalat & Kontrol Aşamaları</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-600 focus:ring-emerald-500" />
                    <span>1. Lazer Kesim Masası: Net en x pile payı kumaş kesildi</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-600 focus:ring-emerald-500" />
                    <span>2. Dikiş Masası: Yan katlama ve alt kurşun çekildi</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-600 focus:ring-emerald-500" />
                    <span>3. Ekstrafor & Rulet: Düğmeler eşit aralıkla takıldı</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded text-emerald-600 focus:ring-emerald-500" />
                    <span>4. Buhar Presi & Askılama: Ütülendi ve askıya alındı</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-slate-500">Ara Toplam: <strong>{formatPrice(selectedOrderDetail.subtotal)}</strong></span>
                <span className="text-slate-500">Kargo: <strong>{selectedOrderDetail.shipping === 0 ? "Ücretsiz" : formatPrice(selectedOrderDetail.shipping)}</strong></span>
                <span className="text-base font-bold text-slate-900">Toplam: {formatPrice(selectedOrderDetail.total)}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="sm:hidden px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition"
                >
                  Yazdır
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderDetail(null)}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition shadow-sm"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: TASK 2 - KARGO GİRİŞİ MODALI
         ========================================================================= */}
      {shippingModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 sm:p-7 space-y-5 text-slate-900 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-luxury-gold" />
                <h3 className="font-serif text-lg tracking-wider text-slate-900 font-bold">
                  Kargo Bilgisi Girişi
                </h3>
              </div>
              <button
                onClick={() => setShippingModalOrder(null)}
                className="text-slate-400 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Sipariş No:</span>
                <strong className="font-mono text-luxury-gold font-bold">#{shippingModalOrder.id}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Müşteri Adı:</span>
                <strong className="text-slate-900">{shippingModalOrder.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Teslimat Adresi:</span>
                <span className="text-slate-700 truncate max-w-[240px]">
                  {shippingModalOrder.city} • {shippingModalOrder.address}
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveShipping} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                  Kargo Firması *
                </label>
                <select
                  required
                  value={carrierChoice}
                  onChange={(e) => setCarrierChoice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                >
                  {CARRIERS_LIST.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                  Kargo Takip Numarası *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: YK98214489"
                  value={trackingNoInput}
                  onChange={(e) => setTrackingNoInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Kaydedildiğinde sipariş otomatik olarak &quot;Kargolandı&quot; statüsüne geçirilir.
                </span>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShippingModalOrder(null)}
                  className="px-4 py-2.5 text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-black transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-luxury-gold" />
                  <span>Kargo Bilgilerini Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: SEGMENT TABLOSU & RFM MATRİS REHBERİ (INFOBOX MODAL)
         ========================================================================= */}
      {showSegmentGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white/95 backdrop-blur-md p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-luxury-gold flex items-center justify-center font-bold border border-amber-200/60">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900">
                    RFM Müşteri Segmentasyon Tablosu & Aksiyon Rehberi
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Recency (Yenilik) ve Frequency (Sıklık) skorlarının kesişiminden oluşan 10 stratejik segment
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSegmentGuideModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Segment & Rozet</th>
                      <th className="py-3 px-4">R Skoru</th>
                      <th className="py-3 px-4">F Skoru</th>
                      <th className="py-3 px-4">Davranış Özeti</th>
                      <th className="py-3 px-4">Pazarlama & Concierge Aksiyonu</th>
                      <th className="py-3 px-4 text-center">Portföy</th>
                      <th className="py-3 px-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(Object.keys(RFM_SEGMENTS) as RFMSegmentKey[]).map((key) => {
                      const seg = RFM_SEGMENTS[key];
                      const count = segmentCounts[key] || 0;
                      const scoreRules: Record<RFMSegmentKey, { r: string; f: string }> = {
                        champions: { r: "4, 5", f: "4, 5" },
                        loyal: { r: "2, 3, 4, 5", f: "3, 4, 5" },
                        potential_loyalist: { r: "3, 4, 5", f: "1, 2, 3" },
                        recent: { r: "4, 5", f: "1" },
                        promising: { r: "3, 4", f: "1" },
                        need_attention: { r: "2, 3", f: "2, 3" },
                        about_to_sleep: { r: "2, 3", f: "1, 2" },
                        at_risk: { r: "1, 2", f: "2, 3, 4, 5" },
                        cant_lose: { r: "1", f: "4, 5" },
                        hibernating: { r: "1, 2", f: "1, 2" },
                      };
                      const rule = scoreRules[key];

                      return (
                        <tr key={key} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs ${seg.badgeClasses}`}>
                              {seg.tag}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                            {rule.r}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                            {rule.f}
                          </td>
                          <td className="py-3 px-4 text-slate-600 max-w-xs text-[11px] leading-relaxed">
                            {seg.description}
                          </td>
                          <td className="py-3 px-4 text-slate-800 font-medium max-w-xs text-[11px] leading-relaxed">
                            {seg.strategy}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                              {count}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => {
                                setSelectedSegmentFilter(key);
                                setCustomersPage(1);
                                setShowSegmentGuideModal(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 text-[11px] font-semibold transition cursor-pointer"
                            >
                              Filtrele
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-luxury-gold flex-shrink-0" />
                  <span>
                    RFM skorları (1 En Düşük, 5 En Yüksek) teslim edilen tüm siparişler üzerinden %20'lik dilimler (quintile) baz alınarak dinamik derecelendirilir.
                  </span>
                </div>
                <button
                  onClick={() => setShowSegmentGuideModal(false)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-semibold self-end sm:self-auto hover:bg-black transition text-xs cursor-pointer"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: DINAMIK RFM MÜŞTERİ PROFİLİ & STRATEJİ KARTI
         ========================================================================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 sm:p-8 space-y-6 text-slate-900 max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center font-bold text-lg border border-amber-200 shadow-2xs">
                  {selectedCustomer.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-xl tracking-wider text-slate-900 font-bold">
                      {selectedCustomer.name}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide border shadow-2xs ${selectedCustomer.segment.badgeClasses}`}
                    >
                      {selectedCustomer.segment.tag}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span className="font-mono">{selectedCustomer.phone}</span>
                    <span>•</span>
                    <span>{selectedCustomer.email}</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-slate-400 hover:text-slate-700 transition p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* RFM 3-Pillar Scorecard */}
            <div className="bg-gradient-to-br from-slate-50 to-amber-50/20 p-5 rounded-2xl border border-slate-200/90 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-luxury-gold" />
                  <h4 className="text-xs uppercase tracking-widest text-slate-900 font-bold">
                    RFM Metrik & Puanlama Kartı
                  </h4>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-luxury-gold border border-slate-800 shadow-xs">
                  {selectedCustomer.rfmScore}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Recency (R) */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600">Recency (Yenilik)</span>
                    <span className="font-mono text-xs font-bold text-amber-700">{selectedCustomer.rScore}/5</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-2 flex-1 rounded-full transition-all ${
                          lvl <= selectedCustomer.rScore
                            ? "bg-amber-500 shadow-xs"
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Son sipariş: <strong className="text-slate-800">{selectedCustomer.recencyDays} gün önce</strong>
                  </p>
                </div>

                {/* Frequency (F) */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600">Frequency (Sıklık)</span>
                    <span className="font-mono text-xs font-bold text-emerald-700">{selectedCustomer.fScore}/5</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-2 flex-1 rounded-full transition-all ${
                          lvl <= selectedCustomer.fScore
                            ? "bg-emerald-500 shadow-xs"
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Teslim edilen: <strong className="text-slate-800">{selectedCustomer.frequency} sipariş</strong>
                  </p>
                </div>

                {/* Monetary (M) */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600">Monetary (Ciro)</span>
                    <span className="font-mono text-xs font-bold text-indigo-700">{selectedCustomer.mScore}/5</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-2 flex-1 rounded-full transition-all ${
                          lvl <= selectedCustomer.mScore
                            ? "bg-indigo-500 shadow-xs"
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Toplam harcama: <strong className="text-slate-800 font-mono">{formatPrice(selectedCustomer.monetary)}</strong>
                  </p>
                </div>
              </div>

              {/* Marketing Strategy Recommendation */}
              <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${selectedCustomer.segment.badgeClasses}`}>
                    {selectedCustomer.segment.tag}
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    Segment Stratejisi: {selectedCustomer.segment.name}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedCustomer.segment.description}
                </p>
                <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-xl text-xs text-amber-950 font-medium leading-relaxed">
                  <strong className="text-amber-900">Önerilen Aksiyon:</strong> {selectedCustomer.segment.strategy}
                </div>
              </div>
            </div>

            {/* Customer Delivery Address */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-400 uppercase tracking-wider text-[10px] font-semibold block mb-1">
                Kayıtlı Teslimat Adresi
              </span>
              <p className="text-slate-700 font-medium">
                {selectedCustomer.address}, {selectedCustomer.city}
              </p>
            </div>

            {/* Customer Orders History List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs uppercase tracking-widest text-slate-700 font-bold">
                  Sipariş Geçmişi ({selectedCustomerOrdersList.length})
                </h4>
                <span className="text-[11px] text-slate-400">En yeniden eskiye</span>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {selectedCustomerOrdersList.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Henüz kayıtlı bir sipariş bulunamadı.
                  </p>
                ) : (
                  selectedCustomerOrdersList.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div>
                          <span className="font-mono font-bold text-luxury-gold text-xs">
                            #{ord.id}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-2">
                            {new Date(ord.createdAt).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                              ord.status === "delivered"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : ord.status === "shipped"
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {ord.status === "delivered"
                              ? "Teslim Edildi"
                              : ord.status === "shipped"
                              ? "Kargoda"
                              : "Hazırlanıyor"}
                          </span>
                          <span className="font-mono font-bold text-xs text-slate-900">
                            {formatPrice(ord.total)}
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-1.5">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                <Image
                                  src={it.product.images[0] || "/images/perde/tul-1.jpg"}
                                  alt={it.product.name.tr}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <span className="font-medium text-slate-800 block">
                                  {it.product.name.tr}
                                </span>
                                <span className="text-[10px] text-slate-500 block">
                                  📏 {it.curtainConfig?.width || 240} × {it.curtainConfig?.height || 260} cm • Pile: {getPleatDetails(it.curtainConfig?.pleat).label} • {it.color} • {it.quantity} Adet
                                </span>
                              </div>
                            </div>
                            <span className="font-mono text-slate-700 text-xs">
                              {formatPrice(it.product.price * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Tracking if available */}
                      {ord.trackingNumber && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">
                            Kargo: <strong>{ord.trackingCarrier}</strong> ({ord.trackingNumber})
                          </span>
                          <span className="text-sky-600 font-medium">Kargo Kayıtlı ✓</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <a
                href={`https://wa.me/${selectedCustomer.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Sayın ${selectedCustomer.name}, Gökalp Perde Atölyesi olarak ${selectedCustomer.segment.name} segmentinize özel ayrıcalıklarımız hakkında bilgi vermek isteriz.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp ile İletişime Geç</span>
              </a>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900 font-medium"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
