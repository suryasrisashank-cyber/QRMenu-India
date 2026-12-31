"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";

type ModuleStyle = "square" | "rounded" | "dots";
type EyeStyle = "square" | "rounded";

interface QrTemplate {
  id: string;
  name: string;
  fg: string;
  bg: string;
  frameBg: string;
  moduleStyle: ModuleStyle;
  eyeStyle: EyeStyle;
  caption: string;
}

const TEMPLATES: QrTemplate[] = [
  {
    id: "signature-orange",
    name: "Signature Orange",
    fg: "#242424",
    bg: "#FFF9F2",
    frameBg: "#F97316",
    moduleStyle: "rounded",
    eyeStyle: "rounded",
    caption: "Scan for Digital Menu",
  },
  {
    id: "charcoal-luxury",
    name: "Charcoal Luxury",
    fg: "#1C1917",
    bg: "#FFFFFF",
    frameBg: "#242424",
    moduleStyle: "rounded",
    eyeStyle: "rounded",
    caption: "Scan. Explore. Discover.",
  },
  {
    id: "royal-spice",
    name: "Royal Spice",
    fg: "#9A3412",
    bg: "#FFFBEB",
    frameBg: "#C2410C",
    moduleStyle: "dots",
    eyeStyle: "rounded",
    caption: "View Live Menu & Prices",
  },
  {
    id: "emerald-bistro",
    name: "Emerald Bistro",
    fg: "#064E3B",
    bg: "#ECFDF5",
    frameBg: "#065F46",
    moduleStyle: "rounded",
    eyeStyle: "square",
    caption: "Scan for Menu • తెలుగు",
  },
  {
    id: "classic-print",
    name: "Classic B&W",
    fg: "#000000",
    bg: "#FFFFFF",
    frameBg: "#111827",
    moduleStyle: "square",
    eyeStyle: "square",
    caption: "Scan with Phone Camera",
  },
];

function hexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = hexLuminance(hex1);
  const l2 = hexLuminance(hex2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function isFinderPattern(row: number, col: number, count: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= count - 7;
  const inBottomLeft = row >= count - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

interface QrStudioClientProps {
  restaurantName: string;
  slug: string;
  baseMenuUrl: string;
  initialLogoUrl: string | null;
  city: string | null;
}

export function QrStudioClient({
  restaurantName,
  slug,
  baseMenuUrl,
  initialLogoUrl,
  city,
}: QrStudioClientProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const storageKey = `qrmenu-qr-studio-${slug}`;

  const [fgColor, setFgColor] = useState("#242424");
  const [bgColor, setBgColor] = useState("#FFF9F2");
  const [frameColor, setFrameColor] = useState("#F97316");
  const [moduleStyle, setModuleStyle] = useState<ModuleStyle>("rounded");
  const [eyeStyle, setEyeStyle] = useState<EyeStyle>("rounded");
  const [caption, setCaption] = useState("Scan for Digital Menu");
  const [tableNumber, setTableNumber] = useState("");
  const [showLogo, setShowLogo] = useState(Boolean(initialLogoUrl));
  const [logoSrc, setLogoSrc] = useState<string>(initialLogoUrl || "");
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  // Restore saved studio design from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<{
        fgColor: string;
        bgColor: string;
        frameColor: string;
        moduleStyle: ModuleStyle;
        eyeStyle: EyeStyle;
        caption: string;
        showLogo: boolean;
      }>;
      if (saved.fgColor) setFgColor(saved.fgColor);
      if (saved.bgColor) setBgColor(saved.bgColor);
      if (saved.frameColor) setFrameColor(saved.frameColor);
      if (saved.moduleStyle) setModuleStyle(saved.moduleStyle);
      if (saved.eyeStyle) setEyeStyle(saved.eyeStyle);
      if (saved.caption) setCaption(saved.caption);
      if (typeof saved.showLogo === "boolean") setShowLogo(saved.showLogo);
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const targetUrl = useMemo(() => {
    const cleanTable = tableNumber.replace(/[^a-zA-Z0-9-]/g, "").trim().slice(0, 12);
    if (!cleanTable) return baseMenuUrl;
    const sep = baseMenuUrl.includes("?") ? "&" : "?";
    return `${baseMenuUrl}${sep}table=${encodeURIComponent(cleanTable)}`;
  }, [baseMenuUrl, tableNumber]);

  const contrastRatio = useMemo(() => getContrastRatio(fgColor, bgColor), [fgColor, bgColor]);
  const lowContrast = contrastRatio < 3.5;

  // Render high-res custom QR onto canvas whenever settings change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 640;
    canvas.width = size;
    canvas.height = size;

    const qr = QRCode.create(targetUrl, {
      errorCorrectionLevel: showLogo && logoSrc ? "H" : "M",
    });
    const count = qr.modules.size;
    const quiet = 3;
    const cell = size / (count + quiet * 2);

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    // Draw data modules (skipping finder eyes for custom eye rendering)
    ctx.fillStyle = fgColor;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (!qr.modules.get(r, c)) continue;
        if (isFinderPattern(r, c, count)) continue;

        const x = (c + quiet) * cell;
        const y = (r + quiet) * cell;

        if (moduleStyle === "dots") {
          ctx.beginPath();
          ctx.arc(x + cell / 2, y + cell / 2, cell * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (moduleStyle === "rounded") {
          drawRoundedRect(ctx, x + cell * 0.06, y + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.28);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
        }
      }
    }

    // Draw 3 Finder Eyes (square or rounded)
    const drawEye = (startRow: number, startCol: number) => {
      const x = (startCol + quiet) * cell;
      const y = (startRow + quiet) * cell;
      const outer = 7 * cell;
      const mid = 5 * cell;
      const inner = 3 * cell;

      ctx.fillStyle = fgColor;
      if (eyeStyle === "rounded") {
        drawRoundedRect(ctx, x, y, outer, outer, cell * 1.4);
      } else {
        ctx.beginPath();
        ctx.rect(x, y, outer, outer);
      }
      ctx.fill();

      ctx.fillStyle = bgColor;
      if (eyeStyle === "rounded") {
        drawRoundedRect(ctx, x + cell, y + cell, mid, mid, cell * 0.9);
      } else {
        ctx.beginPath();
        ctx.rect(x + cell, y + cell, mid, mid);
      }
      ctx.fill();

      ctx.fillStyle = fgColor;
      if (eyeStyle === "rounded") {
        drawRoundedRect(ctx, x + 2 * cell, y + 2 * cell, inner, inner, cell * 0.6);
      } else {
        ctx.beginPath();
        ctx.rect(x + 2 * cell, y + 2 * cell, inner, inner);
      }
      ctx.fill();
    };

    drawEye(0, 0);
    drawEye(0, count - 7);
    drawEye(count - 7, 0);

    // Optional centered restaurant logo with crisp clear-area backing plate
    if (showLogo && logoSrc) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const plateSize = size * 0.22;
        const px = (size - plateSize) / 2;
        const py = (size - plateSize) / 2;
        ctx.fillStyle = bgColor;
        drawRoundedRect(ctx, px, py, plateSize, plateSize, 18);
        ctx.fill();

        const pad = 10;
        ctx.save();
        drawRoundedRect(ctx, px + pad, py + pad, plateSize - pad * 2, plateSize - pad * 2, 12);
        ctx.clip();
        ctx.drawImage(img, px + pad, py + pad, plateSize - pad * 2, plateSize - pad * 2);
        ctx.restore();
      };
      img.src = logoSrc;
    }
  }, [targetUrl, fgColor, bgColor, moduleStyle, eyeStyle, showLogo, logoSrc]);

  const applyTemplate = (tpl: QrTemplate) => {
    setFgColor(tpl.fg);
    setBgColor(tpl.bg);
    setFrameColor(tpl.frameBg);
    setModuleStyle(tpl.moduleStyle);
    setEyeStyle(tpl.eyeStyle);
    setCaption(tpl.caption);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoSrc(reader.result);
        setShowLogo(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDesign = () => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ fgColor, bgColor, frameColor, moduleStyle, eyeStyle, caption, showLogo })
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } catch {
      // Ignore storage failures
    }
  };

  const handleReset = () => {
    applyTemplate(TEMPLATES[0]!);
    setTableNumber("");
    setLogoSrc(initialLogoUrl || "");
    setShowLogo(Boolean(initialLogoUrl));
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${slug}${tableNumber ? `-table-${tableNumber}` : ""}-studio-qr.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDownloadSvg = async () => {
    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      width: 640,
      margin: 2,
      errorCorrectionLevel: showLogo && logoSrc ? "H" : "M",
      color: { dark: fgColor, light: bgColor },
    });
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}${tableNumber ? `-table-${tableNumber}` : ""}-studio-qr.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      const { generateQrPosterPdf } = await import("@/lib/qr");
      const bytes = await generateQrPosterPdf({
        restaurantName: tableNumber ? `${restaurantName} - Table ${tableNumber}` : restaurantName,
        menuUrl: targetUrl,
        city,
        tagline: caption,
      });
      const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}${tableNumber ? `-table-${tableNumber}` : ""}-poster.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Customization Controls */}
      <div className="space-y-5 lg:col-span-7 print:hidden">
        {/* Templates */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F97316]" />
            <h2 className="text-sm font-extrabold">Designer Templates</h2>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 text-left text-xs font-semibold transition hover:border-[#F97316] active:scale-[0.98]"
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-lg border border-black/10 shadow-inner"
                  style={{ background: `linear-gradient(135deg, ${tpl.fg} 50%, ${tpl.frameBg} 50%)` }}
                />
                <span className="truncate">{tpl.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Colors & Shape Styling */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <h2 className="text-sm font-extrabold">Colors &amp; Pattern Style</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 text-xs font-semibold">
              <span>QR Foreground</span>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <span className="font-mono text-[11px] uppercase">{fgColor}</span>
              </div>
            </label>

            <label className="space-y-1.5 text-xs font-semibold">
              <span>QR Background</span>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <span className="font-mono text-[11px] uppercase">{bgColor}</span>
              </div>
            </label>

            <label className="space-y-1.5 text-xs font-semibold">
              <span>Frame Accent</span>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2">
                <input
                  type="color"
                  value={frameColor}
                  onChange={(e) => setFrameColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
                <span className="font-mono text-[11px] uppercase">{frameColor}</span>
              </div>
            </label>
          </div>

          {lowContrast && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Low contrast ({contrastRatio.toFixed(1)}:1). Choose a darker QR color or lighter
              background for reliable camera scanning.
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold">Module Style</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(["square", "rounded", "dots"] as ModuleStyle[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setModuleStyle(st)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold capitalize transition ${
                      moduleStyle === st
                        ? "border-[#F97316] bg-[#F97316] text-white"
                        : "border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold">Corner Eye Style</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(["square", "rounded"] as EyeStyle[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEyeStyle(st)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold capitalize transition ${
                      eyeStyle === st
                        ? "border-[#F97316] bg-[#F97316] text-white"
                        : "border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Branding, Logo & Table */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-extrabold">Logo, Caption &amp; Table</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Poster Caption</label>
              <input
                type="text"
                maxLength={48}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Table # (optional — leave blank for permanent URL)
              </label>
              <input
                type="text"
                maxLength={12}
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. 5"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={showLogo}
                onChange={(e) => setShowLogo(e.target.checked)}
                className="h-4 w-4 accent-[#F97316]"
              />
              Show logo in QR center (High Error Correction H)
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--muted)]">
              <Upload className="h-3.5 w-3.5 text-[#F97316]" />
              Upload Center Logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Save & Reset */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSaveDesign}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#242424] px-5 py-2.5 text-xs font-bold text-white hover:bg-neutral-800"
          >
            {savedNotice ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Save className="h-3.5 w-3.5" />}
            {savedNotice ? "Design Saved!" : "Save Design"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-xs font-semibold hover:bg-[var(--muted)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Right: Live 3D-Elevated Standee Preview */}
      <div className="lg:col-span-5">
        <div className="sticky top-6 space-y-4">
          <div
            className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-white p-5 text-center shadow-[0_30px_60px_-20px_rgba(36,36,36,0.28)] transition hover:-translate-y-1 dark:bg-[var(--card)]"
            style={{ borderTop: `8px solid ${frameColor}` }}
          >
            <p className="text-[11px] font-extrabold tracking-widest uppercase" style={{ color: frameColor }}>
              {tableNumber ? `TABLE ${tableNumber}` : "DIGITAL MENU"}
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#242424] dark:text-white">
              {restaurantName}
            </h3>

            <div
              className="mx-auto mt-4 inline-block rounded-2xl border border-black/5 p-3 shadow-inner"
              style={{ backgroundColor: bgColor }}
            >
              <canvas
                ref={canvasRef}
                aria-label={`Custom QR code for ${restaurantName}`}
                className="h-[240px] w-[240px] rounded-xl sm:h-[260px] sm:w-[260px]"
              />
            </div>

            <p className="mt-4 text-sm font-bold text-[#242424] dark:text-white">{caption}</p>
            <p className="mt-1 break-all text-[11px] text-[var(--muted-foreground)]">{targetUrl}</p>

            <button
              type="button"
              onClick={handleCopyLink}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--muted)] print:hidden"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Menu Link"}
            </button>

            <p className="mt-3 text-[10px] font-medium text-stone-400">
              Powered by QRMenu India • Scan. Explore. Discover.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-3 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
            >
              <Download className="h-3.5 w-3.5" />
              PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F97316] px-3 py-2.5 text-xs font-bold text-[#c2410c] hover:bg-[#FFF7ED]"
            >
              <FileText className="h-3.5 w-3.5" />
              SVG
            </button>
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-xs font-bold hover:bg-[var(--muted)] disabled:opacity-60"
            >
              {exportingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
              PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#242424] px-3 py-2.5 text-xs font-bold text-white hover:bg-neutral-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
