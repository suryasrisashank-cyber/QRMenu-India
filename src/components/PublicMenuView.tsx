"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Globe,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Search,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type {
  MenuCategory,
  MenuItem,
  Restaurant,
  RestaurantTranslation,
  SupportedLocale,
} from "@/lib/types";
import { formatINR, getWhatsAppHref, sanitizePhone } from "@/lib/utils";
import {
  buildWhatsAppInquiryHref,
  LOCALE_LABELS,
  sanitizeTableNumber,
  UI_STRINGS,
} from "@/lib/i18n";
import { DietaryBadge } from "./DietaryBadge";

interface PublicMenuViewProps {
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
  translations?: RestaurantTranslation[];
  embedded?: boolean;
  hideBranding?: boolean;
  initialLocale?: SupportedLocale;
  initialTable?: string;
}

type FilterChip = "all" | "veg" | "non_veg" | "egg" | "available";

const THEME_ACCENTS: Record<
  Restaurant["theme_key"],
  { header: string; pillActive: string; price: string }
> = {
  emerald: {
    header: "from-[#242424] via-[#2b211a] to-[#c2410c]",
    pillActive: "bg-[#F97316] text-white border-[#F97316]",
    price: "text-[#242424] dark:text-orange-300",
  },
  spice: {
    header: "from-amber-950 via-orange-900 to-amber-800",
    pillActive: "bg-amber-800 text-white border-amber-800",
    price: "text-slate-900 dark:text-amber-300",
  },
  classic: {
    header: "from-slate-900 via-slate-800 to-emerald-950",
    pillActive: "bg-slate-900 text-white border-slate-900 dark:bg-emerald-700",
    price: "text-slate-900 dark:text-emerald-300",
  },
  minimal: {
    header: "from-teal-950 via-teal-900 to-emerald-900",
    pillActive: "bg-teal-800 text-white border-teal-800",
    price: "text-slate-900 dark:text-teal-300",
  },
};

