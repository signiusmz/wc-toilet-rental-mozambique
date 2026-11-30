import { describe, expect, it } from "vitest";
import { CONSTRUCTION_PRICING, CORPORATE_EVENT_PRICES } from "@/data/content";

describe("corporate event rental pricing", () => {
  it("keeps construction rentals quotation-only following the user's correction", () => {
    expect(CONSTRUCTION_PRICING).toBe("quote-only");
    expect(CORPORATE_EVENT_PRICES.map(p => p.id)).toEqual(["standard", "super-vip"]);
  });
  it("charges 7,000 MT for a one-day corporate event", () => {
    const plan = CORPORATE_EVENT_PRICES.find(p => p.id === "standard");
    expect(plan?.amountMT).toBe(7000);
    expect(plan?.durationDays).toBe(1);
  });
  it("includes standard event transport to Maputo and Matola", () => {
    const plan = CORPORATE_EVENT_PRICES.find(p => p.id === "standard");
    expect(plan?.transportIncluded).toBe(true);
    expect(plan?.transportCities).toEqual(["Maputo", "Matola"]);
  });
  it("charges 45,000 MT for the double Super VIP trailer without inventing a billing period", () => {
    const plan = CORPORATE_EVENT_PRICES.find(p => p.id === "super-vip");
    expect(plan?.amountMT).toBe(45000);
    expect(plan?.cabins).toBe(2);
    expect(plan?.durationDays).toBeNull();
  });
});
