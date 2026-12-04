-- PostgreSQL / Supabase schema for Yash Sawant's portfolio

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  index_label text not null,
  title text not null,
  timeframe text not null,
  domain text not null,
  hook text not null,
  problem text not null,
  architecture text not null,
  stack text[] not null default '{}',
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  timeframe text not null,
  summary text not null,
  category text not null check (category in ('internship', 'leadership')),
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organization text,
  message text not null,
  ip_hash text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.projects enable row level security;
alter table public.experiences enable row level security;
alter table public.contact_messages enable row level security;

-- Public read access for portfolio content
drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects"
  on public.projects for select
  using (true);

drop policy if exists "Public read experiences" on public.experiences;
create policy "Public read experiences"
  on public.experiences for select
  using (true);

-- Contact messages are inserted via server-side service role / API route only
drop policy if exists "Service insert contact_messages" on public.contact_messages;
create policy "Service insert contact_messages"
  on public.contact_messages for insert
  with check (auth.role() = 'service_role');
