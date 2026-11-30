import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { buildCategoryRouteHead, buildProductRouteHead } from "@/data/catalog-seo";
import { buildJsonLd, buildRouteHead, SITE_ORIGIN } from "@/data/seo";
import { isSitemapRouteIncluded, sitemapPathForLocation, sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";
import { getRouter } from "@/router";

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

    expect(pt.links).toContainEqual({ rel: "canonical", href: `${SITE_ORIGIN}/` });
    expect(en.links).toContainEqual({ rel: "canonical", href: `${SITE_ORIGIN}/en` });
    expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "pt-MZ", href: `${SITE_ORIGIN}/` });
    expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: `${SITE_ORIGIN}/en` });
    expect(en.links).toContainEqual({ rel: "alternate", hrefLang: "x-default", href: `${SITE_ORIGIN}/` });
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

      expect(pt.links).toContainEqual({ rel: "canonical", href: `${SITE_ORIGIN}/categorias/${cat.slug.pt}` });
      expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: `${SITE_ORIGIN}/en/categories/${cat.slug.en}` });
      expect(en.links).toContainEqual({ rel: "canonical", href: `${SITE_ORIGIN}/en/categories/${cat.slug.en}` });
      expect(en.links).toContainEqual({ rel: "alternate", hrefLang: "pt-MZ", href: `${SITE_ORIGIN}/categorias/${cat.slug.pt}` });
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

      expect(pt.links).toContainEqual({ rel: "canonical", href: `${SITE_ORIGIN}/produtos/${product.slug.pt}` });
      expect(pt.links).toContainEqual({ rel: "alternate", hrefLang: "en-ZA", href: `${SITE_ORIGIN}/en/products/${product.slug.en}` });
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

  it("generates a complete XML sitemap for https://wctoiletrental.com excluding private routes", () => {
    const router = getRouter();
    const staticPaths = sitemapStaticPaths(router);
    expect(staticPaths).toEqual(["/", "/en"]);

    const dynamicPaths: string[] = [];
    expect(isSitemapRouteIncluded(router.routesById["/categorias/$slug"])).toBe(true);
    expect(isSitemapRouteIncluded(router.routesById["/en_/categories/$slug"])).toBe(true);
    expect(isSitemapRouteIncluded(router.routesById["/produtos/$slug"])).toBe(true);
    expect(isSitemapRouteIncluded(router.routesById["/en_/products/$slug"])).toBe(true);
    expect(isSitemapRouteIncluded(router.routesById["/auth"])).toBe(false);
    expect(isSitemapRouteIncluded(router.routesById["/_authenticated/easyhost"])).toBe(false);

    for (const cat of CATEGORIES) {
      const pt = sitemapPathForLocation(
        router,
        router.buildLocation({ to: "/categorias/$slug", params: { slug: cat.slug.pt }, search: () => ({}), hash: "" }),
        "/categorias/$slug",
      );
      const en = sitemapPathForLocation(
        router,
        router.buildLocation({ to: "/en/categories/$slug", params: { slug: cat.slug.en }, search: () => ({}), hash: "" }),
        "/en_/categories/$slug",
      );
      if (pt) dynamicPaths.push(pt);
      if (en) dynamicPaths.push(en);
    }
    for (const product of PRODUCTS) {
      const pt = sitemapPathForLocation(
        router,
        router.buildLocation({ to: "/produtos/$slug", params: { slug: product.slug.pt }, search: () => ({}), hash: "" }),
        "/produtos/$slug",
      );
      const en = sitemapPathForLocation(
        router,
        router.buildLocation({ to: "/en/products/$slug", params: { slug: product.slug.en }, search: () => ({}), hash: "" }),
        "/en_/products/$slug",
      );
      if (pt) dynamicPaths.push(pt);
      if (en) dynamicPaths.push(en);
    }

    const xml = sitemapXML(
      SITE_ORIGIN,
      [...staticPaths, ...dynamicPaths].map((path) => ({ path })),
    );
    const expectedTotal = 2 + CATEGORIES.length * 2 + PRODUCTS.length * 2;
    expect(xml.match(/<url>/g)?.length).toBe(expectedTotal);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/en</loc>`);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/categorias/sanitarios-portateis</loc>`);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/en/products/smart-mobile-restrooms</loc>`);
    expect(xml).not.toContain("/auth");
    expect(xml).not.toContain("/easyhost");
  });

  it("declares the production sitemap in public/robots.txt", () => {
    const robots = readFileSync(resolve(process.cwd(), "public/robots.txt"), "utf-8");
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
    expect(robots).toContain("Allow: /");
  });
});