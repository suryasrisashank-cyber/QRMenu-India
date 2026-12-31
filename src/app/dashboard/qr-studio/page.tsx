import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { getPublicMenuUrl } from "@/lib/utils";
import { QrStudioClient } from "./QrStudioClient";

export const dynamic = "force-dynamic";

export default async function QrStudioPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Create your restaurant profile first to design branded QR codes.
        </p>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white"
        >
          Create Restaurant Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">QR Code Studio</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Customize colors, shapes, templates, and center logo for your permanent restaurant QR
          code. Always test-scan before printing at scale.
        </p>
      </div>

      <QrStudioClient
        restaurantName={restaurant.name}
        slug={restaurant.slug}
        baseMenuUrl={getPublicMenuUrl(restaurant.slug)}
        initialLogoUrl={restaurant.logo_url}
        city={restaurant.city}
      />
    </div>
  );
}
