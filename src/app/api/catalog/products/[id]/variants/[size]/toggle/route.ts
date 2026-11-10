import { NextRequest, NextResponse } from "next/server";
import { getExtendedProduct, toggleVariantAvailability, updateVariant } from "@/utils/stock";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; size: string }> }
) {
  return handleToggle(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string; size: string }> }
) {
  return handleToggle(request, context);
}

async function handleToggle(
  request: NextRequest,
  context: { params: Promise<{ id: string; size: string }> }
) {
  try {
    const { id, size } = await context.params;
    const numericSize = parseInt(size, 10);

    if (isNaN(numericSize) || numericSize <= 0) {
      return NextResponse.json(
        { success: false, error: "Geçersiz numara formatı" },
        { status: 400 }
      );
    }

    const product = getExtendedProduct(id);
    if (!product) {
      return NextResponse.json(
        { success: false, error: `Ürün bulunamadı: ${id}` },
        { status: 404 }
      );
    }

    // İstek gövdesi varsa oku (opsiyonel isAvailable veya stock)
    let forceState: boolean | undefined = undefined;
    let newStock: number | undefined = undefined;

    try {
      const body = await request.json();
      if (typeof body?.isAvailable === "boolean") {
        forceState = body.isAvailable;
      }
      if (typeof body?.stock === "number") {
        newStock = Math.max(0, body.stock);
      }
    } catch {
      // Gövde boş ise varsayılan toggle işlemi uygulanır
    }

    if (newStock !== undefined) {
      updateVariant(product.id, numericSize, { stock: newStock });
    }

    const result = toggleVariantAvailability(product.id, numericSize, forceState);

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Numara durumu güncellenemedi" },
        { status: 500 }
      );
    }

    const stateDesc = result.isAvailable ? "satışa açıldı" : "satıştan kaldırıldı (pasif)";

    return NextResponse.json({
      success: true,
      productId: product.id,
      size: result.size,
      isAvailable: result.isAvailable,
      stock: result.stock,
      message: `${result.size} numara başarıyla ${stateDesc}.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Numara durumu değiştirilirken hata oluştu" },
      { status: 500 }
    );
  }
}
