import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createDefaultFiscalMatrix } from '../../app/vendas/lib/fiscal-matrix.mjs';
import { GIFT_REMITTANCE_NATURE, configuredNoteCfop } from '../../app/vendas/lib/fiscal-cfop.mjs';
import { normalizeFiscalNoteFields } from '../../app/vendas/lib/server/fiscal-note-fields.mjs';
import { newFiscalNoteFields } from '../../app/vendas/lib/fiscal-note-editor.mjs';
import { buildUnsignedNfeSpXml, prototypeDraftToNfeSpXmlInput } from '../../app/vendas/lib/nfe-sp-xml.mjs';
import { createCommercialFiscalRuleResolver } from '../../app/vendas/lib/server/commercial-fiscal-rules.mjs';
import { buildCommercialNfePreparationInput } from '../../app/vendas/lib/server/commercial-nfe-preparation.mjs';
import { validateNfeXmlAgainstXsd } from '../../app/vendas/lib/server/nfe-xsd-validator.mjs';
import { createCommercialRemittanceStock } from '../../app/vendas/lib/server/commercial-remittance-stock.mjs';
import { createPostgresStandaloneFiscalRepository, createStandaloneFiscalService } from '../../app/vendas/lib/server/standalone-fiscal.mjs';
import { runFiscalCheckout } from '../../app/vendas/lib/server/fiscal-checkout.mjs';
import { createFiscalEmissionStatusService } from '../../app/vendas/lib/server/fiscal-emission-status-service.mjs';

const companyId = '10000000-0000-4000-8000-000000000001';
const actorId = '20000000-0000-4000-8000-000000000001';
const draftId = '30000000-0000-4000-8000-000000000001';
const productId = '40000000-0000-4000-8000-000000000001';
const customerId = '50000000-0000-4000-8000-000000000001';
const emissionId = '60000000-0000-4000-8000-000000000001';
const orderId = '70000000-0000-4000-8000-000000000001';
const context = { companyId, actorId, active: true, moduleActive: true, moduleId: 'vendas',
  effectivePermissions: { 'fiscal.prepare': true, 'fiscal.issue': true, 'fiscal.view': true, 'stock.exit': true } };
const issuer = {
  establishmentId: companyId, document: '12345678000195', legalName: 'Empresa Sintetica Ltda',
  stateRegistration: '110042490114', taxRegime: 'simples_nacional', state: 'SP', city: 'São Paulo',
  cityCode: '3550308', postalCode: '01001000', street: 'Rua do Comercio', number: '100', district: 'Centro',
  fiscalConfiguration: { originCode: '0', csosn: '102', pisCst: '07', cofinsCst: '07' },
};
const customer = { id: customerId, status: 'ativo', document: '11144477735', displayName: 'Cliente Sintético',
  legalName: 'Cliente Sintético', consumerFinal: true, stateRegistrationIndicator: '9',
  address: { street: 'Rua da Penha', number: '388', district: 'Centro', city: 'Sorocaba',
    cityCode: '3552205', state: 'SP', postalCode: '18010160' } };
const product = { id: productId, sku: 'A', name: 'Produto', unit: 'un', type: 'produto',
  active: true, published: true, controlsStock: true, salePrice: 25, fiscalReady: true,
  fiscal: { ncm: '84145110', taxableUnit: 'un', useCompanyFiscal: true, noteCfopOverride: '5102' } };
const items = [{ ...product, productId, quantity: 2, unitPrice: 25, unitDiscount: 0 }];
const fiscalForm = { ...newFiscalNoteFields(), presence: '0', issueDate: '2026-12-17' };

