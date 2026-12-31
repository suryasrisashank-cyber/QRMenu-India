-- QRMenu India — Initial PostgreSQL Schema & Row Level Security (RLS)
-- Safe to run on a fresh Supabase project. Review before applying to existing data.

create extension if not exists "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================
do $$ begin
  create type public.user_role as enum ('owner', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.dietary_type as enum ('veg', 'non_veg', 'egg');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.plan_tier as enum ('free', 'starter', 'pro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum ('active', 'expired', 'cancelled', 'pending');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('pending', 'verified', 'rejected', 'refunded');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role public.user_role not null default 'owner',
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper: check if current authenticated user is a server-verified admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_suspended = false
  );
$$;

-- Auto-create profile + free subscription on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'owner'
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (owner_id, plan, status)
  values (new.id, 'free', 'active')
  on conflict (owner_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. RESTAURANTS
-- ============================================================================
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 3 and 80),
  logo_url text,
  description text check (description is null or char_length(description) <= 600),
  address text check (address is null or char_length(address) <= 300),
  city text check (city is null or char_length(city) <= 80),
  state text check (state is null or char_length(state) <= 80),
  pin_code text check (pin_code is null or pin_code ~ '^[1-9][0-9]{5}$'),
  phone text check (phone is null or char_length(phone) <= 20),
  whatsapp_number text check (whatsapp_number is null or char_length(whatsapp_number) <= 20),
  cuisine text check (cuisine is null or char_length(cuisine) <= 120),
  opening_hours text check (opening_hours is null or char_length(opening_hours) <= 200),
  is_veg_only boolean not null default false,
  has_veg_options boolean not null default true,
  social_links jsonb not null default '{}'::jsonb,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'te', 'hi')),
  theme_key text not null default 'emerald' check (theme_key in ('emerald', 'spice', 'classic', 'minimal')),
  is_published boolean not null default true,
  is_suspended boolean not null default false,
  is_demo boolean not null default false,
  analytics_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_restaurants_owner_id on public.restaurants(owner_id);
create index if not exists idx_restaurants_slug on public.restaurants(slug);
create index if not exists idx_restaurants_public on public.restaurants(is_published, is_suspended, is_demo);

drop trigger if exists trg_restaurants_updated_at on public.restaurants;
create trigger trg_restaurants_updated_at
  before update on public.restaurants
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. MENU CATEGORIES
-- ============================================================================
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text check (description is null or char_length(description) <= 300),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_categories_restaurant on public.menu_categories(restaurant_id, sort_order);

drop trigger if exists trg_menu_categories_updated_at on public.menu_categories;
create trigger trg_menu_categories_updated_at
  before update on public.menu_categories
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. MENU ITEMS
-- ============================================================================
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 400),
  price_inr numeric(10, 2) not null check (price_inr >= 0 and price_inr <= 100000),
  dietary_type public.dietary_type not null default 'veg',
  image_url text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_restaurant on public.menu_items(restaurant_id, sort_order);
