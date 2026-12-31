import QRCode from "qrcode";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function generateQrSvg(url: string, size = 320): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    width: size,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064E3B",
      light: "#FFFFFF",
    },
  });
}

export async function generateQrPngDataUrl(url: string, size = 512): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064E3B",
      light: "#FFFFFF",
    },
  });
}

/**
 * Generates an A4 printable PDF poster with vector QR modules (no native canvas required).
 * Works on both Node.js and Cloudflare Workers.
 */
export async function generateQrPosterPdf(options: {
  restaurantName: string;
  menuUrl: string;
  city?: string | null;
  tagline?: string;
}): Promise<Uint8Array> {
  const { restaurantName, menuUrl, city, tagline } = options;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait in points
  const { width, height } = page.getSize();

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const deepGreen = rgb(0.024, 0.306, 0.231); // #064E3B
  const emerald = rgb(0.02, 0.588, 0.412); // #059669
  const softMint = rgb(0.925, 0.992, 0.961); // #ECFDF5
  const slate = rgb(0.28, 0.33, 0.41);
  const white = rgb(1, 1, 1);

  // Background frame
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: deepGreen,
    borderWidth: 3,
    color: white,
  });

  // Top header banner
  page.drawRectangle({
    x: 24,
    y: height - 190,
    width: width - 48,
    height: 166,
    color: deepGreen,
  });

  // Accent bar
  page.drawRectangle({
    x: 24,
    y: height - 198,
    width: width - 48,
    height: 8,
    color: emerald,
  });

  // Safe ASCII fallback for standard Helvetica font (non-ASCII scripts kept clean in web print view)
  const safeName = restaurantName.replace(/[^\x20-\x7E]/g, "").trim() || "Digital Menu";
  const displayTitle = safeName.length > 32 ? `${safeName.slice(0, 30)}...` : safeName;
  const titleSize = displayTitle.length > 22 ? 26 : 34;
  const titleWidth = fontBold.widthOfTextAtSize(displayTitle, titleSize);

  page.drawText("DIGITAL MENU", {
    x: (width - fontBold.widthOfTextAtSize("DIGITAL MENU", 13)) / 2,
    y: height - 76,
    size: 13,
    font: fontBold,
    color: rgb(0.65, 0.95, 0.82),
  });

  page.drawText(displayTitle, {
    x: Math.max(48, (width - titleWidth) / 2),
    y: height - 125,
    size: titleSize,
    font: fontBold,
    color: white,
  });

  const subText = city ? city.replace(/[^\x20-\x7E]/g, "").trim() : tagline || "Scan to view menu";
  if (subText) {
    const subWidth = fontRegular.widthOfTextAtSize(subText, 14);
    page.drawText(subText, {
      x: Math.max(48, (width - subWidth) / 2),
      y: height - 158,
      size: 14,
      font: fontRegular,
      color: rgb(0.82, 0.98, 0.9),
    });
  }

  // Vector QR code card
  const qrCardSize = 310;
  const qrCardX = (width - qrCardSize) / 2;
  const qrCardY = height - 555;

  page.drawRectangle({
    x: qrCardX,
    y: qrCardY,
    width: qrCardSize,
    height: qrCardSize,
    color: softMint,
    borderColor: emerald,
    borderWidth: 2,
  });

  const qr = QRCode.create(menuUrl, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const quietZone = 2;
  const innerSize = qrCardSize - 44;
  const cellSize = innerSize / (moduleCount + quietZone * 2);
  const startX = qrCardX + 22 + quietZone * cellSize;
  const startY = qrCardY + 22 + quietZone * cellSize;

  // White backing behind QR modules for reliable scanning
  page.drawRectangle({
    x: qrCardX + 18,
    y: qrCardY + 18,
    width: qrCardSize - 36,
    height: qrCardSize - 36,
    color: white,
  });

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        page.drawRectangle({
          x: startX + col * cellSize,
          y: startY + (moduleCount - 1 - row) * cellSize,
          width: cellSize + 0.15,
          height: cellSize + 0.15,
          color: deepGreen,
        });
      }
    }
  }

  // Call to action text
  const cta = "SCAN WITH PHONE CAMERA";
  page.drawText(cta, {
    x: (width - fontBold.widthOfTextAtSize(cta, 20)) / 2,
    y: height - 600,
    size: 20,
    font: fontBold,
    color: deepGreen,
  });

  const helper = "No app download required. Instant menu in English & Telugu.";
  page.drawText(helper, {
    x: (width - fontRegular.widthOfTextAtSize(helper, 12)) / 2,
    y: height - 624,
    size: 12,
    font: fontRegular,
    color: slate,
  });

  // URL display
  const safeUrl = menuUrl.length > 64 ? `${menuUrl.slice(0, 62)}...` : menuUrl;
  page.drawText(safeUrl, {
    x: (width - fontRegular.widthOfTextAtSize(safeUrl, 10)) / 2,
    y: height - 650,
    size: 10,
    font: fontRegular,
    color: emerald,
  });

  // Table placement instructions box
  page.drawRectangle({
    x: 64,
    y: 92,
    width: width - 128,
    height: 78,
    color: softMint,
    borderColor: rgb(0.65, 0.95, 0.82),
    borderWidth: 1,
  });

  page.drawText("Table Placement Tips:", {
    x: 82,
    y: 146,
    size: 11,
    font: fontBold,
    color: deepGreen,
  });
  page.drawText("1. Print at 100% scale and laminate for durability against spills.", {
    x: 82,
    y: 126,
    size: 10,
    font: fontRegular,
    color: slate,
  });
  page.drawText("2. Place upright on tables or beside the billing counter. QR stays valid after edits.", {
    x: 82,
    y: 108,
    size: 10,
    font: fontRegular,
    color: slate,
  });

  // Footer branding
  const footer = "Powered by QRMenu India - Your Digital Menu, One Scan Away";
  page.drawText(footer, {
    x: (width - fontRegular.widthOfTextAtSize(footer, 10)) / 2,
    y: 52,
    size: 10,
    font: fontRegular,
    color: slate,
  });

  return pdfDoc.save();
}

