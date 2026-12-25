-- SV Leather: run in Supabase SQL Editor. Replace admin email if changed.
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), name text not null, price numeric not null,
 category text not null, subcategory text, size text, description text,
 images jsonb not null default '[]'::jsonb, published boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), customer_name text not null,
 phone text not null, address text, note text, items jsonb not null,
 total numeric not null, status text not null default 'new', created_at timestamptz not null default now()
);
alter table public.products enable row level security;
alter table public.orders enable row level security;
create policy "published products public read" on public.products for select to anon, authenticated using (published=true);
create policy "public order insert" on public.orders for insert to anon, authenticated with check (true);
-- Admin-only management via JWT email identity
create policy "admin product management" on public.products for all to authenticated using ((auth.jwt()->>'email')='admin.sv@svleather.store') with check ((auth.jwt()->>'email')='admin.sv@svleather.store');
create policy "admin orders read" on public.orders for select to authenticated using ((auth.jwt()->>'email')='admin.sv@svleather.store');
create policy "admin orders update" on public.orders for update to authenticated using ((auth.jwt()->>'email')='admin.sv@svleather.store') with check ((auth.jwt()->>'email')='admin.sv@svleather.store');
insert into storage.buckets (id,name,public) values ('product-images','product-images',true) on conflict (id) do nothing;
create policy "public images read" on storage.objects for select using (bucket_id='product-images');
create policy "admin image upload" on storage.objects for insert to authenticated with check (bucket_id='product-images' and (auth.jwt()->>'email')='admin.sv@svleather.store');
create policy "admin image delete" on storage.objects for delete to authenticated using (bucket_id='product-images' and (auth.jwt()->>'email')='admin.sv@svleather.store');

-- Promotions / promo codes management
create table if not exists public.promotions (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text not null default '',
 image_url text not null,
 promo_code text,
 published boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.promotions enable row level security;
drop policy if exists "published promotions public read" on public.promotions;
create policy "published promotions public read" on public.promotions for select to anon, authenticated using (published=true);
drop policy if exists "admin promotions management" on public.promotions;
create policy "admin promotions management" on public.promotions for all to authenticated
using ((auth.jwt()->>'email')='admin.sv@svleather.store')
with check ((auth.jwt()->>'email')='admin.sv@svleather.store');
insert into public.promotions (title,description,image_url,promo_code,published)
select 'Сумка + сумка = кардхолдер в подарок!',
'Добавьте в корзину любые две сумки и примените промокод FREECARD. Подарочный кардхолдер автоматически появится в корзине.',
'assets/promo-two-bags.jpeg','FREECARD',true
where not exists (select 1 from public.promotions where upper(promo_code)='FREECARD');
