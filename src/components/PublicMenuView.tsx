"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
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
import { LOCALE_LABELS, UI_STRINGS } from "@/lib/i18n";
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
    header: "from-[#242424] via-[#2e2119] to-[#c2410c]",
    pillActive: "bg-[#F97316] text-white border-[#F97316]",
    price: "text-[#242424] dark:text-orange-300",
  },
  spice: {
    header: "from-amber-950 via-orange-900 to-amber-800",
    pillActive: "bg-[#F97316] text-white border-[#F97316]",
    price: "text-[#242424] dark:text-amber-300",
  },
  classic: {
    header: "from-[#242424] via-stone-800 to-stone-900",
    pillActive: "bg-[#242424] text-white border-[#242424] dark:bg-[#F97316]",
    price: "text-[#242424] dark:text-stone-200",
  },
  minimal: {
    header: "from-stone-900 via-stone-800 to-[#c2410c]",
    pillActive: "bg-[#F97316] text-white border-[#F97316]",
    price: "text-[#242424] dark:text-orange-200",
  },
};

/**
 * Pure View-Only Digital QR Menu — QRMenu India (Scan. Explore. Discover.)
 * Zero cart, zero checkout, zero ordering buttons.
 */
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

  const safeTable = (initialTable || "").replace(/[^a-zA-Z0-9 -]/g, "").trim().slice(0, 10);
  const t = UI_STRINGS[locale];
  const theme = THEME_ACCENTS[restaurant.theme_key] || THEME_ACCENTS.emerald;

  useEffect(() => {
    if (embedded || initialLocale) return;
    try {
      const saved = window.localStorage.getItem("qrmenu-locale");
      if (saved === "en" || saved === "te" || saved === "hi") setLocale(saved);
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

  // Deferred non-blocking analytics beacon after paint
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
      if (tr.locale === locale) map.set(`${tr.entity_type}:${tr.entity_id}`, tr);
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

  const groupedCategories = useMemo(
    () =>
      activeCategories
        .map((cat) => ({
          category: cat,
          items: filteredItems.filter((item) => item.category_id === cat.id),
        }))
        .filter((group) => group.items.length > 0),
    [activeCategories, filteredItems]
  );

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
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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

  return (
    <div
      className={
        embedded
          ? "overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[#FFF9F2] shadow-2xl dark:bg-[var(--card)]"
          : "min-h-screen bg-[#FFF9F2] pb-24 dark:bg-[var(--background)]"
      }
    >
      {restaurant.is_demo && (
        <div className="bg-amber-50 px-4 py-1.5 text-center text-[11px] font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          {t.demoBanner}
        </div>
      )}

      {/* Luxury App Hero Header */}
      <div className={`relative bg-gradient-to-br ${theme.header} px-4 pt-5 pb-10 text-white sm:px-6`}>
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-orange-100 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              {safeTable ? `${t.table}: ${safeTable}` : t.openNow}
            </span>

            <div
              className="flex shrink-0 items-center gap-0.5 rounded-full bg-black/30 p-1 backdrop-blur"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="ml-1.5 hidden h-3.5 w-3.5 text-orange-200 sm:block" />
              {(["en", "te", "hi"] as SupportedLocale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLocale(code)}
                  aria-pressed={locale === code}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    locale === code
                      ? "bg-[#F97316] text-white shadow-sm"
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
                  <UtensilsCrossed className="h-7 w-7 text-orange-200" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                  {restInfo.name}
                </h1>
                {restaurant.cuisine && (
                  <p className="mt-0.5 text-xs font-medium text-orange-100/90">
                    {restaurant.cuisine}
                  </p>
                )}
              </div>
            </div>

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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-md transition hover:bg-green-700 active:scale-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto -mt-5 max-w-2xl rounded-t-[1.75rem] bg-[#FFF9F2] px-4 pt-4 dark:bg-[var(--background)] sm:px-6">
        {!embedded && (restaurant.address || restaurant.city || restaurant.opening_hours) && (
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--muted-foreground)]">
            {(restaurant.address || restaurant.city) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                {[restaurant.address, restaurant.city, restaurant.state].filter(Boolean).join(", ")}
              </span>
            )}
            {restaurant.opening_hours && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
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
              : "sticky top-0 z-20 -mx-4 border-b border-[var(--border)]/70 bg-[#FFF9F2]/90 px-4 pt-1 pb-2.5 backdrop-blur-md dark:bg-[var(--background)]/90 sm:-mx-6 sm:px-6"
          }
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-2xl border border-[var(--border)] bg-white py-2.5 pr-4 pl-10 text-sm shadow-xs outline-none focus:border-[#F97316] dark:bg-[var(--card)]"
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
                    ? "border-[#F97316] bg-[#FFF7ED] text-[#c2410c] shadow-xs dark:bg-orange-950/50 dark:text-orange-200"
                    : "border-[var(--border)] bg-white text-[var(--muted-foreground)] dark:bg-[var(--card)]"
                }`}
              >
                {chip.dot && <DietaryBadge type={chip.dot} />}
                {chip.label}
              </button>
            ))}
          </div>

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

        {/* Featured Horizontal Snap Strip */}
        {!search && filterChip === "all" && featuredItems.length > 0 && (
          <section className="mt-4" aria-label={t.featured}>
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#F97316]" />
              <h2 className="text-sm font-extrabold tracking-tight">{t.featured}</h2>
            </div>
            <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2">
              {featuredItems.map((item) => {
                const locItem = getLocalized("item", item.id, item.name, item.description);
                return (
                  <div
                    key={`feat-${item.id}`}
                    onClick={() => setSelectedDish(item)}
                    className="w-40 shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] dark:bg-[var(--card)]"
                  >
                    <div className="aspect-[4/3] w-full bg-[#FFF7ED] dark:bg-orange-950/30">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={locItem.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#F97316]/40">
                          <UtensilsCrossed className="h-7 w-7" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="flex items-center gap-1.5">
                        <DietaryBadge type={item.dietary_type} label={getDietLabel(item.dietary_type)} />
                        <span className="truncate text-xs font-bold">{locItem.name}</span>
                      </div>
                      <p className="mt-1 text-xs font-extrabold text-[#F97316]">
                        {formatINR(Number(item.price_inr))}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* View-Only Dish Cards */}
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

                  <div className="divide-y divide-[var(--border)]/70 rounded-2xl border border-[var(--border)] bg-white shadow-sm dark:bg-[var(--card)]">
                    {catItems.map((item) => {
                      const locItem = getLocalized("item", item.id, item.name, item.description);
                      const dietLabel = getDietLabel(item.dietary_type);

                      return (
                        <article
                          key={item.id}
                          onClick={() => setSelectedDish(item)}
                          className={`dish-card-cv flex cursor-pointer items-start justify-between gap-4 p-4 transition hover:bg-[#FFF9F2]/80 active:bg-[#FFF7ED] dark:hover:bg-orange-950/20 ${
                            !item.is_available ? "opacity-65" : ""
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <DietaryBadge type={item.dietary_type} label={dietLabel} />
                              {item.is_featured && item.is_available && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFF7ED] px-2 py-0.5 text-[10px] font-bold text-[#c2410c] dark:bg-orange-950 dark:text-orange-300">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  {t.featured}
                                </span>
                              )}
                              {!item.is_available && (
                                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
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

                          <div
                            className={`aspect-square w-[104px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border)]/60 bg-[#FFF7ED] shadow-sm dark:bg-orange-950/30 ${
                              !item.is_available ? "grayscale" : ""
                            }`}
                          >
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={locItem.name}
                                width={104}
                                height={104}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#F97316]/35">
                                <UtensilsCrossed className="h-8 w-8" />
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

        {!hideBranding && !embedded && (
          <div className="mt-10 border-t border-[var(--border)] pt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-4 py-1.5 text-xs font-bold text-[#c2410c] hover:bg-orange-100 dark:bg-orange-950 dark:text-orange-300"
            >
              {t.poweredBy} • Scan. Explore. Discover.
            </Link>
          </div>
        )}
      </div>

      {/* Floating MENU Quick-Jump Button */}
      {!embedded && activeCategories.length > 1 && (
        <button
          type="button"
          onClick={() => setMenuDrawerOpen(true)}
          aria-label="Open category menu"
          className="fixed right-4 bottom-5 z-30 inline-flex h-12 items-center gap-1.5 rounded-full bg-[#242424] px-4 text-xs font-extrabold tracking-wider text-white shadow-xl transition hover:bg-neutral-800 active:scale-95 dark:bg-[#F97316]"
        >
          <UtensilsCrossed className="h-3.5 w-3.5 text-[#F97316] dark:text-white" />
          MENU
        </button>
      )}

      {/* Category Quick-Jump Drawer */}
      {menuDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
          onClick={() => setMenuDrawerOpen(false)}
        >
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
                      className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold hover:text-[#F97316]"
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

      {/* Dish Detail Bottom Sheet (View-Only) */}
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
                    className="h-60 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 w-full items-center justify-center bg-[#FFF7ED] text-[#F97316]/40 dark:bg-orange-950/40">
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
                    <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold text-stone-700">
                      {t.unavailable}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-xl font-extrabold tracking-tight">{locDish.name}</h3>
                <p className="mt-1 text-lg font-extrabold text-[#F97316]">
                  {formatINR(Number(selectedDish.price_inr))}
                </p>

                {locDish.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {locDish.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
