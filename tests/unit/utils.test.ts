import { describe, expect, it } from "vitest";
import { formatINR, getWhatsAppHref, sanitizePhone, slugify } from "@/lib/utils";

describe("utils", () => {
  it("formats INR prices cleanly", () => {
    expect(formatINR(70)).toContain("70");
    expect(formatINR(70)).toContain("₹");
    expect(formatINR(1250)).toContain("1,250");
    expect(formatINR(99.5)).toContain("99.50");
  });

  it("slugifies restaurant names safely", () => {
    expect(slugify("Sri Lakshmi Tiffins & Meals!")).toBe("sri-lakshmi-tiffins-meals");
    expect(slugify("  Hyderabadi Biryani  House  ")).toBe("hyderabadi-biryani-house");
  });

  it("sanitizes phone numbers and builds WhatsApp links", () => {
    expect(sanitizePhone("+91 98765-43210")).toBe("+919876543210");
    const wa = getWhatsAppHref("9876543210", "Sri Lakshmi");
    expect(wa).toContain("https://wa.me/919876543210?text=");
    expect(getWhatsAppHref("123", "Test")).toBeNull();
  });
});
