import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Globe2,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Hero3DShowcase } from "@/components/Hero3DShowcase";
import { INDUSTRIES, PLANS, SETUP_SERVICE } from "@/lib/constants";
import { formatINR, getAppUrl } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    title: "Set up your restaurant profile",
    description:
      "Add your restaurant name, logo, location, timings, and phone in under two minutes — free to start.",
  },
  {
    step: "02",
    title: "Add dishes & INR prices",
    description:
      "Create categories, upload appetizing food photos, mark Veg/Non-Veg/Egg, and add Telugu or Hindi names.",
  },
  {
    step: "03",
    title: "Print your permanent QR poster",
    description:
      "Download PNG, SVG, or multi-page A4/A5 Table Tents. Update prices anytime — your QR never breaks.",
  },
];

const BENEFITS = [
  {
    icon: Printer,
    title: "Zero reprinting costs",
    description: "Update dish prices or mark items unavailable in seconds without printing new menus.",
  },
  {
    icon: Smartphone,
    title: "Instant mobile menu",
    description: "Customers scan with their camera and explore dishes immediately — no app download.",
  },
  {
    icon: Globe2,
    title: "English, Telugu & Hindi",
    description: "Built for Indian families with crisp tri-language switching and an offline dish glossary.",
  },
  {
    icon: QrCode,
    title: "Permanent table QR codes",
    description: "Generate a single restaurant QR or unique table-numbered QR tents (1–50 tables).",
  },
  {
    icon: BarChart3,
    title: "Privacy-first analytics",
    description: "Track daily and monthly menu scans without storing customer identities or phone numbers.",
  },
  {
    icon: ShieldCheck,
    title: "Secure owner control",
    description: "Strict database row-level security and real one-click restaurant profile deletion.",
  },
];

const FAQS = [
  {
    q: "Is QRMenu India an online ordering or delivery app?",
    a: "No. QRMenu India is purely a premium digital QR menu platform designed to replace printed menus. Customers scan, explore dishes, and discover prices — no cart, checkout, or commissions.",
  },
  {
    q: "Will my QR code change when I update prices?",
    a: "Never. Your menu lives at a permanent link (/menu/your-slug). Price edits and photo updates reflect live while your printed table QR posters stay valid.",
  },
  {
    q: "Do customers need to install any app?",
    a: "No. Any Android (Google Lens) or iPhone camera opens your digital menu directly in the browser.",
  },
  {
    q: "Can I add Telugu and Hindi dish names?",
    a: "Yes. Every category and dish supports English, Telugu, and Hindi — plus a free offline glossary to auto-fill common Indian dishes.",
  },
  {
    q: "Can I delete my restaurant profile later?",
    a: "Yes. Inside Restaurant Settings, you can permanently delete your restaurant profile, menu items, categories, table QR links, and uploaded images at any time.",
  },
];

