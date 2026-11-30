import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight, Eye, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/wc/Header";
import { SiteFooter } from "@/components/wc/SiteFooter";
import {
  type CategoryMeta,
  type Lang,
  type ProductItem,
  getProductsByCategory,
} from "@/data/catalog";
import { getProductEventPrice } from "@/data/catalog-seo";
import {
  buildProductWhatsAppUrl,
  COPY,
  MOZAMBIQUE_CITIES,
  OBRAS_EXPRESS_OFFICES,
} from "@/data/content";

interface ProductDetailPageProps {
  product: ProductItem;
  category: CategoryMeta;
  lang: Lang;
}

export function ProductDetailPage({ product, category, lang }: ProductDetailPageProps) {
  const [showInside, setShowInside] = useState(false);
  const isPt = lang === "pt";
  const t = COPY[lang].catalog;
  const eventPrice = getProductEventPrice(product.id);
  const related = getProductsByCategory(category.id).filter((p) => p.id !== product.id);
  const imageUrl = showInside && product.altImage ? product.altImage : product.image;
  const langTarget = { kind: "product" as const, slugs: product.slug };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header lang={lang} langTarget={langTarget} isSubpage />

      <main>
        <section className="py-10 sm:py-16">
          <div className="wc-container">
            <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Link to={isPt ? "/" : "/en"} className="hover:text-primary">
                {isPt ? "Início" : "Home"}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={isPt ? "/categorias/$slug" : "/en/categories/$slug"}
                params={{ slug: category.slug[lang] }}
                className="hover:text-primary"
              >
                {category.title[lang]}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{product.name[lang]}</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <div className="relative flex aspect-[4/3] items-center justify-center rounded-md border border-border bg-surface p-6">
                  <img src={imageUrl} alt={product.name[lang]} className="h-full w-full object-contain" />
                  {product.altImage && (
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => setShowInside((prev) => !prev)}
                      className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-sm border border-border bg-card/95 px-3 py-1.5 text-xs font-semibold text-navy shadow-sm hover:bg-primary hover:text-primary-foreground"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {showInside ? t.viewExterior : t.viewInterior}
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex flex-col">
                <div className="flex flex-wrap gap-2">
                  {product.sectors.map((sec) => (
                    <span key={sec} className="rounded-sm bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                      {t.sectorTags[sec]}
                    </span>
                  ))}
                </div>

                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                  {product.name[lang]}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {product.summary[lang]}
                </p>

                <h2 className="mt-6 font-display text-base font-bold text-navy">
                  {isPt ? "Características principais" : "Key features"}
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-foreground/90">
                  {product.features[lang].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-md border border-border bg-surface p-4 text-sm">
                  {eventPrice ? (
                    <>
                      <p className="font-semibold text-navy">
                        {eventPrice.id === "standard"
                          ? isPt
                            ? "Eventos corporativos (1 dia): 7.000 MT"
                            : "Corporate events (1 day): 7,000 MT"
                          : isPt
                            ? "Super VIP / Trailer dupla (eventos corporativos): 45.000 MT"
                            : "Super VIP / Double trailer (corporate events): 45,000 MT"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {eventPrice.id === "standard"
                          ? isPt
                            ? "Transporte incluído para Maputo e Matola. Obras e projectos sob orçamento."
                            : "Transport included to Maputo and Matola. Construction and projects quoted on request."
                          : isPt
                            ? "Condições de transporte e duração sob consulta. Obras e projectos sob orçamento."
                            : "Transport and duration on request. Construction and projects quoted on request."}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground">
                      {isPt
                        ? "Aluguer, transporte, limpeza e manutenção sob orçamento, conforme localização e duração em Moçambique ou África do Sul."
                        : "Rental, delivery, cleaning and maintenance quoted according to location and duration across Mozambique or South Africa."}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild variant="default" size="lg">
                    <a href={buildProductWhatsAppUrl(product.name[lang], lang)} target="_blank" rel="noopener noreferrer">
                      {t.quoteBtn}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to={isPt ? "/categorias/$slug" : "/en/categories/$slug"} params={{ slug: category.slug[lang] }}>
                      {isPt ? `Ver ${category.title.pt}` : `Browse ${category.title.en}`}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface py-12 sm:py-16">
          <div className="wc-container grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy">
                {isPt ? "Cobertura em Moçambique e África do Sul" : "Service coverage in Mozambique & South Africa"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {isPt
                  ? `Fornecemos ${product.name.pt} com entrega, instalação e manutenção programada através da Obras Express em ${MOZAMBIQUE_CITIES.join(", ")} e a partir do nosso escritório em Sandton (África do Sul).`
                  : `We supply ${product.name.en} with delivery, setup and scheduled servicing through Obras Express across ${MOZAMBIQUE_CITIES.join(", ")} and via our regional office in Sandton, South Africa.`}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {OBRAS_EXPRESS_OFFICES.map((office) => (
                <div key={office.id} className="rounded-md border border-border bg-card p-4 text-xs">
                  <p className="font-semibold text-primary">{office.role[lang]}</p>
                  <p className="mt-1 font-display text-base font-bold text-navy">{office.city}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{office.address}</span>
                  </p>
                  <a href={`tel:${(office.phones[0] ?? "").replace(/\s+/g, "")}`} className="mt-2 flex items-center gap-1.5 font-medium text-navy hover:text-primary">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    <span>{office.phones[0]}</span>
                  </a>
                  <a href={`mailto:${office.email}`} className="mt-1 flex items-center gap-1.5 font-medium text-navy hover:text-primary">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>{office.email}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="border-t border-border py-12 sm:py-16">
            <div className="wc-container">
              <h2 className="font-display text-2xl font-bold text-navy">
                {isPt ? `Mais modelos em ${category.title.pt}` : `More models in ${category.title.en}`}
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={isPt ? "/produtos/$slug" : "/en/products/$slug"}
                    params={{ slug: item.slug[lang] }}
                    className="flex items-center gap-4 rounded-md border border-border bg-card p-4 transition-colors hover:border-primary"
                  >
                    <img src={item.image} alt={item.name[lang]} loading="lazy" className="h-16 w-16 shrink-0 rounded-sm bg-surface object-contain p-1.5" />
                    <div>
                      <h3 className="font-display text-sm font-bold text-navy">{item.name[lang]}</h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.summary[lang]}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter lang={lang} langTarget={langTarget} />
    </div>
  );
}