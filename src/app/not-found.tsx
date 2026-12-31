import Link from "next/link";
import { QrCode } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
        <QrCode className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
        The menu or page you are looking for does not exist or has been unpublished by the restaurant owner.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Back to Home
        </Link>
        <Link
          href="/demo"
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--muted)]"
        >
          View Demo Menu
        </Link>
      </div>
    </div>
  );
}
