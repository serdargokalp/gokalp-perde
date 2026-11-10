import { NextRequest, NextResponse } from "next/server";
import {
  getExtendedProduct,
  bulkUpdateVariants,
  updateVariant,
  getProductVariants,
} from "@/utils/stock";
import { UpdateVariantItem } from "@/types/catalog";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = getExtendedProduct(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: `Ürün bulunamadı: ${id}` },
        { status: 404 }
      );
    }

    const variants = getProductVariants(product.id);

    return NextResponse.json({
      success: true,
      productId: product.id,
      productName: product.name,
      totalStock: product.totalStock,
      availableSizes: product.availableSizes,
      variants,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Varyantlar getirilemedi" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = getExtendedProduct(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: `Ürün bulunamadı: ${id}` },
        { status: 404 }
      );
    }

    const body = await request.json();

    let itemsToUpdate: UpdateVariantItem[] = [];

    if (Array.isArray(body)) {
      itemsToUpdate = body;
    } else if (body && Array.isArray(body.variants)) {
      itemsToUpdate = body.variants;
    } else if (body && typeof body.size === "number") {
      itemsToUpdate = [body];
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Geçersiz veri: 'variants' dizisi veya tekil varyant nesnesi bekleniyor",
        },
        { status: 400 }
      );
    }

    // Toplu varyant güncelleme ve dinamik numara ekleme (örn: 35 veya 42)
    const updatedVariants = bulkUpdateVariants(product.id, itemsToUpdate);
    const updatedProduct = getExtendedProduct(product.id);

    return NextResponse.json({
      success: true,
      message: `${itemsToUpdate.length} adet varyant başarıyla güncellendi`,
      productId: product.id,
      totalStock: updatedProduct?.totalStock ?? 0,
      availableSizes: updatedProduct?.availableSizes ?? [],
      variants: updatedVariants,
      product: updatedProduct,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Varyant güncelleme hatası" },
      { status: 500 }
    );
  }
}
