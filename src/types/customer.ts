export interface UserAddress {
  id: string;
  title: string;
  address: string;
  city: string;
  district?: string;
  postalCode?: string;
  recipientName?: string;
  phone?: string;
  isDefault?: boolean;
  createdAt?: string;
}

export interface CustomerProfile {
  id?: string;
  phone: string;
  name?: string;
  email?: string;
  address?: string;
  city?: string;
  district?: string;
  addresses: UserAddress[];
  createdAt?: string;
  updatedAt?: string;
  isVip?: boolean;
  defaultAddressId?: string;
}

// Backward-compatible alias
export type Customer = CustomerProfile;

export interface CheckoutDraft {
  step?: "address" | "payment" | "review" | "otp" | string;
  customerPhone?: string;
  customerName?: string;
  customerEmail?: string;
  selectedAddressId?: string | null;
  selectedAddress?: UserAddress | null;
  guestAddress?: {
    title?: string;
    address: string;
    city: string;
    district?: string;
    recipientName?: string;
    phone?: string;
  };
  paymentMethod?: "credit_card" | "bank_transfer" | "whatsapp" | string;
  installmentPlan?: {
    cardFamily: string;
    installments: number;
    monthlyAmount: number;
    totalAmount: number;
  } | null;
  notes?: string;
  couponCode?: string;
  giftWrap?: boolean;
  lastUpdated: number;
}

export interface VerifyOtpRequest {
  phone: string;
  code: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  customer?: CustomerProfile;
  debugCode?: string;
}

export interface AddressListResponse {
  success: boolean;
  addresses: UserAddress[];
  defaultAddress?: UserAddress | null;
  message?: string;
}

export interface AddressMutationResponse {
  success: boolean;
  address?: UserAddress;
  addresses?: UserAddress[];
  message: string;
}

// Helper to normalize phone numbers
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function get10DigitPhoneNumber(phone: string): string {
  const cleaned = cleanPhoneNumber(phone);
  return cleaned.length > 10 ? cleaned.slice(-10) : cleaned;
}

// Pre-seeded VIP and Registered Customers pool with their full addresses
export const PRESEEDED_CUSTOMERS_MAP: Record<string, CustomerProfile> = {
  // Defne Koçer - VIP Luxury Client
  "5329904123": {
    id: "cust-defne-kocer",
    phone: "+90 532 990 41 23",
    name: "Defne Koçer",
    email: "defne.kocer@icloud.com",
    address: "Abdi İpekçi Cad. No:52/6, Nişantaşı",
    city: "İstanbul",
    district: "Şişli",
    isVip: true,
    createdAt: "2026-01-15T10:00:00.000Z",
    addresses: [
      {
        id: "addr-defne-1",
        title: "Ev (Nişantaşı)",
        address: "Abdi İpekçi Cad. No:52/6, Nişantaşı",
        city: "İstanbul",
        district: "Şişli",
        postalCode: "34367",
        recipientName: "Defne Koçer",
        phone: "+90 532 990 41 23",
        isDefault: true,
        createdAt: "2026-01-15T10:00:00.000Z",
      },
      {
        id: "addr-defne-2",
        title: "Atölye / Ofis (Levent)",
        address: "Büyükdere Cad. Maya Akar Center K:11, Levent",
        city: "İstanbul",
        district: "Beşiktaş",
        postalCode: "34394",
        recipientName: "Defne Koçer",
        phone: "+90 532 990 41 23",
        isDefault: false,
        createdAt: "2026-02-01T14:30:00.000Z",
      },
    ],
    defaultAddressId: "addr-defne-1",
  },

  // Aylin Soydan - VIP Client
  "5324112089": {
    id: "cust-aylin-soydan",
    phone: "+90 532 411 20 89",
    name: "Aylin Soydan",
    email: "aylin.soydan@gmail.com",
    address: "Zorlu Center Kule 2 D:142, Beşiktaş",
    city: "İstanbul",
    district: "Beşiktaş",
    isVip: true,
    createdAt: "2026-02-10T12:00:00.000Z",
    addresses: [
      {
        id: "addr-aylin-1",
        title: "Ev (Beşiktaş)",
        address: "Zorlu Center Kule 2 D:142, Beşiktaş",
        city: "İstanbul",
        district: "Beşiktaş",
        postalCode: "34340",
        recipientName: "Aylin Soydan",
        phone: "+90 532 411 20 89",
        isDefault: true,
        createdAt: "2026-02-10T12:00:00.000Z",
      },
    ],
    defaultAddressId: "addr-aylin-1",
  },

  // Selin Demirel - İzmir VIP Client
  "5423314577": {
    id: "cust-selin-demirel",
    phone: "+90 542 331 45 77",
    name: "Selin Demirel",
    email: "selin.demirel@outlook.com",
    address: "Alsancak Mah. Atatürk Cad. No:88/4, Konak",
    city: "İzmir",
    district: "Konak",
    isVip: true,
    createdAt: "2026-03-05T09:30:00.000Z",
    addresses: [
      {
        id: "addr-selin-1",
        title: "Ev (Alsancak)",
        address: "Alsancak Mah. Atatürk Cad. No:88/4, Konak",
        city: "İzmir",
        district: "Konak",
        postalCode: "35220",
        recipientName: "Selin Demirel",
        phone: "+90 542 331 45 77",
        isDefault: true,
        createdAt: "2026-03-05T09:30:00.000Z",
      },
    ],
    defaultAddressId: "addr-selin-1",
  },

  // Melisa Karaca - Kadıköy Art Atelier
  "5338921402": {
    id: "cust-melisa-karaca",
    phone: "+90 533 892 14 02",
    name: "Melisa Karaca",
    email: "melisakaraca@artatelier.com",
    address: "Bağdat Caddesi No:312 K:3, Kadıköy",
    city: "İstanbul",
    district: "Kadıköy",
    createdAt: "2026-03-12T11:00:00.000Z",
    addresses: [
      {
        id: "addr-melisa-1",
        title: "Atölye (Kadıköy)",
        address: "Bağdat Caddesi No:312 K:3, Kadıköy",
        city: "İstanbul",
        district: "Kadıköy",
        postalCode: "34728",
        recipientName: "Melisa Karaca",
        phone: "+90 533 892 14 02",
        isDefault: true,
        createdAt: "2026-03-12T11:00:00.000Z",
      },
    ],
    defaultAddressId: "addr-melisa-1",
  },
};

// Global in-memory customer store for server-side API consistency
declare global {
  // eslint-disable-next-line no-var
  var __gokalp_perde_customers: Record<string, CustomerProfile> | undefined;
}

export function getServerCustomerStore(): Record<string, CustomerProfile> {
  if (!globalThis.__gokalp_perde_customers) {
    globalThis.__gokalp_perde_customers = JSON.parse(
      JSON.stringify(PRESEEDED_CUSTOMERS_MAP)
    );
  }
  return globalThis.__gokalp_perde_customers!;
}

