import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MenuItem } from "@/lib/types";
import { QuickStockClient } from "./QuickStockClient";

export default async function QuickStockPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white"
        >
          Create Restaurant Profile
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: items } = await supabase
    .from("menu_items")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Quick Stock Mode</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Tap once to mark any dish Available or Sold Out during rush hours. Changes reflect on your
          live QR menu within 60 seconds (ISR cache revalidation).
        </p>
      </div>

      <QuickStockClient restaurantId={restaurant.id} initialItems={(items || []) as MenuItem[]} />
    </div>
  );
}
