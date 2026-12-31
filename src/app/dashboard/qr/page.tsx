import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { getPublicMenuUrl } from "@/lib/utils";
import { QrCodePreview } from "@/components/QrCodePreview";

export default async function DashboardQrPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white"
        >
          Create Restaurant Profile
        </Link>
      </div>
    );
  }

  const menuUrl = getPublicMenuUrl(restaurant.slug);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">QR Codes &amp; Table Poster</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Your QR code is permanent. Updating prices, dishes, or photos never breaks printed posters.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <QrCodePreview
            menuUrl={menuUrl}
            slug={restaurant.slug}
            restaurantName={restaurant.name}
            city={restaurant.city}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="text-base font-bold">Instructions for Placing QR Codes on Tables</h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                Download the <strong>PDF Poster</strong> and print it on A4 or A5 card stock at 100% scale.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                Laminate the printed sheet or slide it into an acrylic table tent to protect against water and oil.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                Place one near the billing counter and one on each dining table where lighting is bright.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                Always test-scan the printed poster with both Android (Google Lens) and iPhone cameras before laminating all copies.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-700/20 bg-emerald-50/70 p-5 text-sm dark:bg-emerald-950/30">
            <p className="font-bold text-emerald-950 dark:text-emerald-200">
              Which format should I download?
            </p>
            <ul className="mt-2 space-y-1 text-xs text-[var(--muted-foreground)]">
              <li><strong>PNG:</strong> Best for WhatsApp sharing, Instagram, and quick stickers.</li>
              <li><strong>SVG:</strong> Best for graphic designers making large flex banners or acrylic boards.</li>
              <li><strong>PDF Poster:</strong> Ready-to-print A4 poster with your restaurant name and scan instructions.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
