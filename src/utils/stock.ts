import { Product } from "@/types";
import {
  ProductSizeVariant,
  ProductGalleryImage,
  ExtendedProduct,
  UpdateVariantItem,
  UpdateGalleryPayload,
  ProductFilterQuery,
} from "@/types/catalog";
import { initialProducts } from "@/data/products";

// Varsayılan taban stok seviyeleri (Geriye dönük uyumluluk için korunmaktadır)
export const DEFAULT_STOCK_LEVELS: Record<string, Record<number, number>> = {
  "dl-01": { 36: 4, 37: 2, 38: 5, 39: 1, 40: 3 },
  "dl-02": { 36: 1, 37: 3, 38: 2, 39: 4, 40: 0 },
  "dl-03": { 36: 5, 37: 4, 38: 1, 39: 3, 40: 2 },
  "dl-04": { 36: 2, 37: 6, 38: 3, 39: 1, 40: 4 },
  "dl-05": { 36: 3, 37: 1, 38: 4, 39: 2, 40: 1 },
  "dl-06": { 36: 2, 37: 5, 38: 2, 39: 3, 40: 0 },
  "dl-07": { 36: 3, 37: 4, 38: 2, 39: 0, 40: 2 },
  "dl-08": { 36: 2, 37: 3, 38: 4, 39: 1, 40: 0 },
  "dl-09": { 36: 4, 37: 5, 38: 3, 39: 2, 40: 1, 41: 3 },
};

// Başlangıç stil ve montaj notları
const DEFAULT_STYLING_NOTES: Record<string, { tr: string; en: string }> = {
  "gk-01": {
    tr: "Kornişe takıldığında yere 2-3 cm pay bırakılması dökümlü keten duruşunu zarifleştirir.",
    en: "Allow 2-3 cm clearance above floor to accentuate elegant linen draping.",
  },
  "gk-02": {
    tr: "Fransız dantel etek bordürünün belirgin görünmesi için sık pile (1x3.0) önerilir.",
    en: "Dense pleating (1x3.0) recommended to showcase the French lace embroidery.",
  },
  "gk-03": {
    tr: "Geniş salon pencerelerinde kruvaze mekanizma ile birlikte harika bir derinlik katar.",
    en: "Provides exceptional depth on wide living room windows when styled in cross-drape.",
  },
  "gk-04": {
    tr: "Yatak odası ve TV odalarında %100 karartma için kapalı alüminyum kaset önerilir.",
    en: "Closed aluminum cassette recommended for total blackout in bedrooms and media rooms.",
  },
  "gk-05": {
    tr: "Bambu dokusu güneş ışığını sıcak bir tonda filtreleyerek salonlara doğal bir hava katar.",
    en: "Bamboo weave filters sunlight warmly, bringing organic aesthetics into living spaces.",
  },
  "gk-06": {
    tr: "Kadife fon perdeler braçol veya kordon bağı ile toplanarak klasik bir asalet kazandırır.",
    en: "Velvet drapes tied with brass tiebacks create timeless architectural elegance.",
  },
  "gk-07": {
    tr: "Ahşap jaluzilerde 50 mm slat genişliği modern ofis ve salonlara premium derinlik katar.",
    en: "50mm slat width wooden blinds provide premium warmth and light regulation.",
  },
  "gk-08": {
    tr: "Cam balkon plise perdeler vidalamadan çift taraflı bant veya klips ile pratikçe monte edilir.",
    en: "Pleated glass balcony blinds attach easily with adhesive tape or frame clips.",
  },
};

// Global bellek deposu (Node.js API handlerları arasında durum sürekliliği sağlar)
interface GlobalCatalogState {
  products: Map<string, ExtendedProduct>;
  isInitialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __gokalp_perde_catalog_state__: GlobalCatalogState | undefined;
}

