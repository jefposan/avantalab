create table public.marketplace_price_account_rotation (
  empresa_id uuid primary key references public.empresas(id) on delete cascade,
  last_connection_id uuid
);

alter table public.marketplace_price_account_rotation enable row level security;
revoke all on public.marketplace_price_account_rotation from public, anon, authenticated;

create function public.marketplace_next_price_account(p_empresa_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  previous_connection uuid;
  next_connection uuid;
begin
  insert into public.marketplace_price_account_rotation (empresa_id)
    values (p_empresa_id) on conflict do nothing;

  select last_connection_id into previous_connection
    from public.marketplace_price_account_rotation where empresa_id = p_empresa_id for update;

  select id into next_connection
    from public.marketplace_connections
    where empresa_id = p_empresa_id and provider = 'mercado_livre'
      and status = 'connected' and token_sealed is not null
    order by (id <= previous_connection) nulls first, id
    limit 1;

  if next_connection is not null then
    update public.marketplace_price_account_rotation set last_connection_id = next_connection
      where empresa_id = p_empresa_id;
  end if;
  return next_connection;
end;
$$;

revoke execute on function public.marketplace_next_price_account(uuid) from public, anon, authenticated;
grant execute on function public.marketplace_next_price_account(uuid) to service_role;
