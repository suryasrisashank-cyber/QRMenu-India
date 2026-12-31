"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PlanTier } from "@/lib/types";

export function AdminRowActions({
  restaurantId,
  ownerId,
  isSuspended,
  currentPlan,
}: {
  restaurantId: string;
  ownerId: string;
  isSuspended: boolean;
  currentPlan: PlanTier;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const toggleSuspend = async () => {
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/restaurants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurant_id: restaurantId, is_suspended: !isSuspended }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error || "Failed to update status.");
      } else {
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setBusy(false);
    }
  };

  const assignPlan = async (plan: PlanTier) => {
    setBusy(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/restaurants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner_id: ownerId, plan, status: "active" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error || "Failed to assign plan.");
      } else {
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <select
          disabled={busy}
          defaultValue={currentPlan}
          onChange={(e) => assignPlan(e.target.value as PlanTier)}
          aria-label="Assign plan"
          className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-xs font-medium"
        >
          <option value="free">Free</option>
          <option value="starter">Starter</option>
          <option value="pro">Pro</option>
        </select>
        <button
          type="button"
          disabled={busy}
          onClick={toggleSuspend}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
            isSuspended
              ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
          }`}
        >
          {isSuspended ? "Restore" : "Suspend"}
        </button>
      </div>
      {errorMsg && <p className="text-[11px] font-medium text-red-600">{errorMsg}</p>}
    </div>
  );
}
