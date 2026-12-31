# Supabase Migration & Backup Guide

## Applying Migrations

1. Create a free-tier project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in the Supabase dashboard (or use the Supabase CLI `supabase db push`).
3. Run the migrations in order:
   - `supabase/migrations/20261222000001_initial_schema.sql`
   - `supabase/migrations/20261222000002_storage_policies.sql`
4. Verify in **Table Editor** that all 8 tables exist and have **RLS Enabled**.

## Promoting Your First Admin Account

Never set `isAdmin` on the frontend. After registering your owner account, run this in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

## Free-Tier Backup Strategy

Supabase Free Tier does not include automatic daily backups. Run a periodic logical backup from your machine using `pg_dump` (free):

```bash
pg_dump "postgresql://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres" \
  --schema=public --data-only --format=plain > backup-$(date +%Y-%m-%d).sql
```

Store encrypted backups locally or in private offline storage — never commit `.sql` backups with user emails/data to GitHub.

## Free-Tier Quota Monitoring

Keep an eye on these limits in **Project Settings → Usage**:
- PostgreSQL database: 500 MB
- Storage: 1 GB (mitigated by 2 MB photo limit)
- Monthly egress: 5 GB (mitigated by SSR caching and compact images)
- Monthly active users (Auth): 50,000
