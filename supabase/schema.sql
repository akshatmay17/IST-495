-- WiseCard database schema for Supabase (Postgres).
-- Only needed if you point the app at YOUR OWN Supabase project.
-- Run it once in Supabase dashboard -> SQL Editor -> New query -> Run.
--
-- Every table belongs to a signed-in user (auth.users). Row Level Security
-- makes sure each user can only read and write their own rows, and
-- "on delete cascade" removes all their data when the account is deleted.

create extension if not exists "pgcrypto";

-- Profile from onboarding / Edit Profile (one row per user)
create table if not exists public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  name               text,
  age                text,
  income             text,
  credit_score       text,
  lifestyles         jsonb default '[]'::jsonb,
  goal               text,
  spending_dining    text,
  spending_groceries text,
  spending_travel    text,
  spending_gas       text,
  spending_shopping  text,
  spending_other     text,
  budget_caps        jsonb,
  updated_at         timestamptz default now()
);

-- Cards in the wallet
create table if not exists public.cards (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  db_id          text,
  name           text not null,
  issuer         text,
  gradient       text,
  accent_color   text,
  balance        numeric default 0,
  credit_limit   numeric default 0,
  min_payment    numeric default 0,
  due_date       text,
  points         numeric default 0,
  apr            text,
  reward_rate    text,
  annual_fee     numeric default 0,
  perks_value    numeric default 0,
  cashback       text,
  category       text,
  signup_bonus   text,
  best_for       jsonb default '[]'::jsonb,
  key_benefits   jsonb default '[]'::jsonb,
  best_places    jsonb default '[]'::jsonb,
  not_good_for   jsonb default '[]'::jsonb,
  opened_date    text,
  bonus_target   numeric default 0,
  bonus_deadline text,
  bonus_progress numeric default 0,
  created_at     timestamptz default now()
);

-- Savings / purchase goals
create table if not exists public.goals (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  emoji      text,
  title      text not null,
  target     numeric not null,
  current    numeric default 0,
  unit       text default '$',
  color      text,
  due        text,
  tips       jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- Net-worth assets
create table if not exists public.assets (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  value      numeric not null,
  created_at timestamptz default now()
);

-- Spending analytics transactions
create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  category    text,
  amount      numeric not null,
  description text,
  card_name   text,
  txn_date    text,
  created_at  timestamptz default now()
);

-- Card applications (for the 5/24-style application tracker)
create table if not exists public.card_applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  issuer      text not null,
  date_opened text,
  created_at  timestamptz default now()
);

-- History of Credit Score Optimizer runs
create table if not exists public.credit_scores (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  score            integer not null,
  risk             numeric,
  profile_snapshot text,
  created_at       timestamptz default now()
);

-- Row Level Security: each user sees only their own rows
alter table public.profiles          enable row level security;
alter table public.cards             enable row level security;
alter table public.goals             enable row level security;
alter table public.assets            enable row level security;
alter table public.transactions      enable row level security;
alter table public.card_applications enable row level security;
alter table public.credit_scores     enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

do $$
declare t text;
begin
  foreach t in array array['cards','goals','assets','transactions','card_applications','credit_scores'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;
