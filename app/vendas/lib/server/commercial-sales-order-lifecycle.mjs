import {protectCommercialService} from './commercial-visibility.mjs';
import {loadOrderStockBalance} from './commercial-order-stock-balance.mjs';
export const COMMERCIAL_SALES_ORDER_LIFECYCLE_REFERENCE = '2026-09-03';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[A-Za-z0-9:_-]{8,100}$/;
const RETRYABLE = new Set(['40001', '40P01']);
const clean = (value) => String(value ?? '').trim();
const issue = (code, field, message) => ({ code, field, message });
const coded = (code) => Object.assign(new Error(code), { code });

function accessError(context, permissions) {
  if (!context || !UUID.test(clean(context.companyId)) || !UUID.test(clean(context.actorId))) {
    return issue('AV-COMMERCIAL-SESSION', 'session', 'Confirme novamente a sessão e a empresa ativa.');
  }
  if (context.moduleId && context.moduleId !== 'vendas') {
    return issue('AV-COMMERCIAL-MODULE', 'module', 'O acesso não pertence ao módulo Vendas e Serviços.');
  }
  if (!context.active || !context.moduleActive || permissions.some((permission) => context.effectivePermissions?.[permission] !== true)) {
    return issue('AV-COMMERCIAL-PERMISSION', 'permission', 'Seu acesso não permite avançar este pedido.');
  }
  return null;
}

function publicError(error) {
  const known = {
    'AV-SALES-ORDER-NOT-FOUND': ['order', 'Pedido não localizado nesta empresa.'],
    'AV-SALES-ORDER-CONFLICT': ['version', 'O pedido foi alterado por outra pessoa. Atualize os dados antes de continuar.'],
    'AV-SALES-ORDER-STATE': ['status', 'O pedido não está na etapa correta para esta ação.'],
    'AV-SALES-ORDER-CUSTOMER': ['customer', 'O cliente do pedido não está disponível para confirmação.'],
    'AV-SALES-ORDER-PAYMENT': ['payment', 'Defina a forma de pagamento antes de confirmar o pedido.'],
    'AV-SALES-ORDER-ITEMS': ['items', 'O pedido não possui itens válidos para confirmação.'],
    'AV-SALES-ORDER-LOCATION': ['stock', 'Selecione um local de estoque ativo para reservar os produtos.'],
    'AV-SALES-ORDER-BALANCE': ['stock', 'O estoque disponível é insuficiente para confirmar o pedido.'],
    'AV-SALES-ORDER-RESERVATION': ['stock', 'A reserva do pedido está incompleta ou inconsistente.'],
    'AV-SALES-ORDER-RECEIVED': ['receivables', 'Existem valores recebidos. Abra Recebimentos e registre o estorno antes de estornar o faturamento, cancelar ou devolver o pedido.'],
    'AV-SALES-ORDER-FISCAL': ['fiscal', 'O documento fiscal está no ciclo de emissão. Abra a Central Fiscal e conclua o cancelamento fiscal antes de estornar o faturamento, cancelar ou devolver o pedido.'],
    'AV-SALES-ORDER-IDEMPOTENCY': ['idempotencyKey', 'Esta solicitação já foi usada para outra ação. Atualize o pedido.'],
    'AV-SALES-ORDER-STOCK-DONE': ['stock', 'Este pedido já possui lançamento de estoque. Atualize a lista; nenhuma baixa adicional foi feita.'],
    'AV-SALES-ORDER-STOCK-BALANCE': ['stock', 'Saldo disponível insuficiente no estoque principal. Confira entradas e reservas dos produtos antes de tentar novamente.'],
    'AV-SALES-ORDER-STOCK-LOCATION': ['stock', 'Defina um local de estoque principal ativo e cadastre os saldos dos produtos antes de lançar este pedido.'],
  }[error?.code];
  return known
    ? issue(error.code, known[0], known[1])
    : issue('AV-SALES-ORDER-STORAGE', 'storage', 'Não foi possível avançar o pedido. Tente novamente.');
}

async function transaction(pool, work) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query('set transaction isolation level serializable');
      const result = await work(client);
      await client.query('commit');
      return result;
    } catch (error) {
      try { await client.query('rollback'); } catch {}
      if (!RETRYABLE.has(error?.code) || attempt === 2) throw error;
    } finally {
      client.release();
    }
  }
}

async function loadOrder(client, companyId, orderId) {
  const result = await client.query(`
    select id,situacao,situacao_estoque,situacao_fiscal,versao,cliente_id,pagamento_retrato,total
    from public.vendas_operacoes
    where empresa_id=$1 and id=$2 and tipo='pedido' and canal='vendas'
    for update
  `, [companyId, orderId]);
  return result.rows[0] || null;
}

