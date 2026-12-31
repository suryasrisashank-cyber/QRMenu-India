import Link from "next/link";
import { requireAdminUser } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import { AdminRowActions } from "./AdminRowActions";
import { RecordPaymentForm } from "./RecordPaymentForm";
import { VerifyPaymentButton } from "./VerifyPaymentButton";
import type { PaymentRecord, PlanTier, Restaurant, Subscription } from "@/lib/types";
import { formatINR, getAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { email } = await requireAdminUser();
  const supabase = await createServerSupabaseClient();

  const [restRes, itemCountRes, subRes, payRes] = await Promise.all([
    supabase.from("restaurants").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
    supabase.from("subscriptions").select("*").limit(200),
    supabase.from("payment_records").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  const restaurants = (restRes.data || []) as Restaurant[];
  const subscriptions = (subRes.data || []) as Subscription[];
  const payments = (payRes.data || []) as PaymentRecord[];
  const totalMenuItems = itemCountRes.count || 0;

  const subByOwner = new Map<string, Subscription>();
  for (const s of subscriptions) subByOwner.set(s.owner_id, s);

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const expiringSoon = subscriptions.filter((s) => {
    if (!s.expires_at || s.plan === "free") return false;
    const exp = Date.parse(s.expires_at);
    return !Number.isNaN(exp) && exp >= nowMs && exp - nowMs <= sevenDaysMs;
  });
  const appUrl = getAppUrl();

  return (
    <DashboardShell email={email} isAdmin>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Admin Console</h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Server-verified administrative controls for QRMenu India.
            </p>
          </div>
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-2 rounded-xl bg-[#242424] px-4 py-2.5 text-xs font-bold text-white hover:bg-neutral-800"
          >
            Payment Verification Queue
            {payments.filter((p) => p.status === "pending_verification").length > 0 && (
              <span className="rounded-full bg-[#F97316] px-2 py-0.5 text-[10px] font-extrabold text-white">
                {payments.filter((p) => p.status === "pending_verification").length}
              </span>
            )}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <p className="text-xs text-[var(--muted-foreground)]">Registered Restaurants</p>
            <p className="mt-1 text-3xl font-extrabold">{restaurants.length}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <p className="text-xs text-[var(--muted-foreground)]">Total Menu Items</p>
            <p className="mt-1 text-3xl font-extrabold">{totalMenuItems}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <p className="text-xs text-[var(--muted-foreground)]">Payment Records</p>
            <p className="mt-1 text-3xl font-extrabold">{payments.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/40">
            <p className="text-xs text-amber-900 dark:text-amber-300">Expiring in 7 Days</p>
            <p className="mt-1 text-3xl font-extrabold text-amber-900 dark:text-amber-200">
              {expiringSoon.length}
            </p>
          </div>
        </div>

        {expiringSoon.length > 0 && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 text-xs dark:border-amber-900 dark:bg-amber-950/30">
            <p className="font-bold text-amber-900 dark:text-amber-200">
              Renewal Reminders Due Soon (within 7 days)
            </p>
            <ul className="mt-2 space-y-1">
              {expiringSoon.map((s) => {
                const rest = restaurants.find((r) => r.owner_id === s.owner_id);
                return (
                  <li key={s.id}>
                    <strong>{rest?.name || s.owner_id}</strong> — {s.plan.toUpperCase()} expires{" "}
                    {s.expires_at ? s.expires_at.slice(0, 10) : "-"}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-base font-bold">Record Verified Manual UPI Payment</h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Only record after personally verifying the bank/UPI UTR reference. Generates a copyable
            WhatsApp confirmation and printable non-GST draft receipt.
          </p>
          <div className="mt-4">
            <RecordPaymentForm
              restaurants={restaurants.map((r) => ({
                owner_id: r.owner_id,
                name: r.name,
                slug: r.slug,
              }))}
              appUrl={appUrl}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-base font-bold">Restaurants &amp; Plans</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                  <th className="py-2 pr-4 font-semibold">Restaurant</th>
                  <th className="py-2 pr-4 font-semibold">Slug</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 pr-4 font-semibold">Plan</th>
                  <th className="py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {restaurants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-[var(--muted-foreground)]">
                      No registered restaurants yet.
                    </td>
                  </tr>
                ) : (
                  restaurants.map((r) => {
                    const sub = subByOwner.get(r.owner_id);
                    const plan: PlanTier = sub?.plan || "free";
                    return (
                      <tr key={r.id}>
                        <td className="py-3 pr-4 font-semibold">{r.name}</td>
                        <td className="py-3 pr-4 text-xs text-[var(--muted-foreground)]">/menu/{r.slug}</td>
                        <td className="py-3 pr-4 text-xs">
                          {r.is_suspended ? (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-800">
                              Suspended
                            </span>
                          ) : r.is_published ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                              Live
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                              Draft
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs uppercase font-bold">{plan}</td>
                        <td className="py-3">
                          <AdminRowActions
                            restaurantId={r.id}
                            ownerId={r.owner_id}
                            isSuspended={r.is_suspended}
                            currentPlan={plan}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-base font-bold">Recent Payment Records</h2>
          {payments.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">No payment records recorded yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <th className="py-2 pr-4">Plan</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Method</th>
                    <th className="py-2 pr-4">Reference</th>
                    <th className="py-2 pr-4">UTR</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-4 font-bold uppercase">{p.plan}</td>
                      <td className="py-2 pr-4">{formatINR(Number(p.amount_inr))}</td>
                      <td className="py-2 pr-4">{p.payment_method}</td>
                      <td className="py-2 pr-4 font-mono">{p.reference_id || "-"}</td>
                      <td className="py-2 pr-4 font-mono">{p.utr_number || "-"}</td>
                      <td className="py-2 pr-4 uppercase">{p.status.replace("_", " ")}</td>
                      <td className="py-2">
                        {p.status === "pending_verification" ? (
                          <VerifyPaymentButton paymentId={p.id} />
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
