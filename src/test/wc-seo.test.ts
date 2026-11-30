import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { buildCategoryRouteHead, buildProductRouteHead } from "@/data/catalog-seo";
import { buildJsonLd, buildRouteHead } from "@/data/seo";

describe("Bilingual SEO for Mozambique & South Africa", () => {
  it("produces distinct PT (/) and EN (/en) titles, descriptions, canonicals and hreflang links", () => {
    const pt = buildRouteHead("pt");
    const en = buildRouteHead("en");

    const ptTitle = pt.meta.find((m) => "title" in m)?.title;
    const enTitle = en.meta.find((m) => "title" in m)?.title;
    const ptDesc = pt.meta.find((m) => "name" in m && m.name === "description")?.content;
    const enDesc = en.meta.find((m) => "name" in m && m.name === "description")?.content;

    expect(ptTitle).toContain("Moçambique");
    expect(ptTitle).toContain("África do Sul");
    expect(enTitle).toContain("Mozambique");
    expect(enTitle).toContain("South Africa");
    expect(ptTitle).not.toBe(enTitle);
    expect(ptDesc).not.toBe(enDesc);

    expect(pt.links).toContainEqual({ rel: "canonical", href: "/" });
    expect(en.links).toContainEqual({ rel: "canonical", href: "/en" });
    expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "pt-MZ", href: "/" });
    expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: "/en" });
    expect(en.links).toContainEqual({ rel: "alternate", hrefLang: "x-default", href: "/" });
  });

  it("omits relative og:image and twitter:image tags when no absolute share URL exists", () => {
    for (const lang of ["pt", "en"] as const) {
      const { meta } = buildRouteHead(lang);
      const imageTags = meta.filter(
        (m) =>
          ("property" in m && m.property === "og:image") ||
          ("name" in m && m.name === "twitter:image"),
      );
      expect(imageTags).toEqual([]);
    }
  });

  it("emits localized Organization, LocalBusiness and Service JSON-LD for Mozambique and South Africa", () => {
    const enGraph = buildJsonLd("en")["@graph"];
    const types = enGraph.map((node) => node?.["@type"]);
    expect(types).toContain("Organization");
    expect(types).toContain("LocalBusiness");
    expect(types).toContain("Service");
    expect(types).not.toContain("FAQPage");

    const serialized = JSON.stringify(enGraph);
    expect(serialized).toContain("Maputo");
    expect(serialized).toContain("Sandton");
    expect(serialized).toContain("Mozambique");
    expect(serialized).toContain("South Africa");
    expect(serialized).toContain("info@wctoiletrental.com");
    expect(serialized).not.toContain("obrasexpress.com");
    expect(serialized).not.toContain("oex.co.mz");
    expect(serialized).not.toContain('"price"');
  });

  it("generates unique bilingual SEO metadata, canonicals and hreflang links for every category and product", () => {
    const seenTitles = new Set<string>();

    for (const cat of CATEGORIES) {
      const pt = buildCategoryRouteHead(cat, "pt");
      const en = buildCategoryRouteHead(cat, "en");
      const ptTitle = pt.meta.find((m) => "title" in m)?.title ?? "";
      const enTitle = en.meta.find((m) => "title" in m)?.title ?? "";
      expect(ptTitle).not.toBe(enTitle);
      expect(seenTitles.has(ptTitle)).toBe(false);
      expect(seenTitles.has(enTitle)).toBe(false);
      seenTitles.add(ptTitle);
      seenTitles.add(enTitle);

      expect(pt.links).toContainEqual({ rel: "canonical", href: `/categorias/${cat.slug.pt}` });
      expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: `/en/categories/${cat.slug.en}` });
      expect(en.links).toContainEqual({ rel: "canonical", href: `/en/categories/${cat.slug.en}` });
      expect(en.links).toContainEqual({ rel: "alternate", hrefLang: "pt-MZ", href: `/categorias/${cat.slug.pt}` });
    }

    for (const product of PRODUCTS) {
      const cat = CATEGORIES.find((c) => c.id === product.category)!;
      const pt = buildProductRouteHead(product, cat, "pt");
      const en = buildProductRouteHead(product, cat, "en");
      const ptTitle = pt.meta.find((m) => "title" in m)?.title ?? "";
      const enTitle = en.meta.find((m) => "title" in m)?.title ?? "";
      expect(ptTitle).not.toBe(enTitle);
      expect(seenTitles.has(ptTitle)).toBe(false);
      expect(seenTitles.has(enTitle)).toBe(false);
      seenTitles.add(ptTitle);
      seenTitles.add(enTitle);

      expect(pt.links).toContainEqual({ rel: "canonical", href: `/produtos/${product.slug.pt}` });
      expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: `/en/products/${product.slug.en}` });
      expect(en.meta).toContainEqual({ property: "og:type", content: "product" });
    }
  });

  it("keeps construction-only units quotation-only and publishes only confirmed corporate event prices in product JSON-LD", () => {
    const nonFlush = PRODUCTS.find((p) => p.id === "smart-non-flush")!;
    const vipTrailer = PRODUCTS.find((p) => p.id === "smart-mobile-restroom")!;
    const smartFlush = PRODUCTS.find((p) => p.id === "smart-flush")!;

    const nonFlushLd = buildProductRouteHead(nonFlush, CATEGORIES[0]!, "pt").scripts[0]?.children ?? "";
    const vipLd = buildProductRouteHead(vipTrailer, CATEGORIES[2]!, "pt").scripts[0]?.children ?? "";
    const flushLd = buildProductRouteHead(smartFlush, CATEGORIES[0]!, "en").scripts[0]?.children ?? "";

    expect(nonFlushLd).not.toContain('"price"');
    expect(vipLd).not.toContain('"price"');
    expect(flushLd).not.toContain('"price"');
  });
});