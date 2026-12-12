-- As origens de cálculo são internas. A Gestão recebe uma entrada por perfil e mês.
alter table public.vendas_mobile_receitas_gestao_conta
  add column if not exists valor_contribuicao numeric(12,2),
  alter column faturamento_entrada_id drop not null,
  drop constraint if exists vendas_mobile_receitas_gestao_conta_faturamento_entrada_id_key,
  drop constraint if exists vendas_mobile_receitas_gestao_conta_faturamento_entrada_id_fkey;
alter table public.vendas_mobile_receitas_gestao_usuario
  add column if not exists valor_contribuicao numeric(12,2),
  alter column faturamento_entrada_id drop not null,
  drop constraint if exists vendas_mobile_receitas_gestao_usuari_faturamento_entrada_id_key,
  drop constraint if exists vendas_mobile_receitas_gestao_usuar_faturamento_entrada_id_fkey;

update public.vendas_mobile_receitas_gestao_conta m
set valor_contribuicao = f.valor
from public.faturamentos_entradas f
where f.id = m.faturamento_entrada_id and m.valor_contribuicao is null;
update public.vendas_mobile_receitas_gestao_usuario m
set valor_contribuicao = f.valor
from public.faturamentos_entradas f
where f.id = m.faturamento_entrada_id and m.valor_contribuicao is null;

alter table public.vendas_mobile_receitas_gestao_conta
  alter column valor_contribuicao set not null,
  add constraint receitas_vendas_conta_entrada_mensal_fk foreign key (faturamento_entrada_id)
    references public.faturamentos_entradas(id) on delete set null;
alter table public.vendas_mobile_receitas_gestao_usuario
  alter column valor_contribuicao set not null,
  add constraint receitas_vendas_usuario_entrada_mensal_fk foreign key (faturamento_entrada_id)
    references public.faturamentos_entradas(id) on delete set null;

create or replace function public.usar_conta_na_receita_vendas_mobile(p_empresa uuid, p_mes date)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.vendas_mobile_contas_perfis_financeiros p
    where p.empresa_id = p_empresa and p.vigente_desde < p_mes + interval '1 month'
  ) or exists (
    select 1 from public.vendas_mobile_receitas_gestao_conta m
    where m.empresa_id = p_empresa and m.competencia = p_mes
  );
$$;

create or replace function public.consolidar_receita_vendas_mobile(p_empresa uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  meses constant text[] := array['JANEIRO','FEVEREIRO','MARÇO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'];
  mes_referencia date;
  ano_atual integer;
  nome_mes text;
  valor_atual numeric;
  entrada_mensal uuid;
  total_anterior numeric;
  ajuste numeric;
  alterou_centro boolean;
  excluiu_centro boolean;
  dia_atual integer := extract(day from timezone('America/Sao_Paulo', now()));
  sync_anterior text := current_setting('app.vendas_mobile_sync', true);
begin
  if p_empresa is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('vendas-receita-mensal:' || p_empresa::text, 0));
  perform set_config('app.vendas_mobile_sync', '1', true);

  for mes_referencia in
    select m.competencia from public.vendas_mobile_receitas_gestao_conta m where m.empresa_id = p_empresa
    union
    select m.competencia from public.vendas_mobile_receitas_gestao_usuario m where m.empresa_id = p_empresa
    union
    select make_date(f.ano, array_position(meses, f.mes), 1)
    from public.faturamentos_entradas f
    where f.empresa_id = p_empresa and f.tipo_obs = 'vendas_mobile_sistema' and f.mes = any(meses)
    order by 1
  loop
    ano_atual := extract(year from mes_referencia);
    nome_mes := meses[extract(month from mes_referencia)::integer];
    if public.usar_conta_na_receita_vendas_mobile(p_empresa, mes_referencia) then
      select coalesce(sum(m.valor_contribuicao), 0) into valor_atual
      from public.vendas_mobile_receitas_gestao_conta m
      where m.empresa_id = p_empresa and m.competencia = mes_referencia;
    else
      select coalesce(sum(m.valor_contribuicao), 0) into valor_atual
      from public.vendas_mobile_receitas_gestao_usuario m
      where m.empresa_id = p_empresa and m.competencia = mes_referencia;
    end if;

    select coalesce(sum(f.valor), 0) into total_anterior
    from public.faturamentos_entradas f
    where f.empresa_id = p_empresa and f.ano = ano_atual and f.mes = nome_mes and f.tipo_obs = 'vendas_mobile_sistema';
    select f.id into entrada_mensal
    from public.faturamentos_entradas f
    where f.empresa_id = p_empresa and f.ano = ano_atual and f.mes = nome_mes and f.tipo_obs = 'vendas_mobile_sistema'
    order by exists (select 1 from public.vendas_mobile_receitas_gestao_conta m where m.faturamento_entrada_id = f.id) desc, f.created_at, f.id
    limit 1;

    alterou_centro := false;
    if valor_atual > 0 then
      if entrada_mensal is null then
        insert into public.faturamentos_entradas (empresa_id, ano, mes, dia, origem, valor, tipo_obs, criado_por)
        values (p_empresa, ano_atual, nome_mes, least(dia_atual, extract(day from mes_referencia + interval '1 month - 1 day')::integer),
          'Vendas Mobile', valor_atual, 'vendas_mobile_sistema', auth.uid())
        returning id, centro_custo_id is not null into entrada_mensal, alterou_centro;
      else
        update public.faturamentos_entradas set valor = valor_atual
        where id = entrada_mensal and valor is distinct from valor_atual
        returning centro_custo_id is not null into alterou_centro;
      end if;
    else
      entrada_mensal := null;
    end if;

    update public.vendas_mobile_receitas_gestao_conta m set faturamento_entrada_id = entrada_mensal
    where m.empresa_id = p_empresa and m.competencia = mes_referencia and m.faturamento_entrada_id is distinct from entrada_mensal;
    update public.vendas_mobile_receitas_gestao_usuario m set faturamento_entrada_id = entrada_mensal
    where m.empresa_id = p_empresa and m.competencia = mes_referencia and m.faturamento_entrada_id is distinct from entrada_mensal;
    with removidas as (
      delete from public.faturamentos_entradas f
      where f.empresa_id = p_empresa and f.ano = ano_atual and f.mes = nome_mes
        and f.tipo_obs = 'vendas_mobile_sistema' and f.id is distinct from entrada_mensal
      returning f.centro_custo_id
    )
    select coalesce(bool_or(centro_custo_id is not null), false) into excluiu_centro from removidas;

    ajuste := valor_atual - total_anterior;
    if alterou_centro or excluiu_centro then
      -- O gatilho de centros já recalcula o total. Releia após todas as alterações do mês.
      update public.faturamentos set valor = (
        select coalesce(sum(f.valor), 0) from public.faturamentos_entradas f
        where f.empresa_id = p_empresa and f.ano = ano_atual and f.mes = nome_mes
          and coalesce(f.status, '') <> 'prevista'
      )
      where empresa_id = p_empresa and ano = ano_atual and mes = nome_mes;
    elsif ajuste <> 0 then
      insert into public.faturamentos (empresa_id, ano, mes, valor)
      values (p_empresa, ano_atual, nome_mes, greatest(0, ajuste))
      on conflict (empresa_id, ano, mes) do update set valor = greatest(0, public.faturamentos.valor + ajuste);
    end if;
  end loop;
  perform set_config('app.vendas_mobile_sync', coalesce(sync_anterior, ''), true);