function initCatalogState(): GlobalCatalogState {
  if (globalThis.__gokalp_perde_catalog_state__ && globalThis.__gokalp_perde_catalog_state__.isInitialized) {
    return globalThis.__gokalp_perde_catalog_state__;
  }

  const productsMap = new Map<string, ExtendedProduct>();

  initialProducts.forEach((baseProd) => {
    const stockMap = DEFAULT_STOCK_LEVELS[baseProd.id] || {};
    const sizes = Array.from(new Set([...baseProd.sizes])).sort((a, b) => a - b);

    // Her numara için ProductSizeVariant nesnesi oluştur
    const variants: ProductSizeVariant[] = sizes.map((size) => {
      const stock = stockMap[size] !== undefined ? stockMap[size] : 3;
      return {
        size,
        stock,
        isAvailable: stock > 0,
        sku: `${baseProd.id.toUpperCase()}-${size}`,
      };
    });

    // Galeri görselleri listesini oluştur
    const gallery: ProductGalleryImage[] = (baseProd.images || []).map((imgUrl, idx) => ({
      id: `${baseProd.id}-img-${idx + 1}`,
      url: imgUrl,
      order: idx + 1,
      isCover: idx === 0,
      alt: {
        tr: `${baseProd.name.tr} - Görsel ${idx + 1}`,
        en: `${baseProd.name.en} - Image ${idx + 1}`,
      },
    }));

    const styling = DEFAULT_STYLING_NOTES[baseProd.id] || {
      tr: "Zarafeti tamamlayan modern kesim.",
      en: "Contemporary silhouette designed for refined presence.",
    };

    const totalStock = variants.reduce((sum, v) => sum + (v.isAvailable ? v.stock : 0), 0);
    const availableSizes = variants.filter((v) => v.isAvailable && v.stock > 0).map((v) => v.size);

    const extended: ExtendedProduct = {
      ...baseProd,
      variants,
      gallery,
      coverImage: gallery[0]?.url || baseProd.images[0] || "",
      stylingNotes: styling,
      stylingNotesTr: styling.tr,
      stylingNotesEn: styling.en,
      totalStock,
      availableSizes,
      inStock: totalStock > 0,
    };

    productsMap.set(extended.id, extended);
  });

  const state: GlobalCatalogState = {
    products: productsMap,
    isInitialized: true,
  };

  globalThis.__gokalp_perde_catalog_state__ = state;
  return state;
}

// -------------------------------------------------------------
// Geriye Dönük Uyumluluk Fonksiyonları (Legacy stock helpers)
// -------------------------------------------------------------

export function getProductStockLevels(productId: string): Record<number, number> {
  const state = initCatalogState();
  const prod = state.products.get(productId);

  if (prod) {
    const res: Record<number, number> = {};
    prod.variants.forEach((v) => {
      res[v.size] = v.stock;
    });
    return res;
  }

  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("gokalp_perde_stock_levels") || localStorage.getItem("designium_stock_levels");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed[productId]) {
          return parsed[productId];
        }
      }
    } catch (e) {
      console.error("Failed to read stock levels:", e);
    }
  }

  return DEFAULT_STOCK_LEVELS[productId] || { 36: 3, 37: 3, 38: 3, 39: 3, 40: 3 };
}

export function getSizeStock(productId: string, size: number): number {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (prod) {
    const variant = prod.variants.find((v) => v.size === size);
    if (variant) {
      return variant.stock;
    }
  }

  const levels = getProductStockLevels(productId);
  if (typeof levels[size] === "number") {
    return levels[size];
  }
  return 3;
}

export function isSizeInStock(productId: string, size: number): boolean {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (prod) {
    const variant = prod.variants.find((v) => v.size === size);
    if (variant) {
      // isAvailable pasif ise veya stok <= 0 ise satın alınamaz
      return variant.isAvailable && variant.stock > 0;
    }
  }
  return getSizeStock(productId, size) > 0;
}

