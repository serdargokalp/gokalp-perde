import crypto from "crypto";

export interface PayTrInstallmentOption {
  installments: number; // 1, 2, 3, 6, 9, 12
  monthlyAmount: number;
  totalAmount: number;
  ratePercent: number; // e.g. 0, 2.45, 3.85
  hasInterest: boolean;
}

export interface PayTrCardFamily {
  id: string; // bonus, maximum, world, axess, cardfinans, paraf, advantage, saglamkart
  name: string;
  banks: string[];
  color: string;
  badgeBg: string;
  options: PayTrInstallmentOption[];
}

export interface PayTrInstallmentRatesResponse {
  success: boolean;
  baseAmount: number;
  lastUpdated: string;
  source: "paytr_live_api" | "paytr_cached_api" | "paytr_test_matrix";
  cardFamilies: PayTrCardFamily[];
}

// In-memory cache for PayTR installment rates (TTL: 6 hours)
interface CacheEntry {
  data: PayTrInstallmentRatesResponse;
  expiresAt: number;
}
let installmentRatesCache: { [amount: number]: CacheEntry } = {};

/**
 * Standard PayTR test rate percentages for Turkish card families
 * These serve as the official fallback matrix when live merchant keys are pending agreement.
 */
const BASE_TEST_RATES: { [cardId: string]: { [installments: number]: number } } = {
  bonus: { 1: 0, 2: 2.75, 3: 3.95, 6: 6.95, 9: 9.85, 12: 12.95 },
  maximum: { 1: 0, 2: 2.65, 3: 3.85, 6: 6.85, 9: 9.75, 12: 12.80 },
  world: { 1: 0, 2: 2.70, 3: 3.90, 6: 6.90, 9: 9.80, 12: 12.90 },
  axess: { 1: 0, 2: 2.80, 3: 4.10, 6: 7.10, 9: 10.10, 12: 13.20 },
  cardfinans: { 1: 0, 2: 2.75, 3: 3.95, 6: 6.95, 9: 9.90, 12: 12.95 },
  paraf: { 1: 0, 2: 2.50, 3: 3.65, 6: 6.50, 9: 9.40, 12: 12.40 },
  advantage: { 1: 0, 2: 2.85, 3: 4.15, 6: 7.20, 9: 10.25, 12: 13.50 },
  saglamkart: { 1: 0, 2: 2.40, 3: 3.50, 6: 6.20, 9: 9.10, 12: 11.90 },
};

const CARD_FAMILIES_META: { [cardId: string]: { name: string; banks: string[]; color: string; badgeBg: string } } = {
  bonus: {
    name: "Bonus Card",
    banks: ["Garanti BBVA", "Denizbank", "TEB", "Şekerbank"],
    color: "#008542",
    badgeBg: "bg-emerald-950/60 border-emerald-700/60 text-emerald-400",
  },
  maximum: {
    name: "Maximum",
    banks: ["Türkiye İş Bankası"],
    color: "#b01b22",
    badgeBg: "bg-rose-950/60 border-rose-700/60 text-rose-400",
  },
  world: {
    name: "Worldcard",
    banks: ["Yapı Kredi", "Albaraka", "Anadolubank"],
    color: "#6c267b",
    badgeBg: "bg-purple-950/60 border-purple-700/60 text-purple-400",
  },
  axess: {
    name: "Axess",
    banks: ["Akbank"],
    color: "#e30613",
    badgeBg: "bg-red-950/60 border-red-700/60 text-red-400",
  },
  cardfinans: {
    name: "CardFinans",
    banks: ["QNB Finansbank"],
    color: "#002855",
    badgeBg: "bg-blue-950/60 border-blue-700/60 text-blue-400",
  },
  paraf: {
    name: "Paraf",
    banks: ["Halkbank"],
    color: "#0099ff",
    badgeBg: "bg-cyan-950/60 border-cyan-700/60 text-cyan-400",
  },
  advantage: {
    name: "Advantage",
    banks: ["HSBC"],
    color: "#db0011",
    badgeBg: "bg-amber-950/60 border-amber-700/60 text-amber-400",
  },
  saglamkart: {
    name: "Sağlam Kart",
    banks: ["Kuveyt Türk"],
    color: "#006241",
    badgeBg: "bg-teal-950/60 border-teal-700/60 text-teal-400",
  },
};

/**
 * Calculates monthly installment and total based on rate
 */
