import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { createCommercialOperationService } from '../../app/vendas/lib/server/commercial-operation-service.mjs';
import { createPostgresCommercialOperationRepository } from '../../app/vendas/lib/server/commercial-operation-repository.mjs';
import { createPostgresCommercialSalesOrderLifecycleRepository, createCommercialSalesOrderLifecycleService } from '../../app/vendas/lib/server/commercial-sales-order-lifecycle.mjs';
import { createPostgresCommercialSalesOrderBillingRepository } from '../../app/vendas/lib/server/commercial-sales-order-billing.mjs';
import { buildCommercialNfePreparationInput } from '../../app/vendas/lib/server/commercial-nfe-preparation.mjs';
import { createPostgresCommercialReceivableRepository } from '../../app/vendas/lib/server/commercial-receivable-service.mjs';
import { validateOrder, calculateCommercialReport, receivableStatus } from '../../app/vendas/lib/domain.mjs';

const companyId = '11111111-1111-4111-8111-111111111111';
const actorId = '22222222-2222-4222-8222-222222222222';
const customerId = '33333333-3333-4333-8333-333333333333';
const catalogId = '44444444-4444-4444-8444-444444444444';
const productId = '55555555-5555-4555-8555-555555555555';
const localId = '66666666-6666-4666-8666-666666666666';
const context = { companyId, actorId, moduleId: 'vendas', active: true, moduleActive: true, effectivePermissions: { 'sales.create': true } };
const customer = { id: customerId, status: 'ativo', document: '12345678901', displayName: 'Cliente de teste', legalName: 'Cliente de teste' };
const product = { id: productId, sku: 'T016', name: 'Escova', type: 'produto', unit: 'UN', salePrice: 99, controlsStock: true, active: true, published: true, fiscalReady: true, fiscal: { ncm: '96032900', taxableUnit: 'UN' } };
const input = { type: 'pedido', channel: 'vendas', customerId, fiscalDocument: 'nfe', payment: { method: 'pix', installments: 1, firstDueDate: '2026-11-05' }, items: [{ catalogItemId: productId, quantity: 2, unitPrice: 99 }], idempotencyKey: 'teste:pedido:externo' };

test('saldo zero só bloqueia a confirmação quando o usuário escolhe reservar estoque', () => {
  const order = { client: 'Cliente', paymentMethod: 'pix', installments: 1, firstDueDate: '2026-11-05', fiscalDocument: 'nfe', items: [{ name: 'Escova', kind: 'produto', quantity: 2, unitPrice: 99, available: 0, fiscalStatus: 'Completo' }] };
  assert.equal(validateOrder({ ...order, reserveStock: false }).ready, true);
  assert.equal(validateOrder({ ...order, reserveStock: true }).ready, false);
});

test('pedido alerta sobre produto zerado e continua válido; preço negativo e serviço zerado são recusados', () => {
  const line = { name: 'Escova', kind: 'produto', quantity: 2, unitPrice: 0, available: 10, fiscalStatus: 'Completo' };
  const order = { client: 'Cliente', paymentMethod: 'pix', installments: 1, firstDueDate: '2026-11-05', reserveStock: true, items: [line] };
  const validation = validateOrder(order);
  assert.equal(validation.ready, true);
  assert.ok(validation.warnings.some(message => /Escova.*R\$ 0,00/.test(message)));
  assert.equal(validateOrder({ ...order, items: [{ ...line, unitPrice: -1 }] }).ready, false);
  assert.equal(validateOrder({ ...order, items: [{ ...line, kind: 'servico' }] }).ready, false);
  assert.equal(validateOrder({ ...order, allowZeroPriceProducts: false }).ready, false);
});

