-- Run this once in the Supabase SQL editor.

create table if not exists public.orders (
  id uuid primary key,
  status text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);

-- Only the server (service role key) reads and writes orders.
alter table public.orders enable row level security;

-- Private storage buckets for guest photos and finished kits.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false), ('kits', 'kits', false)
on conflict (id) do nothing;
