import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const appUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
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
          "/menu/",
        ],
        disallow: ["/dashboard", "/admin", "/api/", "/auth/", "/demo", "/reset-password"],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
