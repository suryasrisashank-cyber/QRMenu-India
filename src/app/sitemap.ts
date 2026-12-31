import type { MetadataRoute } from "next";
import { getAppUrl, isSupabaseConfigured } from "@/lib/utils";
import { BLOG_POSTS } from "@/lib/blog-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = getAppUrl();
  const staticRoutes = [
    "",
    "/features",
    "/pricing",
    "/how-it-works",
    "/qr-menu-maker",
    "/digital-menu-for-restaurants",
    "/qr-menu-for-cafes",
    "/restaurant-menu-maker",
    "/blog",
    "/privacy",
    "/terms",
    "/contact",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${appUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  for (const post of BLOG_POSTS) {
    entries.push({
      url: `${appUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  // Only include genuine, published, non-suspended, non-demo restaurants
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data: restaurants } = await supabase
        .from("restaurants")
        .select("slug, updated_at")
        .eq("is_published", true)
        .eq("is_suspended", false)
        .eq("is_demo", false)
        .limit(500);

      if (restaurants) {
        for (const r of restaurants) {
          entries.push({
            url: `${appUrl}/menu/${encodeURIComponent(r.slug)}`,
            lastModified: r.updated_at ? new Date(r.updated_at) : new Date(),
            changeFrequency: "weekly",
            priority: 0.9,
          });
        }
      }
    } catch {
      // Gracefully return static + blog sitemap if database is unreachable
    }
  }

  return entries;
}
