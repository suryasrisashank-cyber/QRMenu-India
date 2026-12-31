"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PaymentStatus, PlanTier, BillingCycle } from "@/lib/types";

export interface EnrichedPaymentRow {
  id: string;
  owner_id: string;
  owner_email: string;
  owner_name: string | null;
  restaurant_name: string;
  restaurant_slug: string | null;
  plan: PlanTier;
  billing_cycle: BillingCycle;
  amount_inr: number;
  reference_id: string | null;
  utr_number: string | null;
  submitted_at: string | null;
  created_at: string;
  verified_at: string | null;
  bank_txn_date: string | null;
  status: PaymentStatus;
  verification_notes: string | null;
  notes: string | null;
}

const STATUS_BADGE: Record<PaymentStatus, string> = {
  created: "bg-stone-100 text-stone-700",
  pending: "bg-amber-100 text-amber-900",
  pending_verification: "bg-blue-100 text-blue-900",
  verified: "bg-green-100 text-green-900",
  failed: "bg-red-100 text-red-800",
  expired: "bg-stone-200 text-stone-700",
  rejected: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-900",
};

const FILTERS: Array<{ value: "all" | PaymentStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending_verification", label: "Pending Verification" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
];

export function PaymentVerificationPanel({ rows }: { rows: EnrichedPaymentRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | PaymentStatus>("all");
  const [refreshing, setRefreshing] = useState(false);

  const [verifyTarget, setVerifyTarget] = useState<EnrichedPaymentRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<EnrichedPaymentRow | null>(null);

  const [confirmedUtr, setConfirmedUtr] = useState("");
  const [confirmedAmount, setConfirmedAmount] = useState("");
  const [bankTxnDate, setBankTxnDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bankConfirmed, setBankConfirmed] = useState(false);
  const [notes, setNotes] = useState("");

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const filtered =
    filter === "all" ? rows : rows.filter((r) => r.status === filter);

  const openVerifyModal = (row: EnrichedPaymentRow) => {
    setErrorMsg("");
    setSuccessMsg("");
    setVerifyTarget(row);
    setRejectTarget(null);
    setConfirmedUtr("");
    setConfirmedAmount(String(row.amount_inr));
    setBankTxnDate(new Date().toISOString().slice(0, 10));
    setBankConfirmed(false);
    setNotes("");
  };

  const openRejectModal = (row: EnrichedPaymentRow) => {
    setErrorMsg("");
    setSuccessMsg("");
    setRejectTarget(row);
    setVerifyTarget(null);
    setNotes("");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const submitVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    setBusy(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_id: verifyTarget.id,
          action: "verify",
          confirmed_utr: confirmedUtr.trim(),
          confirmed_amount_inr: Number(confirmedAmount),
          bank_txn_date: bankTxnDate,
          bank_statement_confirmed: bankConfirmed,
          notes: notes.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        expires_at?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not verify payment.");
        return;
      }
      setSuccessMsg(
        `Verified ${verifyTarget.reference_id || verifyTarget.id}! Subscription active until ${
          data.expires_at ? new Date(data.expires_at).toLocaleDateString("en-IN") : "-"
        }.`
      );
      setVerifyTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Network error submitting verification.");
    } finally {
      setBusy(false);
    }
  };

  const submitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setBusy(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_id: rejectTarget.id,
          action: "reject",
          notes: notes.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not reject payment.");
        return;
      }
      setSuccessMsg(
        `Rejected payment ${rejectTarget.reference_id || rejectTarget.id}. Subscription was not modified.`
      );
      setRejectTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Network error rejecting payment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs font-medium text-green-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                filter === f.value
                  ? "bg-[#242424] text-white"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-bold hover:bg-[var(--muted)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
              <th className="px-3 py-3 font-semibold">Owner</th>
              <th className="px-3 py-3 font-semibold">Restaurant</th>
              <th className="px-3 py-3 font-semibold">Plan</th>
              <th className="px-3 py-3 font-semibold">Amount</th>
              <th className="px-3 py-3 font-semibold">Reference</th>
              <th className="px-3 py-3 font-semibold">Submitted UTR</th>
              <th className="px-3 py-3 font-semibold">Submitted Date</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-[var(--muted-foreground)]">
                  No payments match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="px-3 py-3">
                    <p className="font-semibold">{row.owner_name || "Owner"}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">{row.owner_email}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold">{row.restaurant_name}</p>
                    {row.restaurant_slug && (
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        /menu/{row.restaurant_slug}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-bold uppercase">{row.plan}</p>
                    <p className="text-[11px] capitalize text-[var(--muted-foreground)]">
                      {row.billing_cycle}
                    </p>
                  </td>
                  <td className="px-3 py-3 font-bold">{formatINR(row.amount_inr)}</td>
                  <td className="px-3 py-3 font-mono">{row.reference_id || "-"}</td>
                  <td className="px-3 py-3 font-mono font-semibold">{row.utr_number || "-"}</td>
                  <td className="px-3 py-3 text-[11px]">
                    {new Date(row.submitted_at || row.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[row.status]}`}
                    >
                      {row.status.replace("_", " ")}
                    </span>
                    {(row.verification_notes || row.notes) && (
                      <p className="mt-1 max-w-[180px] text-[10px] text-[var(--muted-foreground)]">
                        {row.verification_notes || row.notes}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {row.status === "pending_verification" ? (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => openVerifyModal(row)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-green-700"
                        >
                          <Check className="h-3 w-3" />
                          Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => openRejectModal(row)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800 hover:bg-red-200"
                        >
                          <X className="h-3 w-3" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {row.verified_at
                          ? `Processed ${new Date(row.verified_at).toLocaleDateString("en-IN")}`
                          : "—"}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Strict Bank Verification Modal */}
      {verifyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
                <h3 className="text-base font-extrabold">Confirm Bank Receipt &amp; Verify</h3>
              </div>
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900">
              Submitted UTR is <strong>NOT</strong> proof of payment. Check your actual merchant bank
              or UPI statement for <strong>{formatINR(verifyTarget.amount_inr)}</strong> and UTR{" "}
              <strong className="font-mono">{verifyTarget.utr_number}</strong> before approving.
            </div>

            <form onSubmit={submitVerify} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold">Re-enter Bank-Confirmed UTR *</label>
                <input
                  type="text"
                  required
                  value={confirmedUtr}
                  onChange={(e) => setConfirmedUtr(e.target.value)}
                  placeholder="Must match submitted UTR"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold">Exact Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={confirmedAmount}
                    onChange={(e) => setConfirmedAmount(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold">Bank Txn Date *</label>
                  <input
                    type="date"
                    required
                    value={bankTxnDate}
                    onChange={(e) => setBankTxnDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold">Internal Verification Notes</label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Matched HDFC merchant credit alert"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
                />
              </div>

              <label className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 p-2.5 text-[11px] font-medium">
                <input
                  type="checkbox"
                  required
                  checked={bankConfirmed}
                  onChange={(e) => setBankConfirmed(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I have verified this exact UTR and ₹{verifyTarget.amount_inr} credit in the
                  merchant bank/UPI statement.
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVerifyTarget(null)}
                  className="rounded-xl border border-[var(--border)] px-4 py-2 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy || !bankConfirmed}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 font-bold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Approve &amp; Activate Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-extrabold text-red-800">Reject Payment</h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-[var(--muted-foreground)]">
              Ref <strong className="font-mono">{rejectTarget.reference_id}</strong> • UTR{" "}
              <strong className="font-mono">{rejectTarget.utr_number || "-"}</strong> •{" "}
              {formatINR(rejectTarget.amount_inr)}. Subscription will remain unchanged.
            </p>
            <form onSubmit={submitReject} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold">Internal Rejection Reason</label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. UTR not found in merchant bank statement"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="rounded-xl border border-[var(--border)] px-4 py-2 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
