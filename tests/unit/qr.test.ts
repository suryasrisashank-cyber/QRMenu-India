import { describe, expect, it } from "vitest";
import { generateQrPngDataUrl, generateQrPosterPdf, generateQrSvg } from "@/lib/qr";

describe("QR code engine", () => {
  const testUrl = "https://qrmenu-india.example.workers.dev/menu/sri-lakshmi-tiffins";

  it("generates a valid SVG QR code", async () => {
    const svg = await generateQrSvg(testUrl);
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
  });

  it("generates a PNG data URL QR code", async () => {
    const png = await generateQrPngDataUrl(testUrl, 256);
    expect(png.startsWith("data:image/png;base64,")).toBe(true);
  });

  it("generates a valid printable A4 PDF poster", async () => {
    const pdfBytes = await generateQrPosterPdf({
      restaurantName: "Sri Lakshmi Tiffins",
      menuUrl: testUrl,
      city: "Vijayawada",
    });
    expect(pdfBytes.byteLength).toBeGreaterThan(1000);
    const header = new TextDecoder().decode(pdfBytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });
});
