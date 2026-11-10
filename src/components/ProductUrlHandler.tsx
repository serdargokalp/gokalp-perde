"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";

function UrlProductLoader() {
  const searchParams = useSearchParams();
  const { products, setQuickViewProduct } = useCart();

  useEffect(() => {
    const productParam = searchParams.get("product") || searchParams.get("urun");
    if (productParam && products.length > 0) {
      const found = products.find(
        (p) => p.slug === productParam || p.id === productParam
      );
      if (found) {
        setQuickViewProduct(found);
      }
    }
  }, [searchParams, products, setQuickViewProduct]);

  return null;
}

export default function ProductUrlHandler() {
  return (
    <Suspense fallback={null}>
      <UrlProductLoader />
    </Suspense>
  );
}
