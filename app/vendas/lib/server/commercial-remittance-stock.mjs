import { GIFT_REMITTANCE_NATURE, isGiftRemittanceNote } from '../fiscal-cfop.mjs';

const authorizedStates = new Set(['authorized', 'artifacts_stored', 'danfe_ready']);
const movementKey = emissionId => 'nfe-remessa:' + emissionId;
const itemMismatch = 'Os itens da remessa diferem do pedido. Confira as quantidades que já foram baixadas.';

async function readNote(client, companyId, emissionId, lock = false) {
  const result = await client.query(
    'select e.id,e.state,e.environment,e.model,e.document_type,e.series,e.number,e.protocol_number,e.authorized_at,' +
    ' r.origem_tipo,r.operacao_id,r.criado_por,coalesce(c.totals_snapshot,r.totais_retrato) as totals,' +
    ' coalesce(c.items_snapshot,r.itens_retrato) as items,coalesce(c.payment_snapshot,r.pagamento_retrato) as payment,' +
    " coalesce((to_jsonb(empresa)->>'vendas_estoque_controle_ativo')::boolean,true) as stock_enabled" +
    ' from fiscal_private.emissions e' +
    ' join public.vendas_fiscal_rascunhos r on r.empresa_id=e.company_id and r.id::text=e.draft_id' +
    ' join public.empresas empresa on empresa.id=e.company_id' +
    ' left join lateral (select totals_snapshot,items_snapshot,payment_snapshot' +
    ' from fiscal_private.emission_corrections where company_id=e.company_id and emission_id=e.id' +
    ' order by revision desc limit 1) c on true' +
    ' where e.company_id=$1 and e.id=$2' + (lock ? ' for update of e' : ''), [companyId, emissionId]);
  return result.rows[0];
}

function isRemittance(note) {
  return note?.document_type === 'nfe' && note.model === '55' && isGiftRemittanceNote(note.totals?.operationNature,note.totals?.fiscalForm);
}

function tracksAuthorizedRemittance(note) {
  return isRemittance(note) && note.environment === 'producao' && note.origem_tipo === 'avulsa'
    && note.totals?.remittanceStock === true && note.payment?.method === 'Sem pagamento'
    && authorizedStates.has(note.state) && Boolean(note.protocol_number && note.authorized_at);
}

function quantities(items) {
  const result = new Map();
  for (const item of items || []) {
    const quantity = Number(item.quantity);
    if (!item.productId || !(quantity > 0) || !Number.isSafeInteger(Math.round(quantity * 1000))
      || Math.abs(quantity * 1000 - Math.round(quantity * 1000)) > 1e-6) return null;
    result.set(item.productId, (result.get(item.productId) || 0) + Math.round(quantity * 1000));
  }
  return result.size ? result : null;
}

async function stockLines(client, companyId, note, lock = false) {
  if (!note.stock_enabled) return [];
  const requested = quantities(note.items);
  if (!requested) throw new Error('AV-FISCAL-REMITTANCE-STOCK-ITEMS');
  const { rows } = await client.query(
    'select distinct produto_id from public.vendas_estoque_saldos where empresa_id=$1 and produto_id=any($2::uuid[])',
    [companyId, [...requested.keys()]]);
  if (!rows.length) return [];
  const locations = await client.query(
    'select id from public.vendas_estoque_locais where empresa_id=$1 and ativo and padrao order by id limit 2', [companyId]);
  if (locations.rows.length !== 1) throw new Error('AV-FISCAL-REMITTANCE-STOCK-LOCATION');
  const balances = await client.query(
    'select id,produto_id,saldo_fisico,saldo_reservado,permite_negativo from public.vendas_estoque_saldos' +
    ' where empresa_id=$1 and local_id=$2 and produto_id=any($3::uuid[]) order by produto_id' +
    (lock ? ' for update' : ''), [companyId, locations.rows[0].id, rows.map(row => row.produto_id)]);
  if (balances.rows.length !== rows.length) throw new Error('AV-FISCAL-REMITTANCE-STOCK-LOCATION');
  return balances.rows.map(row => {
    const before = Math.round(Number(row.saldo_fisico) * 1000);
    const reserved = Math.round(Number(row.saldo_reservado) * 1000);
    const quantity = requested.get(row.produto_id);
    const after = before - quantity;
    if ((reserved > 0 && after < reserved) || (after < 0 && !row.permite_negativo)) {
      throw new Error('AV-FISCAL-REMITTANCE-STOCK-BALANCE');
    }
    return { id: row.id, productId: row.produto_id, before: before / 1000, after: after / 1000,
      reserved: reserved / 1000, quantity: quantity / 1000 };
  });
}

