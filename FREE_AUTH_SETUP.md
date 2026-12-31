# Free Auth Setup Guide — QRMenu India (₹0 Budget)

This guide covers configuring real Supabase Auth (Email/Password, Google OAuth, Custom SMTP, and Turnstile) with **zero paid services**.

## 1. Supabase API Keys
In **Supabase Dashboard → Project Settings → API Keys**:
- Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- Copy **Publishable key** (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` *(or legacy `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the app accepts either automatically)*
- Copy **Secret / `service_role` key** → `SUPABASE_SERVICE_ROLE_KEY` *(SERVER ONLY — NEVER prefix with `NEXT_PUBLIC_`)*

## 2. Supabase URL Configuration
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://qrmenu-india.vercel.app` *(or your Cloudflare `*.workers.dev` URL)*
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://qrmenu-india.vercel.app/auth/callback`
  - `https://qrmenu-india.<your-subdomain>.workers.dev/auth/callback`

## 3. Free Custom SMTP (Bypass Built-in 2 Emails/Hour Cap)
In **Supabase Dashboard → Project Settings → Auth → SMTP Settings**:

| Setting | Gmail App Password (₹0, no domain) | Brevo (Free 300/day) | Resend (Free 100/day) |
| --- | --- | --- | --- |
| **Host** | `smtp.gmail.com` | `smtp-relay.brevo.com` | `smtp.resend.com` |
| **Port** | `587` | `587` | `465` / `587` |
| **Username** | Your Gmail address | Your Brevo email | `resend` |
| **Password** | 16-char Google App Password (requires 2FA) | Brevo SMTP key | Resend API key |
| **Sender email** | Same Gmail address | Verified sender | `onboarding@resend.dev` or verified domain |

## 4. Free Google OAuth Setup
1. Open [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create OAuth 2.0 Client ID** (Web application).
2. Add **Authorized Redirect URI**: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
3. In **Supabase → Authentication → Providers → Google**, enable Google and paste Client ID & Client Secret.

## 5. Optional Free Cloudflare Turnstile
1. Create a free Managed widget in Cloudflare Dashboard → **Turnstile** (`localhost`, `qrmenu-india.vercel.app`, `*.workers.dev`).
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public) and `TURNSTILE_SECRET_KEY` (server-only).
3. Leave both blank in local dev to gracefully skip verification (or use Cloudflare's official test keys in `.env.example`).
