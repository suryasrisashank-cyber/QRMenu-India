import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicMenuView } from "@/components/PublicMenuView";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPublicMenuUrl, isSupabaseConfigured } from "@/lib/utils";
import type { MenuCategory, MenuItem, Restaurant, RestaurantTranslation } from "@/lib/types";
import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_RESTAURANT, DEMO_TRANSLATIONS } from "@/lib/demo-data";

export const revalidate = 60;

async function fetchPublicMenu(slug: string): Promise<{
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
  translations: RestaurantTranslation[];
  hideBranding: boolean;
} | null> {
  if (slug === "demo") {
    return {
      restaurant: DEMO_RESTAURANT,
      categories: DEMO_CATEGORIES,
      items: DEMO_ITEMS,
      translations: DEMO_TRANSLATIONS,
      hideBranding: false,
    };
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select(
      "id, owner_id, name, slug, logo_url, description, address, city, state, pin_code, phone, whatsapp_number, whatsapp_inquiry_enabled, cuisine, opening_hours, is_veg_only, has_veg_options, social_links, preferred_language, theme_key, is_published, is_suspended, is_demo, analytics_enabled, created_at, updated_at"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("is_suspended", false)
    .maybeSingle();

  if (!restaurant) return null;

  const [catRes, itemRes, trRes, brandingRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id, restaurant_id, name, description, sort_order, is_active, created_at, updated_at")
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select(
        "id, restaurant_id, category_id, name, description, price_inr, dietary_type, image_url, is_available, is_featured, sort_order, created_at, updated_at"
      )
      .eq("restaurant_id", restaurant.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("restaurant_translations")
      .select("id, restaurant_id, locale, entity_type, entity_id, name, description")
      .eq("restaurant_id", restaurant.id),
    supabase.rpc("is_custom_branding_enabled", { p_restaurant_id: restaurant.id }),
  ]);

  return {
    restaurant: restaurant as Restaurant,
    categories: (catRes.data || []) as MenuCategory[],
    items: (itemRes.data || []) as MenuItem[],
    translations: (trRes.data || []) as RestaurantTranslation[],
    hideBranding: Boolean(!brandingRes.error && brandingRes.data),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchPublicMenu(slug);

  if (!data) {
    return {
      title: "Menu Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { restaurant, items } = data;
  const shouldIndex =
    restaurant.is_published &&
    !restaurant.is_suspended &&
    !restaurant.is_demo &&
    items.length > 0;

  const description =
    restaurant.description ||
    `View the digital menu of ${restaurant.name}${restaurant.city ? ` in ${restaurant.city}` : ""} with live INR prices.`;

  return {
    title: `${restaurant.name} — Digital Menu`,
    description,
    alternates: {
      canonical: `/menu/${encodeURIComponent(restaurant.slug)}`,
    },
    robots: shouldIndex ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${restaurant.name} — Digital Menu`,
      description,
      url: getPublicMenuUrl(restaurant.slug),
      type: "website",
    },
  };
}

export default async function PublicMenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; table?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const data = await fetchPublicMenu(slug);

  if (!data) {
    notFound();
  }

  const { restaurant, categories, items, translations, hideBranding } = data;
  const initialLang =
    query.lang === "en" || query.lang === "te" || query.lang === "hi" ? query.lang : undefined;

  // Emit Restaurant JSON-LD ONLY for genuine, non-demo restaurants with real owner-supplied details
  const restaurantJsonLd =
    !restaurant.is_demo && items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: restaurant.name,
          url: getPublicMenuUrl(restaurant.slug),
          hasMenu: getPublicMenuUrl(restaurant.slug),
          ...(restaurant.cuisine ? { servesCuisine: restaurant.cuisine } : {}),
          ...(restaurant.phone ? { telephone: restaurant.phone } : {}),
          ...(restaurant.opening_hours ? { openingHours: restaurant.opening_hours } : {}),
          ...(restaurant.address || restaurant.city
            ? {
                address: {
                  "@type": "PostalAddress",
                  ...(restaurant.address ? { streetAddress: restaurant.address } : {}),
                  ...(restaurant.city ? { addressLocality: restaurant.city } : {}),
                  ...(restaurant.state ? { addressRegion: restaurant.state } : {}),
                  ...(restaurant.pin_code ? { postalCode: restaurant.pin_code } : {}),
                  addressCountry: "IN",
                },
              }
            : {}),
        }
      : null;

  return (
    <>
      {restaurantJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }}
        />
      )}
      <PublicMenuView
        restaurant={restaurant}
        categories={categories}
        items={items}
        translations={translations}
        hideBranding={hideBranding}
        initialLocale={initialLang}
        initialTable={query.table}
      />
    </>
  );
}
