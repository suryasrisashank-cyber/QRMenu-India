-- QRMenu India — UPI Subscription Payment Sessions & Business Tier (Additive & Idempotent)
-- Merchant UPI ID: qrmenuind@naviaxis (strictly manual/server-verified; never auto-activates!)

alter type public.plan_tier add value if not exists 'business';

alter type public.payment_status add value if not exists 'created';
alter type public.payment_status add value if not exists 'pending_verification';
alter type public.payment_status add value if not exists 'failed';
alter type public.payment_status add value if not exists 'expired';

alter table public.payment_records
  add column if not exists billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  add column if not exists expires_at timestamptz,
  add column if not exists upi_uri text,
  add column if not exists utr_number text;

create index if not exists idx_payment_records_status on public.payment_records(status, created_at desc);
create index if not exists idx_payment_records_utr on public.payment_records(utr_number) where utr_number is not null;
