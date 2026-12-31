"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  CreditCard,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  QrCode,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Upload,
  UtensilsCrossed,
  X,
  Zap,
} from "lucide-react";
import { Logo } from "./Logo";
import { useTheme } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

interface DashboardShellProps {
  children: React.ReactNode;
  email: string;
  isAdmin?: boolean;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/menu", label: "Menu Management", icon: UtensilsCrossed },
  { href: "/dashboard/quick-stock", label: "Quick Stock", icon: Zap },
  { href: "/dashboard/translations", label: "Translations", icon: Languages },
  { href: "/dashboard/import", label: "Bulk Import", icon: Upload },
  { href: "/dashboard/qr-studio", label: "QR Code Studio", icon: Sparkles },
  { href: "/dashboard/tables", label: "Tables & QR Codes", icon: QrCode },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Restaurant Profile", icon: Settings },
  { href: "/dashboard/billing", label: "Plan & Usage", icon: CreditCard },
];

export function DashboardShell({ children, email, isAdmin = false }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Fall through to client signOut
    }
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4">
        <Logo href="/dashboard" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-[#F97316] text-white shadow-xs"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}

        {isAdmin && (
          <div className="mt-4 space-y-1">
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl border border-amber-500/30 px-3 py-2.5 text-sm font-semibold transition ${
                pathname === "/admin"
                  ? "bg-amber-600 text-white"
                  : "text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              Admin Panel
            </Link>
            <Link
              href="/admin/payments"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl border border-amber-500/20 px-3 py-2 text-xs font-semibold transition ${
                pathname.startsWith("/admin/payments")
                  ? "bg-amber-600 text-white"
                  : "text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0" />
              UPI Verification
            </Link>
          </div>
        )}
      </nav>

      <div className="border-t border-[var(--border)] p-3">
        <p className="truncate px-3 pb-2 text-xs text-[var(--muted-foreground)]">{email}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] hover:bg-[var(--muted)]"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--card)] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 bg-[var(--card)] shadow-xl">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--card)]/90 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo href="/dashboard" compact />
          <div className="w-9" />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
