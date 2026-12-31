import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicMenuView } from "@/components/PublicMenuView";
import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_RESTAURANT, DEMO_TRANSLATIONS } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Live Demo Menu",
  description: "Preview how a QRMenu India digital menu looks on mobile with English and Telugu support.",
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-4 py-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to QRMenu India
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
        >
          Create Your Free Menu
        </Link>
      </div>
      <PublicMenuView
        restaurant={DEMO_RESTAURANT}
        categories={DEMO_CATEGORIES}
        items={DEMO_ITEMS}
        translations={DEMO_TRANSLATIONS}
      />
    </div>
  );
}