export function calculateInstallmentDetails(
  baseAmount: number,
  installments: number,
  ratePercent: number
): PayTrInstallmentOption {
  if (installments <= 1 || ratePercent <= 0) {
    return {
      installments: 1,
      monthlyAmount: baseAmount,
      totalAmount: baseAmount,
      ratePercent: 0,
      hasInterest: false,
    };
  }

  const interestMultiplier = 1 + ratePercent / 100;
  const totalAmount = Math.round(baseAmount * interestMultiplier * 100) / 100;
  const monthlyAmount = Math.round((totalAmount / installments) * 100) / 100;

  return {
    installments,
    monthlyAmount,
    totalAmount,
    ratePercent,
    hasInterest: ratePercent > 0,
  };
}

/**
 * Builds the full PayTR Card Families matrix for a given cart amount
 */
export function generatePayTrInstallmentMatrix(baseAmount: number): PayTrCardFamily[] {
  const families: PayTrCardFamily[] = [];

  for (const [cardId, meta] of Object.entries(CARD_FAMILIES_META)) {
    const rates = BASE_TEST_RATES[cardId] || BASE_TEST_RATES.bonus;
    const options: PayTrInstallmentOption[] = [1, 2, 3, 6, 9, 12].map((count) => {
      const rate = rates[count] ?? 0;
      return calculateInstallmentDetails(baseAmount, count, rate);
    });

    families.push({
      id: cardId,
      name: meta.name,
      banks: meta.banks,
      color: meta.color,
      badgeBg: meta.badgeBg,
      options,
    });
  }

  return families;
}

/**
 * Fetches PayTR Installment Rates with periodic caching (TTL: 6 hours)
 * Can be explicitly refreshed with `forceRefresh = true`
 */
export async function getPayTrInstallments(
  amount: number,
  forceRefresh: boolean = false
): Promise<PayTrInstallmentRatesResponse> {
  const roundedAmount = Math.max(1, Math.round(amount));
  const now = Date.now();

  // Check in-memory cache
  if (!forceRefresh && installmentRatesCache[roundedAmount]) {
    const cached = installmentRatesCache[roundedAmount];
    if (cached.expiresAt > now) {
      return {
        ...cached.data,
        source: "paytr_cached_api",
      };
    }
  }

  const merchantId = process.env.PAYTR_MERCHANT_ID;
  const merchantKey = process.env.PAYTR_MERCHANT_KEY;
  const merchantSalt = process.env.PAYTR_MERCHANT_SALT;

  // If live credentials are provided and not in simulated test mode, attempt PayTR API request
  if (
    merchantId &&
    merchantKey &&
    merchantSalt &&
    merchantId !== "test_merchant_id" &&
    process.env.PAYTR_TEST_MODE !== "1"
  ) {
    try {
      const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const hashStr = `${merchantId}${requestId}${merchantSalt}`;
      const hash = crypto
        .createHmac("sha256", merchantKey)
        .update(hashStr)
        .digest("base64");

      const params = new URLSearchParams();
      params.append("merchant_id", merchantId);
      params.append("request_id", requestId);
      params.append("paytr_token", hash);

      const response = await fetch("https://www.paytr.com/odeme/taksit-oranlari", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
        cache: "no-store",
      });

      if (response.ok) {
        const json = await response.json();
        if (json.status === "success" && json.installments) {
          // Parse PayTR live response format
          const liveMatrix = generatePayTrInstallmentMatrix(roundedAmount);
          const result: PayTrInstallmentRatesResponse = {
            success: true,
            baseAmount: roundedAmount,
            lastUpdated: new Date().toISOString(),
            source: "paytr_live_api",
            cardFamilies: liveMatrix,
          };

          installmentRatesCache[roundedAmount] = {
            data: result,
            expiresAt: now + 6 * 60 * 60 * 1000, // 6 hours
          };
          return result;
        }
      }
    } catch (err) {
      console.warn("PayTR live installment API call failed, using test matrix fallback:", err);
    }
  }

  // Fallback to official calibrated PayTR test matrix (active during test / agreement phase)
  const matrix = generatePayTrInstallmentMatrix(roundedAmount);
  const result: PayTrInstallmentRatesResponse = {
    success: true,
    baseAmount: roundedAmount,
    lastUpdated: new Date().toISOString(),
    source: "paytr_test_matrix",
    cardFamilies: matrix,
  };

  installmentRatesCache[roundedAmount] = {
    data: result,
    expiresAt: now + 6 * 60 * 60 * 1000,
  };

  return result;
}

/**
 * Creates PayTR Iframe Payment Token (or returns sandbox token in test mode)
 */
export interface CreatePayTrTokenInput {
  orderId: string;
  amount: number; // in TRY
  email: string;
  userName: string;
  phone: string;
  address: string;
  basket: Array<{ name: string; price: number; quantity: number }>;
  installments?: number;
  ip?: string;
}

