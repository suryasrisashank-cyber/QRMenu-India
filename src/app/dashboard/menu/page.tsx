import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MenuManager } from "./MenuManager";
import type { MenuCategory, MenuItem, RestaurantTranslation } from "@/lib/types";

export default async function DashboardMenuPage() {
  const { restaurant, subscription } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">Create your restaurant profile first</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Add your restaurant name and URL slug before creating menu categories and dishes.
        </p>
        <Link
          href="/dashboard/settings"
          className="mt-5 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white"
        >
          Go to Settings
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
        <h1 className="text-2xl font-extrabold tracking-tight">Menu Management</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Add categories, food items, INR prices, Telugu translations, photos, and availability.
        </p>
      </div>
      <MenuManager
        restaurantId={restaurant.id}
        planTier={subscription?.plan || "free"}
        initialCategories={(catRes.data || []) as MenuCategory[]}
        initialItems={(itemRes.data || []) as MenuItem[]}
        initialTranslations={(trRes.data || []) as RestaurantTranslation[]}
      />
    </div>
  );
}
