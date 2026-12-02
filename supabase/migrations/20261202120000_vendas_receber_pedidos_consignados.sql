begin;
set local lock_timeout = '5s';

-- Mantém a ordem de travas usada no faturamento, antes de reconstruir as cobranças ausentes.
lock table public.vendas_operacoes in exclusive mode;

alter table public.vendas_contas_receber
  alter column vencimento drop not null;

alter table public.vendas_contas_receber
  drop constraint if exists vendas_contas_receber_vencimento_check,
  add constraint vendas_contas_receber_vencimento_check
  check (vencimento is not null or lower(btrim(meio_pagamento)) = 'consignado');

-- Faturamentos antigos de consignado podiam terminar sem nenhuma conta vinculada.
-- As contas e movimentações existentes são mantidas, inclusive as canceladas.
with recuperadas as (
  insert into public.vendas_contas_receber (
    empresa_id, operacao_id, cliente_id, parcela, total_parcelas, vencimento,
    valor_original, saldo_aberto, meio_pagamento, chave_idempotencia
  )
  select o.empresa_id, o.id, o.cliente_id, 1, 1, null, o.total, o.total,
    'consignado', 'receber:consignado:recuperacao:' || o.id
  from public.vendas_operacoes o
  where o.tipo = 'pedido'
    and o.situacao = 'faturado'
    and o.total > 0
    and lower(btrim(o.pagamento_retrato->>'method')) = 'consignado'
    and not exists (
      select 1 from public.vendas_contas_receber r
      where r.empresa_id = o.empresa_id and r.operacao_id = o.id
    )
  on conflict (empresa_id, operacao_id, parcela) where situacao <> 'cancelado' do nothing
  returning id, empresa_id, valor_original, chave_idempotencia
)
insert into public.vendas_contas_receber_eventos (
  empresa_id, conta_receber_id, tipo, valor, meio_pagamento, descricao, chave_idempotencia
)
select empresa_id, id, 'geracao', valor_original, 'consignado',
  'Conta a receber de pedido consignado recuperada a partir do faturamento.',
  chave_idempotencia || ':evento'
from recuperadas;

commit;
