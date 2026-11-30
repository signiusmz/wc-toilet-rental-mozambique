import { describe, expect, it } from "vitest";
import {
  calculateSmsUnits,
  parseBulkContacts,
  parseRecipientList,
  requiresInstanceConfirmation,
  sanitizeRedirectPath,
  WEBHOOK_EVENTS,
} from "@/lib/easyhost-types";

describe("Easyhost API v1.3 business rules", () => {
  it("counts SMS units at 160 characters per unit", () => {
    expect(calculateSmsUnits("")).toBe(0);
    expect(calculateSmsUnits("a".repeat(160))).toBe(1);
    expect(calculateSmsUnits("a".repeat(161))).toBe(2);
    expect(calculateSmsUnits("a".repeat(320))).toBe(2);
    expect(calculateSmsUnits("a".repeat(321))).toBe(3);
  });

  it("requires instance name confirmation only for disconnect and recreate", () => {
    expect(requiresInstanceConfirmation("disconnect")).toBe(true);
    expect(requiresInstanceConfirmation("recreate")).toBe(true);
    expect(requiresInstanceConfirmation("state")).toBe(false);
    expect(requiresInstanceConfirmation("connect")).toBe(false);
    expect(requiresInstanceConfirmation("restart")).toBe(false);
  });

  it("parses bulk contact rows separated by comma or semicolon and skips incomplete lines", () => {
    const rows = parseBulkContacts(
      "Ana Silva, +258841112222, Eventos\nJoão M.; +258823334444\nLinhaIncompleta\n\n",
    );
    expect(rows).toEqual([
      { name: "Ana Silva", phone: "+258841112222", group: "Eventos" },
      { name: "João M.", phone: "+258823334444" },
    ]);
  });

  it("splits multi-recipient lists across newlines, commas and semicolons", () => {
    expect(parseRecipientList("+258841112222, +258823334444;\n+258865556666")).toEqual([
      "+258841112222",
      "+258823334444",
      "+258865556666",
    ]);
  });

  it("blocks open redirects on auth redirect search param", () => {
    expect(sanitizeRedirectPath("/easyhost")).toBe("/easyhost");
    expect(sanitizeRedirectPath("https://evil.example/phish")).toBe("/easyhost");
    expect(sanitizeRedirectPath("//evil.example")).toBe("/easyhost");
    expect(sanitizeRedirectPath(undefined)).toBe("/easyhost");
  });

  it("includes all 18 Easyhost webhook event types", () => {
    expect(WEBHOOK_EVENTS).toHaveLength(18);
    expect(WEBHOOK_EVENTS).toContain("invoice.paid");
    expect(WEBHOOK_EVENTS).toContain("instance.connection");
  });
});