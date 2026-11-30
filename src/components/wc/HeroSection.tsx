import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEDIA, type Lang } from "@/data/catalog";
import { COPY } from "@/data/content";

export function HeroSection({ lang }: { lang: Lang }) {
  const [activeSlide, setActiveSlide] = useState<"portable" | "mobile">("portable");
  const t = COPY[lang].hero;
  return (
    <section id="topo" className="relative overflow-hidden bg-card">
      <div className="wc-container relative py-12 sm:py-16 lg:py-20">
        <img
          src={activeSlide === "portable" ? MEDIA.heroPortable : MEDIA.heroMobile}
          alt={activeSlide === "portable" ? t.slidePortable : t.slideMobile}
          className="pointer-events-none absolute right-0 top-8 hidden h-[390px] w-[48%] object-contain lg:block"
        />
        <div className="relative max-w-xl lg:max-w-[52%]">
          <p className="text-sm font-semibold text-primary">{lang === "pt" ? "Uma empresa do Grupo Obras Express" : "An Obras Express Group company"}</p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.12] text-foreground sm:text-5xl lg:text-6xl">{t.title}</h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">{t.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#produtos">{t.primaryCta}<ArrowRight /></a></Button>
            <Button asChild variant="outline" size="lg"><a href="#precos">{lang === "pt" ? "Ver preços de eventos" : "View event prices"}</a></Button>
          </div>
        </div>
        <img
          src={activeSlide === "portable" ? MEDIA.heroPortable : MEDIA.heroMobile}
          alt={activeSlide === "portable" ? t.slidePortable : t.slideMobile}
          className="mx-auto mt-7 h-60 w-full object-contain sm:h-72 lg:hidden"
        />
        <div className="relative mt-8 flex flex-wrap gap-2 lg:mt-12 lg:justify-end">
          <Button variant={activeSlide === "portable" ? "secondary" : "ghost"} size="sm" aria-pressed={activeSlide === "portable"} onClick={() => setActiveSlide("portable")}>{t.slidePortable}</Button>
          <Button variant={activeSlide === "mobile" ? "secondary" : "ghost"} size="sm" aria-pressed={activeSlide === "mobile"} onClick={() => setActiveSlide("mobile")}>{t.slideMobile}</Button>
        </div>
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
          {t.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
              <dt className="order-2 max-w-44 text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
              <dd className="text-2xl font-semibold text-foreground">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
