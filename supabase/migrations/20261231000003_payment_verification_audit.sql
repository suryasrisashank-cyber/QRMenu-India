-- QRMenu India — UPI Payment Verification Audit Logs, Duplicate UTR Protection & Atomic RPC
-- Strictly additive & idempotent. Preserves all existing payment_records and subscriptions.

alter table public.payment_records
  add column if not exists submitted_at timestamptz,
  add column if not exists bank_txn_date date,
  add column if not exists verification_notes text;

-- Prevent duplicate UTR submissions across pending_verification and verified payments
create unique index if not exists idx_payment_records_utr_unique
  on public.payment_records (upper(trim(utr_number)))
  where utr_number is not null and status in ('pending_verification', 'verified');

-- Immutable audit trail of every payment lifecycle & admin verification action
create table if not exists public.payment_audit_logs (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payment_records(id) on delete cascade,
  owner_id uuid not null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (
    action in (
      'session_created',
      'utr_submitted',
      'verified',
      'rejected',
      'expired',
      'manual_recorded'
    )
  ),
  previous_status text,
  new_status text not null,
  amount_inr numeric(10, 2),
  utr_number text,
  reference_id text,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_audit_logs_payment
  on public.payment_audit_logs (payment_id, created_at desc);

create index if not exists idx_payment_audit_logs_created
  on public.payment_audit_logs (created_at desc);

alter table public.payment_audit_logs enable row level security;

drop policy if exists payment_audit_logs_admin_select on public.payment_audit_logs;
create policy payment_audit_logs_admin_select
  on public.payment_audit_logs
  for select
  to authenticated
  using (public.is_admin());

-- Atomic transactional RPC for admin UPI payment verification / rejection
-- Enforces:
--   1. Active non-suspended admin caller
--   2. Row lock (FOR UPDATE) preventing double approval / race conditions
--   3. Exact UTR match & exact INR amount match before verification
--   4. No duplicate verified UTR across any other payment record
--   5. Valid bank transaction date (not in the future)
--   6. Atomic subscription activation + immutable audit log entry
create or replace function public.admin_verify_upi_payment(
  p_payment_id uuid,
  p_admin_id uuid,
  p_action text,
  p_confirmed_amount_inr numeric default null,
  p_confirmed_utr text default null,
  p_bank_txn_date date default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin_role text;
  v_admin_suspended boolean;
  v_payment public.payment_records%rowtype;
  v_existing_sub public.subscriptions%rowtype;
  v_norm_submitted_utr text;
  v_norm_confirmed_utr text;
  v_duplicate_count integer;
  v_days integer;
  v_starts_at timestamptz;
  v_expires_at timestamptz;
  v_clean_notes text;
begin
  -- 1. Verify active non-suspended admin
  select role::text, is_suspended
    into v_admin_role, v_admin_suspended
    from public.profiles
   where id = p_admin_id;

  if v_admin_role is distinct from 'admin' or coalesce(v_admin_suspended, true) then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'error', 'Admin privileges required.');
  end if;

  if p_action not in ('verify', 'reject') then
    return jsonb_build_object('ok', false, 'code', 'invalid_action', 'error', 'Invalid action.');
  end if;

  v_clean_notes := nullif(trim(coalesce(p_notes, '')), '');

  -- 2. Lock the target payment row to prevent concurrent double approval
  select *
    into v_payment
    from public.payment_records
   where id = p_payment_id
   for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'error', 'Payment record not found.');
  end if;

  if v_payment.status <> 'pending_verification' then
    return jsonb_build_object(
      'ok', false,
      'code', 'already_processed',
      'error', format('Payment is already in "%s" state and cannot be processed again.', v_payment.status)
    );
  end if;

  -- 3. Reject path
  if p_action = 'reject' then
    update public.payment_records
       set status = 'rejected',
           verified_by = p_admin_id,
           verified_at = now(),
           verification_notes = v_clean_notes,
           notes = coalesce(v_clean_notes, notes)
     where id = v_payment.id;

    insert into public.payment_audit_logs (
      payment_id, owner_id, actor_id, action, previous_status, new_status,
      amount_inr, utr_number, reference_id, notes, metadata
    ) values (
      v_payment.id, v_payment.owner_id, p_admin_id, 'rejected',
      v_payment.status::text, 'rejected',
      v_payment.amount_inr, v_payment.utr_number, v_payment.reference_id, v_clean_notes,
      jsonb_build_object('plan', v_payment.plan, 'billing_cycle', v_payment.billing_cycle)
    );

    return jsonb_build_object('ok', true, 'status', 'rejected');
  end if;

  -- 4. Strict Verify path checks
  v_norm_submitted_utr := upper(trim(coalesce(v_payment.utr_number, '')));
  v_norm_confirmed_utr := upper(trim(coalesce(p_confirmed_utr, '')));

  if v_norm_submitted_utr = '' or v_norm_confirmed_utr = '' then
    return jsonb_build_object('ok', false, 'code', 'utr_required', 'error', 'Bank UTR confirmation is required.');
  end if;

  if v_norm_confirmed_utr <> v_norm_submitted_utr then
    return jsonb_build_object('ok', false, 'code', 'utr_mismatch', 'error', 'Confirmed bank UTR does not match the submitted UTR.');
  end if;

  if p_confirmed_amount_inr is null or round(p_confirmed_amount_inr::numeric, 2) <> round(v_payment.amount_inr::numeric, 2) then
    return jsonb_build_object(
      'ok', false,
      'code', 'amount_mismatch',
      'error', format('Confirmed amount does not match required ₹%s.', round(v_payment.amount_inr::numeric, 2))
    );
  end if;

  if p_bank_txn_date is null or p_bank_txn_date > (current_date + 1) then
    return jsonb_build_object('ok', false, 'code', 'invalid_date', 'error', 'Provide a valid bank transaction date (cannot be in the future).');
  end if;

  -- Check duplicate verified UTR across other records
  select count(*)
    into v_duplicate_count
    from public.payment_records
   where id <> v_payment.id
     and upper(trim(coalesce(utr_number, ''))) = v_norm_submitted_utr
     and status = 'verified';

  if v_duplicate_count > 0 then
    return jsonb_build_object(
      'ok', false,
      'code', 'duplicate_utr',
      'error', 'This UTR has already been approved for another payment.'
    );
  end if;

  -- 5. Compute subscription period (extend existing active same plan, else start now)
  v_days := case when v_payment.billing_cycle = 'annual' then 365 else 30 end;
  v_starts_at := now();

  select *
    into v_existing_sub
    from public.subscriptions
   where owner_id = v_payment.owner_id
   for update;

  if found
     and v_existing_sub.plan = v_payment.plan
     and v_existing_sub.status = 'active'
     and v_existing_sub.expires_at is not null
     and v_existing_sub.expires_at > now() then
    v_expires_at := v_existing_sub.expires_at + make_interval(days => v_days);
  else
    v_expires_at := v_starts_at + make_interval(days => v_days);
  end if;

  -- 6. Mark payment verified
  update public.payment_records
     set status = 'verified',
         verified_by = p_admin_id,
         verified_at = v_starts_at,
         bank_txn_date = p_bank_txn_date,
         verification_notes = v_clean_notes,
         notes = coalesce(v_clean_notes, notes)
   where id = v_payment.id;

  -- 7. Activate subscription atomically
  insert into public.subscriptions (
    owner_id, plan, status, starts_at, expires_at, notes, updated_by
  ) values (
    v_payment.owner_id,
    v_payment.plan,
    'active',
    v_starts_at,
    v_expires_at,
    format('Verified UPI Ref: %s | UTR: %s', coalesce(v_payment.reference_id, v_payment.id::text), v_norm_submitted_utr),
    p_admin_id
  )
  on conflict (owner_id) do update
    set plan = excluded.plan,
        status = 'active',
        starts_at = excluded.starts_at,
        expires_at = excluded.expires_at,
        notes = excluded.notes,
        updated_by = excluded.updated_by,
        updated_at = now();

  -- 8. Record immutable audit log
  insert into public.payment_audit_logs (
    payment_id, owner_id, actor_id, action, previous_status, new_status,
    amount_inr, utr_number, reference_id, notes, metadata
  ) values (
    v_payment.id, v_payment.owner_id, p_admin_id, 'verified',
    v_payment.status::text, 'verified',
    v_payment.amount_inr, v_norm_submitted_utr, v_payment.reference_id, v_clean_notes,
    jsonb_build_object(
      'plan', v_payment.plan,
      'billing_cycle', v_payment.billing_cycle,
      'bank_txn_date', p_bank_txn_date,
      'subscription_expires_at', v_expires_at
    )
  );

  return jsonb_build_object(
    'ok', true,
    'status', 'verified',
    'starts_at', v_starts_at,
    'expires_at', v_expires_at
  );
end;
$$;

revoke all on function public.admin_verify_upi_payment(uuid, uuid, text, numeric, text, date, text) from public, anon;
grant execute on function public.admin_verify_upi_payment(uuid, uuid, text, numeric, text, date, text) to authenticated, service_role;
