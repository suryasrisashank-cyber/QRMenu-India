"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import type { MenuCategory, MenuItem, RestaurantTranslation } from "@/lib/types";
import { lookupGlossaryTerm } from "@/lib/food-glossary";
import { createClient } from "@/lib/supabase/client";
import { getSafeErrorMessage } from "@/lib/security";

interface TranslationEditorProps {
  restaurantId: string;
  categories: MenuCategory[];
  items: MenuItem[];
  initialTranslations: RestaurantTranslation[];
}

interface RowDraft {
  entityType: "category" | "item";
  entityId: string;
  en: string;
  te: string;
  hi: string;
}

export function TranslationEditor({
  restaurantId,
  categories,
  items,
  initialTranslations,
}: TranslationEditorProps) {
  const router = useRouter();
  const findTr = (type: "category" | "item", id: string, locale: "te" | "hi") =>
    initialTranslations.find(
      (t) => t.entity_type === type && t.entity_id === id && t.locale === locale
    )?.name || "";

  const [rows, setRows] = useState<RowDraft[]>(() => [
    ...categories.map((c) => ({
      entityType: "category" as const,
      entityId: c.id,
      en: c.name,
      te: findTr("category", c.id, "te"),
      hi: findTr("category", c.id, "hi"),
    })),
    ...items.map((i) => ({
      entityType: "item" as const,
      entityId: i.id,
      en: i.name,
      te: findTr("item", i.id, "te"),
      hi: findTr("item", i.id, "hi"),
    })),
  ]);

  const [missingOnly, setMissingOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const updateField = (entityType: "category" | "item", entityId: string, field: "te" | "hi", val: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.entityType === entityType && r.entityId === entityId ? { ...r, [field]: val } : r
      )
    );
  };

  const handleAutoFillGlossary = () => {
    let filledCount = 0;
    setRows((prev) =>
      prev.map((r) => {
        const match = lookupGlossaryTerm(r.en);
        if (!match) return r;
        const nextTe = r.te.trim() ? r.te : match.te;
        const nextHi = r.hi.trim() ? r.hi : match.hi;
        if (nextTe !== r.te || nextHi !== r.hi) filledCount++;
        return { ...r, te: nextTe, hi: nextHi };
      })
    );
    setErrorMsg("");
    setMessage(
      filledCount > 0
        ? `Auto-filled ${filledCount} item(s) from the offline Indian Food Glossary. Review and click Save.`
        : "No blank matching terms found in the glossary."
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg("");
    setMessage("");

    const upserts: Array<{
      restaurant_id: string;
      locale: "te" | "hi";
      entity_type: "category" | "item";
      entity_id: string;
      name: string;
    }> = [];

    for (const r of rows) {
      if (r.te.trim()) {
        upserts.push({
          restaurant_id: restaurantId,
          locale: "te",
          entity_type: r.entityType,
          entity_id: r.entityId,
          name: r.te.trim(),
        });
      }
      if (r.hi.trim()) {
        upserts.push({
          restaurant_id: restaurantId,
          locale: "hi",
          entity_type: r.entityType,
          entity_id: r.entityId,
          name: r.hi.trim(),
        });
      }
    }

    if (upserts.length === 0) {
      setSaving(false);
      setMessage("Nothing to save yet.");
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("restaurant_translations")
        .upsert(upserts, { onConflict: "restaurant_id,locale,entity_type,entity_id" });
      if (error) throw error;
      setMessage(`Saved ${upserts.length} translation field(s).`);
      router.refresh();
    } catch (err) {
      setErrorMsg(getSafeErrorMessage(err, "Failed to save translations."));
    } finally {
      setSaving(false);
    }
  };

  const visibleRows = missingOnly
    ? rows.filter((r) => !r.te.trim() || !r.hi.trim())
    : rows;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleAutoFillGlossary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Auto-fill common terms (Offline)
          </button>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={missingOnly}
              onChange={(e) => setMissingOnly(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Missing Telugu / Hindi only
          </label>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Save Translations
        </button>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">English (Fallback)</th>
              <th className="px-4 py-3 font-semibold">తెలుగు (Telugu)</th>
              <th className="px-4 py-3 font-semibold">हिंदी (Hindi)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[var(--muted-foreground)]">
                  {missingOnly ? "All items have Telugu and Hindi labels!" : "No categories or items yet."}
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={`${row.entityType}:${row.entityId}`}>
                  <td className="px-4 py-2.5 uppercase font-bold text-[10px] text-[var(--muted-foreground)]">
                    {row.entityType}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">{row.en}</td>
                  <td className="px-4 py-2.5">
                    <input
                      type="text"
                      value={row.te}
                      onChange={(e) => updateField(row.entityType, row.entityId, "te", e.target.value)}
                      placeholder="తెలుగు పేరు..."
                      className="w-full min-w-[160px] rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none focus:border-emerald-700"
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="text"
                      value={row.hi}
                      onChange={(e) => updateField(row.entityType, row.entityId, "hi", e.target.value)}
                      placeholder="हिंदी नाम..."
                      className="w-full min-w-[160px] rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none focus:border-emerald-700"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