export function getFirstInStockSize(productId: string, sizes: number[]): number | null {
  for (const s of sizes) {
    if (isSizeInStock(productId, s)) {
      return s;
    }
  }
  return sizes[0] || null;
}

// -------------------------------------------------------------
// Yeni Nesil Varyant ve Stok Yönetim Fonksiyonları
// -------------------------------------------------------------

/**
 * Ürünün tüm varyantlarını listeler
 */
export function getProductVariants(productId: string): ProductSizeVariant[] {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return [];
  return prod.variants;
}

/**
 * Belirli bir numaranın varyant detayını döner
 */
export function getVariant(productId: string, size: number): ProductSizeVariant | null {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return null;
  return prod.variants.find((v) => v.size === size) || null;
}

/**
 * Yeni numara çeşidi geldiğinde dinamik olarak ürüne ekleme (örn: 35 veya 42 numara)
 */
export function addSizeVariant(
  productId: string,
  size: number,
  stock = 3,
  isAvailable = true,
  sku?: string
): ProductSizeVariant | null {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return null;

  const existingIdx = prod.variants.findIndex((v) => v.size === size);
  const newVariant: ProductSizeVariant = {
    size,
    stock: Math.max(0, stock),
    isAvailable: stock > 0 ? isAvailable : false,
    sku: sku || `${prod.id.toUpperCase()}-${size}`,
  };

  if (existingIdx >= 0) {
    prod.variants[existingIdx] = { ...prod.variants[existingIdx], ...newVariant };
  } else {
    prod.variants.push(newVariant);
    prod.variants.sort((a, b) => a.size - b.size);
  }

  // Ürün boyutları listesini de güncelle
  if (!prod.sizes.includes(size)) {
    prod.sizes.push(size);
    prod.sizes.sort((a, b) => a - b);
  }

  recalculateProductTotals(prod);
  syncClientLocalStorage(prod);
  return newVariant;
}

/**
 * Tekil varyant güncelleme (stok, isAvailable, sku)
 */
export function updateVariant(
  productId: string,
  size: number,
  updates: Partial<Omit<ProductSizeVariant, "size">>
): ProductSizeVariant | null {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return null;

  let variant = prod.variants.find((v) => v.size === size);

  if (!variant) {
    // Dinamik ekleme: Numara bulunamadıysa hemen oluştur
    return addSizeVariant(
      productId,
      size,
      updates.stock ?? 3,
      updates.isAvailable ?? true,
      updates.sku
    );
  }

  if (updates.stock !== undefined) {
    variant.stock = Math.max(0, updates.stock);
    // Stok 0 ise ve isAvailable belirtilmemişse pasife al
    if (variant.stock === 0 && updates.isAvailable === undefined) {
      variant.isAvailable = false;
    }
  }

  if (updates.isAvailable !== undefined) {
    variant.isAvailable = updates.isAvailable;
  }

  if (updates.sku !== undefined) {
    variant.sku = updates.sku;
  }

  recalculateProductTotals(prod);
  syncClientLocalStorage(prod);
  return variant;
}

/**
 * Toplu varyant güncelleme (PATCH /api/catalog/products/[id]/variants)
 */
export function bulkUpdateVariants(
  productId: string,
  variantUpdates: UpdateVariantItem[]
): ProductSizeVariant[] {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return [];

  variantUpdates.forEach((item) => {
    updateVariant(productId, item.size, {
      stock: item.stock,
      isAvailable: item.isAvailable,
      sku: item.sku,
    });
  });

  return prod.variants;
}

/**
 * Tek bir numaranın anında satışa açılması / satıştan kaldırılması (isAvailable toggle)
 */
