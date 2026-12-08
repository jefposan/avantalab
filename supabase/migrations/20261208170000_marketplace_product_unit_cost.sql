alter table public.marketplace_products add column unit_cost_cents bigint
  check (unit_cost_cents between 0 and 9999999999);

-- Salva custo e ficha na mesma transação, preservando permissões e idempotência dos comandos existentes.
create function public.marketplace_product_save_with_cost(
  p_empresa_id uuid, p_actor_id uuid, p_action text, p_data jsonb,
  p_request_key uuid, p_unit_cost_cents bigint
)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  saved jsonb;
  replayed boolean;
begin
  if p_action not in ('create', 'editor_update') or p_unit_cost_cents not between 0 and 9999999999 then
    raise exception 'Confira o custo unitário do produto.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_empresa_id::text || ':' || p_request_key::text, 0));
  select exists (
    select 1 from public.marketplace_product_operations
      where empresa_id = p_empresa_id and request_key = p_request_key
  ) into replayed;
  if p_action = 'editor_update' then
    saved := public.marketplace_product_editor_save(p_empresa_id, p_actor_id,
      (p_data->>'product_id')::uuid, (p_data->>'revision')::bigint,
      p_data - 'product_id' - 'revision', p_request_key);
  else
    saved := public.marketplace_product_command(p_empresa_id, p_actor_id, 'create', p_data, p_request_key);
  end if;
  if not replayed then
    update public.marketplace_products set unit_cost_cents = p_unit_cost_cents
      where empresa_id = p_empresa_id and id = (saved->>'product_id')::uuid and archived_at is null;
    if not found then
      raise exception 'Produto não encontrado nesta empresa.';
    end if;
  end if;
  return saved;
end;
$$;
revoke execute on function public.marketplace_product_save_with_cost(uuid, uuid, text, jsonb, uuid, bigint) from public, anon, authenticated;
grant execute on function public.marketplace_product_save_with_cost(uuid, uuid, text, jsonb, uuid, bigint) to service_role;
notify pgrst, 'reload schema';
