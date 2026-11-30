import { Header } from "@/components/wc/Header";
import { HeroSection } from "@/components/wc/HeroSection";
import { ProductCatalog } from "@/components/wc/ProductCatalog";
import { SectorsAndServices } from "@/components/wc/SectorsAndServices";
import { ContactAndFaq } from "@/components/wc/ContactAndFaq";
import { PricingSection } from "@/components/wc/PricingSection";
import type { Lang } from "@/data/catalog";

export function LandingPage({ lang }: { lang: Lang }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header lang={lang} />
      <main>
        <HeroSection lang={lang} />
        <PricingSection lang={lang} />
        <ProductCatalog lang={lang} />
        <SectorsAndServices lang={lang} />
        <ContactAndFaq lang={lang} />
      </main>
    </div>
  );
}