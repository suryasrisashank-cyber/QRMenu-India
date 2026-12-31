import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PLANS, SETUP_SERVICE } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing — Free, Starter & Pro Plans",
  description:
    "Transparent pricing for QRMenu India. Start forever free, with optional Starter (₹99/mo), Pro (₹199/mo), and Menu Setup Assistance (₹199 one-time).",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Honest, Zero-Commission Pricing
          </h1>
          <p className="mt-4 text-base text-[var(--muted-foreground)]">
            Start free forever. Paid tiers are subscription-ready and activated only through manual
            verification during MVP launch.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {Object.values(PLANS).map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 ${
                plan.id === "starter"
                  ? "border-emerald-700 bg-[var(--card)] shadow-lg"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold">{plan.name}</h2>
                {plan.badge && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    {plan.badge}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">{plan.description}</p>
              <div className="mt-6">
                <span className="text-4xl font-extrabold">{formatINR(plan.priceInr)}</span>
                <span className="ml-2 text-xs text-[var(--muted-foreground)]">{plan.billingLabel}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-7 rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                {plan.id === "free" ? "Create Free Menu" : "Get Started Free"}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-emerald-700/20 bg-emerald-50/70 p-6 text-center dark:bg-emerald-950/30">
          <h2 className="text-lg font-extrabold">
            {SETUP_SERVICE.name} — {formatINR(SETUP_SERVICE.priceInr)} ({SETUP_SERVICE.billingLabel})
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
            {SETUP_SERVICE.description}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
