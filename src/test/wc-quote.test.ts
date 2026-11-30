import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { buildProductWhatsAppUrl, OBRAS_EXPRESS_OFFICES } from "@/data/content";

describe("WC Toilet Rental Mozambique catalog & quote rules", () => {
  it("includes all 4 product categories and both Obras Express offices", () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual(["portable", "smart", "mobile", "accessories"]);
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(14);
    expect(OBRAS_EXPRESS_OFFICES.map((o) => o.city)).toEqual(["Maputo", "Sandton"]);
  });

  it("builds localized WhatsApp quote URL for a selected product", () => {
    const ptUrl = buildProductWhatsAppUrl("Sanitário Portátil Smart Flush", "pt");
    const enUrl = buildProductWhatsAppUrl("Smart Flush Portable Toilet", "en");
    expect(ptUrl).toContain("https://wa.me/258842828600?text=");
    expect(decodeURIComponent(ptUrl)).toContain("Sanitário Portátil Smart Flush");
    expect(decodeURIComponent(enUrl)).toContain("Smart Flush Portable Toilet");
  });
});