import { NextRequest, NextResponse } from "next/server";
import {
  CustomerProfile,
  PRESEEDED_CUSTOMERS_MAP,
  get10DigitPhoneNumber,
} from "@/types/customer";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, code } = body;

    if (!phone || typeof phone !== "string") {
      return NextResponse.json(
        { success: false, message: "Geçerli bir telefon numarası girilmelidir." },
        { status: 400 }
      );
    }

    const phone10 = get10DigitPhoneNumber(phone);
    if (phone10.length < 10) {
      return NextResponse.json(
        { success: false, message: "Telefon numarası en az 10 haneli olmalıdır." },
        { status: 400 }
      );
    }

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json(
        { success: false, message: "SMS doğrulama kodu gereklidir." },
        { status: 400 }
      );
    }

    const trimmedCode = code.trim();
    // Accept master test code "123456" or any valid 6-digit simulated code
    const isValid = trimmedCode === "123456" || /^\d{6}$/.test(trimmedCode);

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Girdiğiniz SMS doğrulama kodu geçersiz veya süresi dolmuş." },
        { status: 401 }
      );
    }

    // 1. Check preseeded luxury customers pool (e.g. Defne Koçer)
    let customer: CustomerProfile | null = null;
    if (PRESEEDED_CUSTOMERS_MAP[phone10]) {
      customer = { ...PRESEEDED_CUSTOMERS_MAP[phone10] };
    }

    // 2. If not found, create new customer profile
    if (!customer) {
      const formattedPhone = phone.startsWith("+")
        ? phone
        : `+90 ${phone10.slice(0, 3)} ${phone10.slice(3, 6)} ${phone10.slice(6, 8)} ${phone10.slice(8, 10)}`;

      customer = {
        id: `cust-${Date.now()}`,
        phone: formattedPhone,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
    }

    // Ensure defaultAddressId is correctly set if addresses exist
    const defaultAddr =
      customer.addresses.find((a) => a.isDefault) || customer.addresses[0];
    if (defaultAddr) {
      defaultAddr.isDefault = true;
      customer.defaultAddressId = defaultAddr.id;
    }

    return NextResponse.json(
      {
        success: true,
        message: "SMS doğrulama başarılı! Hoş geldiniz.",
        customer,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("API verify-otp error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Sunucu hatası oluştu." },
      { status: 500 }
    );
  }
}
