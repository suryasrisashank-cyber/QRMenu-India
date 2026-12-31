# Security Policy & Architecture — QRMenu India

## Core Security Principles

1. **Zero Client Trust**: Never accept `owner_id`, `role`, `isAdmin`, `plan`, or `payment_status` from client requests.
2. **Server-Side Auth**: Every private page, Server Action, and API route calls `supabase.auth.getUser()` on the server (never `getSession()` alone for authorization).
3. **Database Row Level Security (RLS)**: Enabled on every table in `public`. Public visitors can only read published, non-suspended restaurants and their menu items.
4. **No Secret Leakage**: `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are strictly server-only and never prefixed with `NEXT_PUBLIC_`.
5. **Input Validation**: All forms and API payloads are validated with Zod schemas on both client and server.
6. **File Upload Hardening**: Authenticated uploads only; MIME type allowlist (`image/jpeg`, `image/png`, `image/webp`); max file size 2 MB; magic-byte header verification; sanitized UUID filenames stored inside the owner's namespace prefix.
7. **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy` configured in `next.config.ts`.
8. **CORS Allowlist**: API routes validate the `Origin` header against `ALLOWED_ORIGINS`.
9. **Rate Limiting**: Lightweight in-memory / cookie-backed rate limiting for analytics and public API endpoints (documented upgrade path to Cloudflare Turnstile / Durable Objects / Rate Limiting API in production).
10. **No Fake Payments**: Paid subscriptions are never auto-activated from client claims or screenshots. Manual UPI upgrades require server-side admin assignment. Future Razorpay webhooks verify HMAC-SHA256 signatures and enforce idempotency.

## Reporting a Vulnerability

Please report security issues privately to the project maintainer via the contact email configured in `NEXT_PUBLIC_SUPPORT_EMAIL`. Do not open public issues with exploit details or credentials.