test('a natureza única escolhe 5910 ou 6910, exige revisão fiscal e preserva o valor no XML sem pagamento', async () => {
  const matrix = createDefaultFiscalMatrix();
  matrix.reviewedBy = 'Responsável sintético';
  matrix.reviewedAt = '2026-12-17';
  const base = matrix.rules.find(rule => rule.id === 'nfe-venda-consumidor-final');
  const local = { ...base, id: 'remessa-local', operation: 'Remessa', operationNature: GIFT_REMITTANCE_NATURE,
    active: true, reviewed: true, destination: 'Dentro da UF', cfopOverride: '5910', presence: 'Qualquer' };
  const interstate = { ...local, id: 'remessa-interestadual', destination: 'Fora da UF', cfopOverride: '6910' };
  matrix.rules = [base, local, interstate];
  const resolve = createCommercialFiscalRuleResolver({
    repository: { getPublished: async () => ({ status: 'publicada', taxReviewConfirmed: true, taxReformReviewConfirmed: true, matrix }) },
    issuerResolver: async () => issuer,
  });
  const request = { companyId, documentType: 'nfe', issuer, customer, items, fiscalForm, operationNature: GIFT_REMITTANCE_NATURE };
  const otherState = { ...customer, address: { ...customer.address, state: 'RJ', city: 'Rio de Janeiro', cityCode: '3304557', postalCode: '20040002' } };
  const rule = await resolve(request);
  assert.equal(rule.valid, true, JSON.stringify(rule.errors));
  assert.equal(rule.items[productId].cfop, '5910');
  assert.equal(rule.items[productId].icmsCode, '102');
  const interstateRule = await resolve({ ...request, customer: otherState, operationNature: '5.910 - Remessa' });
  assert.equal(interstateRule.valid, true, JSON.stringify(interstateRule.errors));
  assert.equal(interstateRule.items[productId].cfop, '6910');
  assert.equal(interstateRule.operationNature, GIFT_REMITTANCE_NATURE);
  assert.equal(configuredNoteCfop({ matrix, context: { destination: 'Fora da UF' }, nature: GIFT_REMITTANCE_NATURE }), '6910');
  assert.match((await resolve({ ...request, fiscalForm: { ...fiscalForm, direction: '0' } })).errors[0].message, /NF-e normal de saída/);
  interstate.reviewed = false;
  assert.match((await resolve({ ...request, customer: otherState })).errors[0].message, /regra fiscal revisada.*6910/);

  const draft = { id: draftId, companyId, originType: 'avulsa', documentType: 'nfe', status: 'pronto',
    issuerSnapshot: issuer, customerSnapshot: customer, itemsSnapshot: items,
    totalsSnapshot: { total: 50, subtotalGross: 50, itemDiscount: 0, generalDiscount: 0, freight: 0, insurance: 0,
      otherExpenses: 0, operationNature: GIFT_REMITTANCE_NATURE, fiscalForm },
    paymentSnapshot: { method: 'Boleto', amount: 50, installments: 3 } };
  const mapped = buildCommercialNfePreparationInput({ draft }, rule, 'remessa-teste-modelo', '2026-12-17T12:00:00-03:00');
  const data = prototypeDraftToNfeSpXmlInput({ ...mapped, draft: { ...mapped.draft, series: '1' },
    config: { ...mapped.config, documentStage: 'signature', testDocumentNumber: '2', testNumericCode: '12345678' } });
  const xml = buildUnsignedNfeSpXml(data, { environment: 'producao' });
  assert.equal(xml.valid, true, JSON.stringify(xml.errors));
  assert.match(xml.xml, /<CFOP>5910<\/CFOP>/);
  assert.match(xml.xml, /<vNF>50\.00<\/vNF>/);
  assert.match(xml.xml, /<tPag>90<\/tPag><vPag>0\.00<\/vPag>/);
  assert.doesNotMatch(xml.xml, /<cobr>|<dup>/);
  assert.equal((await validateNfeXmlAgainstXsd(xml.xml)).valid, true);
});

