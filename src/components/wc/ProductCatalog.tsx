import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryId,
  type Lang,
  type ProductItem,
} from "@/data/catalog";
import { buildProductWhatsAppUrl, COPY } from "@/data/content";

interface ProductCatalogProps {
  lang: Lang;
}

function ProductCard({
  product,
  lang,
}: {
  product: ProductItem;
  lang: Lang;
}) {
  const [showInside, setShowInside] = useState(false);
  const t = COPY[lang].catalog;
  const imageUrl = showInside && product.altImage ? product.altImage : product.image;
  const isPt = lang === "pt";

  return (
    <article className="wc-product-card flex flex-col overflow-hidden rounded-md border border-border bg-card">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-surface p-4">
        <Link
          to={isPt ? "/produtos/$slug" : "/en/products/$slug"}
          params={{ slug: product.slug[lang] }}
          className="flex h-full w-full items-center justify-center"
        >
          <img
            src={imageUrl}
            alt={product.name[lang]}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </Link>
        {product.altImage && (
          <Button variant="ghost"
            type="button"
            onClick={() => setShowInside((prev) => !prev)}
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-sm border border-border bg-card/95 px-3 py-1 text-xs font-semibold text-navy shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <Eye className="h-3.5 w-3.5" />
            {showInside ? t.viewExterior : t.viewInterior}
          </Button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {product.sectors.map((sec) => (
            <span
              key={sec}
              className="rounded-sm bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground"
            >
              {t.sectorTags[sec]}
            </span>
          ))}
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-navy">
          <Link
            to={isPt ? "/produtos/$slug" : "/en/products/$slug"}
            params={{ slug: product.slug[lang] }}
            className="hover:text-primary"
          >
            {product.name[lang]}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {product.summary[lang]}
        </p>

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
              {isPt ? "Ver detalhes" : "View details"}
            </Link>
          </Button>
          <Button asChild variant="default" className="w-full rounded-sm">
            <a
              href={buildProductWhatsAppUrl(product.name[lang], lang)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.quoteBtn}
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductCatalog({ lang }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">("all");
  const t = COPY[lang].catalog;

  const filtered =
    selectedCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === selectedCategory);

  return (
    <section id="produtos" className="bg-background py-16 sm:py-24">
      <div className="wc-container">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {t.heading}
          </h2>
          <p className="mt-3 text-base text-muted-foreground">{t.sub}</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const isPt = lang === "pt";
            return (
              <Link
                key={cat.id}
                to={isPt ? "/categorias/$slug" : "/en/categories/$slug"}
                params={{ slug: cat.slug[lang] }}
                className={`group flex h-auto flex-col items-start justify-start whitespace-normal rounded-md border p-4 text-left transition-colors ${
                  isActive
                    ? "border-primary bg-secondary/70"
                    : "border-border bg-card hover:border-primary/60"
                }`}
              >
                <div className="flex h-28 w-full items-center justify-center overflow-hidden bg-surface p-3">
                  <img
                    src={cat.image}
                    alt={cat.title[lang]}
                    className="h-full w-full object-contain"
                  />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-navy group-hover:text-primary">{cat.title[lang]}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{cat.subtitle[lang]}</p>
                <ul className="mt-4 space-y-1 text-xs font-medium text-foreground/80">
                  {cat.bullets[lang].map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-primary">
                  {isPt ? "Explorar categoria" : "Explore category"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-start gap-2">
          <Button variant="ghost"
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              selectedCategory === "all"
                ? "bg-navy text-navy-foreground"
                : "border border-border bg-card text-foreground hover:bg-surface"
            }`}
          >
            {t.allLabel} ({PRODUCTS.length})
          </Button>
          {CATEGORIES.map((cat) => (
            <Button variant="ghost"
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-surface"
              }`}
            >
              {cat.title[lang]}
            </Button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
            />
          ))}
        </div>
      </div>
    </section>
  );
}