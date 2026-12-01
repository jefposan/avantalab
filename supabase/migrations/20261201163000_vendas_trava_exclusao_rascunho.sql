-- Compartilha a trava de linha do gatilho prevent_deleted_draft_emission,
-- sem conceder UPDATE no retrato fiscal imutável ao runtime.
create function fiscal_private.lock_nfe_draft_for_delete(p_company_id uuid, p_draft_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.vendas_runtime_empresa_liberada(p_company_id) then
    return false;
  end if;

  perform 1
  from public.vendas_fiscal_rascunhos
  where empresa_id = p_company_id and id = p_draft_id and documento_tipo = 'nfe'
  for update;

  return found;
end;
$$;

revoke all on function fiscal_private.lock_nfe_draft_for_delete(uuid, uuid) from public, anon, authenticated, service_role, avanta_vendas_runtime;
grant execute on function fiscal_private.lock_nfe_draft_for_delete(uuid, uuid) to avanta_vendas_runtime, service_role;
