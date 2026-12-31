"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { getPlanAmountInr, PLANS } from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import type { BillingCycle } from "@/lib/types";

export function PricingClient() {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <div>
      <div className="mt-8 flex justify-center">
        <div className="inline-flex rounded-full border border-[var(--border)] bg-white p-1 text-xs font-bold shadow-xs dark:bg-[var(--card)]">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`rounded-full px-5 py-2 transition ${
              cycle === "monthly" ? "bg-[#F97316] text-white" : "text-[var(--muted-foreground)]"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("annual")}
            className={`rounded-full px-5 py-2 transition ${
              cycle === "annual" ? "bg-[#F97316] text-white" : "text-[var(--muted-foreground)]"
            }`}
          >
            Annual (2 months free)
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Object.values(PLANS).map((plan) => {
          const amount = getPlanAmountInr(plan.id, cycle);
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-3xl border p-6 transition hover:-translate-y-1 hover:shadow-xl ${
                plan.id === "starter"
                  ? "border-[#F97316] bg-white shadow-lg ring-1 ring-[#F97316]/30 dark:bg-[var(--card)]"
                  : "border-[var(--border)] bg-white dark:bg-[var(--card)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">{plan.name}</h2>
                {plan.badge && (
                  <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-bold text-[#c2410c]">
                    {plan.badge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">{plan.description}</p>
              <div className="mt-5">
                <span className="text-3xl font-extrabold">{formatINR(amount)}</span>
                <span className="ml-1.5 text-xs text-[var(--muted-foreground)]">
                  {plan.id === "free" ? "forever" : cycle === "annual" ? "/ year" : "/ month"}
                </span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={plan.id === "free" ? "/register" : "/dashboard/billing"}
                className={`mt-6 rounded-2xl px-4 py-2.5 text-center text-sm font-bold transition ${
                  plan.id === "starter"
                    ? "bg-[#F97316] text-white hover:bg-orange-600"
                    : "border border-[var(--border)] hover:bg-[var(--muted)]"
                }`}
              >
                {plan.id === "free" ? "Start Free" : "Choose & Pay via UPI"}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