async function alreadyDone(client, companyId, key, orderId, expectedEvent) {
  const result = await client.query(`
    select recurso_id,evento,metadados
    from public.vendas_eventos
    where empresa_id=$1 and chave_idempotencia=$2
  `, [companyId, key]);
  if (!result.rows[0]) return null;
  if (result.rows[0].recurso_id !== orderId || result.rows[0].evento !== expectedEvent) {
    throw coded('AV-SALES-ORDER-IDEMPOTENCY');
  }
  return { reused: true, event: result.rows[0].evento, ...result.rows[0].metadados };
}

async function recordEvent(client, { companyId, orderId, actorId, key, name, summary, metadata }) {
  await client.query(`
    insert into public.vendas_eventos(
      empresa_id,recurso_tipo,recurso_id,evento,resumo,metadados,chave_idempotencia,criado_por
    ) values ($1,'operacao',$2,$3,$4,$5::jsonb,$6,$7)
  `, [companyId, orderId, name, summary, JSON.stringify(metadata), key, actorId]);
}

async function controlledItems(client, companyId, orderId) {
  const result = await client.query(`
    select id,produto_id,sku,nome,quantidade
    from public.vendas_operacao_itens
    where empresa_id=$1 and operacao_id=$2 and tipo_item='produto' and (controla_estoque or exists(
      select 1 from public.vendas_estoque_reservas r where r.empresa_id=$1 and r.operacao_id=$2
        and r.operacao_item_id=public.vendas_operacao_itens.id and r.situacao in ('ativa','consumida')))
    order by id for update
  `, [companyId, orderId]);
  return result.rows;
}

async function activeReservations(client, companyId, orderId) {
  const result = await client.query(`
    select r.id,r.saldo_id,r.operacao_item_id,r.quantidade,i.quantidade as item_quantidade,
      s.saldo_fisico,s.saldo_reservado,s.permite_negativo
    from public.vendas_estoque_reservas r
    join public.vendas_operacao_itens i
      on i.empresa_id=r.empresa_id and i.operacao_id=r.operacao_id and i.id=r.operacao_item_id
    join public.vendas_estoque_saldos s on s.empresa_id=r.empresa_id and s.id=r.saldo_id
    where r.empresa_id=$1 and r.operacao_id=$2 and r.operacao_item_id is not null and r.situacao='ativa'
    order by r.id for update of r,s
  `, [companyId, orderId]);
  return result.rows;
}

