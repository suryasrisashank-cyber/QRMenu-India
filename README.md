# QRMenu India

> **Your Digital Menu, One Scan Away.**

A zero-budget, mobile-first QR digital menu SaaS built for Indian small restaurants, cafes, bakeries, tea shops, tiffin centres, and juice centres. Initial focus: Andhra Pradesh and Telangana, with English, Telugu, and Hindi-ready support.

## Key Features

- **Owner Authentication**: Secure email/password signup, login, logout, forgot/reset password, and email verification powered by Supabase Auth.
- **Restaurant Dashboard**: Manage restaurant profile, logo, address, phone, WhatsApp, opening hours, cuisines, and languages.
- **Menu Management**: Create, edit, delete, and reorder categories & menu items with INR formatting, veg/non-veg/egg indicators, availability toggles, and validated food photo uploads.
- **Public Digital Menu (`/menu/[slug]`)**: Server-rendered, fast, mobile-first menu with search, category tabs, WhatsApp & tap-to-call actions, and English/Telugu/Hindi switcher.
- **Permanent QR Code Engine**: Generate QR codes as live preview, PNG download, SVG download, and printable A4 PDF table poster (`pdf-lib`). URLs stay permanent even when prices or items change.
- **Privacy-Conscious Analytics**: Track daily/weekly/monthly menu views and category views without storing customer identities or precise locations.
- **Monetization-Ready**: Free, Starter (₹99/mo), Pro (₹199/mo), and optional one-time Menu Setup Service (₹199) with feature limits, usage counters, manual UPI verification workflow, and disabled-by-default Razorpay webhook architecture.
- **Google SEO**: Dedicated landing pages, original English & Telugu blog articles, dynamic `sitemap.xml`, `robots.txt`, Open Graph tags, canonical URLs, and valid Organization / Restaurant JSON-LD.
- **Protected Admin Panel (`/admin`)**: Server-verified admin view for inspecting restaurants, suspending accounts, assigning plans, viewing payment records, and checking system health.

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript (strict) + Tailwind CSS v4
- **Validation & Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **QR & PDF**: `qrcode` + `pdf-lib`
- **Backend / Database / Auth / Storage**: Supabase (PostgreSQL + RLS + Auth + Storage)
- **Deployment**: Cloudflare Workers via `@opennextjs/cloudflare`
- **Testing**: Vitest (unit/integration) + Playwright (E2E)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in your free-tier Supabase credentials
cp .env.example .env.local

# 3. Apply SQL migrations from supabase/migrations/ to your Supabase project

# 4. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server with Turbopack |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript strict type checking |
| `npm run format:check` | Check Prettier formatting |
| `npm run test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run cf:build` | Build for Cloudflare Workers via OpenNext |

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, data model, routing, caching, and i18n
- [SECURITY.md](./SECURITY.md) — Security controls, RLS policies, upload rules, and secrets handling
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) — Phase-by-phase build log and status
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Cloudflare & Supabase free-tier deployment guide
- [TEST_REPORT.md](./TEST_REPORT.md) — Verification matrix and command outputs
- [SEO_REPORT.md](./SEO_REPORT.md) — SEO checklist, schema, and Search Console steps
- [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) — Security audit checklist and status

## License

Private / Proprietary MVP.