end;
$$;

create or replace function public.sincronizar_receita_vendas_mobile_fonte(p_empresa uuid, p_conta uuid, p_usuario uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  base text;
  periodo record;
begin
  if p_empresa is null or (p_conta is null) = (p_usuario is null) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('vendas-receita-mensal:' || p_empresa::text, 0));
  if p_conta is not null then
    select i.base_receita into base from public.vendas_mobile_contas_integracao_gestao i where i.conta_id = p_conta;
    delete from public.vendas_mobile_receitas_gestao_conta m where m.empresa_id = p_empresa and m.conta_id = p_conta;
  else
    select i.base_receita into base from public.vendas_mobile_integracao_gestao i where i.empresa_id = p_empresa;
    delete from public.vendas_mobile_receitas_gestao_usuario m where m.empresa_id = p_empresa and m.user_id = p_usuario;
  end if;
  base := coalesce(base, 'recebidos');

  for periodo in
    select date_trunc('month', fonte.dia)::date as competencia, sum(fonte.valor) as valor
    from (
      select p.data_pagamento as dia, p.valor
      from public.vendas_mobile_pagamentos p
      where base = 'recebidos' and p.empresa_id = p_empresa
        and (p.conta_id = p_conta or p.user_id = p_usuario)
      union all
      select timezone('America/Sao_Paulo', p.criado_em)::date as dia, p.total
      from public.vendas_mobile_pedidos p
      where base = 'vendidos' and p.empresa_id = p_empresa
        and (p.conta_id = p_conta or p.user_id = p_usuario)
        and coalesce(lower(p.status), '') not in ('cancelada','convertida')
        and coalesce(lower(p.forma_pagamento), '') not like '%consign%' and p.total > 0
    ) fonte
    where fonte.dia is not null
    group by 1 having sum(fonte.valor) > 0
  loop
    if p_conta is not null then
      insert into public.vendas_mobile_receitas_gestao_conta (conta_id, empresa_id, competencia, valor_contribuicao)
      values (p_conta, p_empresa, periodo.competencia, periodo.valor);
    elsif not public.usar_conta_na_receita_vendas_mobile(p_empresa, periodo.competencia) then
      insert into public.vendas_mobile_receitas_gestao_usuario (user_id, empresa_id, competencia, valor_contribuicao)
      values (p_usuario, p_empresa, periodo.competencia, periodo.valor);
    end if;
  end loop;
  perform public.consolidar_receita_vendas_mobile(p_empresa);
end;
$$;

