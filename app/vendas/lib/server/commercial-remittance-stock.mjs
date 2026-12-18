import { GIFT_REMITTANCE_NATURE, isGiftRemittanceNote } from '../fiscal-cfop.mjs';
import { loadOrderStockBalance } from './commercial-order-stock-balance.mjs';

const authorizedStates = new Set(['authorized', 'artifacts_stored', 'danfe_ready']);
const movementKey = emissionId => 'nfe-remessa:' + emissionId;
const itemMismatch = 'Os itens da remessa diferem do pedido. Confira os produtos e as quantidades do pedido.';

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

async function remittanceStockTarget(client, companyId, note) {
  const requested = quantities(note.items);
  if (!requested) throw new Error('AV-FISCAL-REMITTANCE-STOCK-ITEMS');
  const products = await client.query(
    'select p.id from public.vendas_mobile_catalogo_produtos p join public.vendas_mobile_catalogos c on c.id=p.catalogo_id' +
    ' where c.empresa_id=$1 and p.id=any($2::uuid[]) order by p.id', [companyId, [...requested.keys()]]);
  if (products.rows.length !== requested.size) throw new Error('AV-FISCAL-REMITTANCE-STOCK-CATALOG');
  const locations = await client.query(
    'select id from public.vendas_estoque_locais where empresa_id=$1 and ativo and padrao order by id limit 2', [companyId]);
  if (locations.rows.length !== 1) throw new Error('AV-FISCAL-REMITTANCE-STOCK-LOCATION');
  return {
    localId: locations.rows[0].id,
    lines: products.rows.map(({ id }) => ({ productId: id, quantity: requested.get(id) / 1000 })),
  };
}

async function checkLinkedOrder(pool, companyId, note) {
  const result = await pool.query(
    'select o.total,' +
    " exists(select 1 from public.vendas_contas_receber cr where cr.empresa_id=o.empresa_id and cr.operacao_id=o.id and cr.situacao<>'cancelado') as has_receivables" +
    ' from public.vendas_operacoes o where o.empresa_id=$1 and o.id=$2', [companyId, note.operacao_id]);
  const order = result.rows[0];
  if (!order || Number(order.total) !== 0 || order.has_receivables) {
    return 'Para emitir esta remessa sem cobrança, vincule um pedido sem valor a receber ou use uma NF-e avulsa.';
  }
  const { rows } = await pool.query(
    "select produto_id as \"productId\",quantidade as quantity from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2 and tipo_item='produto'",
    [companyId, note.operacao_id]);
  const orderItems = quantities(rows);
  const noteItems = quantities(note.items);
  if (!orderItems || !noteItems || orderItems.size !== noteItems.size
    || [...orderItems].some(([product, quantity]) => noteItems.get(product) !== quantity)) return itemMismatch;
  return '';
}

function stockMessage(error) {
  if (error?.message === 'AV-FISCAL-REMITTANCE-STOCK-CATALOG') return 'Confira se os produtos da remessa estão no catálogo desta empresa.';
  if (error?.message === 'AV-FISCAL-REMITTANCE-STOCK-LOCATION') return 'Confira se a empresa tem um estoque principal ativo.';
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
      if (context.effectivePermissions?.['stock.exit'] !== true) {
        return 'Seu acesso precisa permitir a saída de estoque para concluir esta remessa.';
      }
      try {
        await remittanceStockTarget(pool, context.companyId, note);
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
        const stock = note.stock_enabled ? await remittanceStockTarget(client, companyId, note) : null;
        const reference = 'NF-e ' + note.number + ' · série ' + note.series;
        for (const { productId, quantity } of stock?.lines ?? []) {
          const balance = await loadOrderStockBalance(client, {
            companyId, localId: stock.localId, productId, quantity, allowNegativeStock: true,
          });
          if (!balance) throw new Error('AV-FISCAL-REMITTANCE-STOCK-CATALOG');
          const before = Number(balance.saldo_fisico);
          const after = Number((before - quantity).toFixed(3));
          const reserved = Number(balance.saldo_reservado);
          await client.query('update public.vendas_estoque_saldos set saldo_fisico=$3 where empresa_id=$1 and id=$2',
            [companyId, balance.id, after]);
          await client.query(
            'insert into public.vendas_estoque_movimentos (empresa_id,saldo_id,tipo,quantidade,saldo_fisico_anterior,' +
            'saldo_fisico_final,saldo_reservado_anterior,saldo_reservado_final,documento_referencia,observacoes,' +
            "chave_idempotencia,criado_por) values ($1,$2,'ajuste',$3,$4,$5,$6,$6,$7,$8,$9,$10)",
            [companyId, balance.id, -quantity, before, after, reserved, reference,
              GIFT_REMITTANCE_NATURE, movementKey(emissionId) + ':' + productId, note.criado_por]);
        }
        await client.query(
          'insert into public.vendas_eventos (empresa_id,recurso_tipo,recurso_id,evento,resumo,metadados,chave_idempotencia,criado_por)' +
          " values ($1,'estoque',$2,'remessa_estoque_concluido',$3,$4::jsonb,$5,$6)",
          [companyId, emissionId, 'Estoque da remessa conferido.', JSON.stringify({ items: stock?.lines.length ?? 0 }),
            movementKey(emissionId), note.criado_por]);
        await client.query('commit');
      } catch (error) {
        await client.query('rollback').catch(() => {});
        throw error;
      } finally { client.release(); }
    },
  };
}
