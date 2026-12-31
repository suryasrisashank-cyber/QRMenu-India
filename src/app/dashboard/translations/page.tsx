import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MenuCategory, MenuItem, RestaurantTranslation } from "@/lib/types";
import { TranslationEditor } from "./TranslationEditor";

export default async function DashboardTranslationsPage() {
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
  const [catRes, itemRes, trRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true }),
    supabase.from("restaurant_translations").select("*").eq("restaurant_id", restaurant.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Menu Translations (EN | తెలుగు | हिंदी)
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Blank Telugu or Hindi fields automatically fall back to English so your menu never shows
          empty labels.
        </p>
      </div>

      <TranslationEditor
        restaurantId={restaurant.id}
        categories={(catRes.data || []) as MenuCategory[]}
        items={(itemRes.data || []) as MenuItem[]}
        initialTranslations={(trRes.data || []) as RestaurantTranslation[]}
      />
    </div>
  );
}
