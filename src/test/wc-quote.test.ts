import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import {
  buildWhatsAppQuoteUrl,
  OBRAS_EXPRESS_OFFICES,
  validateQuoteInput,
  type QuoteInput,
} from "@/data/content";

const VALID_INPUT: QuoteInput = {
  name: "Construtora Maputo",
  phone: "+258 84 2828 600",
  email: "obras@empresa.co.mz",
  sector: "obras",
  city: "Maputo",
  product: "Sanitário Portátil Smart Flush",
  quantity: "4",
  days: "60",
  notes: "Entrega em obra",
};

describe("WC Toilet Rental Mozambique catalog & quote rules", () => {
  it("includes all 4 product categories and both Obras Express offices", () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual(["portable", "smart", "mobile", "accessories"]);
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(14);
    expect(OBRAS_EXPRESS_OFFICES.map((o) => o.city)).toEqual(["Maputo", "Sandton"]);
  });

  it("rejects empty, negative, non-numeric and out-of-range quote inputs", () => {
    const res = validateQuoteInput(
      { ...VALID_INPUT, name: " ", phone: "123", email: "bad-email", quantity: "-2", days: "0" },
      "pt",
    );
    expect(res.valid).toBe(false);
    expect(res.errors.name).toBeDefined();
    expect(res.errors.phone).toBeDefined();
    expect(res.errors.email).toBeDefined();
    expect(res.errors.quantity).toBeDefined();
    expect(res.errors.days).toBeDefined();
  });

  it("accepts valid quote input and builds localized WhatsApp URL", () => {
    expect(validateQuoteInput(VALID_INPUT, "pt").valid).toBe(true);
    const ptUrl = buildWhatsAppQuoteUrl(VALID_INPUT, "pt");
    const enUrl = buildWhatsAppQuoteUrl(VALID_INPUT, "en");
    expect(ptUrl).toContain("https://wa.me/258842828600?text=");
    expect(decodeURIComponent(ptUrl)).toContain("Construtora Maputo");
    expect(decodeURIComponent(enUrl)).toContain("Quantity: 4 unit(s)");
  });
});