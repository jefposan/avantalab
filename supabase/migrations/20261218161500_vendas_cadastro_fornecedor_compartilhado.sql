begin;

-- A mesma transação atende Vendas e o cadastro de produto em Custos.
create function public.vendas_cadastrar_fornecedor_rpc(
  p_empresa_id uuid, p_usuario_id uuid, p_nome text, p_documento text,
  p_contato text, p_email text, p_telefone text
) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  fornecedor public.vendas_fornecedores;
  proximo_codigo bigint;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('vendas:fornecedor:' || p_empresa_id::text, 0));

  if nullif(p_documento, '') is not null then
    select * into fornecedor from public.vendas_fornecedores
    where empresa_id = p_empresa_id and documento = p_documento;
    if found then
      return jsonb_build_object('fornecedor', to_jsonb(fornecedor), 'reaproveitado', true);
    end if;
  end if;

  select coalesce(max(codigo), 0) + 1 into proximo_codigo
    from public.vendas_fornecedores where empresa_id = p_empresa_id;

  insert into public.vendas_fornecedores (
    empresa_id, codigo, documento, razao_social, contato_principal, email,
    telefone, situacao, criado_por, atualizado_por
  ) values (
    p_empresa_id, proximo_codigo, nullif(p_documento, ''), p_nome, nullif(p_contato, ''),
    nullif(p_email, ''), nullif(p_telefone, ''), 'ativo', p_usuario_id, p_usuario_id
  ) returning * into fornecedor;

  insert into public.vendas_eventos (empresa_id, recurso_tipo, recurso_id, evento, resumo, metadados, criado_por)
  values (p_empresa_id, 'fornecedor', fornecedor.id, 'fornecedor_criado',
    'Fornecedor cadastrado para entradas de estoque.',
    jsonb_build_object('code', fornecedor.codigo, 'document', coalesce(p_documento, '')), p_usuario_id);

  return jsonb_build_object('fornecedor', to_jsonb(fornecedor), 'reaproveitado', false);
end
$$;

revoke all on function public.vendas_cadastrar_fornecedor_rpc(uuid, uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.vendas_cadastrar_fornecedor_rpc(uuid, uuid, text, text, text, text, text)
  to service_role, avanta_vendas_runtime;

commit;
