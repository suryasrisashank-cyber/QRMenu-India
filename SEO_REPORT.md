# SEO Report — QRMenu India

Last updated: 2026-12-30 (Upgrade Pack v1.2)

| Route / Feature | Status | Notes |
| --- | --- | --- |
| `/` Homepage + Organization JSON-LD | **PASS** | HTTP 200 verified |
| `/menu/[slug]` SSR + canonical | **PASS** | Canonical stays `/menu/[slug]` even with `?lang=` or `?table=` params so Google does not treat variants as duplicate pages |
| `Noto Sans Telugu` & `Noto Sans Devanagari` | **PASS** | Loaded via `next/font/google` with `display: "swap"` |
| `/demo` | **PASS** | `noindex, nofollow` |
| `/robots.txt` & `/sitemap.xml` | **PASS** | Excludes `/dashboard`, `/admin`, `/api/`, `/auth/`, `/demo`, drafts, and suspended menus |
| Google Search Console submission | **NOT VERIFIED** | Requires live deployed URL |
