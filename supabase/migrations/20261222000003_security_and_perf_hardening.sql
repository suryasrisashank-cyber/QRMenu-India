-- QRMenu India — Security & Performance Hardening Migration
-- Fixes advisor findings from Supabase Security & Performance lints.

-- 1. Revoke direct API execution of the auth trigger function
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Add covering indexes for foreign keys flagged by performance advisor
create index if not exists idx_menu_analytics_category_id
  on public.menu_analytics(category_id)
  where category_id is not null;

create index if not exists idx_payment_records_verified_by
  on public.payment_records(verified_by)
  where verified_by is not null;

create index if not exists idx_subscriptions_updated_by
  on public.subscriptions(updated_by)
  where updated_by is not null;

-- 3. Replace FOR ALL policies with explicit write-only policies
--    to eliminate duplicate permissive SELECT policies.

-- restaurant_translations
drop policy if exists "translations_write_owner" on public.restaurant_translations;

drop policy if exists "translations_insert_owner" on public.restaurant_translations;
create policy "translations_insert_owner" on public.restaurant_translations
  for insert to authenticated
  with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

drop policy if exists "translations_update_owner" on public.restaurant_translations;
create policy "translations_update_owner" on public.restaurant_translations
  for update to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  )
  with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

drop policy if exists "translations_delete_owner" on public.restaurant_translations;
create policy "translations_delete_owner" on public.restaurant_translations
  for delete to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

-- subscriptions
drop policy if exists "subscriptions_admin_write" on public.subscriptions;

drop policy if exists "subscriptions_admin_insert" on public.subscriptions;
create policy "subscriptions_admin_insert" on public.subscriptions
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "subscriptions_admin_update" on public.subscriptions;
create policy "subscriptions_admin_update" on public.subscriptions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "subscriptions_admin_delete" on public.subscriptions;
create policy "subscriptions_admin_delete" on public.subscriptions
  for delete to authenticated
  using (public.is_admin());

-- payment_records
drop policy if exists "payments_admin_write" on public.payment_records;

drop policy if exists "payments_admin_insert" on public.payment_records;
create policy "payments_admin_insert" on public.payment_records
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "payments_admin_update" on public.payment_records;
create policy "payments_admin_update" on public.payment_records
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "payments_admin_delete" on public.payment_records;
create policy "payments_admin_delete" on public.payment_records
  for delete to authenticated
  using (public.is_admin());
