import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How QRMenu India handles restaurant owner data, session cookies, privacy-conscious menu analytics, and data deletion requests.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "[your-support-email@example.com]";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
          Last updated: December 30, 2026 • Draft template — review before public commercial launch.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">1. Owner Data We Store</h2>
            <p className="mt-2">
              When you register as a restaurant owner, we store only the information needed to run
              your digital menu: your email address, full name (or Google profile name/avatar if you
              sign in with Google), restaurant profile details, menu categories, dish names, INR
              prices, uploaded logos/photos, and optional translations.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              2. No Customer Identity Tracking
            </h2>
            <p className="mt-2">
              Customers scanning your QR menu do not need to create an account or share personal
              details. Our privacy-conscious menu analytics record only aggregate daily view counts
              per restaurant/category — we do not store customer names, phone numbers, precise GPS
              locations, or cross-site tracking profiles.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              3. Cookies &amp; Local Storage
            </h2>
            <p className="mt-2">
              We use essential HTTP cookies solely to keep restaurant owners securely signed in via
              Supabase Auth. On public menu pages, your browser&apos;s local storage may remember
              your selected menu language (English, Telugu, or Hindi) and temporary theme setting.
              We do not use advertising cookies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              4. WhatsApp Table Inquiry (Optional)
            </h2>
            <p className="mt-2">
              If a restaurant enables the optional WhatsApp table inquiry feature, customer dish
              selections stay strictly inside the customer&apos;s browser until they choose to open
              WhatsApp. QRMenu India does not store order inquiries or payment details.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              5. Data Deletion Requests
            </h2>
            <p className="mt-2">
              You may request deletion of your restaurant account, menu data, and uploaded images at
              any time by emailing{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-emerald-800 underline dark:text-emerald-300"
              >
                {supportEmail}
              </a>{" "}
              from your registered owner email address, or by visiting our{" "}
              <Link
                href="/contact"
                className="font-semibold text-emerald-800 underline dark:text-emerald-300"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
