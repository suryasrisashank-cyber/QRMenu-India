-- QRMenu India — Server-Side Plan Limit Enforcement & Safe Branding Helper
-- Enforces Free / Starter / Pro limits inside PostgreSQL so clients cannot bypass them.

create or replace function public.get_owner_plan_tier(p_owner_id uuid)
returns public.plan_tier
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select s.plan
      from public.subscriptions s
      where s.owner_id = p_owner_id
        and s.status = 'active'
        and (s.expires_at is null or s.expires_at > now())
      limit 1
    ),
    'free'::public.plan_tier
  );
$$;

revoke execute on function public.get_owner_plan_tier(uuid) from public, anon, authenticated;

-- Public-safe boolean check: whether a published restaurant may hide QRMenu footer branding.
-- Returns ONLY a boolean (no owner_id, email, or billing data exposed).
create or replace function public.is_custom_branding_enabled(p_restaurant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.restaurants r
    join public.subscriptions s on s.owner_id = r.owner_id
    where r.id = p_restaurant_id
      and r.is_published = true
      and r.is_suspended = false
      and s.status = 'active'
      and s.plan in ('starter', 'pro')
      and (s.expires_at is null or s.expires_at > now())
  );
$$;

grant execute on function public.is_custom_branding_enabled(uuid) to anon, authenticated;

-- Enforce restaurant count limit per plan
create or replace function public.enforce_restaurant_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan public.plan_tier;
  v_limit integer;
  v_count integer;
begin
  if public.is_admin() then
    return new;
  end if;

  v_plan := public.get_owner_plan_tier(new.owner_id);
  v_limit := case v_plan
    when 'pro' then 3
    when 'starter' then 1
    else 1
  end;

  select count(*) into v_count
  from public.restaurants
  where owner_id = new.owner_id;

  if v_count >= v_limit then
    raise exception 'Plan limit reached: your % plan allows up to % restaurant(s).', v_plan, v_limit;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_restaurant_plan_limit on public.restaurants;
create trigger trg_enforce_restaurant_plan_limit
  before insert on public.restaurants
  for each row execute function public.enforce_restaurant_plan_limit();

-- Enforce category count limit per plan
create or replace function public.enforce_category_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_plan public.plan_tier;
  v_limit integer;
  v_count integer;
begin
  if public.is_admin() then
    return new;
  end if;

  select owner_id into v_owner_id from public.restaurants where id = new.restaurant_id;
  v_plan := public.get_owner_plan_tier(v_owner_id);
  v_limit := case v_plan
    when 'pro' then 50
    when 'starter' then 15
    else 5
  end;

  select count(*) into v_count
  from public.menu_categories
  where restaurant_id = new.restaurant_id;

  if v_count >= v_limit then
    raise exception 'Plan limit reached: your % plan allows up to % categories.', v_plan, v_limit;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_category_plan_limit on public.menu_categories;
create trigger trg_enforce_category_plan_limit
  before insert on public.menu_categories
  for each row execute function public.enforce_category_plan_limit();

-- Enforce menu item count limit per plan
create or replace function public.enforce_menu_item_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_plan public.plan_tier;
  v_limit integer;
  v_count integer;
begin
  if public.is_admin() then
    return new;
  end if;

  select owner_id into v_owner_id from public.restaurants where id = new.restaurant_id;
  v_plan := public.get_owner_plan_tier(v_owner_id);
  v_limit := case v_plan
    when 'pro' then 500
    when 'starter' then 120
    else 25
  end;

  select count(*) into v_count
  from public.menu_items
  where restaurant_id = new.restaurant_id;

  if v_count >= v_limit then
    raise exception 'Plan limit reached: your % plan allows up to % menu items.', v_plan, v_limit;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_menu_item_plan_limit on public.menu_items;
create trigger trg_enforce_menu_item_plan_limit
  before insert on public.menu_items
  for each row execute function public.enforce_menu_item_plan_limit();

-- Revoke direct API RPC execution of trigger functions
revoke execute on function public.enforce_restaurant_plan_limit() from public, anon, authenticated;
revoke execute on function public.enforce_category_plan_limit() from public, anon, authenticated;
revoke execute on function public.enforce_menu_item_plan_limit() from public, anon, authenticated;
