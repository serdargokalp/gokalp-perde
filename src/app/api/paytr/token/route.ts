import { NextRequest, NextResponse } from "next/server";
import { createPayTrPaymentToken, CreatePayTrTokenInput } from "@/utils/paytr";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      orderId,
      amount,
      email,
      userName,
      phone,
      address,
      basket,
      installments,
    } = body;

    if (!orderId || !amount || !email || !userName || !phone || !address || !basket) {
      return NextResponse.json(
        { success: false, error: "Eksik sipariş veya müşteri bilgisi" },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const input: CreatePayTrTokenInput = {
      orderId,
      amount: parseFloat(amount),
      email,
      userName,
      phone,
      address,
      basket,
      installments: installments ? parseInt(installments, 10) : 1,
      ip,
    };

    const result = await createPayTrPaymentToken(input);

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "PayTR token oluşturma hatası" },
      { status: 500 }
    );
  }
}
