"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import {
  parseCsvOrJsonMenu,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_JSON_TEMPLATE,
  type ParsedImportResult,
} from "@/lib/bulk-import";
import { formatINR } from "@/lib/utils";
import { DietaryBadge } from "@/components/DietaryBadge";

interface BulkImportClientProps {
  planName: string;
  currentItems: number;
  maxItems: number;
  currentCategories: number;
  maxCategories: number;
}

export function BulkImportClient({
  planName,
  currentItems,
  maxItems,
  currentCategories,
  maxCategories,
}: BulkImportClientProps) {
  const router = useRouter();
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const [rawText, setRawText] = useState("");
  const [preview, setPreview] = useState<ParsedImportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [resultMsg, setResultMsg] = useState("");
  const [importing, setImporting] = useState(false);

  const downloadTemplate = (type: "csv" | "json") => {
    const content = type === "csv" ? SAMPLE_CSV_TEMPLATE : SAMPLE_JSON_TEMPLATE;
    const mime = type === "csv" ? "text/csv;charset=utf-8;" : "application/json;charset=utf-8;";
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qrmenu-template.${type}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const detectedFormat = file.name.toLowerCase().endsWith(".json") ? "json" : "csv";
    setFormat(detectedFormat);
    setRawText(text);
    setResultMsg("");
    try {
      setPreview(parseCsvOrJsonMenu(text, detectedFormat));
      setErrorMsg("");
    } catch (err) {
      setPreview(null);
      setErrorMsg(err instanceof Error ? err.message : "Could not parse file.");
    }
  };

  const handleValidatePreview = () => {
    setResultMsg("");
    if (!rawText.trim()) {
      setErrorMsg("Paste CSV/JSON data or upload a file first.");
      setPreview(null);
      return;
    }
    try {
      setPreview(parseCsvOrJsonMenu(rawText, format));
      setErrorMsg("");
    } catch (err) {
      setPreview(null);
      setErrorMsg(err instanceof Error ? err.message : "Invalid format.");
    }
  };

  const handleImport = async () => {
    if (!preview || preview.valid.length === 0) return;
    setImporting(true);
    setErrorMsg("");
    setResultMsg("");

    try {
      const res = await fetch("/api/menu/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: preview.valid.map((v) => v.data) }),
      });
      const data = (await res.json()) as {
        error?: string;
        createdItems?: number;
        createdCategories?: number;
        failed?: Array<{ name: string; error: string }>;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Import failed.");
        return;
      }

      const failNote =
        data.failed && data.failed.length > 0 ? ` (${data.failed.length} failed)` : "";
      setResultMsg(
        `Imported ${data.createdItems ?? 0} menu items and created ${data.createdCategories ?? 0} new categories${failNote}.`
      );
      setPreview(null);
      setRawText("");
      router.refresh();
    } catch {
      setErrorMsg("Network error during import.");
    } finally {
      setImporting(false);
    }
  };

  const remainingItems = Math.max(0, maxItems - currentItems);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-700/20 bg-emerald-50/70 p-4 text-xs dark:bg-emerald-950/30">
        <div>
          <p className="font-bold text-emerald-950 dark:text-emerald-200">
            {planName} Plan Capacity: {currentItems} / {maxItems} items ({remainingItems} remaining)
            • {currentCategories} / {maxCategories} categories
          </p>
          <p className="mt-0.5 text-[var(--muted-foreground)]">
            Every row is validated with Zod before insert. Limits are also enforced strictly on the
            server.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadTemplate("csv")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/40 bg-white px-3 py-1.5 font-semibold text-emerald-900 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-200"
          >
            <Download className="h-3.5 w-3.5" />
            Sample CSV
          </button>
          <button
            type="button"
            onClick={() => downloadTemplate("json")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/40 bg-white px-3 py-1.5 font-semibold text-emerald-900 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-200"
          >
            <Download className="h-3.5 w-3.5" />
            Sample JSON
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}
      {resultMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {resultMsg}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormat("csv")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                format === "csv"
                  ? "bg-emerald-800 text-white"
                  : "border border-[var(--border)] hover:bg-[var(--muted)]"
              }`}
            >
              CSV
            </button>
            <button
              type="button"
              onClick={() => setFormat("json")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                format === "json"
                  ? "bg-emerald-800 text-white"
                  : "border border-[var(--border)] hover:bg-[var(--muted)]"
              }`}
            >
              JSON
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold hover:bg-[var(--muted)]">
            <FileSpreadsheet className="h-4 w-4" />
            Upload .{format} file
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          rows={8}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={
            format === "csv"
              ? "Paste CSV rows here (with header row)..."
              : "Paste a JSON array of menu item objects here..."
          }
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 font-mono text-xs outline-none focus:border-emerald-700"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleValidatePreview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
          >
            Validate &amp; Preview Rows
          </button>
          {preview && preview.valid.length > 0 && (
            <button
              type="button"
              disabled={importing}
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {importing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Import {preview.valid.length} Valid Item(s)
            </button>
          )}
        </div>
      </div>

      {preview && (
        <div className="space-y-4">
          {preview.rejected.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900 dark:bg-red-950/30">
              <h3 className="text-sm font-bold text-red-900 dark:text-red-300">
                Rejected Rows ({preview.rejected.length}) — fix these before importing
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-red-800 dark:text-red-300">
                {preview.rejected.map((r) => (
                  <li key={r.rowNumber}>
                    <strong>Row {r.rowNumber}:</strong> {r.error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.valid.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                Valid Rows Ready to Import ({preview.valid.length})
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                      <th className="py-2 pr-3">Row</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Item (EN / TE)</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Price</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {preview.valid.map(({ rowNumber, data }) => (
                      <tr key={rowNumber}>
                        <td className="py-2 pr-3">{rowNumber}</td>
                        <td className="py-2 pr-3 font-medium">{data.category}</td>
                        <td className="py-2 pr-3">
                          <span className="font-bold">{data.name}</span>
                          {data.name_te && (
                            <span className="ml-1.5 text-[var(--muted-foreground)]">
                              • {data.name_te}
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-3">
                          <DietaryBadge type={data.dietary_type} />
                        </td>
                        <td className="py-2 pr-3 font-bold">{formatINR(data.price_inr)}</td>
                        <td className="py-2">{data.is_available ? "Live" : "Out"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
