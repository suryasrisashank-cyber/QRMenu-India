import { Check, Info } from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PLANS, SETUP_SERVICE } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

export default async function DashboardBillingPage() {
  const { restaurant, subscription } = await requireAuthenticatedOwner();
  const currentTier = subscription?.plan || "free";
  const currentPlan = PLANS[currentTier];

  let catCount = 0;
  let itemCount = 0;

  if (restaurant) {
    const supabase = await createServerSupabaseClient();
    const [cRes, iRes] = await Promise.all([
      supabase
        .from("menu_categories")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id),
      supabase
        .from("menu_items")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id),
    ]);
    catCount = cRes.count || 0;
    itemCount = iRes.count || 0;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Plan &amp; Usage</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Current plan: <strong>{currentPlan.name}</strong> ({subscription?.status || "active"})
        </p>
      </div>

      {/* Usage Bars */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Categories</span>
            <span>
              {catCount} / {currentPlan.limits.categories}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--muted)]">
            <div
              className="h-full rounded-full bg-emerald-700"
              style={{ width: `${Math.min(100, (catCount / currentPlan.limits.categories) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Menu Items</span>
            <span>
              {itemCount} / {currentPlan.limits.items}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--muted)]">
            <div
              className="h-full rounded-full bg-emerald-700"
              style={{ width: `${Math.min(100, (itemCount / currentPlan.limits.items) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Notice about manual UPI launch */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-bold">Manual Verification During MVP Launch</p>
          <p className="mt-0.5 text-xs leading-relaxed">
            Automated payment gateway billing (Razorpay) is intentionally disabled during initial
            launch. Paid plans are never auto-activated from client-side claims. To upgrade or book
            optional {SETUP_SERVICE.name} ({formatINR(SETUP_SERVICE.priceInr)}), contact support
            for manual UPI verification and admin plan assignment.
          </p>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {Object.values(PLANS).map((plan) => {
          const isCurrent = plan.id === currentTier;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-6 ${
                isCurrent
                  ? "border-emerald-700 bg-[var(--card)] ring-1 ring-emerald-700/20"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">{plan.name}</h2>
                {isCurrent && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    Current Plan
                  </span>
                )}
              </div>
              <p className="mt-3 text-2xl font-extrabold">
                {formatINR(plan.priceInr)}
                <span className="ml-1 text-xs font-normal text-[var(--muted-foreground)]">
                  {plan.billingLabel}
                </span>
              </p>
              <ul className="mt-4 space-y-2 text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
