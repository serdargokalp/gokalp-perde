"use client";

import React from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProductCatalog from "@/components/ProductCatalog";
import AboutSection from "@/components/AboutSection";
import LookbookSection from "@/components/LookbookSection";
import WholesaleSection from "@/components/WholesaleSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      <Header />
      <main className="flex-1">
        <Hero />
        <ProductCatalog />
        <LookbookSection />
        <AboutSection />
        <WholesaleSection />
      </main>
      <Footer />
    </div>
  );
}
