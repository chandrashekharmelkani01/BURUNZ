-- BURUNZ admin catalogue, aggregate visits, and permission-based marketing.
-- Run once in Supabase SQL Editor after schema.sql.

alter table public.profiles
  add column if not exists marketing_opt_in boolean not null default false;
grant update (marketing_opt_in) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, marketing_opt_in)
  values (new.id, lower(coalesce(new.email, '')), coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.raw_user_meta_data ->> 'marketing_opt_in', 'false') = 'true')
  on conflict (id) do nothing;
  return new;
end;
$$;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('perfume', 'candle')),
  audience text not null default 'unisex' check (audience in ('him', 'her', 'unisex', 'all')),
  description text not null default '',
  family text not null default '',
  price numeric(12,2) check (price is null or price >= 0),
  image_url text not null default '',
  image_path text not null default '',
  tone text not null default 'sand',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_active_sort_idx on public.products (is_active, category, sort_order);
alter table public.products add column if not exists volume_ml integer check (volume_ml is null or volume_ml > 0);
alter table public.products add column if not exists notes_top text not null default '';
alter table public.products add column if not exists notes_heart text not null default '';
alter table public.products add column if not exists notes_base text not null default '';
alter table public.products add column if not exists inspiration text not null default '';
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated;
drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products" on public.products for select to anon, authenticated using (is_active or (select public.is_admin()));
drop policy if exists "Admins can add products" on public.products;
create policy "Admins can add products" on public.products for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products" on public.products for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  image_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_images_product_sort_idx on public.product_images (product_id, sort_order, created_at);
alter table public.product_images enable row level security;
revoke all on public.product_images from anon, authenticated;
grant select, insert, delete on public.product_images to anon, authenticated;
drop policy if exists "Public can read active product images" on public.product_images;
create policy "Public can read active product images" on public.product_images for select to anon, authenticated using (
  exists (select 1 from public.products where products.id = product_images.product_id and products.is_active)
  or (select public.is_admin())
);
drop policy if exists "Admins can add product images" on public.product_images;
create policy "Admins can add product images" on public.product_images for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can remove product images" on public.product_images;
create policy "Admins can remove product images" on public.product_images for delete to authenticated using ((select public.is_admin()));

create table if not exists public.site_content_images (
  content_key text primary key check (content_key in ('home-hero','new-arrivals','philosophy')),
  image_url text not null,
  image_path text not null default '',
  alt_text text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.site_content_images enable row level security;
revoke all on public.site_content_images from anon, authenticated;
grant select on public.site_content_images to anon, authenticated;
grant insert, update on public.site_content_images to authenticated;
drop policy if exists "Anyone can read homepage images" on public.site_content_images;
create policy "Anyone can read homepage images" on public.site_content_images for select to anon, authenticated using (true);
drop policy if exists "Admins can edit homepage images" on public.site_content_images;
create policy "Admins can edit homepage images" on public.site_content_images for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

insert into public.site_content_images (content_key,image_url,alt_text) values
 ('home-hero','https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1600&q=90','BURUNZ signature fragrance, captured in soft golden light'),
 ('new-arrivals','https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1400&q=90','A luminous BURUNZ signature fragrance'),
 ('philosophy','https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=1200&q=88','A quiet, warmly lit space that inspires the BURUNZ fragrance collection')
on conflict (content_key) do nothing;

insert into public.products (slug, name, category, audience, family, price, image_url, tone, sort_order)
values
 ('noir','NOIR','perfume','unisex','WOODY · AMBER · MYSTERY',2499,'https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=88','sand',1),
 ('eclat','ÉCLAT','perfume','her','FLORAL · MUSK · ELEGANCE',2299,'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=88','rose',2),
 ('oud-royal','OUD ROYAL','perfume','him','OUD · SPICE · DEPTH',2799,'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=88','dark',3),
 ('candle-no-01','CANDLE NO. 01','candle','all','BURUNZ CANDLE EDIT',null,'https://images.unsplash.com/photo-1757688525739-8d1e13daf44f?auto=format&fit=crop&fm=jpg&q=85&w=1400','sand',1),
 ('candle-no-02','CANDLE NO. 02','candle','all','BURUNZ CANDLE EDIT',null,'https://images.unsplash.com/photo-1643717714079-b5c739c1e420?auto=format&fit=crop&fm=jpg&q=85&w=1400','dark',2)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "Admins can read product images" on storage.objects;
create policy "Admins can read product images" on storage.objects for select to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin())) with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));

create table if not exists public.site_visits_daily (
  visit_date date not null default current_date,
  page_path text not null,
  visits bigint not null default 0,
  primary key (visit_date, page_path)
);
alter table public.site_visits_daily enable row level security;
revoke all on public.site_visits_daily from anon, authenticated;
grant select on public.site_visits_daily to authenticated;
drop policy if exists "Admins can read aggregate site visits" on public.site_visits_daily;
create policy "Admins can read aggregate site visits" on public.site_visits_daily for select to authenticated using ((select public.is_admin()));
create or replace function public.record_site_visit(visit_path text)
returns void language plpgsql security definer set search_path = '' as $$
declare safe_path text;
begin
  safe_path := left(coalesce(nullif(visit_path, ''), '/'), 180);
  if left(safe_path, 1) <> '/' or safe_path like '/admin%' or safe_path like '/account%' or safe_path like '/login%' or safe_path like '/auth%' then return; end if;
  insert into public.site_visits_daily (visit_date, page_path, visits)
  values (current_date, safe_path, 1)
  on conflict (visit_date, page_path) do update set visits = public.site_visits_daily.visits + 1;
end;
$$;
revoke all on function public.record_site_visit(text) from public;
grant execute on function public.record_site_visit(text) to anon, authenticated;

create table if not exists public.marketing_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(subject) between 1 and 160),
  body text not null check (char_length(body) between 1 and 5000),
  status text not null default 'draft' check (status in ('draft')),
  created_at timestamptz not null default now()
);
alter table public.marketing_campaigns enable row level security;
revoke all on public.marketing_campaigns from anon, authenticated;
grant select, insert on public.marketing_campaigns to authenticated;
drop policy if exists "Admins can manage campaign drafts" on public.marketing_campaigns;
create policy "Admins can manage campaign drafts" on public.marketing_campaigns for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

