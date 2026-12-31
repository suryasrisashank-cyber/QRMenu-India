import type { Metadata } from "next";
import { Mail, MessageCircle, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatINR } from "@/lib/utils";
import { SETUP_SERVICE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Contact QRMenu India for owner support, manual UPI upgrade verification, or optional ₹199 menu setup assistance.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "[your-support-email@example.com]";
  const supportWhatsapp = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");
  const waLink =
    supportWhatsapp.length >= 10
      ? `https://wa.me/${supportWhatsapp.length === 10 ? `91${supportWhatsapp}` : supportWhatsapp}?text=${encodeURIComponent("Hello QRMenu India, I need help with my restaurant digital menu.")}`
      : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Contact &amp; Support</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Need help setting up your QR menu, verifying a manual UPI plan upgrade, or requesting data
          deletion? Reach out below.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <Mail className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="mt-3 text-base font-bold">Email Support</h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              For account help, billing receipts, or deletion requests.
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="mt-3 inline-block break-all text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
            >
              {supportEmail}
            </a>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <MessageCircle className="h-5 w-5 text-green-700 dark:text-green-400" />
            <h2 className="mt-3 text-base font-bold">WhatsApp Support</h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Quick onboarding help in English or Telugu.
            </p>
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-green-700 px-4 py-2 text-xs font-bold text-white hover:bg-green-600"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </a>
            ) : (
              <p className="mt-3 text-xs font-medium text-[var(--muted-foreground)]">
                [Add NEXT_PUBLIC_SUPPORT_WHATSAPP in environment variables]
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-700/20 bg-emerald-50/70 p-6 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold">
              Optional {SETUP_SERVICE.name} — {formatINR(SETUP_SERVICE.priceInr)} (One-Time)
            </h2>
          </div>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            {SETUP_SERVICE.description} Once ready, we verify the UPI transfer manually and import
            your complete menu cleanly into your account.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
