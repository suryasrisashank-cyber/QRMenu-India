"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils";
import { DietaryBadge } from "@/components/DietaryBadge";

export function QuickStockClient({
  restaurantId,
  initialItems,
}: {
  restaurantId: string;
  initialItems: MenuItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const toggleItem = async (item: MenuItem) => {
    const nextVal = !item.is_available;
    setErrorMsg("");
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: nextVal } : i)));
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: nextVal })
      .eq("id", item.id)
      .eq("restaurant_id", restaurantId);
    if (error) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: !nextVal } : i)));
      setErrorMsg("Could not update stock status.");
    } else {
      router.refresh();
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? items.filter((i) => i.name.toLowerCase().includes(q))
    : items;

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dish name..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-3 pr-4 pl-10 text-sm outline-none focus:border-emerald-700"
        />
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}

      <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--muted-foreground)]">
            No matching dishes found.
          </p>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <DietaryBadge type={item.dietary_type} />
                  <p className={`truncate text-sm font-bold ${!item.is_available ? "line-through opacity-60" : ""}`}>
                    {item.name}
                  </p>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  {formatINR(Number(item.price_inr))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleItem(item)}
                aria-pressed={item.is_available}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  item.is_available
                    ? "bg-emerald-700 text-white hover:bg-emerald-600"
                    : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-950 dark:text-red-300"
                }`}
              >
                {item.is_available ? "Available" : "Sold Out"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
