create extension if not exists pgcrypto;

create table if not exists public.product_feedback (
  id uuid primary key default gen_random_uuid(),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 3 and 2000),
  feature_request text not null default '' check (char_length(feature_request) <= 2000),
  language text not null check (language in ('en', 'hi', 'hinglish')),
  created_at timestamptz not null default now()
);

alter table public.product_feedback enable row level security;
revoke all on public.product_feedback from public, anon, authenticated;
grant insert on public.product_feedback to anon, authenticated;

drop policy if exists "Anyone can submit validated product feedback" on public.product_feedback;
create policy "Anyone can submit validated product feedback"
  on public.product_feedback
  for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(btrim(comment)) between 3 and 2000
    and char_length(feature_request) <= 2000
    and language in ('en', 'hi', 'hinglish')
  );

create table if not exists public.interview_ai_rate_limits (
  client_hash text primary key check (char_length(client_hash) = 64),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);
alter table public.interview_ai_rate_limits enable row level security;
revoke all on public.interview_ai_rate_limits from public, anon, authenticated;

create or replace function public.consume_interview_ai_rate_limit(
  p_client_hash text,
  p_limit integer default 20,
  p_window_seconds integer default 600
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  current_count integer;
begin
  if p_client_hash is null or p_client_hash !~ '^[0-9a-f]{64}$'
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 30 or p_window_seconds > 3600 then
    return false;
  end if;

  insert into public.interview_ai_rate_limits (client_hash, window_started_at, request_count)
  values (p_client_hash, now(), 1)
  on conflict (client_hash) do update
    set window_started_at = case
          when public.interview_ai_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
            then now()
          else public.interview_ai_rate_limits.window_started_at
        end,
        request_count = case
          when public.interview_ai_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
            then 1
          else public.interview_ai_rate_limits.request_count + 1
        end
  returning request_count into current_count;

  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_interview_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_interview_ai_rate_limit(text, integer, integer) to service_role;
