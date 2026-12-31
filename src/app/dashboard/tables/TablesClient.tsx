"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import type { TableRecord } from "@/lib/types";
import { QrCodePreview } from "@/components/QrCodePreview";

export function TablesClient({
  restaurantName,
  slug,
  appUrl,
  initialTables,
}: {
  restaurantName: string;
  slug: string;
  appUrl: string;
  initialTables: TableRecord[];
}) {
  const router = useRouter();
  const [tables, setTables] = useState<TableRecord[]>(initialTables);
  const [tableNumber, setTableNumber] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedTable, setSelectedTable] = useState<TableRecord | null>(initialTables[0] || null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber.trim()) return;
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table_number: tableNumber.trim(), label: label.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; table?: TableRecord; error?: string };
      if (!res.ok || !data.table) {
        setErrorMsg(data.error || "Could not create table.");
        return;
      }
      setTables((prev) => [...prev, data.table!]);
      setSelectedTable(data.table);
      setTableNumber("");
      setLabel("");
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setBusy(false);
    }
  };

  const handlePatch = async (id: string, payload: { is_active?: boolean; regenerate_qr?: boolean }) => {
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = (await res.json()) as { table?: TableRecord; error?: string };
      if (!res.ok || !data.table) {
        setErrorMsg(data.error || "Could not update table.");
        return;
      }
      setTables((prev) => prev.map((t) => (t.id === id ? data.table! : t)));
      if (selectedTable?.id === id) setSelectedTable(data.table);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/tables?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setTables((prev) => prev.filter((t) => t.id !== id));
        if (selectedTable?.id === id) setSelectedTable(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const baseMenuUrl = `${appUrl}/menu/${encodeURIComponent(slug)}`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
        >
          <div className="min-w-[120px] flex-1">
            <label className="mb-1 block text-xs font-semibold">Table Number *</label>
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="e.g. 1, 2, A1"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="min-w-[160px] flex-1">
            <label className="mb-1 block text-xs font-semibold">Label (optional)</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Window / AC Hall"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !tableNumber.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add Table
          </button>
        </form>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          {tables.length === 0 ? (
            <p className="p-6 text-center text-sm text-[var(--muted-foreground)]">
              No tables yet. Add your first table to generate a table-specific QR code.
            </p>
          ) : (
            tables.map((t) => {
              const tableUrl = `${baseMenuUrl}?table=${encodeURIComponent(t.table_number)}`;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTable(t)}
                  className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 p-4 transition ${
                    selectedTable?.id === t.id ? "bg-[#FFF7ED] dark:bg-orange-950/20" : "hover:bg-[var(--muted)]/50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold">
                      Table {t.table_number}{" "}
                      {t.label && (
                        <span className="font-normal text-[var(--muted-foreground)]">• {t.label}</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                      Token: {t.qr_token.slice(0, 8)} •{" "}
                      <span className={t.is_active ? "font-semibold text-[#16A34A]" : "text-red-600"}>
                        {t.is_active ? "Active" : "Inactive"}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={tableUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open table menu"
                      className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--muted)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handlePatch(t.id, { is_active: !t.is_active })}
                      className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--muted)]"
                    >
                      {t.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePatch(t.id, { regenerate_qr: true })}
                      aria-label="Regenerate QR token"
                      title="Regenerate QR token"
                      className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--muted)]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      aria-label="Delete table"
                      className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="lg:col-span-5">
        <QrCodePreview
          menuUrl={
            selectedTable
              ? `${baseMenuUrl}?table=${encodeURIComponent(selectedTable.table_number)}`
              : baseMenuUrl
          }
          slug={slug}
          restaurantName={
            selectedTable ? `${restaurantName} — Table ${selectedTable.table_number}` : restaurantName
          }
        />
      </div>
    </div>
  );
}
