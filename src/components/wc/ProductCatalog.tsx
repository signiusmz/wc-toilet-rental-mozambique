import { useState } from "react";
import { ArrowRight, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryId,
  type Lang,
  type ProductItem,
} from "@/data/catalog";
import { COPY } from "@/data/content";

interface ProductCatalogProps {
  lang: Lang;
  onSelectProduct: (productName: string) => void;
}

function ProductCard({
  product,
  lang,
  onSelectProduct,
}: {
  product: ProductItem;
  lang: Lang;
  onSelectProduct: (name: string) => void;
}) {
  const [showInside, setShowInside] = useState(false);
  const t = COPY[lang].catalog;
  const imageUrl = showInside && product.altImage ? product.altImage : product.image;

  return (
    <article className="wc-product-card flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-surface p-4">
        <img
          src={imageUrl}
          alt={product.name[lang]}
          loading="lazy"
          className="h-full w-full object-contain"
        />
        {product.altImage && (
          <button
            type="button"
            onClick={() => setShowInside((prev) => !prev)}
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-3 py-1 text-xs font-semibold text-navy shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <Eye className="h-3.5 w-3.5" />
            {showInside ? t.viewExterior : t.viewInterior}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {product.sectors.map((sec) => (
            <span
              key={sec}
              className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground"
            >
              {t.sectorTags[sec]}
            </span>
          ))}
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-navy">{product.name[lang]}</h3>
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

        <div className="mt-5 pt-3">
          <Button
            type="button"
            variant="default"
            className="w-full rounded-full"
            onClick={() => onSelectProduct(product.name[lang])}
          >
            {t.quoteBtn}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductCatalog({ lang, onSelectProduct }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">("all");
  const t = COPY[lang].catalog;

  const filtered =
    selectedCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === selectedCategory);

  return (
    <section id="produtos" className="bg-background py-16 sm:py-24">
      <div className="wc-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {t.heading}
          </h2>
          <p className="mt-3 text-base text-muted-foreground">{t.sub}</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(isActive ? "all" : cat.id)}
                className={`group flex flex-col items-center rounded-2xl border p-6 text-center transition-all ${
                  isActive
                    ? "border-primary bg-secondary/70 shadow-md"
                    : "border-border bg-card hover:border-primary/60"
                }`}
              >
                <div className="wc-category-ring flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-primary bg-card p-3 transition-transform group-hover:scale-105">
                  <img
                    src={cat.image}
                    alt={cat.title[lang]}
                    className="h-full w-full object-contain"
                  />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-navy">{cat.title[lang]}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{cat.subtitle[lang]}</p>
                <ul className="mt-4 space-y-1 text-xs font-medium text-foreground/80">
                  {cat.bullets[lang].map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              selectedCategory === "all"
                ? "bg-navy text-navy-foreground"
                : "border border-border bg-card text-foreground hover:bg-surface"
            }`}
          >
            {t.allLabel} ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-surface"
              }`}
            >
              {cat.title[lang]}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}