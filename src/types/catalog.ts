import { Product } from "@/types";

export interface ProductSizeVariant {
  size: number;
  stock: number;
  isAvailable: boolean; // true: aktif ve satılabilir, false: satışa kapalı / pasife alınmış
  sku?: string;
  barcode?: string;
  price?: number; // Boyuta özel fiyat varsa (opsiyonel)
}

export interface ProductGalleryImage {
  id: string;
  url: string;
  order: number;
  isCover: boolean;
  alt?: {
    tr?: string;
    en?: string;
  };
  caption?: {
    tr?: string;
    en?: string;
  };
}

export interface MultilingualField {
  tr?: string;
  en?: string;
}

export interface ExtendedProduct extends Product {
  variants: ProductSizeVariant[];
  gallery: ProductGalleryImage[];
  coverImage?: string;
  stylingNotesEn?: string;
  stylingNotesTr?: string;
  stylingNotes?: {
    tr: string;
    en: string;
  };
  totalStock: number;
  availableSizes?: number[]; // Yalnızca isAvailable === true ve stock > 0 olan numaralar
}

export interface UpdateVariantItem {
  size: number;
  stock?: number;
  isAvailable?: boolean;
  sku?: string;
}

export interface BulkUpdateVariantsPayload {
  variants: UpdateVariantItem[];
}

export interface ToggleVariantPayload {
  isAvailable?: boolean;
  stock?: number;
}

export interface UpdateGalleryPayload {
  coverImageId?: string;
  coverImageUrl?: string;
  reorder?: string[]; // URL veya ID dizisi (istenilen sırada)
  images?: Array<{
    id?: string;
    url: string;
    order?: number;
    isCover?: boolean;
    alt?: { tr?: string; en?: string };
    caption?: { tr?: string; en?: string };
  }>;
  addImage?: {
    url: string;
    isCover?: boolean;
    alt?: { tr?: string; en?: string };
  };
  removeImageUrl?: string;
  // İngilizce içerik güncelleme alanları (Aynı ürün görseli / galerisi üzerinden güncelleme)
  nameEn?: string;
  descriptionEn?: string;
  stylingNotesEn?: string;
  stylingNotesTr?: string;
}

export interface ProductFilterQuery {
  category?: string;
  inStock?: boolean;
  size?: number;
  search?: string;
  page?: number;
  limit?: number;
}
