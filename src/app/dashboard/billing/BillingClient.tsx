"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  getPlanAmountInr,
  MERCHANT_UPI_ID,
  PLANS,
} from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import type { BillingCycle, PaymentRecord, PaymentStatus, PlanTier } from "@/lib/types";

interface ActiveSession {
  id: string;
  plan: PlanTier;
  amount_inr: number;
  billing_cycle: BillingCycle;
  reference_id: string;
  upi_uri: string;
  expires_at: string;
  status: PaymentStatus;
}

const STATUS_STYLE: Record<PaymentStatus, string> = {
  created: "bg-stone-100 text-stone-700",
  pending: "bg-amber-100 text-amber-900",
  pending_verification: "bg-blue-100 text-blue-900",
  verified: "bg-green-100 text-green-900",
  failed: "bg-red-100 text-red-800",
  expired: "bg-stone-200 text-stone-700",
  rejected: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-900",
};

export function BillingClient({
  currentPlan,
  initialPayments,
}: {
  currentPlan: PlanTier;
  initialPayments: PaymentRecord[];
}) {
  const router = useRouter();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [session, setSession] = useState<ActiveSession | null>(() => {
    const existing = initialPayments.find(
      (p) => p.status === "pending" && p.upi_uri && p.expires_at
    );
    if (!existing || !existing.upi_uri || !existing.expires_at) return null;
    return {
      id: existing.id,
      plan: existing.plan,
      amount_inr: Number(existing.amount_inr),
      billing_cycle: existing.billing_cycle || "monthly",
      reference_id: existing.reference_id || "",
      upi_uri: existing.upi_uri,
      expires_at: existing.expires_at,
      status: existing.status,
    };
  });
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [utrInput, setUtrInput] = useState("");
  const [busyPlan, setBusyPlan] = useState<PlanTier | null>(null);
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleRefreshStatus = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const pendingVerificationPayments = initialPayments.filter(
    (p) => p.status === "pending_verification"
  );
  const firstPending = pendingVerificationPayments[0];
  const latestVerified = initialPayments.find((p) => p.status === "verified");
  const latestRejected =
    !firstPending && initialPayments[0]?.status === "rejected"
      ? initialPayments[0]
      : null;
  const latestExpired =
    !session &&
    !firstPending &&
    initialPayments[0]?.status === "expired"
      ? initialPayments[0]
      : null;

  // Generate dynamic QR containing exact amount for active UPI session
  useEffect(() => {
    if (!session?.upi_uri) {
      setQrDataUrl("");
      return;
    }
    let active = true;
    QRCode.toDataURL(session.upi_uri, {
      width: 480,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#242424", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.upi_uri]);

  // 5-minute countdown timer synced to server expires_at
  useEffect(() => {
    if (!session?.expires_at || session.status !== "pending") {
      setSecondsLeft(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.floor((Date.parse(session.expires_at) - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [session?.expires_at, session?.status]);

  const startPaymentSession = async (plan: PlanTier) => {
    if (plan === "free") return;
    setBusyPlan(plan);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/payments/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, billing_cycle: cycle }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        session?: ActiveSession;
        error?: string;
      };
      if (!res.ok || !data.session) {
        setErrorMsg(data.error || "Could not start UPI payment session.");
        return;
      }
      setSession(data.session);
      setUtrInput("");
      router.refresh();
    } catch {
      setErrorMsg("Network error starting payment session.");
    } finally {
      setBusyPlan(null);
    }
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !utrInput.trim()) return;
    setSubmittingUtr(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/payments/submit-utr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: session.id, utr_number: utrInput.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not submit UTR reference.");
        if (res.status === 410) {
          setSession((prev) => (prev ? { ...prev, status: "expired" } : null));
        }
        return;
      }
      setSuccessMsg(
        data.message ||
          "UTR submitted! Status is now Pending Verification. Your plan activates once confirmed by admin."
      );
      setSession(null);
      setUtrInput("");
      router.refresh();
    } catch {
      setErrorMsg("Network error submitting UTR.");
    } finally {
      setSubmittingUtr(false);
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !session) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `qrmenu-upi-${session.plan}-${session.reference_id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const isExpired = Boolean(session && (session.status === "expired" || secondsLeft <= 0));
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleRefreshStatus}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-bold hover:bg-stone-50 disabled:opacity-60 dark:bg-[var(--card)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Status
        </button>
      </div>

      {firstPending && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-4 text-xs text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-300" />
            <div>
              <p className="font-extrabold">
                Payment Pending Verification ({pendingVerificationPayments.length})
              </p>
              <p className="mt-0.5">
                Ref{" "}
                <strong className="font-mono">{firstPending.reference_id}</strong>{" "}
                • UTR{" "}
                <strong className="font-mono">{firstPending.utr_number}</strong>{" "}
                • {formatINR(Number(firstPending.amount_inr))}. Our admin checks
                the actual merchant bank statement before activating your plan.
              </p>
            </div>
          </div>
        </div>
      )}

      {latestVerified && pendingVerificationPayments.length === 0 && (
        <div className="rounded-2xl border border-green-200 bg-green-50/80 p-4 text-xs text-green-950 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
            <div>
              <p className="font-extrabold">Payment Verified</p>
              <p className="mt-0.5">
                {PLANS[latestVerified.plan].name} ({formatINR(Number(latestVerified.amount_inr))})
                • Ref <strong className="font-mono">{latestVerified.reference_id}</strong> • UTR{" "}
                <strong className="font-mono">{latestVerified.utr_number || "-"}</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {latestRejected && (
        <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-950 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <div>
              <p className="font-extrabold">Last Payment Rejected</p>
              <p className="mt-0.5">
                Ref <strong className="font-mono">{latestRejected.reference_id}</strong> could not
                be verified against the merchant bank statement.
                {(latestRejected.verification_notes || latestRejected.notes) && (
                  <> Reason: {latestRejected.verification_notes || latestRejected.notes}</>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {latestExpired && (
        <div className="rounded-2xl border border-stone-300 bg-stone-100 p-4 text-xs text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
          <p className="font-extrabold">Last Payment Session Expired</p>
          <p className="mt-0.5">
            Ref <strong className="font-mono">{latestExpired.reference_id}</strong> expired after
            the 5-minute payment window. Start a new payment session below if you still wish to
            upgrade.
          </p>
        </div>
      )}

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

      {/* Active Dynamic 5-Minute UPI Checkout Panel */}
      {session && (
        <div className="rounded-3xl border-2 border-[#F97316] bg-white p-6 shadow-xl dark:bg-[var(--card)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
                UPI Payment Checkout
              </p>
              <h2 className="mt-1 text-xl font-extrabold">
                {PLANS[session.plan].name} Plan ({session.billing_cycle}) —{" "}
                {formatINR(session.amount_inr)}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Ref: <strong>{session.reference_id}</strong>
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold ${
                isExpired
                  ? "bg-red-100 text-red-800"
                  : "bg-[#FFF7ED] text-[#c2410c]"
              }`}
            >
              <Clock className="h-4 w-4" />
              {isExpired ? "Expired" : `${mm}:${ss} left`}
            </div>
          </div>

          {isExpired ? (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50/70 p-5 text-center">
              <p className="text-sm font-bold text-red-900">
                This 5-minute payment session has expired.
              </p>
              <p className="mt-1 text-xs text-red-800">
                Do not pay against an expired QR code. Start a fresh session below.
              </p>
              <button
                type="button"
                onClick={() => startPaymentSession(session.plan)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Start New Payment Session
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-12">
              {/* Left: Dynamic QR */}
              <div className="flex flex-col items-center rounded-2xl bg-[#FFF9F2] p-5 text-center md:col-span-5 dark:bg-[var(--background)]">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR for ${formatINR(session.amount_inr)}`}
                    className="h-52 w-52 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm"
                  />
                ) : (
                  <div className="flex h-52 w-52 items-center justify-center rounded-2xl bg-white text-xs text-stone-500">
                    Generating QR...
                  </div>
                )}

                <p className="mt-3 text-xs font-semibold text-[var(--muted-foreground)]">
                  UPI ID: <strong className="font-mono text-[#242424] dark:text-white">{MERCHANT_UPI_ID}</strong>
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-bold text-[#242424] hover:bg-stone-50"
                  >
                    {copiedUpi ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedUpi ? "Copied UPI ID" : "Copy UPI ID"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-bold text-[#242424] hover:bg-stone-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save QR
                  </button>
                  <a
                    href={session.upi_uri}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#242424] px-3 py-1.5 text-xs font-bold text-white hover:bg-neutral-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open UPI App
                  </a>
                </div>
              </div>

              {/* Right: Instructions + UTR Submission */}
              <div className="flex flex-col justify-between space-y-4 md:col-span-7">
                <div className="space-y-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  <p className="text-sm font-extrabold text-[var(--foreground)]">
                    Complete payment &amp; submit UTR for verification
                  </p>
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Scan the QR code with PhonePe, GPay, Paytm, or BHIM (amount{" "}
                      <strong>{formatINR(session.amount_inr)}</strong> is pre-filled).
                    </li>
                    <li>
                      Complete the transfer to <strong>{MERCHANT_UPI_ID}</strong> within{" "}
                      <strong>5 minutes</strong>.
                    </li>
                    <li>
                      Copy the 12-digit <strong>UTR / Transaction Reference</strong> from your UPI
                      app and submit it below.
                    </li>
                  </ol>
                  <p className="rounded-xl bg-amber-50 p-2.5 text-[11px] font-medium text-amber-900">
                    Scanning the QR does <strong>not</strong> activate your plan automatically. Your
                    plan activates only after an admin verifies receipt of the payment.
                  </p>
                </div>

                <form onSubmit={handleSubmitUtr} className="space-y-2.5">
                  <label className="block text-xs font-bold">UPI UTR / Transaction Reference ID</label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      minLength={8}
                      maxLength={36}
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value)}
                      placeholder="e.g. 436512345678"
                      className="min-w-[200px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-[#F97316]"
                    />
                    <button
                      type="submit"
                      disabled={submittingUtr}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-5 py-2.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      {submittingUtr && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Submit UTR
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Monthly / Annual Billing Toggle & Plan Cards */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Choose or Upgrade Your Plan</h2>
        <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--card)] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`rounded-full px-4 py-1.5 transition ${
              cycle === "monthly" ? "bg-[#F97316] text-white" : "text-[var(--muted-foreground)]"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("annual")}
            className={`rounded-full px-4 py-1.5 transition ${
              cycle === "annual" ? "bg-[#F97316] text-white" : "text-[var(--muted-foreground)]"
            }`}
          >
            Annual (2 mos free)
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Object.values(PLANS).map((plan) => {
          const amount = getPlanAmountInr(plan.id, cycle);
          const isCurrent = plan.id === currentPlan;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-5 ${
                isCurrent
                  ? "border-[#16A34A] bg-white shadow-sm ring-1 ring-[#16A34A]/20 dark:bg-[var(--card)]"
                  : plan.id === "starter"
                    ? "border-[#F97316] bg-white shadow-sm dark:bg-[var(--card)]"
                    : "border-[var(--border)] bg-white dark:bg-[var(--card)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold">{plan.name}</h3>
                {isCurrent && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-900">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{plan.description}</p>
              <div className="mt-4">
                <span className="text-2xl font-extrabold">{formatINR(amount)}</span>
                <span className="ml-1 text-[11px] text-[var(--muted-foreground)]">
                  /{cycle === "annual" ? "yr" : "mo"}
                </span>
              </div>
              <ul className="mt-4 flex-1 space-y-1.5 text-[11px]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {plan.id !== "free" && (
                <button
                  type="button"
                  disabled={busyPlan !== null}
                  onClick={() => startPaymentSession(plan.id)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                >
                  {busyPlan === plan.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {isCurrent ? "Renew via UPI" : "Pay via UPI"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Auditable Payment History */}
      <div className="rounded-2xl border border-[var(--border)] bg-white p-5 dark:bg-[var(--card)]">
        <h2 className="text-base font-extrabold">Payment History</h2>
        {initialPayments.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
            No payment attempts yet. Your Free plan menu stays active forever at ₹0.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Reference</th>
                  <th className="py-2 pr-4">UTR</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {initialPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4">{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                    <td className="py-2.5 pr-4 font-bold uppercase">{p.plan}</td>
                    <td className="py-2.5 pr-4 font-semibold">{formatINR(Number(p.amount_inr))}</td>
                    <td className="py-2.5 pr-4 font-mono">{p.reference_id || "-"}</td>
                    <td className="py-2.5 pr-4 font-mono">{p.utr_number || "-"}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLE[p.status]}`}
                      >
                        {p.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-2.5 text-[11px] text-[var(--muted-foreground)]">
                      {p.verification_notes || p.notes || "-"}
                    </td>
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
