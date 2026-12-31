"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";

export function VerifyPaymentButton({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAction = async (action: "verify" | "reject") => {
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: paymentId, action }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error || "Action failed.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleAction("verify")}
          className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
          Verify
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => handleAction("reject")}
          className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800 hover:bg-red-200 disabled:opacity-60"
        >
          <X className="h-3 w-3" />
          Reject
        </button>
      </div>
      {errorMsg && <p className="text-[10px] text-red-600">{errorMsg}</p>}
    </div>
  );
}
