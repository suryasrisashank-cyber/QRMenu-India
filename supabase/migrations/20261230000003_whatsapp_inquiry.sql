-- QRMenu India v1.2 — Optional WhatsApp Table Inquiry Flag
-- Defaults to false so public menus remain pure read-only unless owner enables it.

alter table public.restaurants
  add column if not exists whatsapp_inquiry_enabled boolean not null default false;
