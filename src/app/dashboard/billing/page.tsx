import { AlertTriangle } from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/constants";
import type { PaymentRecord, PlanTier } from "@/lib/types";
import { BillingClient } from "./BillingClient";

export const dynamic = "force-dynamic";

export default async function DashboardBillingPage() {
  const { userId, subscription } = await requireAuthenticatedOwner();
  const planTier: PlanTier = subscription?.plan || "free";
  const plan = PLANS[planTier];

  const isExpired = Boolean(
    subscription?.expires_at &&
      planTier !== "free" &&
      Date.parse(subscription.expires_at) < Date.now()
  );

  const supabase = await createServerSupabaseClient();
  const { data: payments } = await supabase
    .from("payment_records")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Subscription &amp; UPI Payments</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Manage your plan, pay via dynamic UPI QR, submit UTR references, and review payment
          history. Menus are never deleted if a paid plan expires.
        </p>
      </div>

      {isExpired && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Your {plan.name} subscription has expired.</p>
            <p className="mt-0.5">
              Your existing digital menu remains live and safe. Renew below to continue enjoying
              higher plan limits.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 dark:bg-[var(--card)]">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Current Plan</p>
          <p className="mt-1 text-2xl font-extrabold text-[#F97316]">{plan.name}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 dark:bg-[var(--card)]">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Status</p>
          <p className="mt-1 text-lg font-extrabold capitalize">
            {isExpired ? "Expired" : subscription?.status || "Active"}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 dark:bg-[var(--card)]">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">Valid Until</p>
          <p className="mt-1 text-lg font-extrabold">
            {subscription?.expires_at
              ? new Date(subscription.expires_at).toLocaleDateString("en-IN")
              : "Forever (Free)"}
          </p>
        </div>
      </div>

      <BillingClient
        currentPlan={planTier}
        initialPayments={(payments || []) as PaymentRecord[]}
      />
    </div>
  );
}