test('NFS-e em Vendas aceita serviços e recusa mercadorias na interface e no servidor', async () => {
  const base = { client: 'Cliente', paymentMethod: 'pix', installments: 1, firstDueDate: '2026-11-05', fiscalDocument: 'nfse' };
  const line = { name: 'Item', quantity: 1, unitPrice: 99 };
  assert.equal(validateOrder({ ...base, items: [{ ...line, kind: 'servico' }] }).ready, true);
  assert.match(validateOrder({ ...base, items: [{ ...line, kind: 'produto' }] }).errors[0], /somente por serviços/);

  for (const type of ['produto', 'servico']) {
    const service = createCommercialOperationService({
      repository: { create: async operation => ({ operation }), update() {}, convertQuoteToOrder() {} },
      customerResolver: async () => customer,
      catalogResolver: async () => ({ items: [{ ...product, type }] }),
    });
    const result = await service.create({ context, input: { ...input, fiscalDocument: 'nfse' } });
    if (type === 'servico') {
      assert.equal(result.ok, true, JSON.stringify(result.errors));
      assert.equal(result.operation.fiscalDocument, 'nfse');
      assert.equal(result.operation.items[0].controlsStock, false);
    } else {
      assert.equal(result.ok, false);
      assert.equal(result.errors[0].field, 'fiscalDocument');
    }
  }
});

test('somente false booleano no pedido desliga o retrato de estoque; mantém fiscal, preço e acesso', async () => {
  const captured = [];
  const service = createCommercialOperationService({
    repository: { create: async operation => { captured.push(operation); return { operation }; }, update() {}, convertQuoteToOrder() {} },
    customerResolver: async () => customer, catalogResolver: async () => ({ items: [product] }),
  });
  for (const reserveStock of [false, true, undefined, 'false']) {
    const result = await service.create({ context, input: { ...input, reserveStock } });
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    assert.equal(result.operation.items[0].controlsStock, reserveStock !== false);
    assert.equal(result.operation.fiscalStatus, 'pronto');
    assert.equal(result.operation.total, 198);
  }
  assert.notEqual(captured[0].contentHash, captured[1].contentHash, 'a idempotência identifica a escolha de estoque');
  const denied = await service.create({ context: { ...context, active: false }, input: { ...input, reserveStock: false } });
  assert.equal(denied.ok, false);
  assert.equal(captured.length, 4);
});