create index if not exists idx_menu_items_category on public.menu_items(category_id, sort_order);

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. RESTAURANT TRANSLATIONS (Telugu, Hindi, etc.)
-- ============================================================================
create table if not exists public.restaurant_translations (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  locale text not null check (locale in ('en', 'te', 'hi')),
  entity_type text not null check (entity_type in ('restaurant', 'category', 'item')),
  entity_id uuid not null,
  name text not null check (char_length(name) between 1 and 140),
  description text check (description is null or char_length(description) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (restaurant_id, locale, entity_type, entity_id)
);

create index if not exists idx_translations_lookup
  on public.restaurant_translations(restaurant_id, locale, entity_type);

drop trigger if exists trg_translations_updated_at on public.restaurant_translations;
create trigger trg_translations_updated_at
  before update on public.restaurant_translations
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. MENU ANALYTICS (Privacy-conscious aggregate daily counters)
-- ============================================================================
create table if not exists public.menu_analytics (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid references public.menu_categories(id) on delete set null,
  event_date date not null default current_date,
  event_type text not null default 'menu_view' check (event_type in ('menu_view', 'category_view')),
  view_count integer not null default 0 check (view_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_analytics_unique_bucket
  on public.menu_analytics (
    restaurant_id,
    coalesce(category_id, '00000000-0000-0000-0000-000000000000'::uuid),
    event_date,
    event_type
  );

create index if not exists idx_analytics_restaurant_date
  on public.menu_analytics(restaurant_id, event_date desc);

-- Safe RPC to increment daily counter without exposing raw table writes
create or replace function public.record_menu_view(
  p_restaurant_id uuid,
  p_category_id uuid default null,
  p_event_type text default 'menu_view'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_allowed boolean;
begin
  if p_event_type not in ('menu_view', 'category_view') then
    raise exception 'Invalid event type';
  end if;

  select (is_published and not is_suspended and analytics_enabled)
    into v_allowed
  from public.restaurants
  where id = p_restaurant_id;

  if coalesce(v_allowed, false) is false then
    return;
  end if;

  insert into public.menu_analytics (restaurant_id, category_id, event_date, event_type, view_count)
  values (p_restaurant_id, p_category_id, current_date, p_event_type, 1)
  on conflict (
    restaurant_id,
    coalesce(category_id, '00000000-0000-0000-0000-000000000000'::uuid),
    event_date,
    event_type
  )
  do update set
    view_count = public.menu_analytics.view_count + 1,
    updated_at = now();
end;
$$;

-- ============================================================================
-- 7. SUBSCRIPTIONS
-- ============================================================================
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  plan public.plan_tier not null default 'free',
  status public.subscription_status not null default 'active',
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  notes text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_subscriptions_updated_at on public.subscriptions;
create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 8. PAYMENT RECORDS (Manual UPI + Future Razorpay Webhooks)
-- ============================================================================
create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  plan public.plan_tier not null,
  amount_inr numeric(10, 2) not null check (amount_inr >= 0),
  payment_method text not null default 'manual_upi' check (payment_method in ('manual_upi', 'razorpay')),
  reference_id text unique,
  idempotency_key text unique,
  status public.payment_status not null default 'pending',
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_records_owner on public.payment_records(owner_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.restaurant_translations enable row level security;
alter table public.menu_analytics enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_records enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_non_privileged" on public.profiles;
create policy "profiles_update_own_non_privileged" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (
    public.is_admin()
    or (
      id = (select auth.uid())
      and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
      and is_suspended = (select p.is_suspended from public.profiles p where p.id = (select auth.uid()))
    )
  );

-- RESTAURANTS
drop policy if exists "restaurants_select_public_or_owner_or_admin" on public.restaurants;
create policy "restaurants_select_public_or_owner_or_admin" on public.restaurants
  for select using (
    (is_published = true and is_suspended = false)
    or owner_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "restaurants_insert_own" on public.restaurants;
create policy "restaurants_insert_own" on public.restaurants
  for insert with check (
    owner_id = auth.uid()
    and is_suspended = false
    and not exists (select 1 from public.profiles where id = auth.uid() and is_suspended = true)
  );

drop policy if exists "restaurants_update_own_or_admin" on public.restaurants;
create policy "restaurants_update_own_or_admin" on public.restaurants
  for update to authenticated
  using (owner_id = (select auth.uid()) or public.is_admin())
  with check (
    public.is_admin()
    or (
      owner_id = (select auth.uid())
      and is_suspended = (select r.is_suspended from public.restaurants r where r.id = public.restaurants.id)
    )
  );

drop policy if exists "restaurants_delete_own_or_admin" on public.restaurants;
create policy "restaurants_delete_own_or_admin" on public.restaurants
  for delete using (owner_id = auth.uid() or public.is_admin());

-- MENU CATEGORIES
drop policy if exists "categories_select_public_or_owner_or_admin" on public.menu_categories;
create policy "categories_select_public_or_owner_or_admin" on public.menu_categories
  for select using (
    exists (
      select 1 from public.restaurants r
      where r.id = restaurant_id
        and ((r.is_published = true and r.is_suspended = false) or r.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "categories_insert_owner" on public.menu_categories;
create policy "categories_insert_owner" on public.menu_categories
  for insert with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "categories_update_owner" on public.menu_categories;
create policy "categories_update_owner" on public.menu_categories
  for update using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "categories_delete_owner" on public.menu_categories;
create policy "categories_delete_owner" on public.menu_categories
  for delete using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

-- MENU ITEMS
drop policy if exists "items_select_public_or_owner_or_admin" on public.menu_items;
create policy "items_select_public_or_owner_or_admin" on public.menu_items
  for select using (
    exists (
      select 1 from public.restaurants r
      where r.id = restaurant_id
        and ((r.is_published = true and r.is_suspended = false) or r.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "items_insert_owner" on public.menu_items;
create policy "items_insert_owner" on public.menu_items
  for insert with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "items_update_owner" on public.menu_items;
create policy "items_update_owner" on public.menu_items
  for update using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "items_delete_owner" on public.menu_items;
create policy "items_delete_owner" on public.menu_items
  for delete using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

-- TRANSLATIONS
drop policy if exists "translations_select_public_or_owner_or_admin" on public.restaurant_translations;
create policy "translations_select_public_or_owner_or_admin" on public.restaurant_translations
  for select using (
    exists (
      select 1 from public.restaurants r
      where r.id = restaurant_id
        and ((r.is_published = true and r.is_suspended = false) or r.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "translations_write_owner" on public.restaurant_translations;
create policy "translations_write_owner" on public.restaurant_translations
  for all using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  )
  with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

-- ANALYTICS (Owner & Admin read only; writes via SECURITY DEFINER record_menu_view)
drop policy if exists "analytics_select_owner_or_admin" on public.menu_analytics;
create policy "analytics_select_owner_or_admin" on public.menu_analytics
  for select using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = auth.uid())
    or public.is_admin()
  );

-- SUBSCRIPTIONS (Owner reads own; only Admin/service-role writes)
drop policy if exists "subscriptions_select_own_or_admin" on public.subscriptions;
create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "subscriptions_admin_write" on public.subscriptions;
create policy "subscriptions_admin_write" on public.subscriptions
  for all using (public.is_admin())
  with check (public.is_admin());

-- PAYMENT RECORDS (Owner reads own; only Admin/service-role writes)
drop policy if exists "payments_select_own_or_admin" on public.payment_records;
create policy "payments_select_own_or_admin" on public.payment_records
  for select using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "payments_admin_write" on public.payment_records;
create policy "payments_admin_write" on public.payment_records
  for all using (public.is_admin())
  with check (public.is_admin());
