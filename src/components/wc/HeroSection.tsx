import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEDIA, type Lang } from "@/data/catalog";
import { COPY } from "@/data/content";

interface HeroSectionProps {
  lang: Lang;
}

export function HeroSection({ lang }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState<"portable" | "mobile">("portable");
  const t = COPY[lang].hero;

  const activeImg = activeSlide === "portable" ? MEDIA.heroPortable : MEDIA.heroMobile;
  const activeAlt =
    activeSlide === "portable"
      ? "Cabines sanitárias portáteis WC Toilet Rental Mozambique"
      : "Trailer sanitário móvel VIP WC Toilet Rental Mozambique";

  return (
    <section id="topo" className="wc-hero-band relative overflow-hidden">
      <div className="wc-container py-14 sm:py-20 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-sm font-semibold tracking-wide text-primary-foreground">
              <span>{t.eyebrow}</span>
              <span className="h-0.5 w-12 bg-highlight" aria-hidden="true" />
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
              {t.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/92 sm:text-lg">
              {t.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button asChild variant="highlight" size="lg">
                <a href="#produtos">
                  {t.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="heroOutline" size="lg">
                <a href="#contactos">{t.secondaryCta}</a>
              </Button>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-primary-foreground/25 pt-7 sm:max-w-xl">
              {t.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs font-medium text-primary-foreground/85">{stat.label}</dt>
                  <dd className="order-first font-display text-2xl font-bold text-highlight sm:text-3xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-md rounded-3xl border border-border/60 bg-card p-5 shadow-2xl sm:p-6">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-surface/60 p-4">
                <img
                  src={activeImg}
                  alt={activeAlt}
                  className="h-full w-full object-contain transition-all duration-300"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlide("portable")}
                  className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                    activeSlide === "portable"
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-foreground hover:bg-accent"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.slidePortable}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide("mobile")}
                  className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                    activeSlide === "mobile"
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-foreground hover:bg-accent"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.slideMobile}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}