async function checkLinkedOrder(pool, companyId, note) {
  const result = await pool.query(
    'select o.total,o.situacao_estoque,' +
    " exists(select 1 from public.vendas_contas_receber cr where cr.empresa_id=o.empresa_id and cr.operacao_id=o.id and cr.situacao<>'cancelado') as has_receivables," +
    " exists(select 1 from public.vendas_operacao_itens i where i.empresa_id=o.empresa_id and i.operacao_id=o.id and i.controla_estoque) as controlled" +
    ' from public.vendas_operacoes o where o.empresa_id=$1 and o.id=$2', [companyId, note.operacao_id]);
  const order = result.rows[0];
  if (!order || Number(order.total) !== 0 || order.has_receivables) {
    return 'Para emitir esta remessa sem cobrança, vincule um pedido sem valor a receber ou use uma NF-e avulsa.';
  }
  if (!note.stock_enabled && order.situacao_estoque !== 'baixado') return '';
  if (order.controlled && order.situacao_estoque !== 'baixado') {
    return 'Conclua a baixa de estoque no pedido antes de emitir a remessa vinculada.';
  }
  if (order.situacao_estoque === 'baixado') {
    const { rows } = await pool.query(
      "select produto_id as \"productId\",quantidade as quantity from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2 and tipo_item='produto'",
      [companyId, note.operacao_id]);
    const orderItems = quantities(rows);
    const noteItems = quantities(note.items);
    if (!orderItems || !noteItems || orderItems.size !== noteItems.size
      || [...orderItems].some(([product, quantity]) => noteItems.get(product) !== quantity)) return itemMismatch;
  }
  return '';
}

function stockMessage(error) {
  if (error?.message === 'AV-FISCAL-REMITTANCE-STOCK-BALANCE') return 'Confira o saldo disponível no estoque principal para os itens da remessa.';
  if (error?.message === 'AV-FISCAL-REMITTANCE-STOCK-LOCATION') return 'Confira o local de estoque principal e o saldo cadastrado para os itens da remessa.';
  if (error?.message === 'AV-FISCAL-REMITTANCE-STOCK-ITEMS') return 'Confira os produtos e as quantidades da remessa. O estoque aceita até três casas decimais.';
  return 'A baixa de estoque da remessa ainda não pôde ser confirmada.';
}

async function alreadyPosted(client, companyId, emissionId) {
  const result = await client.query(
    "select 1 from public.vendas_eventos where empresa_id=$1 and chave_idempotencia=$2 and recurso_tipo='estoque' and recurso_id=$3 and evento='remessa_estoque_concluido'",
    [companyId, movementKey(emissionId), emissionId]);
  return result.rows.length > 0;
}

export function createCommercialRemittanceStock({ pool }) {
  return {
    async checkBeforeIssue({ context, emissionId }) {
      const note = await readNote(pool, context.companyId, emissionId);
      if (!isRemittance(note)) return null;
      if (note.payment?.method !== 'Sem pagamento') return 'Salve a remessa com a forma Sem pagamento antes de emitir.';
      if (note.origem_tipo === 'pedido') return (await checkLinkedOrder(pool, context.companyId, note)) || null;
      if (note.environment !== 'producao' || !note.stock_enabled || note.totals?.remittanceStock !== true) return null;
      try {
        const lines = await stockLines(pool, context.companyId, note);
        if (lines.length && context.effectivePermissions?.['stock.exit'] !== true) {
          return 'Seu acesso precisa permitir a saída de estoque para concluir esta remessa.';
        }
        return null;
      } catch (error) { return stockMessage(error); }
    },
    async pending({ companyId, emissionId }) {
      const note = await readNote(pool, companyId, emissionId);
      return tracksAuthorizedRemittance(note) && !(await alreadyPosted(pool, companyId, emissionId));
    },
    async post({ companyId, emissionId }) {
      const client = await pool.connect();
      try {
        await client.query('begin');
        const note = await readNote(client, companyId, emissionId, true);
        if (!tracksAuthorizedRemittance(note) || await alreadyPosted(client, companyId, emissionId)) {
          await client.query('commit');
          return;
        }
        const lines = await stockLines(client, companyId, note, true);
        const reference = 'NF-e ' + note.number + ' · série ' + note.series;
        for (const line of lines) {
          await client.query('update public.vendas_estoque_saldos set saldo_fisico=$3 where empresa_id=$1 and id=$2',
            [companyId, line.id, line.after]);
          await client.query(
            'insert into public.vendas_estoque_movimentos (empresa_id,saldo_id,tipo,quantidade,saldo_fisico_anterior,' +
            'saldo_fisico_final,saldo_reservado_anterior,saldo_reservado_final,documento_referencia,observacoes,' +
            "chave_idempotencia,criado_por) values ($1,$2,'ajuste',$3,$4,$5,$6,$6,$7,$8,$9,$10)",
            [companyId, line.id, -line.quantity, line.before, line.after, line.reserved, reference,
              GIFT_REMITTANCE_NATURE, movementKey(emissionId) + ':' + line.productId, note.criado_por]);
        }
        await client.query(
          'insert into public.vendas_eventos (empresa_id,recurso_tipo,recurso_id,evento,resumo,metadados,chave_idempotencia,criado_por)' +
          " values ($1,'estoque',$2,'remessa_estoque_concluido',$3,$4::jsonb,$5,$6)",
          [companyId, emissionId, 'Estoque da remessa conferido.', JSON.stringify({ items: lines.length }),
            movementKey(emissionId), note.criado_por]);
        await client.query('commit');
      } catch (error) {
        await client.query('rollback').catch(() => {});
        throw error;
      } finally { client.release(); }
    },
  };
}
