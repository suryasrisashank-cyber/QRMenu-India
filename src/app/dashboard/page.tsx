import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ExternalLink,
  FolderKanban,
  MessageCircle,
  Printer,
  QrCode,
  Settings,
  Upload,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPublicMenuUrl } from "@/lib/utils";
import { QrCodePreview } from "@/components/QrCodePreview";
import { PLANS } from "@/lib/constants";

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
        <h1 className="mt-4 text-2xl font-extrabold">Welcome to QRMenu India!</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
          Set up your restaurant profile first to unlock your permanent digital QR menu and
          printable table posters.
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
  const [catCountRes, totalItemRes, activeItemRes, tableCountRes, viewsRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id)
      .eq("is_available", true),
    supabase
      .from("tables")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true),
    supabase
      .from("menu_analytics")
      .select("view_count")
      .eq("restaurant_id", restaurant.id),
  ]);

  const categoriesCount = catCountRes.count || 0;
  const totalItems = totalItemRes.count || 0;
  const activeItems = activeItemRes.count || 0;
  const activeTables = tableCountRes.count || 0;
  const totalViews = (viewsRes.data || []).reduce((s, r) => s + Number(r.view_count || 0), 0);

  const menuUrl = getPublicMenuUrl(restaurant.slug);
  const whatsappShareText = encodeURIComponent(
    `${restaurant.name} — Digital Menu\nScan. Explore. Discover: ${menuUrl}\n\nమా డిజిటల్ మెనూ చూడండి: ${menuUrl}`
  );
  const whatsappShareUrl = `https://wa.me/?text=${whatsappShareText}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {restaurant.cuisine || "Digital QR Menu"} • Plan:{" "}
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Live Menu
          </a>
        </div>
      </div>

      {/* Real DB-Backed Menu Discovery KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Total Menu Items</p>
          <p className="mt-2 text-3xl font-extrabold">
            {totalItems}
            <span className="ml-1 text-sm font-normal text-[var(--muted-foreground)]">
              / {plan.limits.items}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Available Dishes</p>
          <p className="mt-2 text-3xl font-extrabold text-[#16A34A]">{activeItems}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Active Tables / QRs</p>
          <p className="mt-2 text-3xl font-extrabold">{activeTables}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Total Menu Scans</p>
          <p className="mt-2 text-3xl font-extrabold text-[#F97316]">{totalViews}</p>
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
                    {categoriesCount}/{plan.limits.categories} categories • {totalItems} dishes
                  </p>
                </div>
              </Link>
              <Link
                href="/dashboard/quick-stock"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <Zap className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Quick Stock Mode</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Toggle dishes live/sold out</p>
                </div>
              </Link>
              <Link
                href="/dashboard/tables"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <QrCode className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Tables &amp; QR Codes</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Create &amp; print table QRs</p>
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
                href="/dashboard/analytics"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <BarChart3 className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Menu Analytics</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Privacy-safe scan counts</p>
                </div>
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 transition hover:border-[#F97316]"
              >
                <Settings className="h-5 w-5 text-[#F97316]" />
                <div>
                  <p className="text-sm font-bold">Restaurant Profile</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Logo, hours &amp; deletion</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
