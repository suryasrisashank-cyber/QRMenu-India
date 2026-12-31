import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  ExternalLink,
  FolderKanban,
  MessageCircle,
  Printer,
  QrCode,
  Upload,
  UtensilsCrossed,
} from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatINR, getPublicMenuUrl } from "@/lib/utils";
import { QrCodePreview } from "@/components/QrCodePreview";
import { PLANS } from "@/lib/constants";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const { restaurant, subscription, profile } = await requireAuthenticatedOwner();
  const plan = PLANS[subscription?.plan || "free"];

  if (!restaurant) {
    return (
      <div className="rounded-3xl border border-dashed border-[#F97316]/50 bg-[var(--card)] p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
          <UtensilsCrossed className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Welcome to QR India!</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
          Set up your restaurant profile first to unlock your permanent QR menu, table ordering, and
          printable QR codes.
        </p>
        <Link
          href="/dashboard/settings"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
        >
          Create Your Restaurant Profile
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [catCountRes, totalItemRes, ordersRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("orders")
      .select("id, order_code, table_number, is_takeaway, status, total_inr, created_at")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const categoriesCount = catCountRes.count || 0;
  const totalItems = totalItemRes.count || 0;
  const orders = (ordersRes.data || []) as Array<
    Pick<Order, "id" | "order_code" | "table_number" | "is_takeaway" | "status" | "total_inr" | "created_at">
  >;

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const todaysSales = orders
    .filter((o) => o.status !== "cancelled" && new Date(o.created_at) >= todayStart)
    .reduce((sum, o) => sum + Number(o.total_inr), 0);
  const recentOrders = orders.slice(0, 5);

  const menuUrl = getPublicMenuUrl(restaurant.slug);
  const whatsappShareText = encodeURIComponent(
    `${restaurant.name} — Digital Menu\nView live menu & prices: ${menuUrl}\n\nమా డిజిటల్ మెనూ చూడండి: ${menuUrl}`
  );
  const whatsappShareUrl = `https://wa.me/?text=${whatsappShareText}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {restaurant.cuisine || "Digital Menu"} • Plan:{" "}
            <span className="font-semibold text-[#F97316]">{plan.name}</span>
            {profile?.is_suspended && (
              <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">
                Suspended
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white hover:bg-green-700"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Share Menu
          </a>
          <Link
            href="/dashboard/tables"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-semibold hover:bg-[var(--muted)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Tables &amp; QR
          </Link>
          <a
            href={menuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-semibold hover:bg-[var(--muted)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Live Menu
          </a>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Orders
          </Link>
        </div>
      </div>

      {/* Real DB-Backed KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Total Orders</p>
          <p className="mt-2 text-3xl font-extrabold">{orders.length}</p>
        </div>
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <p className="text-xs font-semibold text-amber-900 dark:text-amber-300">Pending Orders</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-900 dark:text-amber-200">
            {pendingOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Completed Orders</p>
          <p className="mt-2 text-3xl font-extrabold text-[#16A34A]">{completedOrders}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Today&apos;s Sales</p>
          <p className="mt-2 text-3xl font-extrabold text-[#F97316]">{formatINR(todaysSales)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <QrCodePreview
            menuUrl={menuUrl}
            slug={restaurant.slug}
            restaurantName={restaurant.name}
            city={restaurant.city}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          {/* Recent Orders */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Recent Orders</h2>
              <Link href="/dashboard/orders" className="text-xs font-bold text-[#F97316] hover:underline">
                View all →
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--muted-foreground)]">
                No orders yet. When customers place orders from your QR menu, they appear here.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[var(--border)]">
                {recentOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-bold">{o.order_code}</span>{" "}
                      <span className="text-[var(--muted-foreground)]">
                        • {o.is_takeaway ? "Takeaway" : o.table_number ? `Table ${o.table_number}` : "Dine-in"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[var(--muted)] px-2 py-0.5 text-[10px] font-bold uppercase">
                        {o.status}
                      </span>
                      <span className="font-extrabold">{formatINR(Number(o.total_inr))}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="text-base font-bold">Quick Actions</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link
                href="/dashboard/menu"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <FolderKanban className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Menu Management</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {totalItems}/{plan.limits.items} items • {categoriesCount}/{plan.limits.categories} cats
                  </p>
                </div>
              </Link>
              <Link
                href="/dashboard/tables"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <QrCode className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Tables &amp; QR Codes</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Create tables &amp; print PDF</p>
                </div>
              </Link>
              <Link
                href="/dashboard/import"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <Upload className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Bulk Menu Import</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Upload CSV or JSON</p>
                </div>
              </Link>
              <Link
                href="/dashboard/orders"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <ClipboardList className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Incoming Orders</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Accept &amp; track status</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
