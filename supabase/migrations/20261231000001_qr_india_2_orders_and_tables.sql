-- QR India 2.0 — Tables, Orders & Order Items Schema (Additive & Idempotent)
-- Preserves all existing data, profiles, restaurants, categories, items, and RLS policies.

do $$ begin
  create type public.order_status as enum (
    'pending',
    'accepted',
    'preparing',
    'ready',
    'completed',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 1. RESTAURANT TABLES (for unique table-specific QR codes)
-- ============================================================================
create table if not exists public.tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  table_number text not null check (char_length(table_number) between 1 and 20),
  label text check (label is null or char_length(label) <= 60),
  qr_token text not null default encode(gen_random_bytes(8), 'hex'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (restaurant_id, table_number)
);

create index if not exists idx_tables_restaurant on public.tables(restaurant_id, is_active);

drop trigger if exists trg_tables_updated_at on public.tables;
create trigger trg_tables_updated_at
  before update on public.tables
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. ORDERS (server-validated totals, idempotent submissions)
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  table_id uuid references public.tables(id) on delete set null,
  table_number text check (table_number is null or char_length(table_number) <= 20),
  is_takeaway boolean not null default false,
  customer_name text check (customer_name is null or char_length(customer_name) <= 80),
  customer_note text check (customer_note is null or char_length(customer_note) <= 300),
  status public.order_status not null default 'pending',
  total_inr numeric(10, 2) not null check (total_inr >= 0 and total_inr <= 500000),
  payment_method text not null default 'pay_at_counter' check (payment_method in ('pay_at_counter', 'upi_counter', 'cash')),
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_restaurant_created on public.orders(restaurant_id, created_at desc);
create index if not exists idx_orders_restaurant_status on public.orders(restaurant_id, status);
create index if not exists idx_orders_table_id on public.orders(table_id) where table_id is not null;

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. ORDER ITEMS (snapshot of item name & price at order time)
-- ============================================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null check (char_length(item_name) between 1 and 140),
  unit_price_inr numeric(10, 2) not null check (unit_price_inr >= 0),
  quantity integer not null check (quantity between 1 and 50),
  line_total_inr numeric(10, 2) not null check (line_total_inr >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_menu_item on public.order_items(menu_item_id) where menu_item_id is not null;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.tables enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- TABLES: Public can read active tables for published restaurants; owners manage own tables
drop policy if exists "tables_select_public_or_owner_or_admin" on public.tables;
create policy "tables_select_public_or_owner_or_admin" on public.tables
  for select using (
    exists (
      select 1 from public.restaurants r
      where r.id = restaurant_id
        and ((r.is_published = true and r.is_suspended = false and is_active = true)
          or r.owner_id = (select auth.uid())
          or public.is_admin())
    )
  );

drop policy if exists "tables_insert_owner" on public.tables;
create policy "tables_insert_owner" on public.tables
  for insert to authenticated
  with check (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

drop policy if exists "tables_update_owner" on public.tables;
create policy "tables_update_owner" on public.tables
  for update to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

drop policy if exists "tables_delete_owner" on public.tables;
create policy "tables_delete_owner" on public.tables
  for delete to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

-- ORDERS: Only owner & admin can read/update directly; public creates via server API route
drop policy if exists "orders_select_owner_or_admin" on public.orders;
create policy "orders_select_owner_or_admin" on public.orders
  for select to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

drop policy if exists "orders_update_owner_or_admin" on public.orders;
create policy "orders_update_owner_or_admin" on public.orders
  for update to authenticated
  using (
    exists (select 1 from public.restaurants r where r.id = restaurant_id and r.owner_id = (select auth.uid()))
    or public.is_admin()
  );

-- ORDER ITEMS: Only owner & admin can read directly
drop policy if exists "order_items_select_owner_or_admin" on public.order_items;
create policy "order_items_select_owner_or_admin" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      join public.restaurants r on r.id = o.restaurant_id
      where o.id = order_id
        and (r.owner_id = (select auth.uid()) or public.is_admin())
    )
  );

-- Safe server-side RPC to place an order atomically with DB-verified prices & availability
create or replace function public.place_customer_order(
  p_restaurant_slug text,
  p_table_number text,
  p_is_takeaway boolean,
  p_customer_name text,
  p_customer_note text,
  p_payment_method text,
  p_idempotency_key text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_restaurant_id uuid;
  v_restaurant_name text;
  v_table_id uuid := null;
  v_order_id uuid;
  v_order_code text;
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_menu_item record;
  v_qty integer;
  v_line_total numeric(10, 2);
  v_existing record;
  v_item_count integer := 0;
begin
  -- Idempotency check (safe against duplicate taps)
  if p_idempotency_key is not null and length(trim(p_idempotency_key)) > 0 then
    select id, order_code, status, total_inr into v_existing
    from public.orders
    where idempotency_key = trim(p_idempotency_key)
    limit 1;
    if found then
      return jsonb_build_object(
        'id', v_existing.id,
        'order_code', v_existing.order_code,
        'status', v_existing.status,
        'total_inr', v_existing.total_inr,
        'duplicate', true
      );
    end if;
  end if;

  select id, name into v_restaurant_id, v_restaurant_name
  from public.restaurants
  where slug = p_restaurant_slug
    and is_published = true
    and is_suspended = false
    and is_demo = false
  limit 1;

  if not found then
    raise exception 'Restaurant not found or not accepting orders.';
  end if;

  if p_table_number is not null and length(trim(p_table_number)) > 0 then
    select id into v_table_id
    from public.tables
    where restaurant_id = v_restaurant_id
      and table_number = trim(p_table_number)
      and is_active = true
    limit 1;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  v_order_code := 'QR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_code,
    restaurant_id,
    table_id,
    table_number,
    is_takeaway,
    customer_name,
    customer_note,
    status,
    total_inr,
    payment_method,
    idempotency_key
  ) values (
    v_order_code,
    v_restaurant_id,
    v_table_id,
    nullif(trim(coalesce(p_table_number, '')), ''),
    coalesce(p_is_takeaway, false),
    nullif(trim(coalesce(p_customer_name, '')), ''),
    nullif(trim(coalesce(p_customer_note, '')), ''),
    'pending',
    0,
    case when p_payment_method in ('pay_at_counter', 'upi_counter', 'cash') then p_payment_method else 'pay_at_counter' end,
    nullif(trim(coalesce(p_idempotency_key, '')), '')
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 50 then
      raise exception 'Invalid item quantity.';
    end if;

    select id, name, price_inr, is_available into v_menu_item
    from public.menu_items
    where id = (v_item->>'menu_item_id')::uuid
      and restaurant_id = v_restaurant_id
    limit 1;

    if not found then
      raise exception 'Selected menu item does not belong to this restaurant.';
    end if;

    if v_menu_item.is_available is false then
      raise exception 'Item "%" is currently unavailable.', v_menu_item.name;
    end if;

    v_line_total := round((v_menu_item.price_inr * v_qty)::numeric, 2);
    v_total := v_total + v_line_total;
    v_item_count := v_item_count + 1;

    insert into public.order_items (
      order_id,
      menu_item_id,
      item_name,
      unit_price_inr,
      quantity,
      line_total_inr
    ) values (
      v_order_id,
      v_menu_item.id,
      v_menu_item.name,
      v_menu_item.price_inr,
      v_qty,
      v_line_total
    );
  end loop;

  if v_item_count = 0 then
    raise exception 'Order must contain at least one valid item.';
  end if;

  update public.orders set total_inr = v_total where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'status', 'pending',
    'total_inr', v_total,
    'restaurant_name', v_restaurant_name,
    'duplicate', false
  );
end;
$$;

grant execute on function public.place_customer_order(text, text, boolean, text, text, text, text, jsonb) to anon, authenticated;

-- Safe RPC for customers to check ONLY their own order status using its unique order_code
create or replace function public.get_public_order_status(p_order_code text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', o.id,
    'order_code', o.order_code,
    'restaurant_name', r.name,
    'restaurant_slug', r.slug,
    'table_number', o.table_number,
    'is_takeaway', o.is_takeaway,
    'status', o.status,
    'total_inr', o.total_inr,
    'payment_method', o.payment_method,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'items', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'item_name', oi.item_name,
            'quantity', oi.quantity,
            'unit_price_inr', oi.unit_price_inr,
            'line_total_inr', oi.line_total_inr
          )
        )
        from public.order_items oi
        where oi.order_id = o.id
      ),
      '[]'::jsonb
    )
  )
  from public.orders o
  join public.restaurants r on r.id = o.restaurant_id
  where upper(o.order_code) = upper(trim(p_order_code))
  limit 1;
$$;

grant execute on function public.get_public_order_status(text) to anon, authenticated;
