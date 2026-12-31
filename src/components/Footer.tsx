import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Your Digital Menu, One Scan Away. Built for Indian restaurants, tiffin centres, cafes,
              bakeries, tea shops, and juice centres.
            </p>
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">
              Serving Andhra Pradesh, Telangana &amp; across India.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Product</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--muted-foreground)]">
              <li>
                <Link href="/features" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Live Demo Menu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Solutions</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--muted-foreground)]">
              <li>
                <Link href="/qr-menu-maker" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  QR Menu Maker
                </Link>
              </li>
              <li>
                <Link
                  href="/digital-menu-for-restaurants"
                  className="hover:text-emerald-700 dark:hover:text-emerald-300"
                >
                  Digital Menu for Restaurants
                </Link>
              </li>
              <li>
                <Link href="/qr-menu-for-cafes" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  QR Menu for Cafes
                </Link>
              </li>
              <li>
                <Link
                  href="/restaurant-menu-maker"
                  className="hover:text-emerald-700 dark:hover:text-emerald-300"
                >
                  Restaurant Menu Maker
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Resources</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--muted-foreground)]">
              <li>
                <Link href="/blog" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Blog (English &amp; Telugu)
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Owner Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-700 dark:hover:text-emerald-300">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)] sm:flex-row">
          <p>© {new Date().getFullYear()} QRMenu India. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-emerald-700 dark:hover:text-emerald-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-emerald-700 dark:hover:text-emerald-300">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-emerald-700 dark:hover:text-emerald-300">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
