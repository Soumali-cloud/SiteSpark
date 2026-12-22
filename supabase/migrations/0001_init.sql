-- Run in the Supabase SQL editor (or `supabase db push`).
create table sites (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  edit_key_hash text not null,
  business jsonb not null,
  copy jsonb not null,
  theme text not null,
  tone text not null,
  build_seconds int,
  created_at timestamptz not null default now()
);

create table events (
  id bigint generated always as identity primary key,
  site_id uuid not null references sites(id) on delete cascade,
  type text not null check (type in ('view', 'submission')),
  created_at timestamptz not null default now()
);
create index events_site_type on events (site_id, type);

create table submissions (
  id bigint generated always as identity primary key,
  site_id uuid not null references sites(id) on delete cascade,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security ON with NO policies = browser (anon key) can read/write nothing.
-- Only our server, using the service-role key, touches these tables.
alter table sites enable row level security;
alter table events enable row level security;
alter table submissions enable row level security;