export function toggleVariantAvailability(
  productId: string,
  size: number,
  forceState?: boolean
): { size: number; isAvailable: boolean; stock: number } | null {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return null;

  let variant = prod.variants.find((v) => v.size === size);

  if (!variant) {
    // Dinamik oluştur
    const defaultAvailable = forceState !== undefined ? forceState : true;
    variant = addSizeVariant(productId, size, 3, defaultAvailable) || undefined;
    if (!variant) return null;
  } else {
    variant.isAvailable = forceState !== undefined ? forceState : !variant.isAvailable;
  }

  recalculateProductTotals(prod);
  syncClientLocalStorage(prod);

  return {
    size: variant.size,
    isAvailable: variant.isAvailable,
    stock: variant.stock,
  };
}

/**
 * Stok artırma / azaltma işlemleri
 */
export function adjustVariantStock(productId: string, size: number, delta: number): number {
  const current = getSizeStock(productId, size);
  const newStock = Math.max(0, current + delta);
  updateVariant(productId, size, { stock: newStock });
  return newStock;
}

// -------------------------------------------------------------
// Ürün Galerisi & Kapak Görseli Yönetimi
// -------------------------------------------------------------

export function updateProductGallery(
  productId: string,
  payload: UpdateGalleryPayload
): ExtendedProduct | null {
  const state = initCatalogState();
  const prod = state.products.get(productId);
  if (!prod) return null;

  // 1. Yeni görsel ekleme
  if (payload.addImage) {
    const nextOrder = prod.gallery.length + 1;
    const newImg: ProductGalleryImage = {
      id: `${prod.id}-img-${Date.now()}`,
      url: payload.addImage.url,
      order: nextOrder,
      isCover: payload.addImage.isCover || prod.gallery.length === 0,
      alt: payload.addImage.alt || {
        tr: `${prod.name.tr} - Görsel ${nextOrder}`,
        en: `${prod.name.en} - Image ${nextOrder}`,
      },
    };
    if (newImg.isCover) {
      prod.gallery.forEach((g) => (g.isCover = false));
      prod.gallery.unshift(newImg);
    } else {
      prod.gallery.push(newImg);
    }
  }

  // 2. Görsel silme
  if (payload.removeImageUrl) {
    prod.gallery = prod.gallery.filter((g) => g.url !== payload.removeImageUrl);
    if (!prod.gallery.some((g) => g.isCover) && prod.gallery.length > 0) {
      prod.gallery[0].isCover = true;
    }
  }

  // 3. Doğrudan galeri dizisi güncelleme
  if (payload.images && Array.isArray(payload.images)) {
    prod.gallery = payload.images.map((img, idx) => ({
      id: img.id || `${prod.id}-img-${idx + 1}`,
      url: img.url,
      order: img.order !== undefined ? img.order : idx + 1,
      isCover: !!img.isCover,
      alt: img.alt,
      caption: img.caption,
    }));
  }

  // 4. Yeniden sıralama (reorder: URL veya ID dizisi)
  if (payload.reorder && Array.isArray(payload.reorder)) {
    const orderMap = new Map<string, number>();
    payload.reorder.forEach((idOrUrl, idx) => {
      orderMap.set(idOrUrl, idx + 1);
    });

    prod.gallery.sort((a, b) => {
      const orderA = orderMap.get(a.id) ?? orderMap.get(a.url) ?? a.order;
      const orderB = orderMap.get(b.id) ?? orderMap.get(b.url) ?? b.order;
      return orderA - orderB;
    });

    // Order numaralarını sırayla 1..n yap
    prod.gallery.forEach((g, i) => {
      g.order = i + 1;
    });
  }

  // 5. Kapak görseli seçimi (coverImageId veya coverImageUrl)
  if (payload.coverImageId || payload.coverImageUrl) {
    let found = false;
    prod.gallery.forEach((img) => {
      if (
        (payload.coverImageId && img.id === payload.coverImageId) ||
        (payload.coverImageUrl && img.url === payload.coverImageUrl)
      ) {
        img.isCover = true;
        found = true;
      } else {
        img.isCover = false;
      }
    });

    // Kapak seçilen görseli listenin en başına al
    if (found) {
      const coverIdx = prod.gallery.findIndex((g) => g.isCover);
      if (coverIdx > 0) {
        const [coverItem] = prod.gallery.splice(coverIdx, 1);
        prod.gallery.unshift(coverItem);
      }
    }
  }

  // Eğer hiçbir kapak yoksa ilk görseli kapak yap
  if (prod.gallery.length > 0 && !prod.gallery.some((g) => g.isCover)) {
    prod.gallery[0].isCover = true;
  }

  // prod.images dizisini galeri sırasına göre senkronize et
  prod.images = prod.gallery.map((g) => g.url);
  prod.coverImage = prod.gallery.find((g) => g.isCover)?.url || prod.images[0] || "";

  // 6. Çok Dilli İçerik Güncellemeleri (Aynı görsel üzerinden İngilizce başlık, açıklama ve stil notları)
  if (payload.nameEn) {
    prod.name.en = payload.nameEn;
  }
  if (payload.descriptionEn) {
    prod.description.en = payload.descriptionEn;
  }
  if (payload.stylingNotesEn) {
    prod.stylingNotesEn = payload.stylingNotesEn;
    if (!prod.stylingNotes) prod.stylingNotes = { tr: "", en: "" };
    prod.stylingNotes.en = payload.stylingNotesEn;
  }
  if (payload.stylingNotesTr) {
    prod.stylingNotesTr = payload.stylingNotesTr;
    if (!prod.stylingNotes) prod.stylingNotes = { tr: "", en: "" };
    prod.stylingNotes.tr = payload.stylingNotesTr;
  }

  syncClientLocalStorage(prod);
  return prod;
}