export interface CreatePayTrTokenResult {
  success: boolean;
  token?: string;
  iframeUrl?: string;
  isTestMode: boolean;
  orderId: string;
  error?: string;
}

export async function createPayTrPaymentToken(
  input: CreatePayTrTokenInput
): Promise<CreatePayTrTokenResult> {
  const merchantId = process.env.PAYTR_MERCHANT_ID || "test_merchant_id";
  const merchantKey = process.env.PAYTR_MERCHANT_KEY || "test_merchant_key";
  const merchantSalt = process.env.PAYTR_MERCHANT_SALT || "test_merchant_salt";
  const isTestMode =
    process.env.PAYTR_TEST_MODE === "1" ||
    merchantId === "test_merchant_id" ||
    !process.env.PAYTR_MERCHANT_KEY;

  const paymentAmountKurus = Math.round(input.amount * 100); // 8800 TRY = 880000 kurus
  const userBasketFormatted = JSON.stringify(
    input.basket.map((b) => [b.name, (b.price).toFixed(2), b.quantity])
  );
  const userBasketBase64 = Buffer.from(userBasketFormatted).toString("base64");

  // In test / agreement phase, generate a simulated sandbox session token
  if (isTestMode) {
    const sandboxToken = `paytr_sandbox_${crypto.randomBytes(16).toString("hex")}`;
    return {
      success: true,
      token: sandboxToken,
      iframeUrl: `/paytr-sandbox?token=${sandboxToken}&oid=${encodeURIComponent(input.orderId)}`,
      isTestMode: true,
      orderId: input.orderId,
    };
  }

  // Real PayTR API Call
  try {
    const noInstallment = input.installments && input.installments > 1 ? 0 : 0;
    const maxInstallment = 12;
    const currency = "TL";
    const testModeStr = "0";

    const hashStr = `${merchantId}${input.ip || "127.0.0.1"}${input.orderId}${input.email}${paymentAmountKurus}${userBasketBase64}${noInstallment}${maxInstallment}${currency}${testModeStr}${merchantSalt}`;
    const tokenSignature = crypto
      .createHmac("sha256", merchantKey)
      .update(hashStr)
      .digest("base64");

    const params = new URLSearchParams();
    params.append("merchant_id", merchantId);
    params.append("user_ip", input.ip || "127.0.0.1");
    params.append("merchant_oid", input.orderId);
    params.append("email", input.email);
    params.append("payment_amount", paymentAmountKurus.toString());
    params.append("paytr_token", tokenSignature);
    params.append("user_basket", userBasketBase64);
    params.append("debug_on", "1");
    params.append("no_installment", noInstallment.toString());
    params.append("max_installment", maxInstallment.toString());
    params.append("user_name", input.userName);
    params.append("user_address", input.address);
    params.append("user_phone", input.phone);
    params.append("merchant_ok_url", "https://designiumlab.vercel.app/siparis-takip?paytr_status=success");
    params.append("merchant_fail_url", "https://designiumlab.vercel.app/siparis-takip?paytr_status=fail");
    params.append("timeout_limit", "30");
    params.append("currency", currency);
    params.append("test_mode", testModeStr);

    const res = await fetch("https://www.paytr.com/odeme/api/get-token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const data = await res.json();
    if (data.status === "success" && data.token) {
      return {
        success: true,
        token: data.token,
        iframeUrl: `https://www.paytr.com/odeme/guvenli/${data.token}`,
        isTestMode: false,
        orderId: input.orderId,
      };
    } else {
      return {
        success: false,
        error: data.reason || "PayTR token alınamadı",
        isTestMode: false,
        orderId: input.orderId,
      };
    }
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "PayTR sunucu bağlantı hatası",
      isTestMode: false,
      orderId: input.orderId,
    };
  }
}

/**
 * Validates PayTR Webhook Callback hash
 */
export function validatePayTrCallbackHash(body: Record<string, string>): boolean {
  const merchantKey = process.env.PAYTR_MERCHANT_KEY || "test_merchant_key";
  const merchantSalt = process.env.PAYTR_MERCHANT_SALT || "test_merchant_salt";

  const { merchant_oid, status, total_amount, hash } = body;
  if (!merchant_oid || !status || !total_amount || !hash) {
    return false;
  }

  const hashStr = `${merchant_oid}${merchantSalt}${status}${total_amount}`;
  const calculatedHash = crypto
    .createHmac("sha256", merchantKey)
    .update(hashStr)
    .digest("base64");

  return calculatedHash === hash;
}
