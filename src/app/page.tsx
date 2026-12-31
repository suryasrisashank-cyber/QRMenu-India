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
import { PublicMenuView } from "@/components/PublicMenuView";
import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_RESTAURANT, DEMO_TRANSLATIONS } from "@/lib/demo-data";
import { INDUSTRIES, PLANS, SETUP_SERVICE } from "@/lib/constants";
import { formatINR, getAppUrl } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    title: "Create your restaurant profile",
    description:
      "Sign up free, add your restaurant name, address, timings, phone, and WhatsApp number in under two minutes.",
  },
  {
    step: "02",
    title: "Add categories & INR prices",
    description:
      "Organize tiffins, meals, starters, chai, or shakes with Veg/Non-Veg/Egg labels, photos, and Telugu or English names.",
  },
  {
    step: "03",
    title: "Print your permanent QR poster",
    description:
      "Download PNG, SVG, or a printable A4 PDF table poster. Update prices anytime — your QR code never changes.",
  },
];

const BENEFITS = [
  {
    icon: Printer,
    title: "Save on menu reprinting",
    description: "Change prices or mark dishes sold out instantly from your phone without printing new cards.",
  },
  {
    icon: Smartphone,
    title: "No app download for customers",
    description: "Opens directly in any mobile camera browser — fast even on slower 4G connections.",
  },
  {
    icon: Globe2,
    title: "English, Telugu & Hindi-ready",
    description: "Serve local families comfortably with built-in language switching on every menu.",
  },
  {
    icon: QrCode,
    title: "Permanent QR codes",
    description: "Laminate your table poster once. Adding festival specials or changing rates keeps the same link.",
  },
  {
    icon: BarChart3,
    title: "Privacy-conscious analytics",
    description: "See daily, weekly, and monthly menu views without tracking customer identities or locations.",
  },
  {
    icon: ShieldCheck,
    title: "Secure owner dashboard",
    description: "Row-level database security ensures only you can edit your restaurant menu and settings.",
  },
];

const FEATURES = [
  "Mobile-first server-rendered menus",
  "Instant dish search & category tabs",
  "Veg, Non-Veg & Egg indicators",
  "One-tap availability toggle",
  "Food photo upload with validation",
  "WhatsApp & tap-to-call buttons",
  "Printable A4 PDF table QR poster",
  "SEO-ready Google discoverability",
];

