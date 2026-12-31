# Deployment Guide — QRMenu India (Zero-Budget Cloudflare + Supabase)

Last updated: 2026-12-30 (Upgrade Pack v1.1)

> **Status Note**: Supabase backend is LIVE and verified (`/api/health` returns `200 OK`). Cloudflare production deployment has **NOT** been executed yet.

## 1. Live Supabase Backend (Verified)

Project: `/QRMenu-India` (`qyvsoejehyaepcitgyff`, region `eu-west-1`, status `ACTIVE_HEALTHY`).

All migrations are idempotent and applied live:
1. `supabase/migrations/20261222000001_initial_schema.sql`
2. `supabase/migrations/20261222000002_storage_policies.sql`
3. `supabase/migrations/20261222000003_security_and_perf_hardening.sql`
4. `supabase/migrations/20261230000001_server_plan_limits.sql`
5. `supabase/migrations/20261230000002_oauth_profile_avatar.sql` (adds `profiles.avatar_url` + OAuth-safe `handle_new_user()`)

### Configure Supabase Auth URLs
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL**: `https://qrmenu-india.<your-subdomain>.workers.dev`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://qrmenu-india.<your-subdomain>.workers.dev/auth/callback`

### Enable One-Tap Google Login (Free)
In **Supabase Dashboard → Authentication → Providers → Google**:
1. Create an OAuth 2.0 Client ID in [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (Web application).
2. Add Authorized Redirect URI: `https://qyvsoejehyaepcitgyff.supabase.co/auth/v1/callback`
3. Paste the Google **Client ID** and **Client Secret** into Supabase Google provider settings and enable it.

## 2. Custom SMTP in Supabase (Bypass 2 emails/hour Free Cap)

Supabase's built-in email sender is capped at **2 emails/hour**. Connect either **Brevo** (free: 300 emails/day, no card) or **Resend** (free: 100 emails/day, no card) in **Supabase Dashboard → Project Settings → Auth → SMTP Settings**:

| Setting | Brevo (Free 300/day) | Resend (Free 100/day) |
| --- | --- | --- |
| **Host** | `smtp-relay.brevo.com` | `smtp.resend.com` |
| **Port** | `587` | `465` (SSL) or `587` (TLS) |
| **Username** | Your Brevo login email | `resend` |
| **Password** | Brevo SMTP key (`xkeysib-...`) | Resend API key (`re_...`) |
| **Sender email** | Verified sender email | `onboarding@resend.dev` or your verified domain |
| **Sender name** | `QRMenu India` | `QRMenu India` |

## 3. Cloudflare Turnstile Bot Protection (Free)

1. In Cloudflare Dashboard → **Turnstile → Add Widget** (Managed mode, add `localhost` and your `*.workers.dev` domain).
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public variable) and `TURNSTILE_SECRET_KEY` (Worker secret).
3. Local dev test keys (if you want to test the widget locally):
   - Site key: `1x00000000000000000000AA`
   - Secret key: `1x0000000000000000000000000000000AA`
   - Leave both blank locally to gracefully skip verification in dev.

## 4. GitHub Actions CI/CD (Windows-Safe Deploy Pipeline)

Because `D:\QRMenu India` is formatted as **FAT32** (which causes Windows `EISDIR: readlink` errors during `next build`), deploy via `.github/workflows/deploy-cloudflare.yml` running on `ubuntu-latest`.

### Required GitHub Repository **Variables** (public build-time)
| Variable | Example Value |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | `https://qrmenu-india.<your-subdomain>.workers.dev` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://qyvsoejehyaepcitgyff.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | *(optional)* Cloudflare Turnstile site key |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | `true` |
| `NEXT_PUBLIC_GSC_VERIFICATION` | *(optional)* Search Console meta token |

### Required GitHub Repository **Secrets** (never commit values)
| Secret | Used By |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | `deploy-cloudflare.yml` (Workers Edit permission) |
| `CLOUDFLARE_ACCOUNT_ID` | `deploy-cloudflare.yml` |
| `APP_URL` | `keepalive.yml` (pings `/api/health` every 3 days) |
| `SUPABASE_DB_URL` | `backup-supabase.yml` (weekly `pg_dump` to private artifact) |

### Cloudflare Worker Runtime Secrets (`npx wrangler secret put`)
```bash
npx wrangler secret put ALLOWED_ORIGINS
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY   # optional, server-only
```

Keep `RAZORPAY_ENABLED="false"` in `wrangler.jsonc` until merchant approval.

## 5. Rollback & Free-Tier Limits
```bash
npx wrangler deployments list
npx wrangler rollback
```
- **Cloudflare Workers Free**: 100k req/day, 10 ms CPU/req (A4 PDF posters now generate **client-side** in the browser so Workers stay far below 10 ms CPU).
- **Supabase Free**: 500 MB DB, 1 GB Storage (WebP client compression keeps food photos ~100–200 KB). `keepalive.yml` pings `/api/health` every 3 days to avoid inactivity pausing.
- **Weekly Backups**: `backup-supabase.yml` exports `public` schema/data weekly to a **private 14-day GitHub artifact** (never committed to git).

## 6. Post-Deploy Smoke Test & Google Search Console Submission

Run the read-only production smoke test against your deployed Cloudflare URL:

```bash
npm run smoke-test -- https://qrmenu-india.<your-subdomain>.workers.dev
```

Then in [Google Search Console](https://search.google.com/search-console):
1. Add your live URL as a URL-prefix property.
2. Verify using `NEXT_PUBLIC_GSC_VERIFICATION` HTML tag token.
3. Submit `sitemap.xml` and inspect `/` and a genuine published `/menu/<slug>` URL.
