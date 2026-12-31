import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface SeoLandingProps {
  badge: string;
  title: string;
  subtitle: string;
  benefits: Array<{ title: string; description: string }>;
  faqs: Array<{ q: string; a: string }>;
}

export function SeoLandingTemplate({ badge, title, subtitle, benefits, faqs }: SeoLandingProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="bg-gradient-to-b from-emerald-50/80 to-transparent px-4 py-16 sm:px-6 dark:from-emerald-950/30">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              {badge}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--muted-foreground)] sm:text-lg">
              {subtitle}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                Create Free Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-3 text-sm font-semibold hover:bg-[var(--muted)]"
              >
                View Demo Menu
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="grid gap-5 md:grid-cols-2">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="mt-3 text-lg font-bold">{b.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {b.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold">Frequently Asked Questions</h2>
          <div className="mt-6 space-y-3">
            {faqs.map((item) => (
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
      </main>
      <Footer />
    </div>
  );
}