test('PostgreSQL: pedido sem controle confirma, separa e fatura com saldo zero, preservando NF-e e parcelas', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create schema fiscal_private; create table fiscal_private.draft_deletions(company_id uuid,draft_id uuid); create schema auth; create role anon; create role authenticated; create role service_role;
      create table auth.users(id uuid primary key); create table empresas(id uuid primary key);
      create table custos_tabelas_preco(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid);`);
    await db.exec(readFileSync('supabase/migrations/20260905152000_vendas_comercial.sql', 'utf8'));
    await db.exec(readFileSync('supabase/migrations/20261105150000_vendas_reserva_reabertura.sql', 'utf8'));
    await db.exec(`create table vendas_fiscal_rascunho_cancelamentos(empresa_id uuid,rascunho_id uuid,operacao_id uuid,motivo text,chave_idempotencia text,criado_por uuid,unique(empresa_id,rascunho_id));`);
    await db.query('insert into empresas values($1)', [companyId]);
    await db.query('insert into auth.users values($1)', [actorId]);
    await db.query('insert into vendas_mobile_catalogos values($1,$2)', [catalogId, companyId]);
    await db.query('insert into vendas_mobile_catalogo_produtos values($1,$2)', [productId, catalogId]);
    await db.query(`insert into vendas_clientes(id,empresa_id,codigo,tipo_pessoa,documento_tipo,documento,razao_social,nome_exibicao) values($1,$2,1,'fisica','cpf','12345678901','Cliente de teste','Cliente de teste')`, [customerId, companyId]);
    await db.query(`insert into vendas_estoque_locais(id,empresa_id,codigo,nome) values($1,$2,'PRINCIPAL','Principal')`, [localId, companyId]);
    await db.query(`insert into vendas_estoque_saldos(empresa_id,local_id,produto_id,saldo_fisico,saldo_reservado) values($1,$2,$3,0,0)`, [companyId, localId, productId]);
    const pool = { query: (...args) => db.query(...args), connect: async () => ({ query: (...args) => db.query(...args), release() {} }) };
    const repository = createPostgresCommercialOperationRepository({ pool });
    const service = createCommercialOperationService({ repository, customerResolver: async () => customer, catalogResolver: async () => ({ items: [product] }) });
    const lifecycle = createPostgresCommercialSalesOrderLifecycleRepository({ pool });
    const billing = createPostgresCommercialSalesOrderBillingRepository({ pool });
    const created = await service.create({ context, input: { ...input, reserveStock: false } });
    assert.equal(created.ok, true, JSON.stringify(created.errors));
    const orderId = created.operation.id;
    const current = async () => (await db.query('select * from vendas_operacoes where id=$1', [orderId])).rows[0];
    await lifecycle.confirm({ companyId, actorId, orderId, localId: '', expectedVersion: (await current()).versao, idempotencyKey: 'externo:confirmar' });
    await lifecycle.startSeparation({ companyId, actorId, orderId, expectedVersion: (await current()).versao, idempotencyKey: 'externo:separar' });
    const issuerSnapshot = { establishmentId: companyId, document: '12345678000190', legalName: 'Empresa de teste', cityCode: '3550308', state: 'SP' };
    const invoiced = await billing.invoice({ companyId, actorId, orderId, expectedVersion: (await current()).versao, idempotencyKey: 'externo:faturar', issuerSnapshot });
    assert.equal(invoiced.stockConsumed, 0);
    assert.equal(invoiced.receivableCount, 1);
    assert.equal(invoiced.fiscalDraftStatus, 'pronto');
    assert.equal((await current()).situacao, 'faturado');
    assert.equal((await current()).situacao_estoque, 'sem_movimentacao');
    for (const table of ['vendas_estoque_reservas', 'vendas_estoque_movimentos']) assert.equal(Number((await db.query(`select count(*) n from ${table}`)).rows[0].n), 0);
    const balance = (await db.query('select saldo_fisico,saldo_reservado from vendas_estoque_saldos')).rows[0];
    assert.equal(Number(balance.saldo_fisico), 0); assert.equal(Number(balance.saldo_reservado), 0);
    const fiscal = (await db.query('select * from vendas_fiscal_rascunhos where id=$1', [invoiced.fiscalDraftId])).rows[0];
    const preparation = buildCommercialNfePreparationInput({ draft: { id: fiscal.id, operationId: orderId, issuerSnapshot: fiscal.emitente_retrato, customerSnapshot: fiscal.destinatario_retrato, itemsSnapshot: fiscal.itens_retrato, totalsSnapshot: fiscal.totais_retrato, paymentSnapshot: fiscal.pagamento_retrato } }, { items: {} }, 'externo:preparar', '2026-11-05T10:00:00-03:00');
    assert.equal(preparation.draft.environment, 'Homologação');
    assert.equal(preparation.draft.items[0].quantity, 2);
    assert.equal(preparation.draft.total, 198);
    const repeated = await billing.invoice({ companyId, actorId, orderId, expectedVersion: 1, idempotencyKey: 'externo:faturar', issuerSnapshot });
    assert.equal(repeated.reused, true);
    assert.equal(Number((await db.query('select count(*) n from vendas_contas_receber')).rows[0].n), 1);
    const controlled = await service.create({ context, input: { ...input, reserveStock: true, idempotencyKey: 'teste:pedido:controlado' } });
    assert.equal(controlled.ok, true, JSON.stringify(controlled.errors));
    await assert.rejects(lifecycle.confirm({ companyId, actorId, orderId: controlled.operation.id, localId, expectedVersion: controlled.operation.version, idempotencyKey: 'controlado:confirmar' }), error => error.code === 'AV-SALES-ORDER-BALANCE');
    assert.equal(Number((await db.query('select count(*) n from vendas_estoque_movimentos')).rows[0].n), 0);
    await db.query('update vendas_estoque_saldos set saldo_fisico=10');
    const controlledId = controlled.operation.id;
    const loadControlled = async () => (await db.query('select * from vendas_operacoes where id=$1', [controlledId])).rows[0];
    const command = async key => ({ companyId, actorId, orderId: controlledId, localId, expectedVersion: (await loadControlled()).versao, idempotencyKey: key });
    await lifecycle.confirm(await command('editar:confirmar:1'));
    assert.equal(Number((await db.query('select saldo_reservado from vendas_estoque_saldos')).rows[0].saldo_reservado), 2);
    const reopening = await command('editar:reabrir:1');
    await assert.rejects(lifecycle.reopen({ ...reopening, expectedVersion: 999 }), error => error.code === 'AV-SALES-ORDER-CONFLICT');
    await lifecycle.reopen(reopening);
    assert.equal((await loadControlled()).situacao, 'salvo');
    assert.equal(Number((await db.query('select saldo_reservado from vendas_estoque_saldos')).rows[0].saldo_reservado), 0);
    assert.equal((await lifecycle.reopen(reopening)).reused, true);
    const edited = await service.update({ context: { ...context, effectivePermissions: { 'sales.edit': true } }, operationId: controlledId, expectedVersion: (await loadControlled()).versao, input: { ...input, reserveStock: true, items: [{ ...input.items[0], quantity: 3 }], idempotencyKey: 'editar:novo:conteudo' } });
    assert.equal(edited.ok, true, JSON.stringify(edited.errors));
    await lifecycle.confirm(await command('editar:confirmar:2'));
    await lifecycle.startSeparation(await command('editar:separar:2'));
    const noStockInvoice = { ...await command('editar:faturar:semestoque'), moveStock: false, issuerSnapshot };
    const billed = await billing.invoice(noStockInvoice);
    assert.equal(billed.stockConsumed, 0);
    assert.equal(billed.stockReleased, 3);
    assert.equal((await loadControlled()).situacao, 'faturado');
    const after = (await db.query('select saldo_fisico,saldo_reservado from vendas_estoque_saldos')).rows[0];
    assert.equal(Number(after.saldo_fisico), 10);
    assert.equal(Number(after.saldo_reservado), 0);
    assert.equal(Number((await db.query("select count(*) n from vendas_estoque_movimentos where tipo='saida_venda'")).rows[0].n), 0);
    assert.equal((await billing.invoice(noStockInvoice)).reused, true);
    await assert.rejects(lifecycle.reopen(await command('editar:apos:faturar')), error => error.code === 'AV-SALES-ORDER-STATE');
    await db.exec(`create table fiscal_private.emissions(company_id uuid,draft_id text,origin_id text,state text);
`);
    const draftId = billed.fiscalDraftId;
    await db.query("insert into fiscal_private.emissions values($1,$2,$3,'authorized')", [companyId, draftId, controlledId]);
    const cancellation = await command('cancelar:faturado:1');
    const fiscalStatusBefore = (await loadControlled()).situacao_fiscal;
    const fiscalSnapshotBefore = (await db.query('select conteudo_hash from vendas_fiscal_rascunhos where id=$1', [draftId])).rows[0].conteudo_hash;
    await assert.rejects(lifecycle.returnInvoiced({ ...cancellation, idempotencyKey: 'devolver:fluxo:fiscal' }), error => error.code === 'AV-SALES-ORDER-FISCAL');
    assert.equal((await loadControlled()).situacao, 'faturado');
    await db.query("update vendas_contas_receber set valor_recebido=1,saldo_aberto=valor_original-1,situacao='parcial' where operacao_id=$1", [controlledId]);
    await assert.rejects(lifecycle.cancelInvoiced(cancellation), error => error.code === 'AV-SALES-ORDER-RECEIVED');
    await db.query("update vendas_contas_receber set valor_recebido=0,saldo_aberto=valor_original,situacao='aberto' where operacao_id=$1", [controlledId]);
    const canceledWithInvoice = await lifecycle.cancelInvoiced(cancellation);
    assert.equal(canceledWithInvoice.commercialCancellationOnly, true);
    assert.equal(canceledWithInvoice.fiscalReviewRequired, true);
    assert.equal(canceledWithInvoice.fiscalDraftCanceled, false);
    assert.equal((await db.query('select state from fiscal_private.emissions where origin_id=$1', [controlledId])).rows[0].state, 'authorized', 'cancelar a venda preserva a nota autorizada');
    assert.equal((await db.query('select conteudo_hash from vendas_fiscal_rascunhos where id=$1', [draftId])).rows[0].conteudo_hash, fiscalSnapshotBefore);
    assert.equal((await loadControlled()).situacao_fiscal, fiscalStatusBefore);
    assert.equal(Number((await db.query('select count(*) n from vendas_fiscal_rascunho_cancelamentos where operacao_id=$1', [controlledId])).rows[0].n), 0);
    assert.equal((await loadControlled()).situacao, 'cancelado');
    assert.equal(Number((await db.query('select saldo_fisico from vendas_estoque_saldos')).rows[0].saldo_fisico), 10);
    assert.equal((await db.query('select situacao from vendas_contas_receber where operacao_id=$1', [controlledId])).rows[0].situacao, 'cancelado');
    assert.equal((await lifecycle.cancelInvoiced(cancellation)).reused, true);
    const debitOrder = await service.create({ context, input: { ...input, reserveStock: true, idempotencyKey: 'debito:pedido:novo' } });
    const debitId = debitOrder.operation.id;
    const debitCommand = async key => ({ companyId, actorId, orderId: debitId, localId, expectedVersion: (await db.query('select versao from vendas_operacoes where id=$1', [debitId])).rows[0].versao, idempotencyKey: key });
    await lifecycle.confirm(await debitCommand('debito:confirmar'));
    await lifecycle.startSeparation(await debitCommand('debito:separar'));
    await db.query("update vendas_operacoes set pagamento_retrato='{}' where id=$1", [debitId]);
    await assert.rejects(billing.invoice({ ...await debitCommand('debito:faturar:falha'), moveStock: false }), error => error.code === 'AV-SALES-BILLING-PAYMENT');
    assert.equal(Number((await db.query('select saldo_reservado from vendas_estoque_saldos')).rows[0].saldo_reservado), 2, 'falha financeira restaura a reserva na mesma transação');
    await db.query('update vendas_operacoes set pagamento_retrato=$2::jsonb where id=$1', [debitId, JSON.stringify(input.payment)]);
    const debitBilled = await billing.invoice({ ...await debitCommand('debito:faturar'), issuerSnapshot });
    await db.query("insert into fiscal_private.emissions values($1,$2,$3,'authorized')", [companyId, debitBilled.fiscalDraftId, debitId]);
    assert.equal(Number((await db.query('select saldo_fisico from vendas_estoque_saldos')).rows[0].saldo_fisico), 8);
    const lifecycleService = createCommercialSalesOrderLifecycleService({ repository: lifecycle });
    const cancelContext = { ...context, effectivePermissions: { 'sales.cancel': true, 'stock.adjust': true } };
    const debitCancellation = await debitCommand('debito:cancelar');
    assert.equal((await lifecycleService.cancelInvoiced({ ...debitCancellation, context: { ...cancelContext, active: false } })).ok, false);
    const cancelledByCommercialUser = await lifecycleService.cancelInvoiced({ ...debitCancellation, context: cancelContext });
    assert.equal(cancelledByCommercialUser.ok, true, JSON.stringify(cancelledByCommercialUser.errors));
    assert.equal(Number((await db.query('select saldo_fisico from vendas_estoque_saldos')).rows[0].saldo_fisico), 10, 'cancelar faturado estorna somente saída efetivamente realizada');
    assert.equal((await db.query('select state from fiscal_private.emissions where origin_id=$1', [debitId])).rows[0].state, 'authorized');
    const reportInput = { total: 198, order: { lines: [{ kind: 'produto', name: 'Escova', quantity: 2, unitPrice: 99, cost: 30 }] } };
    assert.equal(calculateCommercialReport({ operations: [{ ...reportInput, status: 'Faturado' }] }).revenue, 198);
    assert.equal(calculateCommercialReport({ operations: [{ ...reportInput, status: 'Cancelado' }] }).revenue, 0);

    const serviceItemId = '77777777-7777-4777-8777-777777777777';
    await db.query('insert into vendas_mobile_catalogo_produtos values($1,$2)', [serviceItemId, catalogId]);
    const serviceOrders = createCommercialOperationService({
      repository,
      customerResolver: async () => customer,
      catalogResolver: async () => ({ items: [{ ...product, id: serviceItemId, name: 'Consultoria', type: 'servico' }] }),
    });
    const serviceOrder = await serviceOrders.create({
      context,
      input: {
        ...input, fiscalDocument: 'nfse', idempotencyKey: 'teste:pedido:nfse',
        items: [{ ...input.items[0], catalogItemId: serviceItemId }],
      },
    });
    assert.equal(serviceOrder.ok, true, JSON.stringify(serviceOrder.errors));
    const serviceOrderId = serviceOrder.operation.id;
    const serviceCommand = async idempotencyKey => ({
      companyId, actorId, orderId: serviceOrderId, idempotencyKey,
      expectedVersion: (await db.query('select versao from vendas_operacoes where id=$1', [serviceOrderId])).rows[0].versao,
    });
    await lifecycle.confirm(await serviceCommand('nfse:confirmar'));
    await lifecycle.startSeparation(await serviceCommand('nfse:separar'));
    const serviceInvoice = await billing.invoice({ ...await serviceCommand('nfse:faturar'), issuerSnapshot });
    assert.equal(serviceInvoice.stockConsumed, 0);
    assert.equal(serviceInvoice.receivableCount, 1);
    assert.equal(serviceInvoice.fiscalDraftStatus, 'pendencia_cadastral', 'o emitente do teste não tem inscrição municipal');
    const serviceDraft = (await db.query('select documento_tipo,itens_retrato from vendas_fiscal_rascunhos where id=$1', [serviceInvoice.fiscalDraftId])).rows[0];
    assert.equal(serviceDraft.documento_tipo, 'nfse');
    assert.equal(serviceDraft.itens_retrato[0].itemType, 'servico');

    const createConsigned = async (idempotencyKey) => {
      const result = await service.create({context, input: {
        ...input, idempotencyKey, reserveStock: false, fiscalDocument: 'nenhum',
        payment: {method: 'consignado', installments: 0, firstDueDate: ''},
      }});
      assert.equal(result.ok, true, JSON.stringify(result.errors));
      return result.operation.id;
    };
    const historicalId = await createConsigned('historico:consignado:pedido');
    await db.query("update vendas_operacoes set situacao='faturado',faturado_em=now() where id=$1", [historicalId]);
    const consignedId = await createConsigned('novo:consignado:pedido');
    const cancelledId = await createConsigned('cancelado:consignado:pedido');
    await db.query("update vendas_operacoes set situacao='cancelado' where id=$1", [cancelledId]);
    await db.exec(readFileSync('supabase/migrations/20261124190000_vendas_pedido_restauracao.sql', 'utf8'));
    const migration = readFileSync('supabase/migrations/20261202120000_vendas_receber_pedidos_consignados.sql', 'utf8');
    await db.exec(migration);
    await db.exec(migration);
    await db.exec('alter table vendas_contas_receber_eventos add column data_movimentacao date');
    const receivables = createPostgresCommercialReceivableRepository({pool});
    const listByOrder = async (id) => (await receivables.list({companyId})).filter(entry => entry.operationId === id);
    const historical = await listByOrder(historicalId);
    assert.equal(historical.length, 1);
    assert.equal(historical[0].balance, 198);
    assert.equal(historical[0].dueDate, '');
    assert.equal(historical[0].events.length, 1);
    assert.equal((await listByOrder(consignedId)).length, 0);
    assert.equal((await listByOrder(cancelledId)).length, 0);
    assert.equal((await listByOrder(orderId))[0].dueDate, '2026-11-05');
    await assert.rejects(db.query('update vendas_contas_receber set vencimento=null where operacao_id=$1', [orderId]),
      error => error.code === '23514');

    const consignedCommand = async idempotencyKey => ({companyId, actorId, orderId: consignedId, localId: '',
      expectedVersion: (await db.query('select versao from vendas_operacoes where id=$1', [consignedId])).rows[0].versao,
      idempotencyKey});
    await lifecycle.confirm(await consignedCommand('novo:consignado:confirmar'));
    await lifecycle.startSeparation(await consignedCommand('novo:consignado:separar'));
    const invoiceCommand = await consignedCommand('novo:consignado:faturar');
    assert.equal((await billing.invoice(invoiceCommand)).receivableCount, 1);
    assert.equal((await billing.invoice(invoiceCommand)).reused, true);
    const [newReceivable] = await listByOrder(consignedId);
    assert.equal(newReceivable.dueDate, '');
    assert.equal(newReceivable.balance, 198);
    assert.equal(receivableStatus({...newReceivable, value: newReceivable.original}, '2030-01-01'), 'Consignado');
    assert.equal(newReceivable.events.filter(event => event.type === 'geracao').length, 1);

    await lifecycle.reverseBilling(await consignedCommand('novo:consignado:estornar'));
    assert.equal((await listByOrder(consignedId))[0].status, 'cancelado');
    assert.equal((await billing.invoice(await consignedCommand('novo:consignado:refaturar'))).receivableCount, 1);
    const refactored = await listByOrder(consignedId);
    assert.equal(refactored.length, 2);
    const reactivated = refactored.find(entry => entry.status === 'aberto');
    assert.notEqual(reactivated.id, newReceivable.id);
    assert.equal(refactored.find(entry => entry.id === newReceivable.id).status, 'cancelado');

    const move = ({id, version}, idempotencyKey, amount) => receivables.move({
      companyId, actorId, receivableId: id, expectedVersion: version, idempotencyKey,
      type: 'recebimento', amount, date: '2026-12-02', method: 'pix',
    });
    const partial = (await move(reactivated, 'consignado:receber:parcial', 45)).receivable;
    assert.equal(partial.balance, 153);
    assert.equal((await listByOrder(consignedId)).find(entry => entry.id === partial.id).balance, 153);
    assert.equal((await move(partial, 'consignado:receber:integral', 153)).receivable.balance, 0);
    assert.equal((await listByOrder(consignedId)).find(entry => entry.id === partial.id).status, 'recebido');
    const stockBeforeDonation = Number((await db.query('select saldo_fisico from vendas_estoque_saldos')).rows[0].saldo_fisico);
    const zeroOrder = await service.create({ context, input: {
      ...input, fiscalDocument: 'nenhum', reserveStock: true, idempotencyKey: 'doacao:pedido:novo',
      items: [{ catalogItemId: productId, quantity: 2, unitPrice: 0 }],
    } });
    assert.equal(zeroOrder.ok, true, JSON.stringify(zeroOrder.errors));
    assert.equal(zeroOrder.operation.status, 'salvo');
    assert.equal(zeroOrder.operation.total, 0);
    assert.equal(zeroOrder.operation.items[0].unitPrice, 0);
    assert.equal(zeroOrder.warnings[0].code, 'AV-COMMERCIAL-ZERO-PRICE');
    const donationId = zeroOrder.operation.id;
    const donationCommand = async key => ({ companyId, actorId, orderId: donationId, localId,
      expectedVersion: (await db.query('select versao from vendas_operacoes where id=$1', [donationId])).rows[0].versao, idempotencyKey: key });
    await lifecycle.confirm(await donationCommand('doacao:confirmar'));
    assert.equal((await db.query('select situacao from vendas_operacoes where id=$1', [donationId])).rows[0].situacao, 'confirmado');
    await lifecycle.startSeparation(await donationCommand('doacao:separar'));
    const donationInvoice = await billing.invoice(await donationCommand('doacao:concluir'));
    assert.equal(donationInvoice.stockConsumed, 2);
    assert.equal(donationInvoice.receivableCount, 0);
    assert.equal(Number((await db.query('select saldo_fisico from vendas_estoque_saldos')).rows[0].saldo_fisico), stockBeforeDonation - 2);
    assert.equal(Number((await db.query('select count(*) n from vendas_contas_receber where operacao_id=$1', [donationId])).rows[0].n), 0);
  } finally { await db.close(); }
});

test('tela usa chave geral e preserva retratos antigos e layout compacto do pedido', () => {
  const source = readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
  const css = readFileSync('app/vendas/sistema/vendas.css', 'utf8');
  assert.match(source, /reserveStock: incomingRecord.order.reserveStock === true && managementCatalogBridge.stockIntegrated/);
  assert.match(source, /reserveStock: record.order.reserveStock === true/);
  assert.match(source, /reserveStockDefault: false/);
  assert.match(source, /const insufficient = reserveStock &&/);
  assert.doesNotMatch(source, /Controlar estoque neste pedido/);
  assert.match(source, /const reserveStock = stockControlEnabled && requestedReserveStock/);
  assert.match(source, /ChaveAtivacao aria-label="Controlar estoque"/);
  assert.match(source, /order-item order-item-compact/);
  assert.match(css, /grid-template-areas: "name controls result remove"/);
  assert.match(css, /order-item-compact .order-item-name strong[^}]+white-space: normal; overflow-wrap: anywhere/);
  assert.match(css, /order-item-compact .order-item-result[^}]+background: color-mix/);
});