export function createPostgresCommercialSalesOrderLifecycleRepository({ pool } = {}) {
  if (!pool?.connect) throw new TypeError('Informe o pool PostgreSQL server-side.');

  return Object.freeze({
    async postStock({companyId,actorId,orderId,localId,expectedVersion,idempotencyKey,allowNegativeStock=false}) {
      return transaction(pool,async client=>{
        const repeated=await alreadyDone(client,companyId,idempotencyKey,orderId,'pedido_estoque_posterior');
        if(repeated)return repeated;
        const order=await loadOrder(client,companyId,orderId);
        if(!order)throw coded('AV-SALES-ORDER-NOT-FOUND');
        if(Number(order.versao)!==expectedVersion)throw coded('AV-SALES-ORDER-CONFLICT');
        if(!['confirmado','em_separacao','faturado'].includes(order.situacao))throw coded('AV-SALES-ORDER-STATE');
        if(order.situacao_estoque!=='sem_movimentacao')throw coded('AV-SALES-ORDER-STOCK-DONE');
        if((await client.query("select 1 from public.vendas_estoque_reservas where empresa_id=$1 and operacao_id=$2 and situacao in ('ativa','consumida','devolvida') limit 1",[companyId,orderId])).rows.length)throw coded('AV-SALES-ORDER-STOCK-DONE');
        const items=(await client.query("select id,produto_id,quantidade from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2 and tipo_item='produto' order by produto_id,id for update",[companyId,orderId])).rows;
        if(!items.length||items.some(i=>!i.produto_id||!Number.isFinite(Number(i.quantidade))||Number(i.quantidade)<=0))throw coded('AV-SALES-ORDER-ITEMS');
        const location=(await client.query('select id from public.vendas_estoque_locais where empresa_id=$1 and ativo and (($2::uuid is null and padrao) or id=$2) order by id for update',[companyId,localId||null])).rows;
        if(location.length!==1)throw coded('AV-SALES-ORDER-STOCK-LOCATION');
        const debit=order.situacao==='faturado';let quantityTotal=0;
        for(const item of items){
          const q=Number(item.quantidade);
          const balance=await loadOrderStockBalance(client,{companyId,localId:location[0].id,productId:item.produto_id,quantity:q,allowNegativeStock});
          if(!balance)throw coded('AV-SALES-ORDER-STOCK-LOCATION');
          const physical=Number(balance.saldo_fisico),reserved=Number(balance.saldo_reservado);
          if(!balance.permite_negativo&&Math.round((physical-reserved)*1000)<Math.round(q*1000))throw coded('AV-SALES-ORDER-STOCK-BALANCE');
          const physicalAfter=debit?Number((physical-q).toFixed(3)):physical,reservedAfter=debit?reserved:Number((reserved+q).toFixed(3));
          await client.query('update public.vendas_estoque_saldos set saldo_fisico=$3,saldo_reservado=$4 where empresa_id=$1 and id=$2',[companyId,balance.id,physicalAfter,reservedAfter]);
          const reservation=(await client.query(`insert into public.vendas_estoque_reservas(empresa_id,saldo_id,operacao_id,operacao_item_id,quantidade,situacao,chave_idempotencia,criado_por)
            values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,[companyId,balance.id,orderId,item.id,q,debit?'consumida':'ativa',`${idempotencyKey}:${item.id}`,actorId])).rows[0];
          await client.query(`insert into public.vendas_estoque_movimentos(empresa_id,saldo_id,reserva_id,operacao_id,tipo,quantidade,saldo_fisico_anterior,saldo_fisico_final,saldo_reservado_anterior,saldo_reservado_final,chave_idempotencia,criado_por)
            values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,[companyId,balance.id,reservation.id,orderId,debit?'saida_venda':'reserva',debit?-q:q,physical,physicalAfter,reserved,reservedAfter,`${idempotencyKey}:${item.id}:mov`,actorId]);
          quantityTotal+=q;
        }
        const stockStatus=debit?'baixado':order.situacao==='em_separacao'?'em_separacao':'reservado';
        const updated=await client.query('update public.vendas_operacoes set situacao_estoque=$3,atualizado_por=$4 where empresa_id=$1 and id=$2 returning versao',[companyId,orderId,stockStatus,actorId]);
        const metadata={quantity:Number(quantityTotal.toFixed(3)),itemCount:items.length,localId:location[0].id,stockStatus,operationVersion:Number(updated.rows[0].versao),physicalDebit:debit,allowNegativeStock};
        await recordEvent(client,{companyId,orderId,actorId,key:idempotencyKey,name:'pedido_estoque_posterior',summary:debit?'Baixa posterior do pedido faturado.':'Controle de estoque ativado posteriormente; produtos reservados.',metadata});
        return {reused:false,event:'pedido_estoque_posterior',...metadata};
      });
    },
    async confirm({ companyId, actorId, orderId, localId, expectedVersion, idempotencyKey, allowNegativeStock=false }) {
      return transaction(pool, async (client) => {
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, 'pedido_confirmado');
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao !== 'salvo' || order.situacao_estoque !== 'sem_movimentacao') throw coded('AV-SALES-ORDER-STATE');
        const total = Number(order.total);
        const bonified = order.pagamento_retrato?.bonified === true;
        if (!Number.isFinite(total) || total < 0) throw coded('AV-SALES-ORDER-ITEMS');
        if (!bonified && !clean(order.pagamento_retrato?.method)) throw coded('AV-SALES-ORDER-PAYMENT');
        const customer = await client.query(`
          select id from public.vendas_clientes
          where empresa_id=$1 and id=$2 and situacao<>'inativo' for update
        `, [companyId, order.cliente_id]);
        if (!customer.rows[0]) throw coded('AV-SALES-ORDER-CUSTOMER');

        const items = await controlledItems(client, companyId, orderId);
        const commercialItems = await client.query(
          'select tipo_item, preco_unitario from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2',
          [companyId, orderId],
        );
        if (!commercialItems.rows.length || (total === 0 && !bonified && !commercialItems.rows.some(item => item.tipo_item === 'produto' && Number(item.preco_unitario) === 0))) {
          throw coded('AV-SALES-ORDER-ITEMS');
        }
        let targetLocalId=localId;
        if (items.length) {
          const local = await client.query(`
            select id from public.vendas_estoque_locais
            where empresa_id=$1 and ativo and (($2::uuid is null and padrao) or id=$2) order by id for update
          `, [companyId, localId || null]);
          if (local.rows.length!==1) throw coded('AV-SALES-ORDER-LOCATION');
          targetLocalId=local.rows[0].id;
        }

        let reserved = 0;
        for (const item of items) {
          const quantity = Number(item.quantidade);
          const balance=await loadOrderStockBalance(client,{companyId,localId:targetLocalId,productId:item.produto_id,quantity,allowNegativeStock});
          if (!balance || (!balance.permite_negativo && Number(balance.saldo_fisico) - Number(balance.saldo_reservado) < quantity)) {
            throw coded('AV-SALES-ORDER-BALANCE');
          }
          const before = Number(balance.saldo_reservado);
          const after = Number((before + quantity).toFixed(3));
          await client.query(`
            update public.vendas_estoque_saldos set saldo_reservado=$3
            where empresa_id=$1 and id=$2
          `, [companyId, balance.id, after]);
          const reservation = await client.query(`
            insert into public.vendas_estoque_reservas(
              empresa_id,saldo_id,operacao_id,operacao_item_id,quantidade,chave_idempotencia,criado_por
            ) values ($1,$2,$3,$4,$5,$6,$7) returning id
          `, [companyId, balance.id, orderId, item.id, quantity, `${idempotencyKey}:${item.id}`, actorId]);
          await client.query(`
            insert into public.vendas_estoque_movimentos(
              empresa_id,saldo_id,reserva_id,operacao_id,tipo,quantidade,
              saldo_fisico_anterior,saldo_fisico_final,saldo_reservado_anterior,
              saldo_reservado_final,chave_idempotencia,criado_por
            ) values ($1,$2,$3,$4,'reserva',$5,$6,$6,$7,$8,$9,$10)
          `, [companyId, balance.id, reservation.rows[0].id, orderId, quantity,
            Number(balance.saldo_fisico), before, after, `${idempotencyKey}:${item.id}:mov`, actorId]);
          reserved += quantity;
        }

        const stockStatus = items.length ? 'reservado' : 'sem_movimentacao';
        const updated = await client.query(`
          update public.vendas_operacoes
          set situacao='confirmado',situacao_estoque=$3,confirmado_em=now(),atualizado_por=$4
          where empresa_id=$1 and id=$2 returning versao
        `, [companyId, orderId, stockStatus, actorId]);
        const metadata = {
          reserved: Number(reserved.toFixed(3)),
          reservationCount: items.length,
          localId: items.length ? targetLocalId : '',
          operationVersion: Number(updated.rows[0].versao),
          allowNegativeStock,
        };
        await recordEvent(client, {
          companyId, orderId, actorId, key: idempotencyKey, name: 'pedido_confirmado',
          summary: 'Pedido confirmado e estoque reservado.', metadata,
        });
        return { reused: false, event: 'pedido_confirmado', ...metadata };
      });
    },

    async startSeparation({ companyId, actorId, orderId, expectedVersion, idempotencyKey }) {
      return transaction(pool, async (client) => {
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, 'separacao_iniciada');
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao !== 'confirmado' || !['reservado', 'sem_movimentacao'].includes(order.situacao_estoque)) {
          throw coded('AV-SALES-ORDER-STATE');
        }
        const items = await controlledItems(client, companyId, orderId);
        const reservations = await activeReservations(client, companyId, orderId);
        if (items.length !== reservations.length || reservations.some((reservation) => Number(reservation.quantidade) !== Number(reservation.item_quantidade))) {
          throw coded('AV-SALES-ORDER-RESERVATION');
        }
        const stockStatus = items.length ? 'em_separacao' : 'sem_movimentacao';
        const updated = await client.query(`
          update public.vendas_operacoes
          set situacao='em_separacao',situacao_estoque=$3,atualizado_por=$4
          where empresa_id=$1 and id=$2 returning versao
        `, [companyId, orderId, stockStatus, actorId]);
        const metadata = {
          reservationCount: reservations.length,
          operationVersion: Number(updated.rows[0].versao),
        };
        await recordEvent(client, {
          companyId, orderId, actorId, key: idempotencyKey, name: 'separacao_iniciada',
          summary: 'Separação do pedido iniciada.', metadata,
        });
        return { reused: false, event: 'separacao_iniciada', ...metadata };
      });
    },

    async restoreCanceled({ companyId, actorId, orderId, expectedVersion, idempotencyKey }) {
      return transaction(pool, async client => {
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, 'pedido_restaurado_rascunho');
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao !== 'cancelado') throw coded('AV-SALES-ORDER-STATE');
        const active = await client.query("select id from public.vendas_estoque_reservas where empresa_id=$1 and operacao_id=$2 and situacao in ('ativa','consumida') for update", [companyId, orderId]);
        if (active.rows.length || ['reservado','em_separacao','baixado'].includes(order.situacao_estoque)) throw coded('AV-SALES-ORDER-RESERVATION');
        const receivables = (await client.query('select situacao,valor_recebido,valor_estornado from public.vendas_contas_receber where empresa_id=$1 and operacao_id=$2 for update', [companyId, orderId])).rows;
        if (receivables.some(row => row.situacao !== 'cancelado' || Number(row.valor_recebido) - Number(row.valor_estornado) > 0.001)) throw coded('AV-SALES-ORDER-RECEIVED');
        const previousItems = (await client.query('select * from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2 order by posicao', [companyId, orderId])).rows;
        await client.query(`update public.vendas_estoque_reservas r
          set item_origem_retrato=to_jsonb(i),operacao_item_id=null
          from public.vendas_operacao_itens i
          where r.empresa_id=$1 and r.operacao_id=$2 and r.situacao in ('liberada','devolvida')
            and i.empresa_id=r.empresa_id and i.id=r.operacao_item_id`, [companyId, orderId]);
        const updated = await client.query(`update public.vendas_operacoes
          set situacao='salvo',situacao_estoque='sem_movimentacao',cancelado_em=null,
            confirmado_em=null,faturado_em=null,atualizado_por=$3
          where empresa_id=$1 and id=$2 returning versao`, [companyId, orderId, actorId]);
        const metadata = { previousStatus: order.situacao, previousStockStatus: order.situacao_estoque,
          fiscalStatusPreserved: order.situacao_fiscal, previousItems, operationVersion: Number(updated.rows[0].versao) };
        await recordEvent(client, { companyId, orderId, actorId, key: idempotencyKey,
          name: 'pedido_restaurado_rascunho', summary: 'Pedido cancelado restaurado como rascunho; histórico, parcelas canceladas e documentos fiscais preservados.', metadata });
        return { reused: false, event: 'pedido_restaurado_rascunho', ...metadata };
      });
    },

    async reverseStock({companyId,actorId,orderId,expectedVersion,idempotencyKey}) {
      return transaction(pool,async client=>{
        const event='pedido_estoque_estornado';
        const repeated=await alreadyDone(client,companyId,idempotencyKey,orderId,event);
        if(repeated)return repeated;
        const order=await loadOrder(client,companyId,orderId);
        if(!order)throw coded('AV-SALES-ORDER-NOT-FOUND');
        if(Number(order.versao)!==expectedVersion)throw coded('AV-SALES-ORDER-CONFLICT');
        if(!['confirmado','em_separacao','faturado'].includes(order.situacao)||order.situacao_estoque!=='baixado')throw coded('AV-SALES-ORDER-STATE');
        const controlled = order.situacao_estoque === 'baixado' ? await controlledItems(client, companyId, orderId) : [];
        const reservations = (await client.query(`
          select r.id,r.saldo_id,r.operacao_item_id,r.quantidade,s.saldo_fisico,s.saldo_reservado
          from public.vendas_estoque_reservas r
          join public.vendas_estoque_saldos s on s.empresa_id=r.empresa_id and s.id=r.saldo_id
          where r.empresa_id=$1 and r.operacao_id=$2 and r.operacao_item_id is not null
            and r.situacao='consumida'
          order by r.id for update of r,s
        `, [companyId, orderId])).rows;
        if (controlled.length !== reservations.length) throw coded('AV-SALES-ORDER-RESERVATION');
        let returned = 0;
        for (const reservation of reservations) {
          const balance=(await client.query('select saldo_fisico from public.vendas_estoque_saldos where empresa_id=$1 and id=$2 for update',[companyId,reservation.saldo_id])).rows[0];
          const quantity = Number(reservation.quantidade); const before = Number(balance.saldo_fisico); const after = before + quantity;
          await client.query('update public.vendas_estoque_saldos set saldo_fisico=$3 where empresa_id=$1 and id=$2', [companyId, reservation.saldo_id, after]);
          await client.query("update public.vendas_estoque_reservas set situacao='liberada',atualizado_em=now() where empresa_id=$1 and id=$2", [companyId, reservation.id]);
          await client.query(`insert into public.vendas_estoque_movimentos(
            empresa_id,saldo_id,reserva_id,operacao_id,tipo,quantidade,
            saldo_fisico_anterior,saldo_fisico_final,saldo_reservado_anterior,
            saldo_reservado_final,chave_idempotencia,criado_por
          ) values($1,$2,$3,$4,'devolucao',$5,$6,$7,$8,$8,$9,$10)`,
          [companyId, reservation.saldo_id, reservation.id, orderId, quantity, before, after,
            Number(reservation.saldo_reservado), `${idempotencyKey}:${reservation.operacao_item_id}:estoque`, actorId]);
          returned += quantity;
        }
        await client.query(`update public.vendas_estoque_reservas r set item_origem_retrato=to_jsonb(i),operacao_item_id=null
          from public.vendas_operacao_itens i where r.empresa_id=$1 and r.operacao_id=$2 and r.situacao='liberada'
          and i.empresa_id=r.empresa_id and i.id=r.operacao_item_id`,[companyId,orderId]);
        const updated=await client.query("update public.vendas_operacoes set situacao_estoque='sem_movimentacao',atualizado_por=$3 where empresa_id=$1 and id=$2 returning versao",[companyId,orderId,actorId]);
        const metadata={returned:Number(returned.toFixed(3)),operationVersion:Number(updated.rows[0].versao),billingPreserved:true,fiscalPreserved:true};
        await recordEvent(client,{companyId,orderId,actorId,key:idempotencyKey,name:event,summary:'Baixa de estoque estornada; faturamento e documentos fiscais preservados.',metadata});
        return {reused:false,event,...metadata};
      });
    },

    async reverseBilling({ companyId, actorId, orderId, expectedVersion, idempotencyKey }) {
      return transaction(pool, async (client) => {
        const event = 'pedido_faturamento_estornado';
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, event);
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao !== 'faturado') throw coded('AV-SALES-ORDER-STATE');
        const rows = (await client.query('select * from public.vendas_contas_receber where empresa_id=$1 and operacao_id=$2 for update',[companyId,orderId])).rows;
        if (rows.some(row => Number(row.valor_recebido)-Number(row.valor_estornado)>0.001)) throw coded('AV-SALES-ORDER-RECEIVED');
        for (const row of rows.filter(row => row.situacao !== 'cancelado')) {
          await client.query("update public.vendas_contas_receber set situacao='cancelado',atualizado_por=$3 where empresa_id=$1 and id=$2",[companyId,row.id,actorId]);
          await client.query(`insert into public.vendas_contas_receber_eventos(empresa_id,conta_receber_id,tipo,valor,meio_pagamento,descricao,chave_idempotencia,criado_por)
            values($1,$2,'cancelamento',0,$3,'Faturamento estornado; estoque e documento fiscal preservados.',$4,$5)`,[companyId,row.id,row.meio_pagamento,`${idempotencyKey}:${row.id}`,actorId]);
        }
        const updated = await client.query("update public.vendas_operacoes set situacao='em_separacao',faturado_em=null,atualizado_por=$3 where empresa_id=$1 and id=$2 returning versao",[companyId,orderId,actorId]);
        const metadata={operationVersion:Number(updated.rows[0].versao),stockPreserved:true,fiscalPreserved:true};
        await recordEvent(client,{companyId,orderId,actorId,key:idempotencyKey,name:event,summary:'Faturamento estornado; pedido pendente de faturamento, estoque e fiscal preservados.',metadata});
        return metadata;
      });
    },

    async reopen(input) {
      return this.cancel({ ...input, reopen: true });
    },

    async cancel({ companyId, actorId, orderId, expectedVersion, idempotencyKey, reopen = false }) {
      return transaction(pool, async (client) => {
        const event = reopen ? 'pedido_reaberto' : 'pedido_cancelado';
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, event);
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao_estoque === 'baixado') throw coded('AV-SALES-ORDER-STATE');
        if (!(reopen ? ['confirmado', 'em_separacao'] : ['salvo', 'confirmado', 'em_separacao']).includes(order.situacao)) throw coded('AV-SALES-ORDER-STATE');
        const reservations = await activeReservations(client, companyId, orderId);
        if (['reservado', 'em_separacao'].includes(order.situacao_estoque) && !reservations.length) {
          throw coded('AV-SALES-ORDER-RESERVATION');
        }

        let released = 0;
        for (const reservation of reservations) {
          const quantity = Number(reservation.quantidade);
          const current=(await client.query('select saldo_reservado from public.vendas_estoque_saldos where empresa_id=$1 and id=$2 for update',[companyId,reservation.saldo_id])).rows[0];
          const before = Number(current.saldo_reservado);
          const after = before - quantity;
          if (after < 0) throw coded('AV-SALES-ORDER-RESERVATION');
          await client.query(`
            update public.vendas_estoque_saldos set saldo_reservado=$3
            where empresa_id=$1 and id=$2
          `, [companyId, reservation.saldo_id, after]);
          await client.query(`
            update public.vendas_estoque_reservas set situacao='liberada',atualizado_em=now()
            where empresa_id=$1 and id=$2
          `, [companyId, reservation.id]);
          await client.query(`
            insert into public.vendas_estoque_movimentos(
              empresa_id,saldo_id,reserva_id,operacao_id,tipo,quantidade,
              saldo_fisico_anterior,saldo_fisico_final,saldo_reservado_anterior,
              saldo_reservado_final,chave_idempotencia,criado_por
            ) values ($1,$2,$3,$4,'liberacao',$5,$6,$6,$7,$8,$9,$10)
          `, [companyId, reservation.saldo_id, reservation.id, orderId, -quantity,
            Number(reservation.saldo_fisico), before, after,
            `${idempotencyKey}:${reservation.operacao_item_id}`, actorId]);
          released += quantity;
        }

        // Preserve the previous item snapshots in the audit before the editor replaces them.
        const previousItems = reopen ? (await client.query('select * from public.vendas_operacao_itens where empresa_id=$1 and operacao_id=$2 order by posicao', [companyId, orderId])).rows : [];
        if (reopen) await client.query(`update public.vendas_estoque_reservas r
          set item_origem_retrato=to_jsonb(i),operacao_item_id=null
          from public.vendas_operacao_itens i
          where r.empresa_id=$1 and r.operacao_id=$2 and r.situacao='liberada'
            and i.empresa_id=r.empresa_id and i.id=r.operacao_item_id`, [companyId, orderId]);
        const updated = await client.query(`
          update public.vendas_operacoes
          set situacao=$5,situacao_estoque=$3,cancelado_em=case when $5='cancelado' then now() else null end,atualizado_por=$4
          where empresa_id=$1 and id=$2 returning versao
        `, [companyId, orderId, reopen ? 'sem_movimentacao' : reservations.length ? 'liberado' : 'sem_movimentacao', actorId, reopen ? 'salvo' : 'cancelado']);
        const metadata = {
          released: Number(released.toFixed(3)),
          operationVersion: Number(updated.rows[0].versao),
          ...(reopen ? { previousItems, previousStatus: order.situacao } : {}),
        };
        await recordEvent(client, {
          companyId, orderId, actorId, key: idempotencyKey, name: event,
          summary: reopen ? 'Pedido reaberto para edição; reserva liberada.' : reservations.length ? 'Pedido cancelado e reserva liberada.' : 'Pedido cancelado.', metadata,
        });
        return { reused: false, event, ...metadata };
      });
    },

    async cancelInvoiced(input) {
      return this.returnInvoiced({ ...input, cancelInvoiced: true });
    },

    async returnInvoiced({ companyId, actorId, orderId, expectedVersion, idempotencyKey, cancelInvoiced = false }) {
      return transaction(pool, async (client) => {
        const event = cancelInvoiced ? 'pedido_faturado_cancelado' : 'pedido_devolvido';
        const repeated = await alreadyDone(client, companyId, idempotencyKey, orderId, event);
        if (repeated) return repeated;
        const order = await loadOrder(client, companyId, orderId);
        if (!order) throw coded('AV-SALES-ORDER-NOT-FOUND');
        if (Number(order.versao) !== expectedVersion) throw coded('AV-SALES-ORDER-CONFLICT');
        if (order.situacao !== 'faturado' && !(cancelInvoiced && order.situacao === 'em_separacao' && order.situacao_estoque === 'baixado')) throw coded('AV-SALES-ORDER-STATE');

        const fiscal = await client.query(`
          select r.id,e.state
          from public.vendas_fiscal_rascunhos r
          left join fiscal_private.emissions e
            on e.company_id=r.empresa_id and e.draft_id=r.id::text
              and e.origin_id=r.operacao_id::text
          where r.empresa_id=$1 and r.operacao_id=$2
        `, [companyId, orderId]);
        if (!cancelInvoiced && fiscal.rows.some((row) => row.state && row.state !== 'canceled')) throw coded('AV-SALES-ORDER-FISCAL');

        const receivables = (await client.query('select * from public.vendas_contas_receber where empresa_id=$1 and operacao_id=$2 for update', [companyId, orderId])).rows;
        if (receivables.some((row) => Number(row.valor_recebido) - Number(row.valor_estornado) > 0.001)) throw coded('AV-SALES-ORDER-RECEIVED');

        const controlled = order.situacao_estoque === 'baixado' ? await controlledItems(client, companyId, orderId) : [];
        const reservations = (await client.query(`
          select r.id,r.saldo_id,r.operacao_item_id,r.quantidade,s.saldo_fisico,s.saldo_reservado
          from public.vendas_estoque_reservas r
          join public.vendas_estoque_saldos s on s.empresa_id=r.empresa_id and s.id=r.saldo_id
          where r.empresa_id=$1 and r.operacao_id=$2 and r.operacao_item_id is not null
            and r.situacao='consumida'
          order by r.id for update of r,s
        `, [companyId, orderId])).rows;
        if (controlled.length !== reservations.length) throw coded('AV-SALES-ORDER-RESERVATION');
        let returned = 0;
        for (const reservation of reservations) {
          const balance=(await client.query('select saldo_fisico from public.vendas_estoque_saldos where empresa_id=$1 and id=$2 for update',[companyId,reservation.saldo_id])).rows[0];
          const quantity = Number(reservation.quantidade); const before = Number(balance.saldo_fisico); const after = before + quantity;
          await client.query('update public.vendas_estoque_saldos set saldo_fisico=$3 where empresa_id=$1 and id=$2', [companyId, reservation.saldo_id, after]);
          await client.query("update public.vendas_estoque_reservas set situacao='devolvida',atualizado_em=now() where empresa_id=$1 and id=$2", [companyId, reservation.id]);
          await client.query(`insert into public.vendas_estoque_movimentos(
            empresa_id,saldo_id,reserva_id,operacao_id,tipo,quantidade,
            saldo_fisico_anterior,saldo_fisico_final,saldo_reservado_anterior,
            saldo_reservado_final,chave_idempotencia,criado_por
          ) values($1,$2,$3,$4,'devolucao',$5,$6,$7,$8,$8,$9,$10)`,
          [companyId, reservation.saldo_id, reservation.id, orderId, quantity, before, after,
            Number(reservation.saldo_reservado), `${idempotencyKey}:${reservation.operacao_item_id}:estoque`, actorId]);
          returned += quantity;
        }

        for (const receivable of receivables) {
          if (receivable.situacao === 'cancelado') continue;
          await client.query("update public.vendas_contas_receber set situacao='cancelado',atualizado_por=$3 where empresa_id=$1 and id=$2", [companyId, receivable.id, actorId]);
          await client.query(`insert into public.vendas_contas_receber_eventos(
            empresa_id,conta_receber_id,tipo,valor,meio_pagamento,descricao,chave_idempotencia,criado_por
          ) values($1,$2,'cancelamento',0,$3,$4,$5,$6)`, [companyId, receivable.id,
            receivable.meio_pagamento, cancelInvoiced ? 'Parcela cancelada pelo cancelamento comercial do pedido.' : 'Parcela cancelada pela devolução total do pedido.',
            `${idempotencyKey}:parcela:${receivable.parcela}`, actorId]);
        }
        if (!cancelInvoiced && fiscal.rows[0]) await client.query(`insert into public.vendas_fiscal_rascunho_cancelamentos(
          empresa_id,rascunho_id,operacao_id,motivo,chave_idempotencia,criado_por
        ) values($1,$2,$3,$4,$5,$6) on conflict (empresa_id,rascunho_id) do nothing`, [companyId,
          fiscal.rows[0].id, orderId, 'Rascunho encerrado pela devolução total do pedido.', `${idempotencyKey}:fiscal`, actorId]);

        const updated = await client.query(`update public.vendas_operacoes
          set situacao=$6,situacao_estoque=$3,situacao_fiscal=$4,atualizado_por=$5,
            cancelado_em=case when $6='cancelado' then now() else cancelado_em end
          where empresa_id=$1 and id=$2 returning versao`, [companyId, orderId,
          controlled.length ? 'devolvido' : 'sem_movimentacao', cancelInvoiced ? order.situacao_fiscal : fiscal.rows[0] ? 'cancelado' : 'nao_aplicavel', actorId, cancelInvoiced ? 'cancelado' : 'devolvido']);
        const metadata = { returned: Number(returned.toFixed(3)), canceledReceivables: receivables.length,
          fiscalDraftCanceled: !cancelInvoiced && Boolean(fiscal.rows[0]),
          ...(cancelInvoiced ? { commercialCancellationOnly: true, fiscalReviewRequired: fiscal.rows.some((row) => row.state !== 'canceled'), fiscalDocumentsPreserved: fiscal.rows.map((row) => ({ draftId: row.id, state: row.state || 'rascunho' })) } : {}),
          operationVersion: Number(updated.rows[0].versao) };
        await recordEvent(client, { companyId, orderId, actorId, key: idempotencyKey,
          name: event, summary: cancelInvoiced ? 'Venda cancelada comercialmente; estoque e parcelas estornados. Documentos fiscais preservados.' : 'Devolução total registrada; estoque, parcelas e rascunho fiscal estornados.', metadata });
        return { reused: false, event, ...metadata };
      });
    },
  });
}

