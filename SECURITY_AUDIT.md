# Security Audit — QRMenu India

Last updated: 2026-12-30 (Upgrade Pack v1.2)

| Control | Implementation | Status |
| --- | --- | --- |
| Server-side auth & admin verification | `supabase.auth.getUser()` in middleware, Server Components, and API routes | **PASS** |
| Row Level Security (RLS) | Enabled on all 8 tables in live Supabase (`restaurant_translations` owner-only writes, public read for published menus) | **PASS** |
| Open-redirect protection | `getSafeRedirectPath()` rejects absolute URLs, `//`, `\`, and CR/LF | **PASS** (unit tested) |
| `?table=` XSS sanitization | `sanitizeTableNumber()` strips non-alphanumeric chars and caps at 10 chars | **PASS** (unit tested) |
| WhatsApp inquiry safety | Disabled by default (`whatsapp_inquiry_enabled = false`), validates 10-digit Indian WhatsApp number, zero DB order writes, blocks unavailable items | **PASS** (unit tested + live migration) |
| Bot protection (Turnstile) | Server-side `/api/auth/verify-turnstile` before Supabase Auth calls | **PASS** |
| Storage & media safety | Client WebP EXIF stripping + server MIME/2 MB/magic-byte check + `{auth.uid()}/` folder RLS | **PASS** |
| Bulk import isolation | `/api/menu/import` resolves restaurant strictly from authenticated session + Zod row validation + server plan limits | **PASS** (unit tested) |
| HTTP Security Headers & CSP | `CSP`, `X-Frame-Options: DENY`, `nosniff`, `HSTS`, `Referrer-Policy`, `Permissions-Policy` | **PASS** |
| Payment safety | No payment gateway / no checkout backend (`RAZORPAY_ENABLED=false`) | **PASS** |
