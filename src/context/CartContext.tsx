"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { Product, CartItem, Order, OrderStatus, AnalyticsSummary, Category, Coupon, AbandonedCart, CurtainConfiguration } from "@/types";
import { initialProducts } from "@/data/products";
import { initialCategories } from "@/data/categories";
import { getInitialOrders } from "@/data/seedOrders";
import { calculateAnalytics, exportOrdersToCSV as exportCSV } from "@/utils/analytics";
import { calculateCurtainPrice } from "@/utils/curtainCalculator";

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    minSpend: 0,
    description: "Yeni Üye %10 Hoş Geldin İndirimi",
  },
  {
    code: "VIP20",
    type: "percentage",
    value: 20,
    minSpend: 5000,
    description: "VIP %20 Özel Koleksiyon İndirimi (5.000 TL ve Üzeri)",
  },
  {
    code: "ATELIER500",
    type: "fixed",
    value: 500,
    minSpend: 3000,
    description: "Atelier 500 TL Sepet İndirimi (3.000 TL ve Üzeri)",
  },
];

export interface CartContextType {
  items: CartItem[];
  addToCart: (
    product: Product,
    configOrSize?: CurtainConfiguration | number,
    color?: string,
    quantity?: number,
    customPrice?: number,
    customNote?: string
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  subtotal: number;
  shipping: number;
  freeShippingThreshold: number;
  total: number;
  totalItemCount: number;
  giftWrap: boolean;
  setGiftWrap: (val: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  createOrder: (orderData: Omit<Order, "id" | "createdAt" | "status">) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderShipping: (orderId: string, carrier: string, trackingNumber: string) => void;
  exportOrdersToCSV: () => void;
  analytics: AnalyticsSummary;
  categories: Category[];
  addCategory: (cat: Omit<Category, "id">) => Category;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  resetToYearlyDemoOrders?: () => void;

  // Kupon & Promosyon Motoru
  appliedCoupon: Coupon | null;
  couponError: string | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  discountAmount: number;

  // Wishlist (Favoriler)
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;

  // Terk Edilmiş Sepet Takibi
  recordAbandonedCart: (name: string, phone: string) => void;

  // Global Kategori & Arama Filtresi
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  catalogSearch: string;
  setCatalogSearch: (q: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const FREE_SHIPPING_THRESHOLD = 2500;
const SHIPPING_FEE = 150;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  // Kupon state
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Global Kategori & Arama state
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [catalogSearch, setCatalogSearch] = useState<string>("");

  // Load cart, products, categories, orders, coupon, and wishlist from localStorage
  useEffect(() => {
    try {
      // Eski çakışan anahtarları tamamen temizle
      const legacyKeys = [
        "designium_products",
        "designium_categories",
        "designium_cart",
        "designium_wishlist",
        "designium_orders",
        "designium_orders_2y_v2",
        "designium_abandoned_carts",
        "designium_applied_coupon",
        "designium_stock_levels",
        "designium_admin_auth",
        "designium_return_requests",
        "designium_checkout_draft",
        "designium_customer",
        "designium_customers_db",
        "designium_lang",
      ];
      legacyKeys.forEach((key) => {
        try {
          localStorage.removeItem(key);
        } catch {}
      });

      const savedCart = localStorage.getItem("gokalp_perde_cart");
      if (savedCart) setItems(JSON.parse(savedCart));

      // Her zaman güncel perde ürünlerini ve kategorilerini kullan
      setProducts(initialProducts);
      setCategories(initialCategories);

      // URL'den kategori parametresi varsa aktar (?category=zebra-perdeler)
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const catParam = urlParams.get("category");
        if (catParam) {
          setSelectedCategory(catParam);
        }
      }
      localStorage.setItem("gokalp_perde_categories", JSON.stringify(initialCategories));
      localStorage.setItem("gokalp_perde_products", JSON.stringify(initialProducts));

      const savedWishlist = localStorage.getItem("gokalp_perde_wishlist");
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const savedCoupon = localStorage.getItem("gokalp_perde_coupon");
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));

      const savedOrders = localStorage.getItem("gokalp_perde_orders");
      if (savedOrders) {
        const parsed: Order[] = JSON.parse(savedOrders);
        // Eski DL- kodlu veya ayakkabı siparişleri varsa temizle, GP- ile yenile
        const hasLegacyDL = parsed.some((o) => o.id.startsWith("DL-") || o.email?.includes("designiumlab"));
        if (hasLegacyDL) {
          const fresh = getInitialOrders();
          setOrders(fresh);
          localStorage.setItem("gokalp_perde_orders", JSON.stringify(fresh));
        } else {
          setOrders(parsed);
        }
      } else {
        const seeds = getInitialOrders();
        setOrders(seeds);
        localStorage.setItem("gokalp_perde_orders", JSON.stringify(seeds));
      }
    } catch (e) {
      console.error("Failed to parse storage", e);
      setProducts(initialProducts);
      setCategories(initialCategories);
      setOrders(getInitialOrders());
    }
  }, []);