test('checkout manual sem matriz: valida a combinação e só chega ao transporte simulado após validar o XML', async () => {
  const resolve = createCommercialFiscalRuleResolver({
    repository: { getPublished: async () => assert.fail('O modo manual independe da matriz') },
    issuerResolver: async () => issuer,
  });
  const nature = 'Remessa de brindes a cliente';
  const interstate = { ...customer, stateRegistrationIndicator: '1', stateRegistration: '12345678', consumerFinal: false,
    address: { ...customer.address, state: 'RJ', city: 'Rio de Janeiro', cityCode: '3304557', postalCode: '20040002' } };
  const calls = [];
  let preparedXml = '';
  let emission;
  const checkout = async (manualCfop, operationNature = nature, noteItems = items, noteCustomer = interstate) => {
    calls.length = 0;
    emission = { id: emissionId, state: 'draft', environment: 'homologacao', version: 1 };
    const normalized = normalizeFiscalNoteFields({ ...fiscalForm, cfopMode:'manual', manualCfop });
    assert.equal(normalized.valid, true, JSON.stringify(normalized.errors));
    const draft = { id:draftId, companyId, originType:'avulsa', documentType:'nfe', status:'pronto',
      issuerSnapshot:issuer, customerSnapshot:noteCustomer, itemsSnapshot:noteItems,
      totalsSnapshot:{ total:50, subtotalGross:50, itemDiscount:0, generalDiscount:0, freight:0, insurance:0,
        otherExpenses:0, operationNature, fiscalForm:normalized.fields },
      paymentSnapshot:{ method:'Boleto', amount:50, installments:3 } };
    return runFiscalCheckout({context,input:{action:'issue',draftId,idempotencyKey:'teste-cfop-manual-local'},runtime:{
      fiscalExecution:{environment:'homologacao',transmissionAllowed:true,productionTransmissionAllowed:false},
      fiscalDraftRepository:{get:async()=>({...draft,emission})},
      nfePreparationService:{prepare:async()=>{
        const rules = await resolve({ companyId, documentType:'nfe', issuer, customer:noteCustomer,
          items:noteItems, operationNature, fiscalForm:normalized.fields });
        if (!rules.valid) return {ok:false,errors:rules.errors};
        assert.equal(rules.ruleId,'nfe-cfop-manual');
        assert.equal(rules.matrixReviewConfirmed,false);
        assert.equal(rules.manualCfopValidated,true);
        const mapped = buildCommercialNfePreparationInput({ draft, emission }, rules, 'cfop-manual-teste', '2026-12-17T12:00:00-03:00');
        const input = prototypeDraftToNfeSpXmlInput({ ...mapped, draft:{...mapped.draft,series:'1'},
          config:{...mapped.config,documentStage:'signature',testDocumentNumber:'2',testNumericCode:'12345678'} });
        const xml = buildUnsignedNfeSpXml(input,{environment:'homologacao'});
        if (!xml.valid) return {ok:false,errors:xml.errors};
        const schema = await validateNfeXmlAgainstXsd(xml.xml);
        if (!schema.valid) return {ok:false,errors:schema.errors};
        preparedXml=xml.xml;
        calls.push('validação');
        emission={...emission,state:'prepared',version:2};
        return {ok:true};
      }},
      nfeNumberReservationService:{reserve:async()=>{
        calls.push('reserva simulada');
        emission={...emission,state:'number_reserved',version:3,series:'1',number:2};
        return {ok:true};
      }},
      nfeAutomaticIssuanceService:{continue:async()=>{
        calls.push('envio simulado');
        emission={...emission,state:'authorized',version:4};
        return {ok:true,result:{...emission,emissionId,transmitted:true,submitted:true,signed:true,persisted:true}};
      }},
    }});
  };

  const ok = await checkout('6910');
  assert.equal(ok.ok,true,JSON.stringify(ok));
  assert.deepEqual(calls,['validação','reserva simulada','envio simulado']);
  assert.match(preparedXml,/<natOp>Remessa de brindes a cliente<\/natOp>/);
  assert.match(preparedXml,/<CFOP>6910<\/CFOP>/);
  assert.match(preparedXml,/<tPag>90<\/tPag><vPag>0\.00<\/vPag>/);
  assert.doesNotMatch(preparedXml,/<cobr>|<dup>/);

  const sale = await checkout('6102', 'Venda de mercadoria');
  assert.equal(sale.ok, true, JSON.stringify(sale));
  assert.match(preparedXml, /<CFOP>6102<\/CFOP>/);
  assert.match(preparedXml, /<tPag>15<\/tPag>/);
  assert.deepEqual(calls,['validação','reserva simulada','envio simulado']);

  for (const [code, title, field] of [
    ['',nature,'manualCfop'], ['9999',nature,'manualCfop'],
    ['5910',nature,'manualCfop'], ['6910','','operationNature'],
    ['6102',GIFT_REMITTANCE_NATURE,'manualCfop'], ['6910','Venda de mercadoria','operationNature'],
  ]) {
    const rejected = await checkout(code,title);
    assert.equal(rejected.field,field,JSON.stringify(rejected));
    assert.deepEqual(calls,[]);
  }
  const fiscalItemPending = await checkout('6910', nature, [{ ...items[0], fiscal:{...items[0].fiscal,ncm:''} }]);
  assert.equal(fiscalItemPending.field,'items',JSON.stringify(fiscalItemPending));
  assert.deepEqual(calls,[]);
  const recipientPending = await checkout('6910',nature,items,{...interstate,stateRegistration:''});
  assert.equal(recipientPending.field,'recipient.stateRegistration',JSON.stringify(recipientPending));
  assert.deepEqual(calls,[]);

  for (const cest of ['240', '01234568', '01x23456']) {
    const malformed = await checkout('6910', nature, [{ ...items[0], fiscal:{ ...items[0].fiscal, cest } }]);
    assert.equal(malformed.code, 'NFE-CEST-FORMATO', JSON.stringify(malformed));
    assert.equal(malformed.field, 'items.0.cest');
    assert.match(malformed.message, /Produto: o CEST informado é inválido/);
    assert.deepEqual(calls, []);
  }
  for (const cest of ['01.234.56', '']) {
    const fixed = await checkout('6910', nature, [{ ...items[0], fiscal:{
      ...items[0].fiscal, cest:'240', noteItemOverrides:{ cest },
    } }]);
    assert.equal(fixed.ok, true, JSON.stringify(fixed));
    if (cest) assert.match(preparedXml, /<CEST>0123456<\/CEST>/);
    else assert.doesNotMatch(preparedXml, /<CEST>/);
  }
});

