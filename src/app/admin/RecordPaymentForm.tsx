"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Printer } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PlanTier } from "@/lib/types";

interface RestaurantOption {
  owner_id: string;
  name: string;
  slug: string;
}

export function RecordPaymentForm({
  restaurants,
  appUrl,
}: {
  restaurants: RestaurantOption[];
  appUrl: string;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [ownerId, setOwnerId] = useState(restaurants[0]?.owner_id || "");
  const [plan, setPlan] = useState<PlanTier>("starter");
  const [amountInr, setAmountInr] = useState("99");
  const [referenceId, setReferenceId] = useState("");
  const [startsAt, setStartsAt] = useState(today);
  const [expiresAt, setExpiresAt] = useState(nextMonth);
  const [notes, setNotes] = useState("");

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<{
    restaurantName: string;
    menuUrl: string;
    plan: PlanTier;
    amountInr: number;
    referenceId: string;
    startsAt: string;
    expiresAt: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner_id: ownerId,
          plan,
          amount_inr: Number(amountInr),
          reference_id: referenceId,
          starts_at: startsAt,
          expires_at: expiresAt,
          notes,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not record payment.");
        return;
      }

      const selected = restaurants.find((r) => r.owner_id === ownerId);
      setReceipt({
        restaurantName: selected?.name || "Restaurant",
        menuUrl: `${appUrl}/menu/${selected?.slug || ""}`,
        plan,
        amountInr: Number(amountInr),
        referenceId,
        startsAt,
        expiresAt,
      });
      setReferenceId("");
      setNotes("");
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setBusy(false);
    }
  };

  const copyWhatsAppMessage = async () => {
    if (!receipt) return;
    const text = [
      `Payment Confirmed — QRMenu India`,
      `Restaurant: ${receipt.restaurantName}`,
      `Plan: ${receipt.plan.toUpperCase()}`,
      `Amount Received: ${formatINR(receipt.amountInr)} (Manual UPI Ref: ${receipt.referenceId})`,
      `Valid: ${receipt.startsAt} to ${receipt.expiresAt}`,
      `Your permanent QR menu link: ${receipt.menuUrl}`,
      `Thank you!`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={ownerId}
          onChange={(e) => setOwnerId(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium"
        >
          {restaurants.length === 0 && <option value="">No restaurants</option>}
          {restaurants.map((r) => (
            <option key={r.owner_id} value={r.owner_id}>
              {r.name} ({r.slug})
            </option>
          ))}
        </select>

        <select
          value={plan}
          onChange={(e) => {
            const p = e.target.value as PlanTier;
            setPlan(p);
            setAmountInr(
              p === "business" ? "599" : p === "pro" ? "299" : p === "starter" ? "99" : "0"
            );
          }}
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium"
        >
          <option value="starter">Starter (₹99)</option>
          <option value="pro">Pro (₹299)</option>
          <option value="business">Business (₹599)</option>
          <option value="free">Free (₹0)</option>
        </select>

        <input
          type="number"
          min="0"
          value={amountInr}
          onChange={(e) => setAmountInr(e.target.value)}
          placeholder="Amount in INR"
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
        />

        <input
          type="text"
          value={referenceId}
          onChange={(e) => setReferenceId(e.target.value)}
          placeholder="UPI UTR / Reference ID *"
          required
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
        />

        <input
          type="date"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          aria-label="Validity start date"
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
        />

        <input
          type="date"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          aria-label="Validity expiry date"
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
        />

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Admin note (optional)"
          className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs"
        />

        <button
          type="submit"
          disabled={busy || !ownerId}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Record Verified UPI Payment
        </button>
      </form>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}

      {receipt && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 text-xs dark:border-emerald-800 dark:bg-emerald-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-emerald-950 dark:text-emerald-200">
                Simple Payment Receipt (Non-GST Draft)
              </p>
              <p className="text-[11px] text-[var(--muted-foreground)]">
                [Your Business Name] • [your-support-email@example.com]
              </p>
            </div>
            <div className="flex gap-2 print:hidden">
              <button
                type="button"
                onClick={copyWhatsAppMessage}
                className="inline-flex items-center gap-1 rounded-lg bg-green-700 px-3 py-1.5 font-bold text-white hover:bg-green-600"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy WhatsApp Confirmation"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 font-semibold text-slate-900"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>
            </div>
          </div>
          <div className="mt-3 grid gap-1 sm:grid-cols-2">
            <p><strong>Restaurant:</strong> {receipt.restaurantName}</p>
            <p><strong>Plan:</strong> {receipt.plan.toUpperCase()}</p>
            <p><strong>Amount Paid:</strong> {formatINR(receipt.amountInr)}</p>
            <p><strong>UPI Ref / UTR:</strong> {receipt.referenceId}</p>
            <p><strong>Valid From:</strong> {receipt.startsAt} to {receipt.expiresAt}</p>
            <p className="break-all"><strong>Menu URL:</strong> {receipt.menuUrl}</p>
          </div>
        </div>
      )}
    </div>
  );
}