const FAQS = [
  {
    q: "Is QRMenu India really free to start?",
    a: "Yes. The Free plan lets you create 1 restaurant digital menu with up to 5 categories, 25 menu items, and unlimited QR downloads (PNG, SVG, and printable PDF poster).",
  },
  {
    q: "Will my QR code change when I update prices or items?",
    a: "No. Your restaurant gets a permanent URL (/menu/your-slug). Every price edit, photo upload, or availability change updates live while the same QR poster keeps working.",
  },
  {
    q: "Do customers need to install an app to view my menu?",
    a: "No app is required. Customers simply scan the QR code with their phone camera and your menu opens right in the browser.",
  },
  {
    q: "Can I add Telugu menu names?",
    a: "Yes. Both category names and dish names support Telugu translations, and the menu architecture is also ready for Hindi.",
  },
  {
    q: "Does QRMenu India take commission on food orders?",
    a: "No. QRMenu India is a digital menu and QR platform — there is no food delivery commission, POS lock-in, or complex payment setup.",
  },
  {
    q: "How do I upgrade to Starter or Pro later?",
    a: "Paid plans are optional and proposed at ₹99/month (Starter) and ₹199/month (Pro). During initial launch, upgrades are handled safely via manually verified UPI outside the app.",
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
      "Your Digital Menu, One Scan Away. Free QR digital menu platform for Indian restaurants, cafes, bakeries, tea shops, and juice centres.",
    areaServed: "IN",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/90 via-emerald-50/30 to-transparent px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:pb-24 dark:from-emerald-950/40 dark:via-emerald-950/10">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-white px-3.5 py-1 text-xs font-bold text-emerald-900 shadow-sm dark:bg-emerald-950 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                Built for Indian Food Businesses • Free to Start
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:leading-[1.1] dark:text-white">
                Create Your Restaurant Digital Menu in Minutes.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
                Let customers scan a QR code and view your restaurant menu instantly. Update prices
                anytime, switch between English &amp; Telugu, and print a permanent QR poster once.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
                >
                  Create Free Menu
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-3.5 text-sm font-semibold transition hover:bg-[var(--muted)]"
                >
                  View Demo
                </Link>
              </div>
              <p className="mt-4 text-xs text-[var(--muted-foreground)]">
                No credit card • No app required • English, Telugu &amp; Hindi-ready
              </p>
            </div>

            {/* Interactive Example QR Menu */}
            <div className="lg:col-span-6">
              <div className="mx-auto max-w-md">
                <PublicMenuView
                  restaurant={DEMO_RESTAURANT}
                  categories={DEMO_CATEGORIES}
                  items={DEMO_ITEMS}
                  translations={DEMO_TRANSLATIONS}
                  embedded
                />
              </div>
            </div>
          </div>
        </section>

        {/* 1. How QRMenu Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
              How QRMenu Works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Go digital in 3 simple steps</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                  {s.step}
                </span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Benefits for Restaurants */}
        <section className="border-y border-[var(--border)] bg-[var(--card)]/50 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
                Benefits
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Designed for everyday restaurant operations
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Menu Demo CTA Strip */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-800 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 uppercase">
                <Zap className="h-3.5 w-3.5" /> Interactive Demo
              </span>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Try the English &amp; Telugu menu switcher live
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-emerald-100">
                Open our clearly labeled sample menu to test search, Veg filter, and mobile speed.
              </p>
            </div>
            <Link
              href="/demo"
              className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
            >
              Open Full Demo
            </Link>
          </div>
        </section>

        {/* 4. Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
              Features
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Simple tools without bloat
            </h2>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => (
              <div
                key={feat}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3.5 text-sm font-medium"
              >
                <Check className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Industries Supported */}
        <section className="border-y border-[var(--border)] bg-[var(--card)]/50 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
                Industries Supported
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Built for every Indian food business
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {INDUSTRIES.map((ind) => (
                <div
                  key={ind.name}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
                >
                  <Store className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="mt-3 text-sm font-bold">{ind.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {ind.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
              Simple Pricing
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Start free. Upgrade only when you grow.
            </h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Paid plans are subscription-ready and optional. No automated payment gateway is active
              during MVP launch.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {Object.values(PLANS).map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl border p-6 ${
                  plan.id === "starter"
                    ? "border-emerald-700 bg-[var(--card)] shadow-lg ring-1 ring-emerald-700/20"
                    : "border-[var(--border)] bg-[var(--card)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold">{plan.name}</h3>
                  {plan.badge && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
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
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-6 rounded-xl px-4 py-2.5 text-center text-sm font-bold transition ${
                    plan.id === "starter"
                      ? "bg-emerald-800 text-white hover:bg-emerald-700"
                      : "border border-[var(--border)] hover:bg-[var(--muted)]"
                  }`}
                >
                  {plan.id === "free" ? "Start Free" : "Create Free Account"}
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-700/20 bg-emerald-50/70 p-5 text-center dark:bg-emerald-950/30">
            <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
              Optional {SETUP_SERVICE.name}: {formatINR(SETUP_SERVICE.priceInr)}{" "}
              <span className="font-normal text-[var(--muted-foreground)]">
                ({SETUP_SERVICE.billingLabel})
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {SETUP_SERVICE.description}
            </p>
          </div>
        </section>

        {/* 7. FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <summary className="cursor-pointer text-sm font-bold sm:text-base">{item.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 8. Final CTA */}
        <section className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 px-6 py-14 text-center text-white sm:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Digital Menu, One Scan Away.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-100 sm:text-base">
              Create your free restaurant menu now and download a print-ready QR poster in minutes.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-7 py-3.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-300"
              >
                Create Free Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="rounded-xl border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View Demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