/**
 * Generates a multi-page printable PDF of Table Tents (Table 1 to N, capped at 50)
 * encoding `/menu/[slug]?table=<n>` while keeping the permanent menu URL intact.
 * Runs client-side via pdf-lib so Cloudflare Workers Free stays far under 10 ms CPU.
 */
export async function generateTableTentsPdf(options: {
  restaurantName: string;
  baseMenuUrl: string;
  tableCount: number;
  city?: string | null;
}): Promise<Uint8Array> {
  const safeCount = Math.max(1, Math.min(50, Math.floor(options.tableCount)));
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const deepGreen = rgb(0.024, 0.306, 0.231);
  const emerald = rgb(0.02, 0.588, 0.412);
  const softMint = rgb(0.925, 0.992, 0.961);
  const slate = rgb(0.28, 0.33, 0.41);
  const white = rgb(1, 1, 1);

  const safeName = options.restaurantName.replace(/[^\x20-\x7E]/g, "").trim() || "Digital Menu";
  const displayTitle = safeName.length > 32 ? `${safeName.slice(0, 30)}...` : safeName;
  const titleSize = displayTitle.length > 22 ? 24 : 30;

  for (let tableNum = 1; tableNum <= safeCount; tableNum++) {
    const page = pdfDoc.addPage([420, 595]); // A5 portrait table tent
    const { width, height } = page.getSize();
    const sep = options.baseMenuUrl.includes("?") ? "&" : "?";
    const tableUrl = `${options.baseMenuUrl}${sep}table=${tableNum}`;

    page.drawRectangle({
      x: 16,
      y: 16,
      width: width - 32,
      height: height - 32,
      borderColor: deepGreen,
      borderWidth: 2.5,
      color: white,
    });

    // Header
    page.drawRectangle({
      x: 16,
      y: height - 125,
      width: width - 32,
      height: 109,
      color: deepGreen,
    });

    const tableBadge = `TABLE ${tableNum}`;
    page.drawRectangle({
      x: (width - 130) / 2,
      y: height - 62,
      width: 130,
      height: 30,
      color: emerald,
    });
    page.drawText(tableBadge, {
      x: (width - fontBold.widthOfTextAtSize(tableBadge, 14)) / 2,
      y: height - 52,
      size: 14,
      font: fontBold,
      color: white,
    });

    page.drawText(displayTitle, {
      x: Math.max(28, (width - fontBold.widthOfTextAtSize(displayTitle, titleSize)) / 2),
      y: height - 102,
      size: titleSize,
      font: fontBold,
      color: white,
    });

    // Vector QR code
    const qrCardSize = 240;
    const qrCardX = (width - qrCardSize) / 2;
    const qrCardY = height - 405;

    page.drawRectangle({
      x: qrCardX,
      y: qrCardY,
      width: qrCardSize,
      height: qrCardSize,
      color: softMint,
      borderColor: emerald,
      borderWidth: 2,
    });

    const qr = QRCode.create(tableUrl, { errorCorrectionLevel: "M" });
    const moduleCount = qr.modules.size;
    const quietZone = 2;
    const innerSize = qrCardSize - 32;
    const cellSize = innerSize / (moduleCount + quietZone * 2);
    const startX = qrCardX + 16 + quietZone * cellSize;
    const startY = qrCardY + 16 + quietZone * cellSize;

    page.drawRectangle({
      x: qrCardX + 12,
      y: qrCardY + 12,
      width: qrCardSize - 24,
      height: qrCardSize - 24,
      color: white,
    });

    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qr.modules.get(row, col)) {
          page.drawRectangle({
            x: startX + col * cellSize,
            y: startY + (moduleCount - 1 - row) * cellSize,
            width: cellSize + 0.12,
            height: cellSize + 0.12,
            color: deepGreen,
          });
        }
      }
    }

    const cta = "SCAN FOR MENU";
    page.drawText(cta, {
      x: (width - fontBold.widthOfTextAtSize(cta, 18)) / 2,
      y: height - 445,
      size: 18,
      font: fontBold,
      color: deepGreen,
    });

    const sub = "No app needed • English, Telugu & Hindi";
    page.drawText(sub, {
      x: (width - fontRegular.widthOfTextAtSize(sub, 10)) / 2,
      y: height - 468,
      size: 10,
      font: fontRegular,
      color: slate,
    });

    const safeUrl = tableUrl.length > 52 ? `${tableUrl.slice(0, 50)}...` : tableUrl;
    page.drawText(safeUrl, {
      x: (width - fontRegular.widthOfTextAtSize(safeUrl, 9)) / 2,
      y: height - 492,
      size: 9,
      font: fontRegular,
      color: emerald,
    });

    const footer = "Powered by QRMenu India";
    page.drawText(footer, {
      x: (width - fontRegular.widthOfTextAtSize(footer, 9)) / 2,
      y: 34,
      size: 9,
      font: fontRegular,
      color: slate,
    });
  }

  return pdfDoc.save();
}
