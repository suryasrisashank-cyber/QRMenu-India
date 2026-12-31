import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { lookupGlossaryTerm, INDIAN_FOOD_GLOSSARY } from "@/lib/food-glossary";
import { buildWhatsAppInquiryHref, sanitizeTableNumber } from "@/lib/i18n";
import { generateTableTentsPdf } from "@/lib/qr";

describe("Upgrade Pack v1.2 features", () => {
  it("provides a rich offline Indian food glossary with exact case-insensitive lookup", () => {
    expect(INDIAN_FOOD_GLOSSARY.length).toBeGreaterThanOrEqual(120);
    const dosa = lookupGlossaryTerm("masala dosa");
    expect(dosa?.te).toBe("మసాలా దోస");
    expect(dosa?.hi).toBe("मसाला डोसा");
    expect(lookupGlossaryTerm("Unknown Exotic Dish XYZ")).toBeNull();
  });

  it("sanitizes ?table= query params against XSS and overly long strings", () => {
    expect(sanitizeTableNumber("5")).toBe("5");
    expect(sanitizeTableNumber("A-12")).toBe("A-12");
    expect(sanitizeTableNumber("<script>alert(1)</script>")).toBe("scriptaler");
    expect(sanitizeTableNumber(null)).toBe("");
  });

  it("builds accurate INR wa.me inquiry links in en, te, and hi", () => {
    const enHref = buildWhatsAppInquiryHref({
      phone: "9876543210",
      restaurantName: "Sri Lakshmi Tiffins",
      locale: "en",
      tableNumber: "5",
      items: [
        { name: "Masala Dosa", qty: 2, priceInr: 70 },
        { name: "Filter Coffee", qty: 1, priceInr: 30 },
      ],
    });
    expect(enHref).toContain("https://wa.me/919876543210?text=");
    const decodedEn = decodeURIComponent(enHref!.split("?text=")[1]!);
    expect(decodedEn).toContain("Table: 5");
    expect(decodedEn).toContain("Masala Dosa x 2");
    expect(decodedEn).toContain("170");
    expect(decodedEn).toContain("Please confirm availability");

    const teHref = buildWhatsAppInquiryHref({
      phone: "9876543210",
      restaurantName: "Sri Lakshmi Tiffins",
      locale: "te",
      isTakeaway: true,
      items: [{ name: "మసాలా దోస", qty: 1, priceInr: 70 }],
    });
    const decodedTe = decodeURIComponent(teHref!.split("?text=")[1]!);
    expect(decodedTe).toContain("టేక్‌అవే");
    expect(decodedTe).toContain("అంచనా మొత్తం");

    expect(
      buildWhatsAppInquiryHref({
        phone: "9876543210",
        restaurantName: "Test",
        locale: "hi",
        items: [],
      })
    ).toBeNull();
  });

  it("generates a multi-page printable Table Tents PDF capped properly", async () => {
    const bytes = await generateTableTentsPdf({
      restaurantName: "Sri Lakshmi Tiffins",
      baseMenuUrl: "https://example.com/menu/sri-lakshmi",
      tableCount: 3,
      city: "Vijayawada",
    });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(3);
  });
});
