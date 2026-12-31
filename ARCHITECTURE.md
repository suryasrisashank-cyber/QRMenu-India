# Architecture — QRMenu India

## High-Level Overview

```
Customer Mobile Browser ──► Cloudflare Workers (OpenNext / Next.js 15 App Router)
                                │
                                ├── Public SSR Pages (/menu/[slug], SEO pages, /blog)
                                ├── Auth & Dashboard (/login, /dashboard/*, /admin/*)
                                ├── Route Handlers (/api/qr, /api/analytics, /api/upload, /api/health, /api/webhooks/razorpay)
                                │
                                ▼
                     Supabase (Free Tier)
                     ├── PostgreSQL + Row Level Security (RLS)
                     ├── Supabase Auth (email/password + PKCE callback)
                     └── Supabase Storage (menu-assets bucket with RLS)
```

## Key Architectural Decisions

1. **Zero-budget deployment**: Designed to run on Cloudflare Workers free tier (via `@opennextjs/cloudflare`) + Supabase free tier. No paid AI APIs, no paid image CDN, and works on `*.workers.dev` without a custom domain.
2. **Server-rendered public menus**: `/menu/[slug]` uses Server Components so search engines index actual restaurant name, cuisine, categories, and food items in INR.
3. **Permanent QR URLs**: QR codes always encode `${NEXT_PUBLIC_APP_URL}/menu/${slug}`. Changing menu items, prices, or photos never alters the QR URL.
4. **Server-side authorization**: Every private route and API handler calls `supabase.auth.getUser()` on the server and relies on PostgreSQL RLS policies. Client-provided `owner_id` or `isAdmin` values are never trusted.
5. **Multilingual design (`en`, `te`, `hi`)**: UI strings live in `src/lib/i18n.ts`. Restaurant-specific translations (name, description, category names, item names/descriptions) are stored in `restaurant_translations` so English, Telugu, and future Hindi content work cleanly without schema changes.
6. **Privacy-conscious analytics**: `menu_analytics` stores only aggregate daily counters per `(restaurant_id, event_date, category_id)` — zero IP addresses, zero customer identifiers, zero geolocation. Simple duplicate refreshes are throttled client/cookie-side with a short TTL window.
7. **Subscription-ready monetization**: Plan limits (`free`, `starter`, `pro`) are enforced server-side. Payments default to manual UPI verification outside the app; `RAZORPAY_ENABLED=false` gates a future verified-webhook implementation (`/api/webhooks/razorpay`).

## Database Tables

| Table | Purpose | RLS |
| --- | --- | --- |
| `profiles` | Extended user profile + server-managed `role` (`owner` / `admin`) + `is_suspended` | Owner reads/updates own non-privileged fields; admin reads/updates all |
| `restaurants` | Core restaurant record with unique `slug`, publish status, branding, contact, language | Public reads published & non-suspended; owner CRUD own; admin reads/updates all |
| `menu_categories` | Menu sections with `sort_order` | Public reads published restaurant categories; owner CRUD own |
| `menu_items` | Food items with INR `price_paise` (or numeric INR), dietary type (`veg`/`non_veg`/`egg`), availability, image | Public reads published restaurant items; owner CRUD own |
| `restaurant_translations` | Localized fields for `te`, `hi`, etc. | Public reads for published restaurants; owner CRUD own |
| `menu_analytics` | Daily aggregate view counts per restaurant & optional category | Public cannot read; owner reads own; increment via guarded RPC |
| `subscriptions` | Active plan (`free`/`starter`/`pro`), status, expiry | Owner reads own; only admin/service-role writes |
| `payment_records` | Manual UPI & future Razorpay transaction ledger with idempotency key | Owner reads own; only admin/service-role writes |

## Route Map

- `/` — Marketing homepage with interactive QR menu demo
- `/features`, `/pricing`, `/how-it-works` — Product pages
- `/qr-menu-maker`, `/digital-menu-for-restaurants`, `/qr-menu-for-cafes`, `/restaurant-menu-maker` — SEO landing pages
- `/blog`, `/blog/[slug]` — Original English & Telugu articles
- `/menu/[slug]` — Permanent public digital menu (SSR)
- `/demo` — Clearly marked demonstration menu (noindex)
- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` — Auth flows
- `/dashboard` — Overview, metrics, public URL, quick QR download
- `/dashboard/settings` — Restaurant profile & settings
- `/dashboard/menu` — Categories & items CRUD, reorder, availability, photo upload
- `/dashboard/qr` — QR preview, PNG, SVG, and printable PDF poster
- `/dashboard/analytics` — Daily/weekly/monthly view summaries & top categories
- `/dashboard/billing` — Plan limits, usage counters, manual UPI upgrade info
- `/admin` — Protected admin console (server-verified `role = 'admin'`)
- `/sitemap.xml`, `/robots.txt` — Dynamic SEO discovery files
- `/api/health` — System health check
- `/api/qr/[slug]` — QR PNG / SVG / PDF poster generator
- `/api/analytics/view` — Privacy-conscious rate-limited view tracker
- `/api/upload` — Authenticated, validated image upload to Supabase Storage
- `/api/webhooks/razorpay` — Disabled-by-default webhook endpoint with HMAC signature verification scaffold

## Caching Strategy

- **Private routes** (`/dashboard/**`, `/admin/**`, `/api/upload`): `Cache-Control: no-store, private`.
- **Public menu pages** (`/menu/[slug]`): `revalidate = 60` (and `revalidatePath` on owner updates) so menus load fast on mobile while updates appear promptly.
- **QR images**: `Cache-Control: public, max-age=3600` (URL is permanent).
