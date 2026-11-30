import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/data/catalog";
import { getProductEventPrice } from "@/data/catalog-seo";

describe("rental pricing", () => {
  it("shows no published price on any product (prices on request)", () => {
    for (const p of PRODUCTS) expect(getProductEventPrice(p.id)).toBeNull();
  });
});
