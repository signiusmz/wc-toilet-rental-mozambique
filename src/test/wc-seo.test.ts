import { describe, expect, it } from "vitest";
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
    expect(serialized).toContain('"price":"7000"');
    expect(serialized).toContain('"price":"45000"');
  });
});