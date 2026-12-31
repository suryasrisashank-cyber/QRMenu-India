import Link from "next/link";
import { BarChart3, Calendar, TrendingUp } from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MenuAnalyticsRow } from "@/lib/types";

export default async function DashboardAnalyticsPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">Create your restaurant profile to track menu views</h1>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white"
        >
          Go to Settings
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("menu_analytics")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("event_date", { ascending: false })
    .limit(90);

  const rows = (data || []) as MenuAnalyticsRow[];
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);

  const menuViews = rows.filter((r) => r.event_type === "menu_view");
  const todayViews = menuViews
    .filter((r) => r.event_date === today)
    .reduce((acc, r) => acc + r.view_count, 0);
  const weeklyViews = menuViews
    .filter((r) => r.event_date >= weekAgo)
    .reduce((acc, r) => acc + r.view_count, 0);
  const monthlyViews = menuViews
    .filter((r) => r.event_date >= monthAgo)
    .reduce((acc, r) => acc + r.view_count, 0);
  const totalViews = menuViews.reduce((acc, r) => acc + r.view_count, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Menu Analytics</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Privacy-conscious daily scan totals. No customer identities, cookies, or locations are stored.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Today</span>
            <Calendar className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold">{todayViews}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Last 7 days</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold">{weeklyViews}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Last 30 days</span>
            <BarChart3 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold">{monthlyViews}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Total recorded</span>
            <BarChart3 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {totalViews}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-base font-bold">Daily Breakdown</h2>
        {menuViews.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--muted-foreground)]">
            No scans recorded yet. Once customers open your public menu link, daily totals appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                  <th className="py-2 font-semibold">Date</th>
                  <th className="py-2 text-right font-semibold">Menu Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {menuViews.slice(0, 30).map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 font-medium">{row.event_date}</td>
                    <td className="py-2.5 text-right font-bold">{row.view_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
