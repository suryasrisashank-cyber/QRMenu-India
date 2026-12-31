import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminUser } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import {
  PaymentVerificationPanel,
  type EnrichedPaymentRow,
} from "./PaymentVerificationPanel";
import type { PaymentAuditLog, PaymentRecord, Profile, Restaurant } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const { email } = await requireAdminUser();
  const supabase = await createServerSupabaseClient();

  const [payRes, profRes, restRes, auditRes] = await Promise.all([
    supabase
      .from("payment_records")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("profiles").select("id, email, full_name").limit(500),
    supabase.from("restaurants").select("owner_id, name, slug").limit(500),
    supabase
      .from("payment_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const payments = (payRes.data || []) as PaymentRecord[];
  const profiles = (profRes.data || []) as Array<Pick<Profile, "id" | "email" | "full_name">>;
  const restaurants = (restRes.data || []) as Array<Pick<Restaurant, "owner_id" | "name" | "slug">>;
  const auditLogs = (auditRes.data || []) as PaymentAuditLog[];

  const profileById = new Map(profiles.map((p) => [p.id, p]));
  const restaurantByOwner = new Map(restaurants.map((r) => [r.owner_id, r]));

  const rows: EnrichedPaymentRow[] = payments.map((p) => {
    const owner = profileById.get(p.owner_id);
    const rest = restaurantByOwner.get(p.owner_id);
    return {
      id: p.id,
      owner_id: p.owner_id,
      owner_email: owner?.email || p.owner_id,
      owner_name: owner?.full_name || null,
      restaurant_name: rest?.name || "No restaurant yet",
      restaurant_slug: rest?.slug || null,
      plan: p.plan,
      billing_cycle: p.billing_cycle || "monthly",
      amount_inr: Number(p.amount_inr),
      reference_id: p.reference_id,
      utr_number: p.utr_number || null,
      submitted_at: p.submitted_at || null,
      created_at: p.created_at,
      verified_at: p.verified_at,
      bank_txn_date: p.bank_txn_date || null,
      status: p.status,
      verification_notes: p.verification_notes || null,
      notes: p.notes || null,
    };
  });

  const pendingCount = rows.filter((r) => r.status === "pending_verification").length;
  const verifiedCount = rows.filter((r) => r.status === "verified").length;
  const rejectedCount = rows.filter((r) => r.status === "rejected").length;
  const expiredCount = rows.filter((r) => r.status === "expired").length;

  return (
    <DashboardShell email={email} isAdmin>
      <div className="space-y-6">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Console
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
            UPI Payment Verification
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Match each submitted UTR, exact INR amount, and transaction date against your merchant
            bank statement before activating a subscription.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <p className="text-xs text-blue-900 dark:text-blue-300">Pending Verification</p>
            <p className="mt-1 text-3xl font-extrabold text-blue-900 dark:text-blue-200">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-green-200 bg-green-50/70 p-4 dark:border-green-900 dark:bg-green-950/30">
            <p className="text-xs text-green-900 dark:text-green-300">Verified</p>
            <p className="mt-1 text-3xl font-extrabold text-green-900 dark:text-green-200">
              {verifiedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900 dark:bg-red-950/30">
            <p className="text-xs text-red-900 dark:text-red-300">Rejected</p>
            <p className="mt-1 text-3xl font-extrabold text-red-900 dark:text-red-200">
              {rejectedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="text-xs text-[var(--muted-foreground)]">Expired</p>
            <p className="mt-1 text-3xl font-extrabold">{expiredCount}</p>
          </div>
        </div>

        <PaymentVerificationPanel rows={rows} />

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-base font-extrabold">Immutable Payment Audit Log</h2>
          {auditLogs.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--muted-foreground)]">
              No audit log entries recorded yet.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2 pr-4">Transition</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Ref / UTR</th>
                    <th className="py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 pr-4 text-[11px]">
                        {new Date(log.created_at).toLocaleString("en-IN")}
                      </td>
                      <td className="py-2 pr-4 font-bold uppercase">{log.action.replace("_", " ")}</td>
                      <td className="py-2 pr-4 text-[11px]">
                        {log.previous_status || "—"} → {log.new_status}
                      </td>
                      <td className="py-2 pr-4">
                        {log.amount_inr !== null ? formatINR(Number(log.amount_inr)) : "—"}
                      </td>
                      <td className="py-2 pr-4 font-mono text-[11px]">
                        {log.reference_id || "—"} {log.utr_number ? `/ ${log.utr_number}` : ""}
                      </td>
                      <td className="py-2 text-[11px] text-[var(--muted-foreground)]">
                        {log.notes || "—"}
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
