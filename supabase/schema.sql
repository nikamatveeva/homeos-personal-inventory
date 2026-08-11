-- HomeOS public schema. Run in a new Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  category text not null check (category in ('library','wardrobe','medicine','documents','cosmetics','other')),
  subtitle text check (subtitle is null or char_length(subtitle) <= 200),
  location text not null check (char_length(location) between 1 and 240),
  details text check (details is null or char_length(details) <= 500),
  tags text[] not null default '{}',
  quantity integer not null default 1 check (quantity between 1 and 9999),
  accent text check (accent is null or accent ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now()
);

create index if not exists items_user_created_idx on public.items (user_id, created_at desc);
create index if not exists items_user_category_idx on public.items (user_id, category);
alter table public.items enable row level security;

drop policy if exists "Users can read their own items" on public.items;
create policy "Users can read their own items" on public.items for select using (auth.uid() = user_id);
drop policy if exists "Users can create their own items" on public.items;
create policy "Users can create their own items" on public.items for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update their own items" on public.items;
create policy "Users can update their own items" on public.items for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own items" on public.items;
create policy "Users can delete their own items" on public.items for delete using (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.items to authenticated;