export function PublicMenuView({
  restaurant,
  categories,
  items,
  translations = [],
  embedded = false,
  hideBranding = false,
  initialLocale,
  initialTable,
}: PublicMenuViewProps) {
  const [locale, setLocale] = useState<SupportedLocale>(
    initialLocale || restaurant.preferred_language || "en"
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [filterChip, setFilterChip] = useState<FilterChip>("all");
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);

  // Enable interactive cart for real orders (non-demo published restaurants) OR optional WhatsApp inquiry
  const orderingEnabled = !restaurant.is_demo && restaurant.is_published && !embedded;
  const inquiryEnabled = Boolean(
    orderingEnabled || (restaurant.whatsapp_inquiry_enabled && sanitizePhone(restaurant.whatsapp_number))
  );
  const [tray, setTray] = useState<Record<string, number>>({});
  const [tableNumber, setTableNumber] = useState<string>(() => sanitizeTableNumber(initialTable));
  const [isTakeaway, setIsTakeaway] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const handlePlaceOrder = async () => {
    if (!orderingEnabled || trayEntries.length === 0) return;
    setPlacingOrder(true);
    setOrderError("");
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_slug: restaurant.slug,
          table_number: isTakeaway ? "" : tableNumber,
          is_takeaway: isTakeaway,
          customer_name: customerName,
          customer_note: customerNote,
          payment_method: "pay_at_counter",
          idempotency_key: idempotencyKey,
          items: trayEntries.map((e) => ({ menu_item_id: e.id, quantity: e.qty })),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        order?: { order_code: string };
      };
      if (!res.ok || !json.order?.order_code) {
        setOrderError(json.error || "Could not place order. Please try again.");
        return;
      }
      setTray({});
      setTrayOpen(false);
      window.location.href = `/menu/${encodeURIComponent(restaurant.slug)}/order/${encodeURIComponent(json.order.order_code)}`;
    } catch {
      setOrderError("Network error. Please retry.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const t = UI_STRINGS[locale];
  const theme = THEME_ACCENTS[restaurant.theme_key] || THEME_ACCENTS.emerald;

  // Restore saved customer locale from localStorage when no ?lang= query override is given
  useEffect(() => {
    if (embedded || initialLocale) return;
    try {
      const saved = window.localStorage.getItem("qrmenu-locale");
      if (saved === "en" || saved === "te" || saved === "hi") {
        setLocale(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [embedded, initialLocale]);

  const handleSelectLocale = (code: SupportedLocale) => {
    setLocale(code);
    if (!embedded) {
      try {
        window.localStorage.setItem("qrmenu-locale", code);
      } catch {
        // Ignore storage errors
      }
    }
  };

  // Deferred non-blocking analytics beacon after paint (never delays TTFB)
  useEffect(() => {
    if (embedded || restaurant.is_demo || !restaurant.analytics_enabled) return;
    const key = `qrmenu-viewed-${restaurant.id}`;
    try {
      const last = window.sessionStorage.getItem(key);
      if (last && Date.now() - Number(last) < 30 * 60 * 1000) return;
      window.sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    const timer = window.setTimeout(() => {
      fetch("/api/analytics/view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurant.id,
          category_id: null,
          event_type: "menu_view",
        }),
      }).catch(() => {});
    }, 800);
    return () => window.clearTimeout(timer);
  }, [embedded, restaurant.id, restaurant.is_demo, restaurant.analytics_enabled]);

  const translationMap = useMemo(() => {
    const map = new Map<string, RestaurantTranslation>();
    for (const tr of translations) {
      if (tr.locale === locale) {
        map.set(`${tr.entity_type}:${tr.entity_id}`, tr);
      }
    }
    return map;
  }, [translations, locale]);

  const getLocalized = (
    type: "restaurant" | "category" | "item",
    id: string,
    fallbackName: string,
    fallbackDesc: string | null
  ) => {
    if (locale === "en") return { name: fallbackName, description: fallbackDesc };
    const found = translationMap.get(`${type}:${id}`);
    return {
      name: found?.name?.trim() || fallbackName,
      description: found?.description?.trim() || fallbackDesc,
    };
  };

  const activeCategories = useMemo(
    () => categories.filter((c) => c.is_active).sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  const featuredItems = useMemo(
    () =>
      items
        .filter((i) => i.is_featured && i.is_available)
        .sort((a, b) => a.sort_order - b.sort_order)
        .slice(0, 8),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (filterChip === "veg" && item.dietary_type !== "veg") return false;
        if (filterChip === "non_veg" && item.dietary_type !== "non_veg") return false;
        if (filterChip === "egg" && item.dietary_type !== "egg") return false;
        if (filterChip === "available" && !item.is_available) return false;
        if (!q) return true;
        const localized = getLocalized("item", item.id, item.name, item.description);
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q) ||
          localized.name.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.sort_order - b.sort_order);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, filterChip, search, locale, translationMap]);

  const groupedCategories = useMemo(() => {
    return activeCategories
      .map((cat) => ({
        category: cat,
        items: filteredItems.filter((item) => item.category_id === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeCategories, filteredItems]);

  // Highlight active category on scroll (non-embedded mode)
  useEffect(() => {
    if (embedded || typeof IntersectionObserver === "undefined") return;
    const sections = activeCategories
      .map((c) => document.getElementById(`section-cat-${c.id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveCategory(visible.target.id.replace("section-cat-", ""));
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.05 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [embedded, activeCategories, groupedCategories.length]);

  const jumpToCategory = (catId: string) => {
    setActiveCategory(catId);
    setMenuDrawerOpen(false);
    if (catId === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(`section-cat-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const adjustTrayQty = (item: MenuItem, delta: number) => {
    if (!inquiryEnabled || !item.is_available) return;
    setTray((prev) => {
      const nextQty = Math.max(0, (prev[item.id] || 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: Math.min(nextQty, 20) };
    });
  };

  const trayEntries = useMemo(() => {
    return Object.entries(tray)
      .map(([id, qty]) => {
        const item = items.find((i) => i.id === id && i.is_available);
        if (!item || qty <= 0) return null;
        const localized = getLocalized("item", item.id, item.name, item.description);
        return {
          id: item.id,
          name: localized.name,
          qty,
          priceInr: Number(item.price_inr),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tray, items, locale, translationMap]);

  const totalTrayCount = trayEntries.reduce((s, e) => s + e.qty, 0);
  const totalTrayInr = trayEntries.reduce((s, e) => s + e.qty * e.priceInr, 0);

  const inquiryHref = inquiryEnabled
    ? buildWhatsAppInquiryHref({
        phone: restaurant.whatsapp_number,
        restaurantName: restaurant.name,
        locale,
        tableNumber,
        isTakeaway,
        items: trayEntries,
      })
    : null;

  const restInfo = getLocalized(
    "restaurant",
    restaurant.id,
    restaurant.name,
    restaurant.description
  );
  const waHref = getWhatsAppHref(restaurant.whatsapp_number, restaurant.name);
  const cleanPhone = sanitizePhone(restaurant.phone);

  const filterChips: Array<{ id: FilterChip; label: string; dot?: "veg" | "non_veg" | "egg" }> = [
    { id: "all", label: t.allCategories },
    { id: "veg", label: t.vegOnly, dot: "veg" },
    ...(restaurant.is_veg_only
      ? []
      : ([
          { id: "non_veg", label: t.nonVegOnly, dot: "non_veg" },
          { id: "egg", label: t.eggOnly, dot: "egg" },
        ] as Array<{ id: FilterChip; label: string; dot?: "veg" | "non_veg" | "egg" }>)),
    { id: "available", label: t.availableOnly },
  ];

  const getDietLabel = (diet: MenuItem["dietary_type"]) =>
    diet === "veg" ? t.vegLabel : diet === "non_veg" ? t.nonVegLabel : t.eggLabel;

  const renderActionControl = (item: MenuItem, localizedName: string) => {
    if (!inquiryEnabled || !item.is_available) return null;
    const qty = tray[item.id] || 0;
    if (qty === 0) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            adjustTrayQty(item, 1);
          }}
          aria-label={`${t.add} ${localizedName}`}
          className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-emerald-600/80 bg-white px-4 py-1 text-xs font-extrabold tracking-wide text-emerald-800 shadow-md transition active:scale-95 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-200"
        >
          {t.add}
        </button>
      );
    }
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="inline-flex min-h-[34px] items-center gap-2.5 rounded-xl bg-[#064E3B] px-2.5 py-1 text-xs font-extrabold text-white shadow-md"
      >
        <button
          type="button"
          onClick={() => adjustTrayQty(item, -1)}
          aria-label={`Remove one ${localizedName}`}
          className="p-0.5 active:scale-90"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[14px] text-center">{qty}</span>
        <button
          type="button"
          onClick={() => adjustTrayQty(item, 1)}
          aria-label={`Add one more ${localizedName}`}
          className="p-0.5 active:scale-90"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div
      className={
        embedded
          ? "overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[#F8F9F8] shadow-2xl dark:bg-[var(--card)]"
          : `min-h-screen bg-[#F8F9F8] dark:bg-[var(--background)] ${totalTrayCount > 0 ? "pb-32" : "pb-24"}`
      }
    >
      {restaurant.is_demo && (
        <div className="bg-amber-50 px-4 py-1.5 text-center text-[11px] font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          {t.demoBanner}
        </div>
      )}

      {/* App-Style Hero Header Banner */}
      <div className={`relative bg-gradient-to-br ${theme.header} px-4 pt-5 pb-10 text-white sm:px-6`}>
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {t.openNow}
            </span>

            {/* Sleek EN | తెలుగు | हिंदी pill switcher */}
            <div
              className="flex shrink-0 items-center gap-0.5 rounded-full bg-black/25 p-1 backdrop-blur"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="ml-1.5 hidden h-3.5 w-3.5 text-emerald-200 sm:block" />
              {(["en", "te", "hi"] as SupportedLocale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLocale(code)}
                  aria-pressed={locale === code}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    locale === code
                      ? "bg-white text-emerald-950 shadow-sm"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  {LOCALE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3.5">
              {restaurant.logo_url ? (
                <img
                  src={restaurant.logo_url}
                  alt={`${restaurant.name} logo`}
                  width={60}
                  height={60}
                  fetchPriority="high"
                  decoding="async"
                  className="h-15 w-15 shrink-0 rounded-2xl border-2 border-white/30 bg-white object-cover shadow-lg"
                />
              ) : (
                <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur">
                  <UtensilsCrossed className="h-7 w-7 text-emerald-200" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                  {restInfo.name}
                </h1>
                {restaurant.cuisine && (
                  <p className="mt-0.5 text-xs font-medium text-emerald-100/90">
                    {restaurant.cuisine}
                  </p>
                )}
                {tableNumber && !isTakeaway && inquiryEnabled && (
                  <span className="mt-1 inline-flex items-center rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                    {t.table}: {tableNumber}
                  </span>
                )}
              </div>
            </div>

            {/* Compact Circular Call & WhatsApp Buttons */}
            {(waHref || cleanPhone) && (
              <div className="flex shrink-0 items-center gap-2">
                {cleanPhone && (
                  <a
                    href={`tel:${cleanPhone}`}
                    aria-label={t.callNow}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 active:scale-95"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.whatsapp}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-emerald-950 shadow-md transition hover:bg-emerald-300 active:scale-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main App Card Container */}
      <div className="relative z-10 mx-auto -mt-5 max-w-2xl rounded-t-[1.75rem] bg-[#F8F9F8] px-4 pt-4 dark:bg-[var(--background)] sm:px-6">
        {/* Restaurant info strip */}
        {!embedded && (restaurant.address || restaurant.city || restaurant.opening_hours) && (
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--muted-foreground)]">
            {(restaurant.address || restaurant.city) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                {[restaurant.address, restaurant.city, restaurant.state].filter(Boolean).join(", ")}
              </span>
            )}
            {restaurant.opening_hours && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                {restaurant.opening_hours}
              </span>
            )}
          </div>
        )}

        {/* Sticky Frosted Search & Filter Bar */}
        <div
          className={
            embedded
              ? "pb-2"
              : "sticky top-0 z-20 -mx-4 border-b border-[var(--border)]/70 bg-[#F8F9F8]/90 px-4 pt-1 pb-2.5 backdrop-blur-md dark:bg-[var(--background)]/90 sm:-mx-6 sm:px-6"
          }
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-2xl border border-[var(--border)] bg-white py-2.5 pr-4 pl-10 text-sm shadow-xs outline-none focus:border-emerald-700 dark:bg-[var(--card)]"
            />
          </div>

          <div
            className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-0.5"
            role="group"
            aria-label="Filter menu items"
          >
            {filterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilterChip(chip.id)}
                aria-pressed={filterChip === chip.id}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition active:scale-95 ${
                  filterChip === chip.id
                    ? "border-emerald-700 bg-emerald-50 text-emerald-900 shadow-xs dark:bg-emerald-950 dark:text-emerald-200"
                    : "border-[var(--border)] bg-white text-[var(--muted-foreground)] dark:bg-[var(--card)]"
                }`}
              >
                {chip.dot && <DietaryBadge type={chip.dot} />}
                {chip.label}
              </button>
            ))}
          </div>

          {/* Horizontal Category Jump Pills with Counts */}
          <div
            className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5"
            role="tablist"
            aria-label="Menu categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => jumpToCategory("all")}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                activeCategory === "all"
                  ? theme.pillActive
                  : "border-[var(--border)] bg-white text-[var(--muted-foreground)] dark:bg-[var(--card)]"
              }`}
            >
              {t.allCategories} ({filteredItems.length})
            </button>
            {activeCategories.map((cat) => {
              const locCat = getLocalized("category", cat.id, cat.name, cat.description);
              const count = items.filter((i) => i.category_id === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  onClick={() => jumpToCategory(cat.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    activeCategory === cat.id
                      ? theme.pillActive
                      : "border-[var(--border)] bg-white text-[var(--muted-foreground)] dark:bg-[var(--card)]"
                  }`}
                >
                  {locCat.name} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured / Bestsellers Horizontal Snap Strip (only when real featured items exist) */}
        {!search && filterChip === "all" && featuredItems.length > 0 && (
          <section className="mt-4" aria-label={t.featured}>
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-extrabold tracking-tight">{t.featured}</h2>
            </div>
            <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2">
              {featuredItems.map((item) => {
                const locItem = getLocalized("item", item.id, item.name, item.description);
                return (
                  <div
                    key={`feat-${item.id}`}
                    onClick={() => setSelectedDish(item)}
                    className="w-40 shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs transition active:scale-[0.98] dark:bg-[var(--card)]"
                  >
                    <div className="aspect-[4/3] w-full bg-emerald-50 dark:bg-emerald-950/50">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={locItem.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-emerald-700/40">
                          <UtensilsCrossed className="h-7 w-7" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="flex items-center gap-1.5">
                        <DietaryBadge type={item.dietary_type} label={getDietLabel(item.dietary_type)} />
                        <span className="truncate text-xs font-bold">{locItem.name}</span>
                      </div>
                      <p className="mt-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                        {formatINR(Number(item.price_inr))}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Menu Sections — Classic Indian Food App Row Layout */}
        <div
          className={`mt-4 space-y-6 ${embedded ? "max-h-[400px] overflow-y-auto pb-5 pr-1" : ""}`}
        >
          {groupedCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white py-12 text-center dark:bg-[var(--card)]">
              <UtensilsCrossed className="mx-auto h-8 w-8 text-[var(--muted-foreground)]/50" />
              <p className="mt-3 text-sm font-medium text-[var(--muted-foreground)]">
                {t.noItemsFound}
              </p>
            </div>
          ) : (
            groupedCategories.map(({ category, items: catItems }) => {
              const locCat = getLocalized("category", category.id, category.name, category.description);
              return (
                <section
                  key={category.id}
                  id={`section-cat-${category.id}`}
                  aria-labelledby={`cat-${category.id}`}
                  className="scroll-mt-36"
                >
                  <div className="mb-3 flex items-baseline justify-between border-b border-[var(--border)] pb-1.5">
                    <h2 id={`cat-${category.id}`} className="text-base font-extrabold tracking-tight sm:text-lg">
                      {locCat.name}
                    </h2>
                    <span className="text-xs font-medium text-[var(--muted-foreground)]">
                      {catItems.length}
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--border)]/70 rounded-2xl border border-[var(--border)] bg-white shadow-xs dark:bg-[var(--card)]">
                    {catItems.map((item) => {
                      const locItem = getLocalized("item", item.id, item.name, item.description);
                      const dietLabel = getDietLabel(item.dietary_type);

                      return (
                        <article
                          key={item.id}
                          onClick={() => setSelectedDish(item)}
                          className={`dish-card-cv flex cursor-pointer items-start justify-between gap-4 p-4 transition active:bg-slate-50/70 dark:active:bg-emerald-950/30 ${
                            !item.is_available ? "opacity-65" : ""
                          }`}
                        >
                          {/* Left Column (~65%) */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <DietaryBadge type={item.dietary_type} label={dietLabel} />
                              {item.is_featured && item.is_available && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  {t.featured}
                                </span>
                              )}
                              {!item.is_available && (
                                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                  {t.unavailable}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1.5 text-[15px] font-extrabold leading-snug tracking-tight sm:text-base">
                              {locItem.name}
                            </h3>

                            <p className={`mt-1 text-sm font-extrabold ${theme.price}`}>
                              {formatINR(Number(item.price_inr))}
                            </p>

                            {locItem.description && (
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                                {locItem.description}
                              </p>
                            )}
                          </div>

                          {/* Right Column (~35%): Appetizing Thumbnail + Overlapping Action */}
                          <div className="relative flex w-[108px] shrink-0 flex-col items-center pb-3">
                            <div
                              className={`aspect-square w-[108px] overflow-hidden rounded-2xl border border-[var(--border)]/60 bg-emerald-50/70 shadow-sm dark:bg-emerald-950/40 ${
                                !item.is_available ? "grayscale" : ""
                              }`}
                            >
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={locItem.name}
                                  width={108}
                                  height={108}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-emerald-800/30 dark:text-emerald-300/30">
                                  <UtensilsCrossed className="h-8 w-8" />
                                </div>
                              )}
                            </div>

                            {inquiryEnabled && item.is_available && (
                              <div className="absolute right-0 bottom-0 left-0 flex justify-center">
                                {renderActionControl(item, locItem.name)}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>

        {/* Minimal Footer */}
        {!hideBranding && !embedded && (
          <div className="mt-10 border-t border-[var(--border)] pt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
            >
              {t.poweredBy}
            </Link>
          </div>
        )}
      </div>

      {/* Floating MENU Quick-Jump Button (Bottom-Right) */}
      {!embedded && activeCategories.length > 1 && (
        <button
          type="button"
          onClick={() => setMenuDrawerOpen(true)}
          aria-label="Open category menu"
          className={`fixed right-4 z-30 inline-flex h-12 items-center gap-1.5 rounded-full bg-slate-900 px-4 text-xs font-extrabold tracking-wider text-white shadow-xl transition hover:bg-slate-800 active:scale-95 dark:bg-emerald-700 ${
            inquiryEnabled && totalTrayCount > 0 ? "bottom-24" : "bottom-5"
          }`}
        >
          <UtensilsCrossed className="h-3.5 w-3.5" />
          MENU
        </button>
      )}

      {/* Category Quick-Jump Bottom Sheet Drawer */}
      {menuDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]" onClick={() => setMenuDrawerOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet-up max-h-[70vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-[var(--card)]"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-extrabold">Browse Menu</h3>
              <button
                type="button"
                onClick={() => setMenuDrawerOpen(false)}
                aria-label="Close category menu"
                className="rounded-full p-1.5 hover:bg-[var(--muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="divide-y divide-[var(--border)]">
              {activeCategories.map((cat) => {
                const locCat = getLocalized("category", cat.id, cat.name, cat.description);
                const count = items.filter((i) => i.category_id === cat.id).length;
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat.id)}
                      className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold hover:text-emerald-800"
                    >
                      <span>{locCat.name}</span>
                      <span className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--muted-foreground)]">
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Dish Detail Bottom Sheet */}
      {selectedDish && !embedded && (() => {
        const locDish = getLocalized(
          "item",
          selectedDish.id,
          selectedDish.name,
          selectedDish.description
        );
        return (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px]"
            onClick={() => setSelectedDish(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-sheet-up max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-[var(--card)]"
            >
              <div className="relative">
                {selectedDish.image_url ? (
                  <img
                    src={selectedDish.image_url}
                    alt={locDish.name}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 w-full items-center justify-center bg-emerald-50 text-emerald-700/40 dark:bg-emerald-950/50">
                    <UtensilsCrossed className="h-12 w-12" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedDish(null)}
                  aria-label="Close dish details"
                  className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white backdrop-blur hover:bg-black/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2">
                  <DietaryBadge
                    type={selectedDish.dietary_type}
                    showLabel
                    label={getDietLabel(selectedDish.dietary_type)}
                  />
                  {!selectedDish.is_available && (
                    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {t.unavailable}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-xl font-extrabold tracking-tight">{locDish.name}</h3>
                <p className={`mt-1 text-lg font-extrabold ${theme.price}`}>
                  {formatINR(Number(selectedDish.price_inr))}
                </p>

                {locDish.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {locDish.description}
                  </p>
                )}

                {inquiryEnabled && selectedDish.is_available && (
                  <div className="mt-5 flex justify-end">
                    {renderActionControl(selectedDish, locDish.name)}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating WhatsApp Table Inquiry Bar */}
      {inquiryEnabled && totalTrayCount > 0 && !embedded && (
        <div className="fixed right-0 bottom-0 left-0 z-40 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-2xl">
            {trayOpen && (
              <div className="animate-sheet-up mb-2 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-2xl dark:bg-[var(--card)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold">{t.viewInquiry}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTray({});
                        setTrayOpen(false);
                      }}
                      className="text-xs font-semibold text-red-700 hover:underline dark:text-red-400"
                    >
                      {t.clearTray}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrayOpen(false)}
                      aria-label="Close inquiry drawer"
                      className="rounded-lg p-1 hover:bg-[var(--muted)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <ul className="mt-2 divide-y divide-[var(--border)] text-xs">
                  {trayEntries.map((entry) => (
                    <li key={entry.id} className="flex items-center justify-between py-2">
                      <span>
                        {entry.name} × <strong>{entry.qty}</strong>
                      </span>
                      <span className="font-bold">{formatINR(entry.qty * entry.priceInr)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={isTakeaway}
                      onChange={(e) => setIsTakeaway(e.target.checked)}
                      className="h-4 w-4 accent-emerald-700"
                    />
                    {t.takeaway}
                  </label>
                  {!isTakeaway && (
                    <input
                      type="text"
                      maxLength={10}
                      value={tableNumber}
                      onChange={(e) => setTableNumber(sanitizeTableNumber(e.target.value))}
                      placeholder={`${t.table} # (e.g. 5)`}
                      aria-label={t.table}
                      className="w-36 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
                    />
                  )}
                </div>
                {orderingEnabled && (
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
                    />
                    <input
                      type="text"
                      maxLength={300}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Cooking note (e.g. less spicy)"
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs outline-none focus:border-[#F97316]"
                    />
                  </div>
                )}
                {orderError && (
                  <p className="mt-2 text-xs font-semibold text-red-700">{orderError}</p>
                )}
                <p className="mt-2 text-[11px] text-[var(--muted-foreground)]">
                  {t.inquiryDisclaimer}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#242424] px-4 py-3 text-white shadow-2xl">
              <button
                type="button"
                onClick={() => setTrayOpen((o) => !o)}
                className="text-left"
              >
                <p className="text-[11px] font-medium text-orange-200">
                  {totalTrayCount} {t.itemsSelected} • {t.viewInquiry}
                </p>
                <p className="text-base font-extrabold">{formatINR(totalTrayInr)}</p>
              </button>
              <div className="flex items-center gap-2">
                {orderingEnabled && (
                  <button
                    type="button"
                    disabled={placingOrder}
                    onClick={handlePlaceOrder}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-orange-600 active:scale-95 disabled:opacity-60"
                  >
                    {placingOrder ? "Placing..." : "Place Order"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {!orderingEnabled && inquiryHref && (
                  <a
                    href={inquiryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-green-700 active:scale-95"
                  >
                    {t.sendOnWhatsapp}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
