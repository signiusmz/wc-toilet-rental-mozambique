import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/wc/Header";
import { HeroSection } from "@/components/wc/HeroSection";
import { ProductCatalog } from "@/components/wc/ProductCatalog";
import { SectorsAndServices } from "@/components/wc/SectorsAndServices";
import { ContactAndFaq } from "@/components/wc/ContactAndFaq";
import { PricingSection } from "@/components/wc/PricingSection";
import { MEDIA } from "@/data/catalog";
import type { Lang } from "@/data/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WC Toilet Rental Mozambique | Sanitários Portáteis para Obras, Projectos e Eventos" },
      {
        name: "description",
        content:
          "Aluguer de sanitários portáteis, unidades SMART, trailers sanitários VIP e acessórios de higiene em todo o Moçambique. Obras, projectos e eventos — Obras Express.",
      },
      {
        property: "og:title",
        content: "WC Toilet Rental Mozambique | Obras, Projectos e Eventos",
      },
      {
        property: "og:description",
        content:
          "Sanitários portáteis, unidades SMART e trailers móveis com limpeza programada em Moçambique.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: MEDIA.heroPortable },
      { name: "twitter:image", content: MEDIA.heroPortable },
    ],
  }),
  component: Index,
});

function Index() {
  const [lang, setLang] = useState<Lang>("pt");
  const [selectedProduct, setSelectedProduct] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("wc-rental-lang");
    if (saved === "pt" || saved === "en") {
      setLang(saved);
    }
  }, []);

  function handleLangChange(next: Lang) {
    setLang(next);
    window.localStorage.setItem("wc-rental-lang", next);
    document.documentElement.lang = next;
  }

  function handleSelectProduct(productName: string) {
    setSelectedProduct(productName);
    document.getElementById("contactos")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header lang={lang} onLangChange={handleLangChange} />
      <main>
        <HeroSection lang={lang} />
        <PricingSection lang={lang} />
        <ProductCatalog lang={lang} onSelectProduct={handleSelectProduct} />
        <SectorsAndServices lang={lang} />
        <ContactAndFaq
          lang={lang}
          onLangChange={handleLangChange}
          selectedProduct={selectedProduct}
        />
      </main>
    </div>
  );
}
