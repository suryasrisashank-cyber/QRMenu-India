-- QRMenu India — Supabase Storage Bucket & Policies
-- Stores restaurant logos and food item photos inside user-owned folder prefixes:
--   menu-assets/{auth.uid()}/{filename}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-assets',
  'menu-assets',
  true,
  2097152, -- 2 MB hard limit
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Anyone can view public restaurant logos & food item photos
drop policy if exists "menu_assets_public_read" on storage.objects;
create policy "menu_assets_public_read"
  on storage.objects for select
  using (bucket_id = 'menu-assets');

-- Authenticated users can upload only inside their own {auth.uid()}/ folder
drop policy if exists "menu_assets_owner_insert" on storage.objects;
create policy "menu_assets_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'menu-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can update only their own objects
drop policy if exists "menu_assets_owner_update" on storage.objects;
create policy "menu_assets_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'menu-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can delete only their own objects
drop policy if exists "menu_assets_owner_delete" on storage.objects;
create policy "menu_assets_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'menu-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
