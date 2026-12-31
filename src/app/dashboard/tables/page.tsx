import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAppUrl } from "@/lib/utils";
import type { TableRecord } from "@/lib/types";
import { TablesClient } from "./TablesClient";

export const dynamic = "force-dynamic";

export default async function DashboardTablesPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white"
        >
          Create Restaurant Profile
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("tables")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("table_number", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Tables &amp; QR Codes</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Create dining tables, generate unique table-specific QR codes, download, print, or
          activate/deactivate any table.
        </p>
      </div>

      <TablesClient
        restaurantName={restaurant.name}
        slug={restaurant.slug}
        appUrl={getAppUrl()}
        initialTables={(data || []) as TableRecord[]}
      />
    </div>
  );
}
