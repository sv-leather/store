-- SV Leather: promotions and promo-code admin panel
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
create policy "published promotions public read" on public.promotions
 for select to anon, authenticated using (published=true);
drop policy if exists "admin promotions management" on public.promotions;
create policy "admin promotions management" on public.promotions
 for all to authenticated
 using ((auth.jwt()->>'email')='admin.sv@svleather.store')
 with check ((auth.jwt()->>'email')='admin.sv@svleather.store');
insert into public.promotions (title,description,image_url,promo_code,published)
select 'Сумка + сумка = кардхолдер в подарок!',
 'Добавьте в корзину любые две сумки и примените промокод FREECARD. Подарочный кардхолдер автоматически появится в корзине.',
 'assets/promo-two-bags.jpeg','FREECARD',true
where not exists (select 1 from public.promotions where upper(promo_code)='FREECARD');
