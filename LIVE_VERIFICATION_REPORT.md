# Live Verification Report — QRMenu India

Date: 2026-12-31
Tested `LIVE_URL`: **`https://qrmenu-india.vercel.app`** *(Vercel Production Deployment)*
Deployment ID: `dpl_GxQ77dJv8JGxyuKz4GHvDsSU9zg2`
Inspector URL: `https://vercel.com/suryasrisashank-cybers-projects/qrmenu-india/GxQ77dJv8JGxyuKz4GHvDsSU9zg2`

> **Honesty Rule**: Every `PASS` below is backed by actual live HTTP/CLI output from `https://qrmenu-india.vercel.app`. Nothing is fabricated.

---

## Deployment & Build Summary

- **Platform:** Vercel (`suryasrisashank-cybers-projects/qrmenu-india`, Next.js `15.5.31`, Node `22.x`)
- **Production Alias:** `https://qrmenu-india.vercel.app`
- **Build Result:** **PASS** — `34/34` static/SSG/SSR routes compiled cleanly in `25.7s` (built remotely on Linux `iad1`, bypassing local FAT32 `D:` drive `EISDIR` issue)
- **Production Env Vars Set:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `ALLOWED_ORIGINS`, `NEXT_PUBLIC_ANALYTICS_ENABLED=true`, `RAZORPAY_ENABLED=false` *(zero secret values printed)*

---

## Live Smoke Test, Security, SEO & Bundle Checks

| # | Check | Status | Actual Live Evidence |
| --- | --- | --- | --- |
| 1 | `GET /api/health` | **PASS** | HTTP `200`: `{"status":"ok","service":"qrmenu-india","checks":{"supabaseConfigured":true,"databaseReachable":true,"razorpayEnabled":false}}` |
| 2 | No secret/stack leaks in `/api/health` | **PASS** | Verified by `scripts/smoke-test.mjs` |
| 3 | Security header: `x-content-type-options` | **PASS** | Present on live response |
| 4 | Security header: `x-frame-options` | **PASS** | Present on live response |
| 5 | Security header: `referrer-policy` | **PASS** | Present on live response |
| 6 | Security header: `content-security-policy` | **PASS** | Present on live response |
| 7 | `GET /` | **PASS** | HTTP `200` with `<title>` |
| 8 | `GET /features` | **PASS** | HTTP `200` with `<title>` |
| 9 | `GET /pricing` | **PASS** | HTTP `200` with `<title>` |
| 10 | `GET /how-it-works` | **PASS** | HTTP `200` with `<title>` |
| 11 | `GET /demo` + `noindex` | **PASS** | HTTP `200` with `<title>` and `noindex` robots meta |
| 12 | `GET /menu/demo` + `noindex` | **PASS** | HTTP `200` with `<title>` and `noindex` robots meta |
| 13 | `GET /privacy`, `/terms`, `/contact` | **PASS** | All HTTP `200` with `<title>` |
| 14 | `GET /robots.txt` | **PASS** | HTTP `200`, disallows `/dashboard`, `/admin`, `/api/`, `/auth/`, `/demo`, `/reset-password`; lists `Sitemap: https://qrmenu-india.vercel.app/sitemap.xml` |
| 15 | `GET /sitemap.xml` | **PASS** | HTTP `200`, valid XML without `/dashboard` or `/admin` |
| 16 | Unauthenticated `GET /dashboard` | **PASS** | HTTP `307` redirect to login |
| 17 | Unauthenticated `GET /admin` | **PASS** | HTTP `307` redirect to login |
| 18 | Raw SSR HTML on `/menu/demo` | **PASS** | `42,861` bytes; contains real dish text (`Idli/Dosa/Biryani/Coffee/Chai`) and `noindex` |
| 19 | Client JS bundle secret scan (18 chunks) | **PASS** | **0 real secrets / 0 `SUPABASE_SERVICE_ROLE_KEY`** across 18 live `/_next/static/chunks/*.js` bundles. *(Note: 1 benign SDK match `e.startsWith("sb_secret_")` inside `@supabase/supabase-js` chunk `5371-280f9c51a39793ae.js`.)* |

---

## Remaining Checks (`NOT VERIFIED`)

### Authenticated 2-Account Playwright E2E
Requires dedicated non-admin QA test accounts (`TEST_OWNER_A_EMAIL`, `TEST_OWNER_A_PASSWORD`, `TEST_OWNER_B_EMAIL`, `TEST_OWNER_B_PASSWORD`) and Supabase Redirect URL update:
- [ ] Add `https://qrmenu-india.vercel.app/auth/callback` (and `https://qrmenu-india.vercel.app/**`) in **Supabase → Authentication → URL Configuration → Redirect URLs** (and set **Site URL** to `https://qrmenu-india.vercel.app`).
- [ ] Login / session persistence across refresh / logout.
- [ ] Restaurant profile, WebP upload, Menu CRUD, Quick Stock, EN/TE/HI fallback, WhatsApp table inquiry, QR PDF downloads, and **cross-owner isolation**.

### Manual Human Checks
- [ ] Scan printed A4 PDF poster and table tent PDF with real **Android (Google Lens)** and **iPhone** cameras.
- [ ] Check **Telugu** & **Hindi** font rendering on a budget Android device.
- [ ] Click a real email verification / password reset / Google OAuth link.
- [ ] Tap **"Send on WhatsApp"** on a real phone.
- [ ] Submit `https://qrmenu-india.vercel.app/sitemap.xml` in **Google Search Console**.