// -------------------------------------------------------------
// Ürün Sorgu & Kataloğa Ekleme Fonksiyonları
// -------------------------------------------------------------

export function getExtendedProduct(idOrSlug: string): ExtendedProduct | null {
  const state = initCatalogState();
  if (state.products.has(idOrSlug)) {
    return state.products.get(idOrSlug)!;
  }

  for (const prod of state.products.values()) {
    if (prod.slug === idOrSlug || prod.id === idOrSlug) {
      return prod;
    }
  }

  return null;
}

export function getAllExtendedProducts(filter?: ProductFilterQuery): ExtendedProduct[] {
  const state = initCatalogState();
  let list = Array.from(state.products.values());

  if (!filter) return list;

  if (filter.category && filter.category !== "all") {
    list = list.filter((p) => p.category.toLowerCase() === filter.category!.toLowerCase());
  }

  if (filter.inStock !== undefined) {
    list = list.filter((p) => (filter.inStock ? p.totalStock > 0 : p.totalStock === 0));
  }

  if (filter.size !== undefined) {
    const targetSize = Number(filter.size);
    list = list.filter((p) =>
      p.variants.some((v) => v.size === targetSize && v.isAvailable && v.stock > 0)
    );
  }

  if (filter.search) {
    const q = filter.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.tr.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        (p.subtitle?.tr && p.subtitle.tr.toLowerCase().includes(q)) ||
        (p.subtitle?.en && p.subtitle.en.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.stylingNotesEn && p.stylingNotesEn.toLowerCase().includes(q))
    );
  }

  if (filter.page && filter.limit) {
    const start = (filter.page - 1) * filter.limit;
    return list.slice(start, start + filter.limit);
  }

  return list;
}