test('PostgreSQL local: remessa sem saldo, baixa avulsa única depois da autorização e baixa vinculada no pedido', async () => {
  const db = new PGlite();
  const pool = { query: (...args) => db.query(...args), connect: async () => ({query: (...args) => db.query(...args), release() {}}) };
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role;
      create role avanta_vendas_runtime; create table auth.users(id uuid primary key);
      create table empresas(id uuid primary key, vendas_estoque_controle_ativo boolean default true);
      create table custos_tabelas_preco(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid);`);
    for (const migration of ['20260905152000_vendas_comercial', '20261105160000_vendas_fiscal_avulsa', '20261117013000_vendas_preenchimento_fiscal']) {
      await db.exec(readFileSync('supabase/migrations/' + migration + '.sql', 'utf8'));
    }
    await db.exec(`create schema fiscal_private;
      create table fiscal_private.emissions(id uuid primary key, company_id uuid, draft_id text, document_type text,
        model text, environment text, state text, series text, number int, protocol_number text, authorized_at timestamptz);
      create table fiscal_private.emission_corrections(company_id uuid, emission_id uuid, revision int,
        items_snapshot jsonb, totals_snapshot jsonb, payment_snapshot jsonb);`);
    await db.query('insert into empresas(id) values($1)', [companyId]);
    await db.query('insert into auth.users values($1)', [actorId]);
    await db.query('insert into vendas_mobile_catalogos(id,empresa_id) values($1,$1)', [companyId]);
    await db.query('insert into vendas_mobile_catalogo_produtos(id,catalogo_id) values($1,$2)', [productId, companyId]);
    const draftService = createStandaloneFiscalService({
      repository: createPostgresStandaloneFiscalRepository({ pool }), customerResolver: async () => customer,
      catalogResolver: async () => ({ items: [product] }), issuerResolver: async () => issuer,
    });
    const manualForm = {...fiscalForm,cfopMode:'manual',manualCfop:'5910'};
    const result = await draftService.create({ context, input: { draftId, customerId, fiscalForm:manualForm, operationNature:'Brinde ao cliente',
      items: [{ catalogItemId: productId, quantity: 2, unitPrice: 25 }],
      payment: { method: 'Boleto', installments: 3, firstDueDate: '2026-12-20' } } });
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    const saved = (await db.query('select totais_retrato,pagamento_retrato from vendas_fiscal_rascunhos')).rows[0];
    assert.equal(saved.totais_retrato.total, 50);
    assert.equal(saved.totais_retrato.operationNature, 'Brinde ao cliente');
    assert.equal(saved.totais_retrato.fiscalForm.manualCfop, '5910');
    assert.deepEqual(saved.pagamento_retrato, { method: 'Sem pagamento', installments: 0, firstDueDate: '', notes: '' });

    const { rows: [location] } = await db.query('insert into vendas_estoque_locais(empresa_id,nome,codigo,padrao) values($1,$2,$3,true) returning id', [companyId, 'Principal', 'principal']);
    await db.query('insert into vendas_estoque_saldos(empresa_id,local_id,produto_id,saldo_fisico,saldo_reservado) values($1,$2,$3,1,1)', [companyId, location.id, productId]);
    await db.query(`insert into fiscal_private.emissions values($1,$2,$3,'nfe','55','producao','prepared','1',2,null,null)`, [emissionId, companyId, draftId]);
    const stock = createCommercialRemittanceStock({ pool });
    const target = { companyId, emissionId };
    const balances = async () => (await db.query('select saldo_fisico,saldo_reservado,permite_negativo from vendas_estoque_saldos')).rows
      .map(row => [Number(row.saldo_fisico), Number(row.saldo_reservado), row.permite_negativo]);
    assert.equal(await stock.checkBeforeIssue({ context, emissionId }), null);
    assert.match(await stock.checkBeforeIssue({ context: { ...context, effectivePermissions: {} }, emissionId }), /acesso/);
    await db.exec('update empresas set vendas_estoque_controle_ativo=false');
    assert.equal(await stock.checkBeforeIssue({ context: { ...context, effectivePermissions: {} }, emissionId }), null);
    await db.exec('update empresas set vendas_estoque_controle_ativo=true');
    await stock.post(target);
    assert.deepEqual(await balances(), [[1, 1, false]]);
    await db.exec("update fiscal_private.emissions set state='authorized', environment='homologacao', protocol_number='1', authorized_at=now()");
    await stock.post(target);
    assert.deepEqual(await balances(), [[1, 1, false]]);
    await db.exec("update fiscal_private.emissions set environment='producao'");
    assert.equal(await stock.pending(target), true);
    const boundary = { companyId, userId: actorId, moduleId: 'vendas', userActive: true, membershipActive: true,
      companyActive: true, moduleActive: true };
    const statusService = createFiscalEmissionStatusService({ remittanceStock: stock,
      repository: { configured: true, findEmissionStatus: async () => ({ companyId, id: emissionId, state: 'authorized', environment: 'producao' }) },
      reconcile: async () => assert.fail('Retomar a baixa de uma nota autorizada não deve consultar ou reenviar à SEFAZ') });
    const permissions = { boundary, emissionId, effectivePermissions: context.effectivePermissions };
    assert.equal((await statusService.get(permissions)).emission.remittanceStockPending, true);
    assert.equal((await statusService.consult({ ...permissions, effectivePermissions: { 'fiscal.view': true } })).emission.remittanceStockPending, true);
    assert.deepEqual(await balances(), [[1, 1, false]]);
    assert.equal((await statusService.consult(permissions)).emission.remittanceStockPending, undefined);
    await stock.post(target);
    assert.deepEqual(await balances(), [[-1, 1, true]]);
    assert.equal(await stock.pending(target), false);
    const movements = (await db.query('select quantidade,saldo_reservado_final from vendas_estoque_movimentos')).rows;
    assert.deepEqual(movements.map(row => Object.values(row).map(Number)), [[-2, 1]]);
    assert.equal((await db.query('select * from vendas_contas_receber')).rows.length, 0);
    assert.equal((await db.query('select * from vendas_operacoes')).rows.length, 0);

    const unstockedProductId = '40000000-0000-4000-8000-000000000002';
    const unstockedEmissionId = '60000000-0000-4000-8000-000000000003';
    await db.query('insert into vendas_mobile_catalogo_produtos(id,catalogo_id) values($1,$2)', [unstockedProductId, companyId]);
    await db.query(`insert into fiscal_private.emissions select $1,company_id,draft_id,document_type,model,environment,
      'prepared',series,number+2,null,null from fiscal_private.emissions where id=$2`, [unstockedEmissionId, emissionId]);
    await db.query('insert into fiscal_private.emission_corrections values($1,$2,1,$3,null,null)',
      [companyId, unstockedEmissionId, JSON.stringify([{ productId: unstockedProductId, quantity: 2.125 }])]);
    assert.equal(await stock.checkBeforeIssue({ context, emissionId: unstockedEmissionId }), null);
    assert.deepEqual(await balances(), [[-1, 1, true]]);
    await db.query("update fiscal_private.emissions set state='authorized',protocol_number='2',authorized_at=now() where id=$1", [unstockedEmissionId]);
    await stock.post({ companyId, emissionId: unstockedEmissionId });
    const newBalance = (await db.query('select saldo_fisico from vendas_estoque_saldos where produto_id=$1', [unstockedProductId])).rows[0];
    assert.equal(Number(newBalance.saldo_fisico), -2.125);

    await db.query(`insert into vendas_clientes(id,empresa_id,nome_exibicao,tipo_pessoa,documento_tipo,documento,codigo,razao_social) values($1,$2,'Cliente','fisica','cpf','11144477735',1,'Cliente')`, [customerId, companyId]);
    await db.query(`insert into vendas_operacoes(id,empresa_id,tipo,canal,cliente_id,situacao,situacao_estoque,total,conteudo_hash,chave_idempotencia)
      values($1,$2,'pedido','vendas',$3,'salvo','sem_movimentacao',0,repeat('a',64),'pedido-bonificado-teste')`, [orderId, companyId, customerId]);
    await db.query(`insert into vendas_operacao_itens(empresa_id,operacao_id,posicao,tipo_item,produto_id,nome,unidade,quantidade,preco_unitario,valor_bruto,valor_desconto,valor_liquido,controla_estoque)
      values($1,$2,1,'produto',$3,'Produto','UN',2,0,0,0,0,true)`, [companyId, orderId, productId]);
    await db.query("update vendas_operacoes set situacao='confirmado' where id=$1", [orderId]);
    await db.query(`insert into vendas_fiscal_rascunhos(id,empresa_id,operacao_id,origem_tipo,documento_tipo,situacao,emitente_retrato,
      destinatario_retrato,itens_retrato,totais_retrato,pagamento_retrato,conteudo_hash,chave_idempotencia,criado_por)
      select $1,empresa_id,$1,'pedido',documento_tipo,situacao,emitente_retrato,destinatario_retrato,itens_retrato,
      totais_retrato,pagamento_retrato,conteudo_hash,'remessa-vinculada-teste',criado_por
      from vendas_fiscal_rascunhos where id=$2`, [orderId, draftId]);
    await db.query('update fiscal_private.emissions set draft_id=$1', [orderId]);
    assert.equal(await stock.checkBeforeIssue({ context, emissionId }), null);
    const linkedEmissionId = '60000000-0000-4000-8000-000000000002';
    await db.query(`insert into fiscal_private.emissions select $1,company_id,draft_id,document_type,model,environment,
      state,series,number+1,protocol_number,authorized_at from fiscal_private.emissions where id=$2`, [linkedEmissionId, emissionId]);
    await stock.post({ companyId, emissionId: linkedEmissionId });
    assert.equal((await db.query('select * from vendas_estoque_movimentos')).rows.length, 2);
    await db.query('insert into fiscal_private.emission_corrections values($1,$2,1,$3,null,null)',
      [companyId, emissionId, JSON.stringify([{ productId, quantity: 3 }])]);
    assert.match(await stock.checkBeforeIssue({ context, emissionId }), /quantidades/);
    await db.query('update vendas_operacoes set total=50,subtotal_bruto=50 where id=$1', [orderId]);
    assert.match(await stock.checkBeforeIssue({ context, emissionId }), /sem cobrança/);
  } finally { await db.close(); }
});

test('a validação comercial da remessa acontece antes de reservar ou chamar o emissor', async () => {
  const blocked = await runFiscalCheckout({ context, input: { action: 'issue', draftId, idempotencyKey: 'teste-remessa-bloqueio' },
    runtime: {
      fiscalExecution: { environment: 'producao', transmissionAllowed: true, productionTransmissionAllowed: true },
      fiscalDraftRepository: { get: async () => ({ companyId, documentType: 'nfe', emission: { id: emissionId, state: 'prepared' } }) },
      remittanceStock: { checkBeforeIssue: async () => 'Confira se a empresa tem um estoque principal ativo.' },
      nfeNumberReservationService: { reserve: async () => assert.fail('A nota bloqueada não deve reservar') },
      nfeAutomaticIssuanceService: { continue: async () => assert.fail('O teste não deve chamar o emissor') },
    } });
  assert.equal(blocked.code, 'AV-FISCAL-REMITTANCE-STOCK');
  assert.equal(blocked.message, 'Confira se a empresa tem um estoque principal ativo.');
});