  const resetToYearlyDemoOrders = () => {
    const seeds = getInitialOrders();
    setOrders(seeds);
    localStorage.setItem("gokalp_perde_orders", JSON.stringify(seeds));
    localStorage.setItem("gokalp_perde_orders_2y_v2", "true");
  };

  // Save cart
  useEffect(() => {
    localStorage.setItem("gokalp_perde_cart", JSON.stringify(items));
  }, [items]);

  // Save products when modified by admin
  useEffect(() => {
    localStorage.setItem("gokalp_perde_products", JSON.stringify(products));
  }, [products]);

  // Save orders
  useEffect(() => {
    localStorage.setItem("gokalp_perde_orders", JSON.stringify(orders));
  }, [orders]);

  // Save categories when updated
  useEffect(() => {
    localStorage.setItem("gokalp_perde_categories", JSON.stringify(categories));
  }, [categories]);

  // Save coupon
  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem("gokalp_perde_coupon", JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem("gokalp_perde_coupon");
    }
  }, [appliedCoupon]);

  const addToCart = (
    product: Product,
    configOrSize?: CurtainConfiguration | number,
    color?: string,
    quantity = 1,
    customPrice?: number,
    customNote?: string
  ) => {
    const selectedColor = color || (product.colors && product.colors.length > 0 ? product.colors[0] : "Standart");
    
    // Konfigürasyon nesnesini normalize et
    let curtainConfig: CurtainConfiguration;
    if (typeof configOrSize === 'object' && configOrSize !== null) {
      curtainConfig = configOrSize;
    } else {
      curtainConfig = {
        curtainType: product.curtainType,
        width: 200,
        height: 260,
        pleat: 'normal',
        mechanismSide: 'sag',
        caseType: 'standart_acik',
        ...product.defaultConfig,
      };
    }

    const priceCalc = calculateCurtainPrice(curtainConfig, product.price);
    const unitPrice = customPrice || priceCalc.finalPrice;
    const totalPrice = unitPrice;

    const itemId = `${product.id}-${curtainConfig.width}x${curtainConfig.height}-${curtainConfig.pleat || curtainConfig.mechanismSide || 'std'}-${selectedColor}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === itemId);

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        return next;
      }

      return [
        ...prev,
        {
          id: itemId,
          product,
          color: selectedColor,
          quantity,
          curtainConfig,
          unitPrice,
          totalPrice,
          customNote,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId && (i.product.id !== itemId)));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === itemId || i.product.id === itemId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    removeCoupon();
  };

  // Subtotal & Discounts
  const subtotal = items.reduce((acc, item) => acc + (item.unitPrice || item.product.price) * item.quantity, 0);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const minRequired = appliedCoupon.minSpend || 0;
    if (subtotal < minRequired) return 0;

    if (appliedCoupon.type === "percentage") {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    } else {
      return Math.min(subtotal, appliedCoupon.value);
    }
  }, [appliedCoupon, subtotal]);

  // Auto warning if subtotal drops below coupon minimum
  useEffect(() => {
    if (appliedCoupon && subtotal > 0 && subtotal < (appliedCoupon.minSpend || 0)) {
      setCouponError(
        `Kupon baremi (₺${appliedCoupon.minSpend?.toLocaleString("tr-TR")}) altına düşüldü. İndirim uygulanamıyor.`
      );
    } else if (appliedCoupon && subtotal >= (appliedCoupon.minSpend || 0)) {
      setCouponError(null);
    }
  }, [appliedCoupon, subtotal]);

  const applyCoupon = (code: string): boolean => {
    const cleanCode = code.trim().toUpperCase();
    const found = AVAILABLE_COUPONS.find((c) => c.code === cleanCode);

    if (!found) {
      setCouponError("Geçersiz kupon kodu. Lütfen kontrol ediniz.");
      return false;
    }

    const minRequired = found.minSpend || 0;
    if (subtotal < minRequired) {
      setCouponError(
        `Bu kuponun geçerli olması için sepet tutarınız en az ₺${minRequired.toLocaleString("tr-TR")} olmalıdır.`
      );
      return false;
    }

    setAppliedCoupon(found);
    setCouponError(null);
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    try {
      localStorage.removeItem("gokalp_perde_coupon");
    } catch (e) {
      console.error(e);
    }
  };

  // Shipping & Total
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discountAmount + shipping);
  const totalItemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  // Wishlist actions
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem("gokalp_perde_wishlist", JSON.stringify(next));
      } catch (e) {
        console.error("Failed to save wishlist", e);
      }
      return next;
    });
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlist.includes(productId);
  };

  // Terk Edilmiş Sepet Takibi
  const recordAbandonedCart = (name: string, phone: string) => {
    if (items.length === 0) return;
    const newEntry: AbandonedCart = {
      id: `AB-${Date.now()}`,
      customerName: name || "Misafir Ziyaretçi",
      phone: phone || "Belirtilmedi",
      items: [...items],
      subtotal,
      total,
      abandonedAt: new Date().toISOString(),
      recovered: false,
    };
    try {
      const existing = localStorage.getItem("gokalp_perde_abandoned_carts");
      const list: AbandonedCart[] = existing ? JSON.parse(existing) : [];
      const updated = [newEntry, ...list.filter((c) => c.phone !== phone).slice(0, 49)];
      localStorage.setItem("gokalp_perde_abandoned_carts", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to record abandoned cart", e);
    }
  };

  const createOrder = (orderData: Omit<Order, "id" | "createdAt" | "status">): Order => {
    const newOrder: Order = {
      ...orderData,
      id: `GP-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "processing",
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => {
      const updated = [newOrder, ...prev];
      try {
        localStorage.setItem("gokalp_perde_orders", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist orders", e);
      }
      return updated;
    });
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => {
      const now = new Date().toISOString();
      const updated = prev.map((o) => {
        if (o.id === orderId) {
          const updates: Partial<Order> = { status };
          if (status === "delivered" && !o.deliveredAt) {
            updates.deliveredAt = now;
          }
          if (status === "shipped" && !o.shippedAt) {
            updates.shippedAt = now;
          }
          return { ...o, ...updates };
        }
        return o;
      });
      try {
        localStorage.setItem("gokalp_perde_orders", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist orders", e);
      }
      return updated;
    });
  };

  const updateOrderShipping = (orderId: string, carrier: string, trackingNumber: string) => {
    setOrders((prev) => {
      const now = new Date().toISOString();
      const updated = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              trackingCarrier: carrier,
              trackingNumber: trackingNumber,
              shippedAt: o.shippedAt || now,
              status: "shipped" as OrderStatus,
            }
          : o
      );
      try {
        localStorage.setItem("gokalp_perde_orders", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist orders", e);
      }
      return updated;
    });
  };

  const exportOrdersToCSV = () => {
    exportCSV(orders);
  };

  // Category management
  const addCategory = (cat: Omit<Category, "id">): Category => {
    const slug =
      cat.slug ||
      cat.name.tr
        .toLowerCase()
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ı/g, "i")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    const newCategory: Category = {
      ...cat,
      id: `cat-${Date.now()}`,
      slug: slug || `category-${Date.now()}`,
    };

    setCategories((prev) => {
      const updated = [...prev, newCategory];
      try {
        localStorage.setItem("gokalp_perde_categories", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist categories", e);
      }
      return updated;
    });

    return newCategory;
  };

  const updateCategory = (id: string, data: Partial<Category>) => {
    setCategories((prev) => {
      const updated = prev.map((c) => (c.id === id ? { ...c, ...data } : c));
      try {
        localStorage.setItem("gokalp_perde_categories", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist categories", e);
      }
      return updated;
    });
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      try {
        localStorage.setItem("gokalp_perde_categories", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to persist categories", e);
      }
      return updated;
    });
  };

  // Real-time computed sales and inventory analytics
  const analytics = useMemo(() => {
    return calculateAnalytics(orders, products);
  }, [orders, products]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        subtotal,
        shipping,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        total,
        totalItemCount,
        giftWrap,
        setGiftWrap,
        quickViewProduct,
        setQuickViewProduct,
        isCheckoutOpen,
        setIsCheckoutOpen,
        products,
        setProducts,
        orders,
        createOrder,
        updateOrderStatus,
        updateOrderShipping,
        exportOrdersToCSV,
        analytics,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        resetToYearlyDemoOrders,
        appliedCoupon,
        couponError,
        applyCoupon,
        removeCoupon,
        discountAmount,
        wishlist,
        toggleWishlist,
        isInWishlist,
        isWishlistOpen,
        setIsWishlistOpen,
        recordAbandonedCart,
        selectedCategory,
        setSelectedCategory,
        catalogSearch,
        setCatalogSearch,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
