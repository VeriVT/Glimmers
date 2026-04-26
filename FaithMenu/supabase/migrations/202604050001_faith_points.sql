create extension if not exists "pgcrypto";

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.faith_meter (
  channel_id text primary key,
  total_points integer not null default 0 check (total_points >= 0),
  threshold integer not null default 500 check (threshold > 0),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.channel_settings (
  channel_id text primary key,
  threshold integer not null default 500 check (threshold > 0),
  auto_approve_categories text[] not null default array['gratitude', 'blessing']::text[],
  duplicate_window_seconds integer not null default 300 check (duplicate_window_seconds >= 0),
  blocked_terms text[] not null default array[]::text[],
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.prayers (
  id uuid primary key default gen_random_uuid(),
  channel_id text not null,
  twitch_user_id text,
  display_name text not null,
  category text not null check (category in ('blessing', 'confession', 'request', 'gratitude', 'omen')),
  message text not null check (char_length(message) between 1 and 220),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_anointed boolean not null default false,
  source text not null default 'mixitup',
  created_at timestamptz not null default timezone('utc', now()),
  moderated_at timestamptz,
  moderated_by text
);

create table if not exists public.faith_events (
  id uuid primary key default gen_random_uuid(),
  channel_id text not null,
  delta integer not null,
  event_type text not null,
  actor_name text not null,
  source text not null default 'mixitup',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.redeem_events (
  id text primary key,
  channel_id text not null,
  redemption_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default timezone('utc', now())
);

create index if not exists prayers_channel_status_created_idx
  on public.prayers (channel_id, status, created_at desc);

create index if not exists faith_events_channel_created_idx
  on public.faith_events (channel_id, created_at desc);

drop trigger if exists touch_faith_meter_updated_at on public.faith_meter;
create trigger touch_faith_meter_updated_at
before update on public.faith_meter
for each row
execute procedure public.touch_updated_at();

drop trigger if exists touch_channel_settings_updated_at on public.channel_settings;
create trigger touch_channel_settings_updated_at
before update on public.channel_settings
for each row
execute procedure public.touch_updated_at();

create or replace function public.increment_faith_meter(
  p_channel_id text,
  p_delta integer
)
returns public.faith_meter
language plpgsql
security definer
as $$
declare
  updated_row public.faith_meter;
  settings_threshold integer;
begin
  select threshold into settings_threshold
  from public.channel_settings
  where channel_id = p_channel_id;

  if settings_threshold is null then
    settings_threshold := 500;
  end if;

  insert into public.faith_meter (channel_id, total_points, threshold)
  values (p_channel_id, greatest(p_delta, 0), settings_threshold)
  on conflict (channel_id)
  do update set
    total_points = greatest(public.faith_meter.total_points + p_delta, 0),
    threshold = settings_threshold,
    updated_at = timezone('utc', now())
  returning * into updated_row;

  return updated_row;
end;
$$;

alter table public.prayers enable row level security;
alter table public.faith_meter enable row level security;
alter table public.channel_settings enable row level security;
alter table public.faith_events enable row level security;
alter table public.redeem_events enable row level security;

drop policy if exists "Public can read approved prayers" on public.prayers;
create policy "Public can read approved prayers"
on public.prayers
for select
to anon, authenticated
using (status = 'approved');

drop policy if exists "Public can read faith meter" on public.faith_meter;
create policy "Public can read faith meter"
on public.faith_meter
for select
to anon, authenticated
using (true);

-- Writes are handled through service-role edge functions.
