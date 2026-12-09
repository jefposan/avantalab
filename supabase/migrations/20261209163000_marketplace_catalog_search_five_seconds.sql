create or replace function public.marketplace_catalog_search_claim(p_scope text)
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
    set next_at = current_time_at_lock + interval '5 seconds' where scope = p_scope;
  return 0;
end;
$$;
