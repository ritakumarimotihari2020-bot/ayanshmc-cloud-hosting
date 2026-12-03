-- AYANSHMC Cloud Hosting: Supabase starter schema
-- Run this in Supabase Dashboard > SQL Editor.
-- IMPORTANT: never put the Supabase service_role key in browser code.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  points bigint not null default 0 check (points >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.servers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  edition text not null default 'java' check (edition in ('java','bedrock','both')),
  status text not null default 'pending' check (status in ('pending','provisioning','online','offline','error')),
  ram_gb integer not null default 2 check (ram_gb in (2,4,8)),
  created_at timestamptz not null default now()
);

create table if not exists public.playtime_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  server_id uuid not null references public.servers(id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  verified_minutes integer not null default 0 check (verified_minutes >= 0),
  rewarded boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.point_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  points_delta integer not null check (points_delta <> 0),
  reason text not null,
  session_id uuid references public.playtime_sessions(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists servers_owner_id_idx on public.servers(owner_id);
create index if not exists sessions_user_id_idx on public.playtime_sessions(user_id);
create index if not exists ledger_user_id_idx on public.point_ledger(user_id);

alter table public.profiles enable row level security;
alter table public.servers enable row level security;
alter table public.playtime_sessions enable row level security;
alter table public.point_ledger enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "Users can update own username" on public.profiles;
create policy "Users can update own username" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can read own servers" on public.servers;
create policy "Users can read own servers" on public.servers
  for select to authenticated using (auth.uid() = owner_id);

drop policy if exists "Users can request own servers" on public.servers;
create policy "Users can request own servers" on public.servers
  for insert to authenticated with check (auth.uid() = owner_id);

drop policy if exists "Users can read own sessions" on public.playtime_sessions;
create policy "Users can read own sessions" on public.playtime_sessions
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can read own point history" on public.point_ledger;
create policy "Users can read own point history" on public.point_ledger
  for select to authenticated using (auth.uid() = user_id);

-- No browser insert/update policies for points, sessions, or RAM.
-- A trusted server-side host agent must verify playtime and award points.
-- Server provisioning and RAM changes must also happen on a trusted backend.
