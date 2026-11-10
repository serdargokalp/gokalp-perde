import { NextRequest, NextResponse } from "next/server";
import {
  UserAddress,
  getServerCustomerStore,
  get10DigitPhoneNumber,
} from "@/types/customer";

export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id: addressId } = await props.params;
    const body = await request.json();
    const { phone, title, address, city, district, postalCode, isDefault, recipientName } = body;

    if (!addressId) {
      return NextResponse.json(
        { success: false, message: "Adres ID belirtilmedi." },
        { status: 400 }
      );
    }

    const store = getServerCustomerStore();
    let targetPhone = phone;

    // If phone is not passed, search across store for the address
    if (!targetPhone) {
      for (const p of Object.keys(store)) {
        if (store[p].addresses?.some((a) => a.id === addressId)) {
          targetPhone = p;
          break;
        }
      }
    }

    if (!targetPhone) {
      return NextResponse.json(
        { success: false, message: "Güncellenecek adres bulunamadı." },
        { status: 404 }
      );
    }

    const phone10 = get10DigitPhoneNumber(targetPhone);
    const customer = store[phone10];

    if (!customer || !customer.addresses) {
      return NextResponse.json(
        { success: false, message: "Müşteri veya adres bulunamadı." },
        { status: 404 }
      );
    }

    const addressIndex = customer.addresses.findIndex((a) => a.id === addressId);
    if (addressIndex === -1) {
      return NextResponse.json(
        { success: false, message: "Adres bulunamadı." },
        { status: 404 }
      );
    }

    // If making this address default, clear other addresses' default status
    if (isDefault) {
      customer.addresses = customer.addresses.map((a) => ({
        ...a,
        isDefault: false,
      }));
    }

    const existingAddr = customer.addresses[addressIndex];
    const updatedAddr: UserAddress = {
      ...existingAddr,
      ...(title !== undefined && { title }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(district !== undefined && { district }),
      ...(postalCode !== undefined && { postalCode }),
      ...(recipientName !== undefined && { recipientName }),
      ...(isDefault !== undefined && { isDefault }),
    };

    customer.addresses[addressIndex] = updatedAddr;

    if (updatedAddr.isDefault) {
      customer.defaultAddressId = updatedAddr.id;
      customer.address = updatedAddr.address;
      customer.city = updatedAddr.city;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Adres başarıyla güncellendi.",
        address: updatedAddr,
        addresses: customer.addresses,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("API PUT customer/addresses/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Sunucu hatası" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id: addressId } = await props.params;
    const { searchParams } = new URL(request.url);
    let targetPhone = searchParams.get("phone") || request.headers.get("x-customer-phone");

    const store = getServerCustomerStore();

    if (!targetPhone) {
      for (const p of Object.keys(store)) {
        if (store[p].addresses?.some((a) => a.id === addressId)) {
          targetPhone = p;
          break;
        }
      }
    }

    if (!targetPhone) {
      return NextResponse.json(
        { success: false, message: "Silinecek adres bulunamadı." },
        { status: 404 }
      );
    }

    const phone10 = get10DigitPhoneNumber(targetPhone);
    const customer = store[phone10];

    if (!customer || !customer.addresses) {
      return NextResponse.json(
        { success: false, message: "Müşteri veya adres bulunamadı." },
        { status: 404 }
      );
    }

    const targetAddr = customer.addresses.find((a) => a.id === addressId);
    if (!targetAddr) {
      return NextResponse.json(
        { success: false, message: "Adres bulunamadı." },
        { status: 404 }
      );
    }

    const wasDefault = targetAddr.isDefault;
    customer.addresses = customer.addresses.filter((a) => a.id !== addressId);

    // If deleted address was default, designate the first remaining as default
    if (wasDefault && customer.addresses.length > 0) {
      customer.addresses[0].isDefault = true;
      customer.defaultAddressId = customer.addresses[0].id;
      customer.address = customer.addresses[0].address;
      customer.city = customer.addresses[0].city;
    } else if (customer.addresses.length === 0) {
      customer.defaultAddressId = undefined;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Adres başarıyla silindi.",
        addresses: customer.addresses,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("API DELETE customer/addresses/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Sunucu hatası" },
      { status: 500 }
    );
  }
}
