create table public.marketplace_catalog_search_gate (
  scope text primary key,
  next_at timestamptz not null default '-infinity',
  strikes integer not null default 0
);

alter table public.marketplace_catalog_search_gate enable row level security;
revoke all on public.marketplace_catalog_search_gate from public, anon, authenticated;

create function public.marketplace_catalog_search_claim(p_scope text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  available_at timestamptz;
  current_time_at_lock timestamptz;
begin
  insert into public.marketplace_catalog_search_gate (scope) values (p_scope) on conflict do nothing;
  select next_at into available_at from public.marketplace_catalog_search_gate where scope = p_scope for update;
  current_time_at_lock := clock_timestamp();
  if available_at > current_time_at_lock then
    return ceil(extract(epoch from (available_at - current_time_at_lock)) * 1000)::integer;
  end if;
  update public.marketplace_catalog_search_gate
    set next_at = current_time_at_lock + interval '10 seconds' where scope = p_scope;
  return 0;
end;
$$;

create function public.marketplace_catalog_search_result(p_scope text, p_limited boolean, p_retry_seconds integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  wait_seconds integer;
begin
  if not p_limited then
    update public.marketplace_catalog_search_gate set strikes = 0 where scope = p_scope;
    return 0;
  end if;
  update public.marketplace_catalog_search_gate
    set next_at = greatest(next_at, clock_timestamp() + make_interval(secs => coalesce(p_retry_seconds, case when strikes = 0 then 30 else 60 end))),
        strikes = 1
    where scope = p_scope
    returning greatest(1, ceil(extract(epoch from (next_at - clock_timestamp())))::integer) into wait_seconds;
  return wait_seconds;
end;
$$;

revoke execute on function public.marketplace_catalog_search_claim(text) from public, anon, authenticated;
revoke execute on function public.marketplace_catalog_search_result(text, boolean, integer) from public, anon, authenticated;
grant execute on function public.marketplace_catalog_search_claim(text) to service_role;
grant execute on function public.marketplace_catalog_search_result(text, boolean, integer) to service_role;
