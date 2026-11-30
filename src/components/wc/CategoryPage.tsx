import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/wc/Header";
import { SiteFooter } from "@/components/wc/SiteFooter";
import {
  CATEGORIES,
  type CategoryMeta,
  type Lang,
  getProductsByCategory,
} from "@/data/catalog";
import { CATEGORY_SEO_COPY } from "@/data/catalog-seo";
import { buildProductWhatsAppUrl, COPY } from "@/data/content";

interface CategoryPageProps {
  category: CategoryMeta;
  lang: Lang;
}

export function CategoryPage({ category, lang }: CategoryPageProps) {
  const isPt = lang === "pt";
  const products = getProductsByCategory(category.id);
  const otherCategories = CATEGORIES.filter((c) => c.id !== category.id);
  const seoCopy = CATEGORY_SEO_COPY[category.id];
  const t = COPY[lang].catalog;
  const langTarget = { kind: "category" as const, slugs: category.slug };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header lang={lang} langTarget={langTarget} isSubpage />

      <main>
        <section className="border-b border-border bg-surface py-12 sm:py-16">
          <div className="wc-container">
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Link to={isPt ? "/" : "/en"} className="hover:text-primary">
                {isPt ? "Início" : "Home"}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{category.title[lang]}</span>
            </nav>

            <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                  {category.title[lang]}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {seoCopy.intro[lang]}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild variant="default">
                    <a href={buildProductWhatsAppUrl(category.title[lang], lang)} target="_blank" rel="noopener noreferrer">
                      {t.quoteBtn}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href={isPt ? "/#precos" : "/en#precos"}>
                      {isPt ? "Ver tabela de preços" : "View rental prices"}
                    </a>
                  </Button>
                </div>
              </div>
              <div className="flex aspect-[4/3] items-center justify-center rounded-md border border-border bg-card p-6">
                <img src={category.image} alt={category.title[lang]} className="h-full w-full object-contain" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="wc-container">
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              {isPt ? `Modelos disponíveis em ${category.title.pt}` : `Available ${category.title.en} models`}
            </h2>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <article key={product.id} className="wc-product-card flex flex-col overflow-hidden rounded-md border border-border bg-card">
                  <Link
                    to={isPt ? "/produtos/$slug" : "/en/products/$slug"}
                    params={{ slug: product.slug[lang] }}
                    className="flex aspect-[4/3] items-center justify-center bg-surface p-4"
                  >
                    <img src={product.image} alt={product.name[lang]} loading="lazy" className="h-full w-full object-contain" />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-1.5">
                      {product.sectors.map((sec) => (
                        <span key={sec} className="rounded-sm bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                          {t.sectorTags[sec]}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-navy">
                      <Link to={isPt ? "/produtos/$slug" : "/en/products/$slug"} params={{ slug: product.slug[lang] }} className="hover:text-primary">
                        {product.name[lang]}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{product.summary[lang]}</p>
                    <ul className="mt-4 space-y-1.5 text-xs text-foreground/90">
                      {product.features[lang].map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-col gap-2 pt-5">
                      <Button asChild variant="outline" className="w-full rounded-sm">
                        <Link to={isPt ? "/produtos/$slug" : "/en/products/$slug"} params={{ slug: product.slug[lang] }}>
                          {isPt ? "Ver ficha técnica" : "View details"}
                        </Link>
                      </Button>
                      <Button asChild variant="default" className="w-full rounded-sm">
                        <a href={buildProductWhatsAppUrl(product.name[lang], lang)} target="_blank" rel="noopener noreferrer">
                          {t.quoteBtn}
                          <ArrowRight className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface py-12 sm:py-16">
          <div className="wc-container">
            <h2 className="font-display text-2xl font-bold text-navy">
              {isPt ? "Outros tipos de sanitários e soluções" : "Other toilet types & sanitation solutions"}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {otherCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={isPt ? "/categorias/$slug" : "/en/categories/$slug"}
                  params={{ slug: cat.slug[lang] }}
                  className="rounded-md border border-border bg-card p-5 transition-colors hover:border-primary"
                >
                  <h3 className="font-display text-lg font-bold text-navy">{cat.title[lang]}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{cat.subtitle[lang]}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} langTarget={langTarget} />
    </div>
  );
}