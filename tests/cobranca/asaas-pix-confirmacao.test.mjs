import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { conciliarCobrancaPixAsaas, processarWebhookPixAsaas } from '../../app/modules/ofertas/confirmar-pix-asaas.ts';

test('webhook Pix recebido confirma e movimenta estoque de teste uma única vez', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create table estoque_teste (saldo int not null check (saldo >= 0));
    insert into estoque_teste values (2);
    create table marketplace_stock_reservations (
      empresa_id uuid not null, id uuid not null, actor_id uuid not null, status text not null,
      quantity int not null, revision int not null, product_id uuid, warehouse_id uuid, primary key (empresa_id, id)
    );
    create table marketplace_warehouse_balances (empresa_id uuid, product_id uuid, warehouse_id uuid, revision int, quantity int);
    create table marketplace_direct_sales (empresa_id uuid, id uuid, primary key (empresa_id, id));
    create function marketplace_reservation_command(uuid,uuid,text,jsonb,uuid) returns jsonb
    language plpgsql set search_path = public as $$
    declare venda uuid;
    begin
      if $3 = 'reserve' then
        insert into marketplace_stock_reservations
          (empresa_id,id,actor_id,status,quantity,revision,product_id,warehouse_id)
          values ($1,$5,$2,'active',1,1,($4->>'productId')::uuid,($4->>'warehouseId')::uuid);
        update marketplace_warehouse_balances set quantity=quantity-1
          where empresa_id=$1 and product_id=($4->>'productId')::uuid and warehouse_id=($4->>'warehouseId')::uuid;
        return jsonb_build_object('reservationId',$5);
      end if;
      if $3 = 'cancel' then
        update marketplace_stock_reservations set status='cancelled'
          where empresa_id=$1 and id=($4->>'reservationId')::uuid and status='active';
        if not found then raise exception 'Reserva já encerrada'; end if;
        update marketplace_warehouse_balances set quantity=quantity+1
          where empresa_id=$1 and (product_id,warehouse_id) = (
            select product_id,warehouse_id from marketplace_stock_reservations
            where empresa_id=$1 and id=($4->>'reservationId')::uuid
          );
        return jsonb_build_object('status','cancelled');
      end if;
      if $3 <> 'sell' or ($4->>'unitPriceCents')::integer <> 1000 then
        raise exception 'Comando de venda inválido';
      end if;
      update marketplace_stock_reservations set status='sold'
        where empresa_id=$1 and id=($4->>'reservationId')::uuid and status='active';
      if not found then raise exception 'Reserva já encerrada'; end if;
      update estoque_teste set saldo=saldo-1;
      venda := gen_random_uuid();
      insert into marketplace_direct_sales values ($1,venda);
      return jsonb_build_object('status','sold','saleId',venda);
    end $$;
  `);
  await db.exec(await readFile(new URL(
    '../../supabase/migrations/20261207210000_ofertas_pix_asaas.sql', import.meta.url,
  ), 'utf8'));
  await db.exec(await readFile(new URL(
    '../../supabase/migrations/20261207213000_ofertas_pix_asaas_cancelamento.sql', import.meta.url,
  ), 'utf8'));
  await db.exec(await readFile(new URL(
    '../../supabase/migrations/20261207223000_ofertas_pix_asaas_fila.sql', import.meta.url,
  ), 'utf8'));
  await db.exec(await readFile(new URL(
    '../../supabase/migrations/20261207224000_ofertas_asaas_cartao.sql', import.meta.url,
  ), 'utf8'));
  await db.exec(await readFile(new URL(
    '../../supabase/migrations/20261207230000_ofertas_checkout_publico_asaas.sql', import.meta.url,
  ), 'utf8'));
  const empresa = '10000000-0000-0000-0000-000000000001';
  const ator = '10000000-0000-0000-0000-000000000003';
  const tentativa = '10000000-0000-0000-0000-000000000005';
  const produto = '10000000-0000-0000-0000-000000000006';
  const deposito = '10000000-0000-0000-0000-000000000007';
  await db.query('insert into marketplace_warehouse_balances values ($1,$2,$3,1,2)', [empresa, produto, deposito]);
  const reservar = () => db.query(
    'select ofertas_reservar_pix_sandbox($1,$2,$3,$4,$5,$6,$7) as primeira',
    [tentativa, empresa, produto, deposito, ator, 'cus_sandbox', 1000],
  );
  const reservas = await Promise.all(Array.from({ length: 4 }, reservar));
  assert.equal(reservas.filter(resultado => resultado.rows[0].primeira).length, 1);
  assert.equal((await db.query('select quantity from marketplace_warehouse_balances')).rows[0].quantity, 1);
  await db.query('select ofertas_vincular_pix_asaas($1,$2)', [tentativa, 'pay_sandbox']);

  const lotes = await Promise.all(Array.from({ length: 4 }, () => db.query(
    "select id from ofertas_retirar_lote_pix_asaas($1,'sandbox',10)", [empresa],
  )));
  assert.deepEqual(lotes.flatMap(lote => lote.rows.map(item => item.id)), [tentativa]);
  assert.equal((await db.query(
    "select id from ofertas_retirar_lote_pix_asaas($1,'sandbox',10)", [empresa],
  )).rows.length, 0);

  let cobranca = {
    id: 'pay_sandbox', customer: 'cus_sandbox', value: 10,
    externalReference: tentativa, billingType: 'PIX', status: 'CONFIRMED',
  };
  const dependencias = {
    token: 'webhook-de-teste',
    localizarPedido: async (pagamentoId) => (await db.query(
      'select id, cliente_id as "clienteId", referencia, valor_centavos as "valorCentavos" from ofertas_pix_asaas where pagamento_id=$1',
      [pagamentoId],
    )).rows[0] ?? null,
    consultarCobranca: async () => ({ ok: true, data: cobranca }),
    cancelarUmaVez: ({ pedidoId, pagamentoId, valorCentavos }) => db.query(
      'select ofertas_cancelar_pix_asaas($1,$2,$3)', [pedidoId, pagamentoId, valorCentavos],
    ),
    confirmarUmaVez: ({ pedidoId, pagamentoId, valorCentavos }) => db.query(
      'select ofertas_confirmar_pix_asaas($1,$2,$3)', [pedidoId, pagamentoId, valorCentavos],
    ),
  };
  const aviso = (event = 'PAYMENT_RECEIVED', token = dependencias.token) => new Request('https://example.test/webhook', {
    method: 'POST', headers: { 'asaas-access-token': token },
    body: JSON.stringify({ id: 'evt_repetido', event, payment: { id: cobranca.id } }),
  });
  const saldo = async () => (await db.query('select saldo from estoque_teste')).rows[0].saldo;

  assert.equal((await processarWebhookPixAsaas(aviso('PAYMENT_RECEIVED', 'inválido'), dependencias)).status, 401);
  assert.equal((await processarWebhookPixAsaas(aviso('PAYMENT_CONFIRMED'), dependencias)).status, 200);
  assert.equal((await processarWebhookPixAsaas(aviso(), dependencias)).status, 503);
  assert.equal(await saldo(), 2);

  cobranca = { ...cobranca, status: 'RECEIVED', value: 9 };
  assert.equal((await processarWebhookPixAsaas(aviso(), dependencias)).status, 422);
  assert.equal(await saldo(), 2);

  cobranca = { ...cobranca, value: 10 };
  const resultados = await Promise.all(Array.from({ length: 4 }, () => processarWebhookPixAsaas(aviso(), dependencias)));
  assert.deepEqual(resultados.map(resultado => resultado.status), [200, 200, 200, 200]);
  assert.equal(await saldo(), 1);
  const outroPedido = '10000000-0000-0000-0000-000000000004';
  await db.query('select ofertas_reservar_pix_sandbox($1,$2,$3,$4,$5,$6,$7)',
    [outroPedido, empresa, produto, deposito, ator, 'cus_sandbox', 1000]);
  await db.query('select ofertas_vincular_pix_asaas($1,$2)', [outroPedido, 'pay_tardio']);
  const disponivel = async () => (await db.query('select quantity from marketplace_warehouse_balances')).rows[0].quantity;
  cobranca = { ...cobranca, id: 'pay_tardio', externalReference: outroPedido, status: 'OVERDUE', deleted: false };
  assert.equal(await disponivel(), 0);
  assert.equal((await processarWebhookPixAsaas(aviso('PAYMENT_OVERDUE'), dependencias)).status, 200);
  assert.equal((await processarWebhookPixAsaas(aviso('PAYMENT_DELETED'), dependencias)).status, 503);
  assert.equal(await disponivel(), 0);
  cobranca = { ...cobranca, deleted: true };
  assert.equal(await conciliarCobrancaPixAsaas(cobranca.id, dependencias), 'removido');
  assert.equal(await disponivel(), 1);
  const cancelamentos = await Promise.all(Array.from({ length: 4 }, () =>
    processarWebhookPixAsaas(aviso('PAYMENT_DELETED'), dependencias)));
  assert.deepEqual(cancelamentos.map(item => item.status), [200, 200, 200, 200]);
  assert.equal(await disponivel(), 1);
  assert.equal(await saldo(), 1);
  cobranca = { ...cobranca, status: 'RECEIVED', deleted: false };
  assert.equal((await processarWebhookPixAsaas(aviso(), dependencias)).status, 200);
  assert.equal((await processarWebhookPixAsaas(aviso(), dependencias)).status, 200);
  assert.equal(await saldo(), 1);
  assert.equal((await db.query("select venda_id, revisao_necessaria_em from ofertas_pix_asaas where pagamento_id='pay_tardio'")).rows[0].venda_id, null);
  assert.equal(await disponivel(), 1);
  assert.ok((await db.query("select revisao_necessaria_em from ofertas_pix_asaas where pagamento_id='pay_tardio'")).rows[0].revisao_necessaria_em);
  assert.equal((await db.query("select confirmado_em is not null as recebido from ofertas_pix_asaas where pagamento_id='pay_sandbox'")).rows[0].recebido, true);
  const pedidoCartao = '10000000-0000-0000-0000-000000000008';
  const checkoutCartao = '10000000-0000-0000-0000-000000000009';
  await db.query('select ofertas_reservar_pix_sandbox($1,$2,$3,$4,$5,$6,$7)',
    [pedidoCartao, empresa, produto, deposito, ator, 'checkout_cartao', 1000]);
  await db.query('insert into ofertas_checkout_cartao_asaas values ($1,$2)', [pedidoCartao, checkoutCartao]);
  assert.equal((await db.query(
    "select id from ofertas_retirar_lote_pix_asaas($1,'sandbox',10)", [empresa],
  )).rows.length, 0);
  await Promise.all(Array.from({ length: 4 }, () => db.query(
    'select ofertas_cancelar_cartao_asaas($1,$2)', [pedidoCartao, checkoutCartao],
  )));
  assert.equal(await disponivel(), 1);
  await db.query("select ofertas_confirmar_cartao_asaas($1,$2,'pay_cartao_atrasado',1000)", [pedidoCartao, checkoutCartao]);
  assert.ok((await db.query('select revisao_necessaria_em from ofertas_pix_asaas where id=$1', [pedidoCartao])).rows[0].revisao_necessaria_em);
  assert.equal(await disponivel(), 1);

  const pedidoPublico = '10000000-0000-0000-0000-000000000010';
  const carteira = '10000000-0000-0000-0000-000000000011';
  const comprador = '1'.repeat(64);
  const solicitarPublico = (hash) => db.query(
    'select ofertas_reservar_checkout_publico($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as estado',
    [pedidoPublico, empresa, produto, deposito, ator, 'cliente_pix_pendente', 1000, 'PIX', carteira, hash, 'saldao'],
  );
  assert.equal((await solicitarPublico(comprador)).rows[0].estado, 'novo');
  assert.equal((await solicitarPublico(comprador)).rows[0].estado, 'existente');
  assert.equal((await solicitarPublico('2'.repeat(64))).rows[0].estado, 'conflito');
  assert.equal(await disponivel(), 0);
  assert.equal((await db.query("select id from ofertas_retirar_lote_pix_asaas($1,'sandbox',10)", [empresa])).rows.length, 0);
  assert.deepEqual((await db.query("select id from ofertas_retirar_lote_pix_asaas($1,'producao',10)", [empresa])).rows, [{ id: pedidoPublico }]);
  await db.query('select ofertas_vincular_cliente_pix_publico($1,$2)', [pedidoPublico, 'cus_publico']);
  await assert.rejects(db.query('select ofertas_vincular_cliente_pix_publico($1,$2)', [pedidoPublico, 'cus_outro']));

});

test('a reconciliação só tenta remover Pix vencido e consulta de novo antes de decidir o estoque', async () => {
  const base = {
    id: 'pay_expirado', customer: 'cus_sandbox', externalReference: 'pedido', billingType: 'PIX', value: 10,
  };
  const cenarios = [
    ['PENDING', null, 'aguardando', []],
    ['OVERDUE', null, 'indisponivel', ['remover']],
    ['OVERDUE', { status: 'OVERDUE', deleted: false }, 'aguardando', ['remover']],
    ['OVERDUE', { status: 'OVERDUE', deleted: true }, 'removido', ['remover', 'cancelar']],
    ['OVERDUE', { status: 'RECEIVED', deleted: false }, 'recebido', ['remover', 'confirmar']],
  ];
  for (const [status, depois, esperado, acoesEsperadas] of cenarios) {
    const acoes = [];
    let buscas = 0;
    const resultado = await conciliarCobrancaPixAsaas(base.id, {
      localizarPedido: async () => ({
        id: 'pedido', referencia: 'pedido', clienteId: base.customer, valorCentavos: 1000,
      }),
      consultarCobranca: async () => {
        const atual = buscas++ === 0 ? { status } : depois;
        return { ok: Boolean(atual), data: atual && { ...base, ...atual } };
      },
      removerPixVencido: async () => { acoes.push('remover'); return false; },
      confirmarUmaVez: async () => { acoes.push('confirmar'); },
      cancelarUmaVez: async () => { acoes.push('cancelar'); },
    });
    assert.equal(resultado, esperado);
    assert.deepEqual(acoes, acoesEsperadas);
  }
});
