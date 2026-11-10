import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { CustomerProvider } from "@/context/CustomerContext";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import ProductQuickView from "@/components/ProductQuickView";
import CheckoutModal from "@/components/CheckoutModal";
import CustomerAuthModal from "@/components/CustomerAuthModal";

export const metadata: Metadata = {
  title: "GÖKALP PERDE | Özel Ölçü Dikim Perde Mağazası & Atölyesi",
  description:
    "Gökalp Perde atölyemiz ve modern online sipariş platformumuzla tül, stor, zebra, fon ve jaluzi perdeleri milimetrik özel ölçü avantajıyla tüm Türkiye'ye ulaştırıyoruz.",
  keywords: [
    "Gökalp Perde",
    "tül perde",
    "stor perde",
    "zebra perde",
    "fon perde",
    "jaluzi",
    "cam balkon plise",
    "perde ölçüsü hesaplama",
    "pile sıklığı",
    "online perde dikimi",
    "2026 perde modelleri",
  ],
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="antialiased bg-white text-slate-900">
        <LanguageProvider>
          <CustomerProvider>
            <CartProvider>
              {children}
              <CartDrawer />
              <ProductQuickView />
              <CheckoutModal />
              <CustomerAuthModal />
            </CartProvider>
          </CustomerProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