export default function HomePage() {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "QRMenu India",
    url: getAppUrl(),
    logo: `${getAppUrl()}/icon.svg`,
    description:
      "QRMenu India — Scan. Explore. Discover. Premium digital QR menu platform for Indian restaurants, tiffin centres, cafes, bakeries, and tea shops.",
    areaServed: "IN",
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F2] text-[#242424] dark:bg-[var(--background)] dark:text-[var(--foreground)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* 3D Hero Section */}
        <section className="relative overflow-hidden px-4 pt-10 pb-16 sm:px-6 sm:pt-14 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#F97316]/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl"
          />

          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/25 bg-white px-3.5 py-1 text-xs font-bold text-[#c2410c] shadow-xs dark:bg-[var(--card)] dark:text-orange-300">
                <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
                Scan. Explore. Discover.
              </span>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#242424] sm:text-5xl lg:text-6xl lg:leading-[1.06] dark:text-white">
                Digital QR Menus Built for{" "}
                <span className="text-[#F97316]">Modern India.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-stone-300">
                Replace worn-out printed cards with a fast, luxury digital menu. Guests scan a table
                QR code, browse crisp dish photos in English, Telugu &amp; Hindi, and explore live
                INR prices — zero apps, zero ordering clutter.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F97316] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_14px_30px_-10px_rgba(249,115,22,0.65)] transition hover:-translate-y-0.5 hover:bg-orange-600"
                >
                  Create Free Menu
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#242424]/15 bg-white px-6 py-3.5 text-sm font-bold text-[#242424] shadow-xs transition hover:-translate-y-0.5 hover:border-[#F97316] dark:bg-[var(--card)] dark:text-white"
                >
                  Explore Live Demo
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Free forever starter tier
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> View-only digital menus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Permanent QR posters
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Hero3DShowcase />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              From printed card to digital in 3 steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="group rounded-3xl border border-[var(--border)] bg-white p-7 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-[#F97316]/50 hover:shadow-xl dark:bg-[var(--card)]"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-sm font-extrabold text-[#F97316] transition group-hover:bg-[#F97316] group-hover:text-white">
                  {s.step}
                </span>
                <h3 className="mt-5 text-lg font-extrabold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="border-y border-[var(--border)] bg-white/70 px-4 py-16 sm:px-6 dark:bg-[var(--card)]/40">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
                Built for Indian Dining
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Designed to feel effortless on every table
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-[var(--card)]"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Industries */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
              Who Uses QRMenu India
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Tailored for every food business
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((ind) => (
              <div
                key={ind.name}
                className="rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:-translate-y-1 hover:border-[#F97316]/40 hover:shadow-md dark:bg-[var(--card)]"
              >
                <Store className="h-5 w-5 text-[#F97316]" />
                <h3 className="mt-3 text-sm font-extrabold">{ind.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {ind.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-[var(--border)] bg-white/70 px-4 py-16 sm:px-6 dark:bg-[var(--card)]/40">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">
                Simple Pricing
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Start free. Upgrade only when you grow.
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {Object.values(PLANS).map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-3xl border p-7 transition hover:-translate-y-1 hover:shadow-xl ${
                    plan.id === "starter"
                      ? "border-[#F97316] bg-white shadow-lg ring-1 ring-[#F97316]/30 dark:bg-[var(--card)]"
                      : "border-[var(--border)] bg-white dark:bg-[var(--card)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-extrabold">{plan.name}</h3>
                    {plan.badge && (
                      <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-bold text-[#c2410c]">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">{plan.description}</p>
                  <div className="mt-5">
                    <span className="text-3xl font-extrabold">{formatINR(plan.priceInr)}</span>
                    <span className="ml-1.5 text-xs text-[var(--muted-foreground)]">
                      {plan.billingLabel}
                    </span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className={`mt-6 rounded-2xl px-4 py-3 text-center text-sm font-bold transition ${
                      plan.id === "starter"
                        ? "bg-[#F97316] text-white hover:bg-orange-600"
                        : "border border-[var(--border)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    {plan.id === "free" ? "Start Free" : "Create Free Account"}
                  </Link>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-[#F97316]/25 bg-[#FFF7ED] p-5 text-center dark:bg-orange-950/20">
              <p className="text-sm font-bold text-[#242424] dark:text-orange-200">
                Optional {SETUP_SERVICE.name}: {formatINR(SETUP_SERVICE.priceInr)}{" "}
                <span className="font-normal text-[var(--muted-foreground)]">
                  ({SETUP_SERVICE.billingLabel})
                </span>
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {SETUP_SERVICE.description}
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-extrabold tracking-widest text-[#F97316] uppercase">FAQ</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs dark:bg-[var(--card)]"
              >
                <summary className="cursor-pointer text-sm font-bold sm:text-base">{item.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final Charcoal + Orange CTA Banner */}
        <section className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[#242424] px-6 py-14 text-center text-white shadow-2xl sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-[#F97316]/30 blur-3xl"
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-orange-300">
              <Zap className="h-3.5 w-3.5" /> Scan. Explore. Discover.
            </span>
            <h2 className="relative mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ditch Printed Menus Today.
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-stone-300 sm:text-base">
              Launch your free digital QR menu in minutes and print a permanent poster for every table.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F97316] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                Create Free Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="rounded-2xl border border-white/25 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Explore Demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
