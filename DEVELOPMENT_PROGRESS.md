# Development Progress — QRMenu India

Last updated: 2026-12-30 (Upgrade Pack v1.2)

| Phase / Upgrade | Description | Status |
| --- | --- | --- |
| Core Auth & Supabase | Project restored (`ACTIVE_HEALTHY`), `/api/health` → `200 OK`, all 8 tables RLS verified, open-redirect protection hardened | **PASS** |
| v1.1 — Google OAuth, SMTP Docs & Turnstile | `GoogleAuthButton`, `profiles.avatar_url` migration, `TurnstileWidget` + `/api/auth/verify-turnstile`, Brevo/Resend SMTP docs | **PASS** |
| v1.1 — CI/CD, Keep-Alive & Backups | `keepalive.yml` (3-day ping), `backup-supabase.yml` (weekly private `pg_dump` artifact), `deploy-cloudflare.yml` (Linux CI) | **PASS (NOT DEPLOYED)** |
| v1.1 — Media & Bulk Import | Client-side WebP compression, client-side PDF poster, `/dashboard/import` (CSV/JSON + Zod preview), WhatsApp share button | **PASS** |
| v1.2 — Tri-Language & Glossary | `Noto Sans Telugu` & `Noto Sans Devanagari` fonts, full `en`/`te`/`hi` UI dictionary, `?lang=` + `localStorage`, offline Indian Food Glossary (130+ terms), `/dashboard/translations` editor | **PASS** |
| v1.2 — WhatsApp Table Inquiry | `whatsapp_inquiry_flag` migration (defaults `false`), zero DB order writes, sanitized `?table=`, floating INR tray & localized `wa.me` link | **PASS** |
| v1.2 — Table QR PDF & Quick Stock | Multi-page client-side Table Tents PDF (`1–50` tables), filter chips, sticky category jump bar, `/dashboard/quick-stock` | **PASS** |
| v1.3 — Trust Pages, Billing Ops & Smoke Test | `/privacy`, `/terms`, `/contact` (SSR + sitemap + footer + signup link), `/admin` manual UPI payment recorder (`POST /api/admin/payments`), non-GST draft receipt + WhatsApp confirmation copy, 7-day expiry reminders, `scripts/smoke-test.mjs` | **PASS** |
| Live Smoke Test (`localhost:3000`) | `npm run smoke-test -- http://localhost:3000` — **21/21 checks passed** | **PASS** |
| Quality Gates | `npm run lint` (**PASS**), `npm run typecheck` (**PASS**), `npm run test` (**PASS — 7/7 files, 24/24 tests**) | **PASS** |
| Local `next build` / `cf:build` | Blocked on Windows FAT32 `D:` drive (`EISDIR: readlink`); deploy via `.github/workflows/deploy-cloudflare.yml` (Linux) or NTFS drive (`F:\`) | **NOT VERIFIED LOCALLY** |
