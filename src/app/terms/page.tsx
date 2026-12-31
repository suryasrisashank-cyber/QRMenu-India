import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for QRMenu India covering owner menu accuracy, plan limits, manual UPI billing, and liability disclaimers.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Terms of Service</h1>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
          Last updated: December 30, 2026 • Draft template — review before public commercial launch.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              1. Menu Accuracy &amp; Owner Responsibility
            </h2>
            <p className="mt-2">
              Restaurant owners are solely responsible for the accuracy of published dish names,
              translations, INR prices, taxes, allergen information, and Veg / Non-Veg / Egg
              indicators on their digital menus.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">2. Acceptable Use</h2>
            <p className="mt-2">
              You may not upload illegal, harmful, copyrighted images you do not own, or use
              QRMenu India to impersonate another food business. Accounts violating these terms may
              be suspended.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              3. Plans &amp; Usage Limits
            </h2>
            <p className="mt-2">
              Free accounts include up to 1 restaurant, 5 categories, and 25 menu items. Proposed
              Starter (₹99/month) and Pro (₹199/month) plans expand these limits and are enforced
              on the server. Optional setup assistance is a one-time ₹199 service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              4. Manual UPI Billing Policy
            </h2>
            <p className="mt-2">
              During initial launch, no automated payment gateway is active. Paid plan upgrades are
              activated manually by an administrator only after confirming receipt of the UPI
              transfer and reference/UTR ID. Submitting a claim or screenshot does not automatically
              upgrade an account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              5. No Food Delivery or Payment Liability
            </h2>
            <p className="mt-2">
              QRMenu India is a digital menu and QR code tool. We do not process customer food
              payments, provide delivery logistics, or guarantee dish availability. Any inquiry sent
              over WhatsApp is strictly between the customer and the restaurant.
            </p>
          </section>

          <p className="pt-2 text-xs">
            Questions? Visit our{" "}
            <Link
              href="/contact"
              className="font-semibold text-emerald-800 underline dark:text-emerald-300"
            >
              Contact page
            </Link>
            .
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
