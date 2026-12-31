# Test Report — QRMenu India

Last updated: 2026-12-30 (Upgrade Pack v1.2)

## Command Results (Actual Terminal Output)

| Command | Status | Notes |
| --- | --- | --- |
| `GET /api/health` (live Supabase) | **PASS (`200 OK`)** | `databaseReachable: true`, `supabaseConfigured: true`, `razorpayEnabled: false` |
| `npm run smoke-test -- http://localhost:3000` | **PASS** | Exit `0` — **21/21 checks passed** (health, headers, public routes, noindex on `/demo` & `/menu/demo`, `/robots.txt`, `/sitemap.xml`, 307 redirect on `/dashboard` & `/admin`) |
| `npm run lint` | **PASS** | Exit `0` — 0 errors, 13 warnings (8 in unrelated `ap-sankranthi-atlas/`) |
| `npm run typecheck` | **PASS** | Exit `0` — 0 errors |
| `npm run test` (Vitest) | **PASS** | Exit `0` — **7/7 test files, 24/24 tests passed** in 19.67s |
| `npm run build` / `cf:build` | **NOT VERIFIED (FAT32)** | `D:` is formatted as FAT32 (`EISDIR: readlink`). Use `.github/workflows/deploy-cloudflare.yml` (Ubuntu Linux) or an NTFS drive (`F:\`). |
| `npm run test:e2e` (Playwright) | **NOT VERIFIED** | Playwright browser binaries not downloaded yet |

## Unit Test Suites (24/24 Passed)
- `tests/unit/qr.test.ts` (3 tests) — PASS
- `tests/unit/v12-features.test.ts` (4 tests) — PASS (glossary lookup, `?table=` XSS sanitization, `en`/`te`/`hi` INR `wa.me` links, multi-page Table Tents PDF)
- `tests/unit/public-menu.test.tsx` (3 tests) — PASS
- `tests/unit/utils.test.ts` (3 tests) — PASS
- `tests/unit/validation.test.ts` (4 tests) — PASS
- `tests/unit/bulk-import.test.ts` (3 tests) — PASS
- `tests/unit/security.test.ts` (4 tests) — PASS

## Live Database Migrations Applied
- `initial_schema`, `storage_policies`, `security_and_perf_hardening`, `server_plan_limits`, `revoke_trigger_rpc_execute`, `oauth_profile_avatar`, `whatsapp_inquiry_flag`
