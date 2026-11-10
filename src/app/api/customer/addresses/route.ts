import { NextRequest, NextResponse } from "next/server";
import {
  UserAddress,
  CustomerProfile,
  getServerCustomerStore,
  get10DigitPhoneNumber,
} from "@/types/customer";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phoneParam = searchParams.get("phone") || request.headers.get("x-customer-phone");

    if (!phoneParam) {
      return NextResponse.json(
        { success: false, message: "Telefon numarası (phone) parametresi gereklidir.", addresses: [] },
        { status: 400 }
      );
    }

    const phone10 = get10DigitPhoneNumber(phoneParam);
    const store = getServerCustomerStore();
    const customer = store[phone10];

    if (!customer) {
      return NextResponse.json(
        { success: true, addresses: [], defaultAddress: null },
        { status: 200 }
      );
    }

    const addresses = customer.addresses || [];
    const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;

    return NextResponse.json(
      {
        success: true,
        addresses,
        defaultAddress,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("API GET customer/addresses error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Sunucu hatası" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, address } = body;

    if (!phone || typeof phone !== "string") {
      return NextResponse.json(
        { success: false, message: "Müşteri telefon numarası zorunludur." },
        { status: 400 }
      );
    }

    if (!address || !address.address || !address.city) {
      return NextResponse.json(
        { success: false, message: "Adres metni ve şehir bilgisi zorunludur." },
        { status: 400 }
      );
    }

    const phone10 = get10DigitPhoneNumber(phone);
    const store = getServerCustomerStore();

    if (!store[phone10]) {
      const formattedPhone = phone.startsWith("+")
        ? phone
        : `+90 ${phone10.slice(0, 3)} ${phone10.slice(3, 6)} ${phone10.slice(6, 8)} ${phone10.slice(8, 10)}`;

      store[phone10] = {
        id: `cust-${Date.now()}`,
        phone: formattedPhone,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
    }

    const customer = store[phone10];
    const isFirstAddress = !customer.addresses || customer.addresses.length === 0;
    const shouldBeDefault = Boolean(address.isDefault || isFirstAddress);

    // If making this one default, unset default on others
    if (shouldBeDefault && customer.addresses) {
      customer.addresses = customer.addresses.map((a) => ({
        ...a,
        isDefault: false,
      }));
    }

    const newAddressId = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newAddress: UserAddress = {
      id: newAddressId,
      title: address.title || (shouldBeDefault ? "Varsayılan Adres" : "Teslimat Adresi"),
      address: address.address,
      city: address.city,
      district: address.district || "",
      postalCode: address.postalCode || "",
      recipientName: address.recipientName || customer.name || "",
      phone: address.phone || customer.phone || phone,
      isDefault: shouldBeDefault,
      createdAt: new Date().toISOString(),
    };

    customer.addresses = [...(customer.addresses || []), newAddress];
    if (shouldBeDefault) {
      customer.defaultAddressId = newAddress.id;
      customer.address = newAddress.address;
      customer.city = newAddress.city;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Adres başarıyla eklendi.",
        address: newAddress,
        addresses: customer.addresses,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("API POST customer/addresses error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Sunucu hatası" },
      { status: 500 }
    );
  }
}