export function createOrUpdateProduct(data: Partial<ExtendedProduct>): ExtendedProduct {
  const state = initCatalogState();
  const id = data.id || `dl-${String(state.products.size + 1).padStart(2, "0")}`;

  const existing = state.products.get(id);

  const sizes = (data.sizes && data.sizes.length > 0
    ? data.sizes
    : data.variants?.map((v) => v.size) || [36, 37, 38, 39, 40]
  ).sort((a, b) => a - b);

  const variants: ProductSizeVariant[] =
    data.variants && data.variants.length > 0
      ? data.variants
      : sizes.map((sz) => ({
          size: sz,
          stock: 3,
          isAvailable: true,
          sku: `${id.toUpperCase()}-${sz}`,
        }));

  const images = data.images && data.images.length > 0 ? data.images : ["/images/products/shoe-1.jpg"];
  const gallery: ProductGalleryImage[] =
    data.gallery && data.gallery.length > 0
      ? data.gallery
      : images.map((url, i) => ({
          id: `${id}-img-${i + 1}`,
          url,
          order: i + 1,
          isCover: i === 0,
        }));

  const extended: ExtendedProduct = {
    id,
    slug: data.slug || id,
    name: {
      tr: data.name?.tr || "Yeni Ürün",
      en: data.name?.en || data.name?.tr || "New Product",
    },
    subtitle: data.subtitle || {
      tr: "Özel Tasarım Koleksiyon",
      en: "Exclusive Atelier Collection",
    },
    category: data.category || "tul-perdeler",
    curtainType: data.curtainType || "tul",
    price: data.price || 450,
    originalPrice: data.originalPrice,
    currency: data.currency || "TRY",
    images,
    sizes,
    colors: data.colors || ["Kırık Beyaz"],
    material: data.material || {
      tr: "1. Sınıf Keten / Polyester Kumaş",
      en: "Premium Linen / Polyester Fabric",
    },
    description: data.description || {
      tr: "Gökalp Perde özel ölçü atölye dikimi perde.",
      en: "Bespoke custom-sized curtain by Gökalp Perde atelier.",
    },
    features: data.features || {
      tr: ["Özel ölçü dikim", "Kornişe asılmaya hazır"],
      en: ["Custom tailored", "Ready to hang"],
    },
    inStock: true,
    isNew: data.isNew !== undefined ? data.isNew : true,
    isBestSeller: !!data.isBestSeller,
    variants,
    gallery,
    coverImage: gallery[0]?.url || images[0],
    stylingNotesEn: data.stylingNotesEn || data.stylingNotes?.en || "Style with tailoring.",
    stylingNotesTr: data.stylingNotesTr || data.stylingNotes?.tr || "Şık parçalarla kombinleyin.",
    stylingNotes: data.stylingNotes || {
      tr: data.stylingNotesTr || "Şık parçalarla kombinleyin.",
      en: data.stylingNotesEn || "Style with tailoring.",
    },
    totalStock: variants.reduce((s, v) => s + (v.isAvailable ? v.stock : 0), 0),
    availableSizes: variants.filter((v) => v.isAvailable && v.stock > 0).map((v) => v.size),
    ...existing,
    ...data,
  };

  recalculateProductTotals(extended);
  state.products.set(id, extended);
  syncClientLocalStorage(extended);

  return extended;
}

// -------------------------------------------------------------
// Yardımcı Dahili Fonksiyonlar
// -------------------------------------------------------------

function recalculateProductTotals(prod: ExtendedProduct): void {
  prod.sizes = prod.variants.map((v) => v.size).sort((a, b) => a - b);
  prod.availableSizes = prod.variants
    .filter((v) => v.isAvailable && v.stock > 0)
    .map((v) => v.size)
    .sort((a, b) => a - b);
  prod.totalStock = prod.variants.reduce(
    (sum, v) => sum + (v.isAvailable ? v.stock : 0),
    0
  );
  prod.inStock = prod.totalStock > 0;
}

function syncClientLocalStorage(prod: ExtendedProduct): void {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("gokalp_perde_stock_levels") || localStorage.getItem("designium_stock_levels");
      const current = saved ? JSON.parse(saved) : {};
      const prodStockMap: Record<number, number> = {};
      prod.variants.forEach((v) => {
        prodStockMap[v.size] = v.stock;
      });
      current[prod.id] = prodStockMap;
      localStorage.setItem("gokalp_perde_stock_levels", JSON.stringify(current));
    } catch (e) {
      console.warn("Client localStorage sync error:", e);
    }
  }
}
