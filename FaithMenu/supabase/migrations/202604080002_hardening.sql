create index if not exists prayers_channel_status_anointed_created_idx
  on public.prayers (channel_id, status, is_anointed desc, created_at desc);

create index if not exists prayers_channel_message_created_idx
  on public.prayers (channel_id, message, created_at desc);

create index if not exists prayers_channel_user_created_idx
  on public.prayers (channel_id, twitch_user_id, created_at desc);

create or replace function public.increment_faith_meter(
  p_channel_id text,
  p_delta integer
)
returns public.faith_meter
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_row public.faith_meter;
  settings_threshold integer;
  existing_threshold integer;
begin
  select threshold into settings_threshold
  from public.channel_settings
  where channel_id = p_channel_id;

  select threshold into existing_threshold
  from public.faith_meter
  where channel_id = p_channel_id;

  settings_threshold := coalesce(settings_threshold, existing_threshold, 500);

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
