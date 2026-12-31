"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, FileText, Loader2, Printer } from "lucide-react";

interface QrCodePreviewProps {
  menuUrl: string;
  slug: string;
  restaurantName: string;
  city?: string | null;
  showDownloads?: boolean;
}

export function QrCodePreview({
  menuUrl,
  slug,
  restaurantName,
  city,
  showDownloads = true,
}: QrCodePreviewProps) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [tableCount, setTableCount] = useState(10);
  const [generatingTables, setGeneratingTables] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(menuUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#064E3B", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [menuUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  /**
   * Generates the printable A4 PDF table poster strictly in the browser
   * so Cloudflare Workers Free stays far below its 10 ms CPU time limit.
   */
  const handleDownloadPdfPoster = async () => {
    setGeneratingPdf(true);
    try {
      const { generateQrPosterPdf } = await import("@/lib/qr");
      const pdfBytes = await generateQrPosterPdf({
        restaurantName,
        menuUrl,
        city: city ?? null,
      });
      const blob = new Blob([pdfBytes.slice().buffer as ArrayBuffer], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${slug}-table-poster.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      // Fallback to server route if browser PDF generation fails
      window.location.href = `/api/qr/${encodeURIComponent(slug)}?format=pdf`;
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleDownloadTableTents = async () => {
    setGeneratingTables(true);
    try {
      const { generateTableTentsPdf } = await import("@/lib/qr");
      const pdfBytes = await generateTableTentsPdf({
        restaurantName,
        baseMenuUrl: menuUrl,
        tableCount,
        city: city ?? null,
      });
      const blob = new Blob([pdfBytes.slice().buffer as ArrayBuffer], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${slug}-tables-1-to-${Math.max(1, Math.min(50, tableCount))}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } finally {
      setGeneratingTables(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex flex-col items-center text-center">
        <div className="rounded-2xl border-2 border-emerald-700/20 bg-white p-4 shadow-sm">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR code for ${restaurantName} digital menu`}
              width={220}
              height={220}
              className="h-[220px] w-[220px]"
            />
          ) : (
            <div className="flex h-[220px] w-[220px] items-center justify-center rounded-lg bg-emerald-50 text-xs text-emerald-900">
              Generating QR...
            </div>
          )}
        </div>
        <p className="mt-3 text-sm font-bold">{restaurantName}</p>
        <p className="mt-1 break-all text-xs text-emerald-700 dark:text-emerald-400">{menuUrl}</p>

        <button
          type="button"
          onClick={handleCopy}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--muted)]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied link" : "Copy menu link"}
        </button>
      </div>

      {showDownloads && (
        <div className="mt-5 space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <a
              href={`/api/qr/${encodeURIComponent(slug)}?format=png`}
              download={`${slug}-qr.png`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              PNG
            </a>
            <a
              href={`/api/qr/${encodeURIComponent(slug)}?format=svg`}
              download={`${slug}-qr.svg`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-700 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
            >
              <FileText className="h-3.5 w-3.5" />
              SVG
            </a>
            <button
              type="button"
              onClick={handleDownloadPdfPoster}
              disabled={generatingPdf}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] px-3 py-2.5 text-xs font-semibold transition hover:bg-emerald-50 disabled:opacity-60 dark:hover:bg-emerald-950"
            >
              {generatingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Printer className="h-3.5 w-3.5" />
              )}
              PDF Poster
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5">
            <label className="flex items-center gap-2 text-xs font-medium">
              <span>Tables 1–</span>
              <input
                type="number"
                min={1}
                max={50}
                value={tableCount}
                onChange={(e) =>
                  setTableCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                }
                aria-label="Number of table tent QR pages"
                className="w-14 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-center text-xs font-bold"
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadTableTents}
              disabled={generatingTables}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60 dark:text-emerald-300 dark:hover:bg-emerald-950"
            >
              {generatingTables ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Printer className="h-3.5 w-3.5" />
              )}
              Table Tents PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
