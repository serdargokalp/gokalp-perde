import { NextRequest, NextResponse } from "next/server";
import { getExtendedProduct, updateProductGallery } from "@/utils/stock";
import { UpdateGalleryPayload } from "@/types/catalog";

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

    return NextResponse.json({
      success: true,
      productId: product.id,
      productName: product.name,
      coverImage: product.coverImage,
      gallery: product.gallery,
      images: product.images,
      englishContent: {
        nameEn: product.name.en,
        descriptionEn: product.description.en,
        stylingNotesEn: product.stylingNotesEn,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Galeri bilgisi alınamadı" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleGalleryUpdate(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleGalleryUpdate(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleGalleryUpdate(request, context);
}

async function handleGalleryUpdate(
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

    const body: UpdateGalleryPayload = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Geçersiz istek gövdesi" },
        { status: 400 }
      );
    }

    const updatedProduct = updateProductGallery(product.id, body);

    if (!updatedProduct) {
      return NextResponse.json(
        { success: false, error: "Galeri güncellenemedi" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Görsel galerisi ve İngilizce içerikler başarıyla güncellendi",
      productId: updatedProduct.id,
      coverImage: updatedProduct.coverImage,
      gallery: updatedProduct.gallery,
      images: updatedProduct.images,
      englishContent: {
        nameEn: updatedProduct.name.en,
        descriptionEn: updatedProduct.description.en,
        stylingNotesEn: updatedProduct.stylingNotesEn,
      },
      product: updatedProduct,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Galeri güncellenirken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}