export function createCommercialSalesOrderLifecycleService({ repository } = {}) {
  if (!repository?.confirm || !repository?.startSeparation || !repository?.cancel || !repository?.returnInvoiced) {
    throw new TypeError('Informe o repositório do ciclo do pedido.');
  }
  const run = (method, permissions) => async ({ context, orderId, localId, expectedVersion, idempotencyKey, allowNegativeStock=false } = {}) => {
    const denied = accessError(context, permissions);
    if (denied) return { ok: false, errors: [denied] };
    if (!UUID.test(clean(orderId))
      || (localId !== undefined && localId !== '' && !UUID.test(clean(localId)))
      || !Number.isInteger(expectedVersion) || expectedVersion < 1
      || !KEY.test(clean(idempotencyKey)) || typeof allowNegativeStock!=='boolean') {
      return { ok: false, errors: [issue('AV-SALES-ORDER-INPUT', 'order', 'Atualize o pedido e confira os dados da operação.')] };
    }
    try {
      const result = await repository[method]({
        companyId: context.companyId,
        actorId: context.actorId,
        orderId,
        localId: localId || undefined,
        expectedVersion,
        idempotencyKey: clean(idempotencyKey),
        allowNegativeStock,
      });
      return { ok: true, result, errors: [] };
    } catch (error) {
      return { ok: false, errors: [publicError(error)] };
    }
  };
  return protectCommercialService({
    reverseStock: run('reverseStock', ['sales.edit', 'stock.adjust']),
    postStock: run('postStock', ['sales.view', 'sales.edit', 'stock.exit']),
    confirm: run('confirm', ['sales.edit', 'stock.exit']),
    startSeparation: run('startSeparation', ['sales.edit', 'stock.exit']),
    cancel: run('cancel', ['sales.cancel', 'stock.exit']),
    reopen: run('reopen', ['sales.edit', 'stock.exit']),
    restoreCanceled: run('restoreCanceled', ['sales.edit']),
    reverseBilling: run('reverseBilling', ['sales.edit', 'receivables.refund']),
    cancelInvoiced: run('cancelInvoiced', ['sales.cancel', 'stock.adjust']),
    returnInvoiced: run('returnInvoiced', ['sales.cancel', 'stock.adjust', 'receivables.refund', 'fiscal.cancel']),
  });
}
