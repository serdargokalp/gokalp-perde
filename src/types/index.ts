import { CurtainConfiguration, CurtainType } from './curtain';

export type Language = 'tr' | 'en';

export interface Category {
  id: string;
  slug: string;
  name: {
    tr: string;
    en: string;
  };
  description?: {
    tr: string;
    en: string;
  };
  curtainType?: CurtainType;
  image?: string;
  badge?: string;
  isActive: boolean;
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
  description: string;
}

export interface AbandonedCart {
  id: string;
  customerName: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  total?: number;
  createdAt?: string;
  abandonedAt?: string;
  recovered?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: {
    tr: string;
    en: string;
  };
  subtitle?: {
    tr: string;
    en: string;
  };
  category: string;
  curtainType: CurtainType;
  price: number; // Metre tül veya m² başlangıç birim fiyatı
  originalPrice?: number;
  currency: string;
  images: string[];
  colors: string[];
  sizes: number[]; // Uyumluluk
  heelHeight?: string; // Uyumluluk
  material: {
    tr: string;
    en: string;
  };
  careInstructions?: {
    tr: string;
    en: string;
  };
  lightTransmission?: {
    tr: string;
    en: string;
  };
  description: {
    tr: string;
    en: string;
  };
  features: {
    tr: string[];
    en: string[];
  };
  defaultConfig?: Partial<CurtainConfiguration>;
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  rating?: number;
  reviewCount?: number;
}

export interface CartItem {
  id?: string;
  product: Product;
  quantity: number;
  color: string;
  size?: number; // Geriye dönük uyumluluk
  curtainConfig?: CurtainConfiguration;
  unitPrice?: number;
  totalPrice?: number;
  monogram?: string;
  customNote?: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  district?: string;
  postalCode?: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'credit_card' | 'bank_transfer' | 'whatsapp';
  status: OrderStatus;
  createdAt: string;
  trackingNumber?: string;
  trackingCarrier?: string;
  shippedAt?: string;
  deliveredAt?: string;
  couponCode?: string;
  discountAmount?: number;
  specialNote?: string;
}

export interface DailySalesMetric {
  date: string;
  label: string;
  revenue: number;
  orderCount: number;
}

export interface MonthlySalesMetric {
  month: string;
  label: string;
  revenue: number;
  orderCount: number;
}

export interface TopProductMetric {
  product: Product;
  totalQuantity: number;
  totalRevenue: number;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalItemsSold: number;
  deliveredOrdersCount: number;
  processingOrdersCount: number;
  shippedOrdersCount: number;
  cancelledOrdersCount: number;
  dailySales: any[];
  monthlySales: any[];
  yearlySales: any[];
  topSellingProducts: any[];
  todayRevenue?: number;
  todayOrders?: number;
  thisMonthRevenue?: number;
  thisMonthOrders?: number;
  pendingOrdersCount?: number;
  dailyMetrics?: DailySalesMetric[];
  monthlyMetrics?: MonthlySalesMetric[];
  topProducts?: TopProductMetric[];
}

export * from './curtain';
