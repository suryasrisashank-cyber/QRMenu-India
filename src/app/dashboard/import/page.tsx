import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/constants";
import { BulkImportClient } from "./BulkImportClient";

export default async function DashboardImportPage() {
  const { restaurant, subscription } = await requireAuthenticatedOwner();
  const plan = PLANS[subscription?.plan || "free"];

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Create your restaurant profile before importing a menu.
        </p>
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
  const [catCountRes, itemCountRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Bulk Menu Import (CSV / JSON)</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Upload multiple dishes at once with English, Telugu &amp; Hindi names — ideal for fast
          restaurant onboarding.
        </p>
      </div>

      <BulkImportClient
        planName={plan.name}
        currentItems={itemCountRes.count || 0}
        maxItems={plan.limits.items}
        currentCategories={catCountRes.count || 0}
        maxCategories={plan.limits.categories}
      />
    </div>
  );
}
