import { NextRequest, NextResponse } from "next/server";
import { getAllExtendedProducts, createOrUpdateProduct } from "@/utils/stock";
import { ProductFilterQuery } from "@/types/catalog";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category") || undefined;
    const inStockParam = searchParams.get("inStock");
    const inStock = inStockParam !== null ? inStockParam === "true" : undefined;
    const sizeParam = searchParams.get("size");
    const size = sizeParam ? parseInt(sizeParam, 10) : undefined;
    const search = searchParams.get("search") || undefined;
    const pageParam = searchParams.get("page");
    const page = pageParam ? parseInt(pageParam, 10) : undefined;
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;

    const filter: ProductFilterQuery = {
      category,
      inStock,
      size,
      search,
      page,
      limit,
    };

    const products = getAllExtendedProducts(filter);

    return NextResponse.json({
      success: true,
      count: products.length,
      filters: filter,
      products,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Ürün listesi alınırken bir hata oluştu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || (!body.name && !body.id)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz ürün verisi: 'name' zorunludur" },
        { status: 400 }
      );
    }

    // İngilizce içerik ve stil notu desteği (nameEn, descriptionEn, stylingNotesEn)
    const formattedData = { ...body };

    if (body.nameEn) {
      if (!formattedData.name) formattedData.name = { tr: body.nameTr || body.nameEn, en: body.nameEn };
      else formattedData.name.en = body.nameEn;
    }

    if (body.descriptionEn) {
      if (!formattedData.description) formattedData.description = { tr: body.descriptionTr || "", en: body.descriptionEn };
      else formattedData.description.en = body.descriptionEn;
    }

    if (body.stylingNotesEn) {
      formattedData.stylingNotesEn = body.stylingNotesEn;
      if (!formattedData.stylingNotes) {
        formattedData.stylingNotes = { tr: body.stylingNotesTr || "", en: body.stylingNotesEn };
      } else {
        formattedData.stylingNotes.en = body.stylingNotesEn;
      }
    }

    const createdOrUpdated = createOrUpdateProduct(formattedData);

    return NextResponse.json(
      {
        success: true,
        message: "Ürün başarıyla kaydedildi",
        product: createdOrUpdated,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Ürün kaydedilirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
