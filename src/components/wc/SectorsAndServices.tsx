import { Building2, CalendarCheck2, Check, HardHat, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEDIA, type Lang, type SectorId } from "@/data/catalog";
import { COPY, MOZAMBIQUE_CITIES } from "@/data/content";

interface SectorsAndServicesProps {
  lang: Lang;
}

const SECTOR_ICONS: Record<SectorId, typeof HardHat> = {
  obras: HardHat,
  projectos: Building2,
  eventos: CalendarCheck2,
};

export function SectorsAndServices({ lang }: SectorsAndServicesProps) {
  const sectors = COPY[lang].sectors;
  const services = COPY[lang].services;

  return (
    <>
      <section id="sectores" className="bg-surface py-16 sm:py-24">
        <div className="wc-container">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {sectors.heading}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">{sectors.sub}</p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {sectors.items.map((item) => {
              const Icon = SECTOR_ICONS[item.id];
              return (
                <div
                  key={item.id}
                  className="flex flex-col rounded-md border border-border bg-card p-7 shadow-xs"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm font-medium text-foreground">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-primary" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="servicos" className="bg-background py-16 sm:py-24">
        <div className="wc-container">
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {services.heading}
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-md border border-border bg-surface/65 p-6"
              >
                <span className="font-display text-3xl font-bold text-primary">{step.num}</span>
                <h3 className="mt-3 font-display text-lg font-bold text-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 border-t border-border bg-card text-foreground">
            <div className="grid items-center gap-8 py-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="font-display text-2xl font-bold sm:text-3xl">
                  {services.whyTitle}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {services.whyDesc}
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-3">
                  {services.pillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="border-t border-border pt-4"
                    >
                      <h4 className="font-display text-sm font-bold text-foreground">
                        {pillar.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {pillar.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7">
                  <Button asChild variant="highlight" size="lg">
                    <a href="#contactos">{services.whyCta}</a>
                  </Button>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-5">
                <img
                  src={MEDIA.aboutTeam}
                  alt={
                    lang === "pt"
                      ? "Equipa técnica da WC Toilet Rental Mozambique — Obras Express"
                      : "WC Toilet Rental Mozambique & South Africa technical team — Obras Express"
                  }
                  loading="lazy"
                  className="max-h-80 w-auto rounded-md object-contain"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-border py-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
                <MapPin className="h-5 w-5 text-primary" />
                {services.coverageTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {MOZAMBIQUE_CITIES.map((city) => (
                  <span
                    key={city}
                    className="rounded-sm border border-border bg-card px-3 py-1 text-xs font-semibold text-navy"
                  >
                    {city}
                  </span>
                ))}
                <span className="rounded-sm border border-border bg-card px-3 py-1 text-xs font-semibold text-navy">
                  {lang === "pt" ? "Sandton (África do Sul)" : "Sandton (South Africa)"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}