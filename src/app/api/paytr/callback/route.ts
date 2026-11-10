import { NextRequest, NextResponse } from "next/server";
import { validatePayTrCallbackHash } from "@/utils/paytr";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const body: Record<string, string> = {};
    formData.forEach((value, key) => {
      body[key] = value.toString();
    });

    const isValid = validatePayTrCallbackHash(body);

    if (!isValid && process.env.PAYTR_TEST_MODE !== "1") {
      console.error("PayTR callback hash validation failed:", body);
      return new NextResponse("PAYTR notice failed: bad hash", { status: 400 });
    }

    const { merchant_oid, status, total_amount } = body;

    if (status === "success") {
      // Payment successful
      console.log(`[PayTR Webhook] Sipariş Başarılı: ${merchant_oid}, Tutar: ${total_amount}`);
      // In production, database order status is updated here
    } else {
      console.warn(`[PayTR Webhook] Sipariş Başarısız: ${merchant_oid}, Neden: ${body.failed_reason_msg}`);
    }

    // PayTR requires exactly "OK" as plain text response
    return new NextResponse("OK", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  } catch (error: any) {
    console.error("PayTR callback error:", error);
    return new NextResponse("PAYTR notice failed", { status: 500 });
  }
}
