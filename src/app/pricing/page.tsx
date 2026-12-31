import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SETUP_SERVICE } from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import { PricingClient } from "./PricingClient";

export const metadata: Metadata = {
  title: "Pricing — Simple INR Plans for Indian Restaurants",
  description:
    "Start free at ₹0/month. Upgrade to Starter (₹99), Pro (₹299), or Business (₹599) with genuine UPI QR payment.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F2] dark:bg-[var(--background)]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
            Transparent Pricing
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">
            Start Free. Upgrade Only When You Grow.
          </h1>
          <p className="mt-3 text-sm text-[var(--muted-foreground)] sm:text-base">
            Pay safely with any UPI app (PhonePe, GPay, Paytm, BHIM). Plans activate after server
            and admin verification — menus are never deleted if a plan expires.
          </p>
        </div>

        <PricingClient />

        <div className="mt-8 rounded-2xl border border-[#F97316]/25 bg-[#FFF7ED] p-6 text-center dark:bg-orange-950/20">
          <p className="text-sm font-extrabold">
            Optional {SETUP_SERVICE.name}: {formatINR(SETUP_SERVICE.priceInr)}{" "}
            <span className="font-normal text-[var(--muted-foreground)]">
              ({SETUP_SERVICE.billingLabel})
            </span>
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">{SETUP_SERVICE.description}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