create or replace function public.sincronizar_receita_vendas_mobile_conta(p_conta_id uuid, p_empresa_id uuid)
returns void language sql security definer set search_path = '' as $$
  select public.sincronizar_receita_vendas_mobile_fonte(p_empresa_id, p_conta_id, null);
$$;

create or replace function public.sincronizar_receita_vendas_mobile_usuario(p_user_id uuid, p_empresa_id uuid)
returns void language sql security definer set search_path = '' as $$
  select public.sincronizar_receita_vendas_mobile_fonte(p_empresa_id, null, p_user_id);
$$;

create or replace function public.desvincular_receita_vendas_mobile_fonte(p_empresa uuid, p_conta uuid, p_usuario uuid, p_apagar boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  fonte record;
  centro_historico uuid;
  sync_anterior text := current_setting('app.vendas_mobile_sync', true);
begin
  if p_empresa is null or (p_conta is null) = (p_usuario is null) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('vendas-receita-mensal:' || p_empresa::text, 0));
  if not p_apagar then
    perform set_config('app.vendas_mobile_sync', '1', true);
    for fonte in
      select m.valor_contribuicao, f.ano, f.mes, f.dia
      from public.vendas_mobile_receitas_gestao_conta m
      join public.faturamentos_entradas f on f.id = m.faturamento_entrada_id
      where m.empresa_id = p_empresa and m.conta_id = p_conta
      union all
      select m.valor_contribuicao, f.ano, f.mes, f.dia
      from public.vendas_mobile_receitas_gestao_usuario m
      join public.faturamentos_entradas f on f.id = m.faturamento_entrada_id
      where m.empresa_id = p_empresa and m.user_id = p_usuario
        and not public.usar_conta_na_receita_vendas_mobile(p_empresa, m.competencia)
    loop
      insert into public.faturamentos_entradas (empresa_id, ano, mes, dia, origem, valor, tipo_obs, criado_por)
      values (p_empresa, fonte.ano, fonte.mes, fonte.dia, 'Vendas Mobile — histórico desvinculado',
        fonte.valor_contribuicao, 'vendas_mobile_desvinculado', auth.uid())
      returning centro_custo_id into centro_historico;
      if centro_historico is null then
        update public.faturamentos set valor = valor + fonte.valor_contribuicao
        where empresa_id = p_empresa and ano = fonte.ano and mes = fonte.mes;
      end if;
    end loop;
    perform set_config('app.vendas_mobile_sync', coalesce(sync_anterior, ''), true);
  end if;
  if p_conta is not null then
    delete from public.vendas_mobile_receitas_gestao_conta m where m.empresa_id = p_empresa and m.conta_id = p_conta;
  else
    delete from public.vendas_mobile_receitas_gestao_usuario m where m.empresa_id = p_empresa and m.user_id = p_usuario;
  end if;
  perform public.consolidar_receita_vendas_mobile(p_empresa);
end;
$$;

create or replace function public.desvincular_receitas_vendas_mobile_conta(p_conta_id uuid, p_empresa_id uuid, p_apagar boolean)
returns void language sql security definer set search_path = '' as $$
  select public.desvincular_receita_vendas_mobile_fonte(p_empresa_id, p_conta_id, null, p_apagar);
$$;

create or replace function public.desvincular_receitas_vendas_mobile_usuario(p_user_id uuid, p_empresa_id uuid, p_apagar boolean)
returns void language sql security definer set search_path = '' as $$
  select public.desvincular_receita_vendas_mobile_fonte(p_empresa_id, null, p_user_id, p_apagar);
$$;

revoke all on function public.usar_conta_na_receita_vendas_mobile(uuid, date) from public, anon, authenticated;
revoke all on function public.consolidar_receita_vendas_mobile(uuid) from public, anon, authenticated;
revoke all on function public.sincronizar_receita_vendas_mobile_fonte(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.desvincular_receita_vendas_mobile_fonte(uuid, uuid, uuid, boolean) from public, anon, authenticated;

-- Reconcilia somente entradas automáticas com origens conhecidas.
do $$
declare perfil uuid;
begin
  if exists (
    select 1 from public.faturamentos_entradas f where f.tipo_obs = 'vendas_mobile_sistema'
      and not exists (select 1 from public.vendas_mobile_receitas_gestao_conta m where m.faturamento_entrada_id = f.id)
      and not exists (select 1 from public.vendas_mobile_receitas_gestao_usuario m where m.faturamento_entrada_id = f.id)
  ) then
    raise exception 'Há entradas sincronizadas sem origem rastreável. Confira antes de consolidar.';
  end if;
  delete from public.vendas_mobile_receitas_gestao_usuario m
  where public.usar_conta_na_receita_vendas_mobile(m.empresa_id, m.competencia);
  for perfil in select distinct empresa_id from public.faturamentos_entradas where tipo_obs = 'vendas_mobile_sistema'
  loop
    perform public.consolidar_receita_vendas_mobile(perfil);
  end loop;
end;
$$;

create unique index if not exists faturamentos_entradas_avantavendas_por_perfil_mes
  on public.faturamentos_entradas (empresa_id, ano, mes) where tipo_obs = 'vendas_mobile_sistema';
