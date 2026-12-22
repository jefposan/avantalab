import {createPendingFiscalDraftRepository} from '../../app/vendas/lib/server/pending-fiscal-draft.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { createStandaloneFiscalService, createPostgresStandaloneFiscalRepository } from '../../app/vendas/lib/server/standalone-fiscal.mjs';
import { handleStandaloneFiscalRequest } from '../../app/vendas/lib/server/standalone-fiscal-http.mjs';
import { createCommercialFiscalEmissionBridge, createPostgresCommercialFiscalDraftRepository } from '../../app/vendas/lib/server/commercial-fiscal-emission-bridge.mjs';
import { createPostgresCommercialFiscalCenterRepository } from '../../app/vendas/lib/server/commercial-fiscal-center.mjs';
import { parseFiscalDocumentsMessage, FISCAL_DOCUMENTS_MESSAGE_TYPE, resolveFiscalPreviewIssuer } from '../../app/vendas/lib/fiscal-documents-bridge.mjs';
import { newFiscalNoteFields } from '../../app/vendas/lib/fiscal-note-editor.mjs';
import { fiscalDraftOriginReady } from '../../app/vendas/lib/server/fiscal-draft-origin.mjs';
import { createCommercialNfePreparationService, buildCommercialNfePreparationInput } from '../../app/vendas/lib/server/commercial-nfe-preparation.mjs';

const companyId = '11111111-1111-4111-8111-111111111111';
const actorId = '22222222-2222-4222-8222-222222222222';
const customerId = '33333333-3333-4333-8333-333333333333';
const productId = '55555555-5555-4555-8555-555555555555';
const draftId = '66666666-6666-4666-8666-666666666666';
const context = { companyId, actorId, moduleId: 'vendas', active: true, moduleActive: true, effectivePermissions: { 'fiscal.prepare': true } };
const input = { draftId, customerId, fiscalDocument: 'nfe', fiscalForm: { ...newFiscalNoteFields(), series: '1', number: '1' }, additionalInfo: 'Referência comercial externa 123', items: [{ catalogItemId: productId, quantity: 2, unitPrice: 99 }], payment: { method: 'PIX estático', installments: 1, firstDueDate: '2026-11-05' } };
const customer = { id: customerId, status: 'ativo', document: '12345678901', legalName: 'Cliente de teste', displayName: 'Cliente de teste' };
const issuer = { establishmentId: companyId, document: '12345678000190', legalName: 'Empresa do perfil', state: 'SP', cityCode: '3550308', street: 'Rua Fiscal', postalCode: '01001000', privateToken: 'privado' };
const product = { id: productId, sku: 'T01', name: 'Produto', type: 'produto', unit: 'UN', salePrice: 99, controlsStock: true, active: true, published: true, fiscalReady: true, fiscal: { ncm: '96032900', taxableUnit: 'UN' } };

test('PostgreSQL: nota avulsa usa somente registro fiscal e chega à preparação sem faturar ou baixar estoque', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role;create role avanta_vendas_runtime;
      create table auth.users(id uuid primary key); create table empresas(id uuid primary key);
      create table custos_tabelas_preco(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid);`);
    await db.exec(readFileSync('supabase/migrations/20260905152000_vendas_comercial.sql', 'utf8'));
    await db.exec(readFileSync('supabase/migrations/20261105160000_vendas_fiscal_avulsa.sql', 'utf8'));
    await db.exec(readFileSync('supabase/migrations/20261117013000_vendas_preenchimento_fiscal.sql','utf8'));
    await db.exec(`create schema fiscal_private; create table fiscal_private.draft_deletions(company_id uuid,draft_id uuid);
      create table fiscal_private.emissions(reservation_id uuid,id uuid primary key,company_id uuid,establishment_id uuid,draft_id text,origin_id text,document_type text,model text,environment text,state text,version int,series text,number int,access_key text,updated_at timestamptz,status_code text,status_reason text);
      create table fiscal_private.emission_corrections(company_id uuid,emission_id uuid,revision int,issuer_snapshot jsonb,recipient_snapshot jsonb,items_snapshot jsonb,totals_snapshot jsonb,payment_snapshot jsonb);
      create table vendas_fiscal_rascunho_cancelamentos(empresa_id uuid,rascunho_id uuid,criado_em timestamptz);`);
    await db.query('insert into empresas values($1)', [companyId]);
    await db.query('insert into auth.users values($1)', [actorId]);
    const pool = { query: (...args) => args[0].includes('pg_advisory_xact_lock')?Promise.resolve({rows:[]}):db.query(...args) };
    const pendingRepository=createPendingFiscalDraftRepository({pool});
    const service = createStandaloneFiscalService({ pendingRepository, repository: createPostgresStandaloneFiscalRepository({ pool }), customerResolver: async args => args.companyId === companyId ? customer : null,
      catalogResolver: async () => ({ items: [product] }), issuerResolver: async () => issuer });
    assert.equal((await service.create({ context: { ...context, effectivePermissions: {} }, input })).ok, false);
    const saved = await service.create({ context, input: { ...input, reserveStock: true, issuer: { document: 'fraude' } } });
    assert.equal(saved.ok, true, JSON.stringify(saved.errors));
    const row = (await db.query('select * from vendas_fiscal_rascunhos')).rows[0];
    assert.equal(row.operacao_id, null);
    assert.equal(row.origem_tipo, 'avulsa');
    assert.equal(row.emitente_retrato.legalName, issuer.legalName);
    assert.equal(Number(row.totais_retrato.total), 198);
    assert.equal((await service.create({ context, input })).document.reused, true);
    const conflict = await service.create({ context, input: { ...input, items: [{ ...input.items[0], quantity: 3 }] } });
    assert.equal(conflict.ok, false);
    assert.equal(conflict.errors[0].code, 'AV-FISCAL-STANDALONE-CONFLICT');
    assert.equal((await service.create({ context: { ...context, companyId: '77777777-7777-4777-8777-777777777777' }, input })).ok, false);
    const center = createPostgresCommercialFiscalCenterRepository({ pool });
    const listed = await center.listDocuments({ companyId });
    assert.equal(listed.length, 1);
    assert.equal(listed[0].originType, 'avulsa');
    assert.equal(listed[0].originId, draftId);
    const [parsed] = parseFiscalDocumentsMessage({ type: FISCAL_DOCUMENTS_MESSAGE_TYPE, companyId, documents: listed }).documents;
    assert.equal(parsed.issuer.street, 'Rua Fiscal');
    assert.equal(parsed.issuer.cep, '01001000');
    assert.equal(parsed.issuer.privateToken, undefined);
    assert.equal(parsed.recipient.document, customer.document);
    assert.equal(resolveFiscalPreviewIssuer(parsed.issuer, { document: '41883671000108', district: 'Outro perfil' }).district, '');
    assert.equal(resolveFiscalPreviewIssuer(parsed.issuer, { document: issuer.document, district: 'Centro' }).district, 'Centro');
    const draftRepository = createPostgresCommercialFiscalDraftRepository({ pool });
    const draft = await draftRepository.get({ companyId, draftId });
    assert.equal(fiscalDraftOriginReady(draft), true);
    assert.equal(fiscalDraftOriginReady({ ...draft, operationId: customerId }), false);
    let createdEmission;
    const bridge = createCommercialFiscalEmissionBridge({ draftRepository, emissionLifecycle: { create: async value => { createdEmission = value; return { ok: true, emission: { ...value, state: 'draft', version: 1 } }; } } });
    const opened = await bridge.createNfeDraft({ context, draftId, idempotencyKey: 'avulsa:abrir:emissao' });
    assert.equal(opened.ok, true, JSON.stringify(opened.errors));
    assert.equal(createdEmission.environment, 'homologacao');
    assert.equal(createdEmission.originId, draftId);
    assert.equal(opened.result.numberReserved, false);
    let fiscalMapped;
    let transition;
    const preparer = createCommercialNfePreparationService({ repository: { findPreparedOperation: async () => null, load: async () => ({ draft, emission: { id: draftId, draftId, originId: draftId, establishmentId: companyId, companyId, documentType: 'nfe', model: '55', environment: 'homologacao', state: 'draft', version: 1 } }) },
      fiscalRuleResolver: async () => ({ valid: true, items: {} }),
      preparationBuilder: async value => { fiscalMapped = value; return { valid: true, schemaValid: true, preparationId: 'teste', series: '1', candidateNumber: 2, accessKeyPreview: 'teste' }; },
      emissionLifecycle: { transition: async value => { transition = value; return { ok: true, emission: { id: draftId, state: 'prepared', version: 2 } }; } } });
    const prepared = await preparer.prepare({ context, draftId, idempotencyKey: 'avulsa:preparar:xml' });
    assert.equal(prepared.ok, true, JSON.stringify(prepared.errors));
    assert.equal(fiscalMapped.draft.total, 198);
    assert.equal(draft.totalsSnapshot.fiscalForm.number, '1');
    assert.equal(fiscalMapped.draft.fiscalForm.number, '');
    assert.equal(prepared.result.candidateNumber, 2);
    assert.equal(fiscalMapped.draft.items[0].quantity, 2);
    assert.equal(fiscalMapped.draft.additionalInfo, input.additionalInfo);
    assert.equal(transition.toState, 'prepared');
    assert.equal(buildCommercialNfePreparationInput({ draft }, { items: {} }, 'teste:mapear', '2026-11-05T10:00:00-03:00').draft.environment, 'Homologação');
    await db.query(`insert into fiscal_private.emissions(id,company_id,establishment_id,draft_id,origin_id,document_type,model,environment,state,version,series,number) values($1::uuid,$2::uuid,$2::uuid,($1::uuid)::text,($1::uuid)::text,'nfe','55','homologacao','number_reserved',3,'1',1)`,[draftId,companyId]);
    await db.query(`insert into fiscal_private.emission_corrections(company_id,emission_id,revision,totals_snapshot,payment_snapshot) values($1,$2,1,$3::jsonb,$4::jsonb)`,[companyId,draftId,JSON.stringify({...row.totais_retrato,total:200}),JSON.stringify({method:'PIX estático',amount:200})]);
    const revisedList=await center.listDocuments({companyId});assert.equal(revisedList[0].total,200);assert.equal(revisedList[0].paymentMethod,'PIX estático');assert.equal(Number((await db.query('select totais_retrato from vendas_fiscal_rascunhos where id=$1',[draftId])).rows[0].totais_retrato.total),198);
    const [revised] = parseFiscalDocumentsMessage({type:FISCAL_DOCUMENTS_MESSAGE_TYPE,companyId,documents:revisedList}).documents;
    assert.equal(revised.correctionRevision,1);
    const pendingId='55555555-5555-4555-8555-555555555555';
    const partial={...input,draftId:pendingId,items:[],saveOnly:true,payment:{method:'',installments:1,firstDueDate:''},operationNature:''};
    const pending=await service.create({context,input:partial});assert.equal(pending.ok,true,JSON.stringify(pending.errors));assert.equal(pending.document.version,1);
    assert.equal((await service.create({context,input:partial})).document.reused,true);
    const pendingCenter=createPostgresCommercialFiscalCenterRepository({pool,pendingRepository});
    const pendingList=await pendingCenter.listDocuments({companyId});assert.equal(pendingList.length,2);const incomplete=pendingList.find(r=>r.draftId===pendingId);assert.equal(incomplete.pendingVersion,1);assert.equal(incomplete.items.length,0);
    const bridged=parseFiscalDocumentsMessage({type:FISCAL_DOCUMENTS_MESSAGE_TYPE,companyId,documents:pendingList});assert.equal(bridged.documents.find(r=>r.draftId===pendingId).pendingVersion,1);
    assert.equal((await pendingRepository.list({companyId:actorId})).length,0);
    const changed=await service.create({context,input:{...partial,additionalInfo:'Continuar depois',expectedVersion:1}});assert.equal(changed.ok,true);assert.equal(changed.document.version,2);
    assert.equal((await service.create({context,input:{...partial,additionalInfo:'Concorrente',expectedVersion:1}})).ok,false);
    assert.equal((await service.create({context,input:{...partial,saveOnly:false,expectedVersion:2}})).ok,false,'emissão continua recusando ausência de itens');
    assert.equal((await service.create({context,input:{...input,draftId:pendingId,expectedVersion:1}})).ok,false,'conclusão usa versão atual');
    const completed=await service.create({context,input:{...input,draftId:pendingId,expectedVersion:2}});assert.equal(completed.ok,true,JSON.stringify(completed.errors));assert.equal((await pendingRepository.list({companyId})).length,0);
    assert.equal((await service.create({context,input:partial})).ok,false,'não reabre preenchimento após conclusão fiscal');
    for (const table of ['vendas_operacoes','vendas_operacao_itens','vendas_contas_receber','vendas_contas_receber_eventos','vendas_estoque_reservas','vendas_estoque_movimentos','vendas_eventos']) {
      assert.equal(Number((await db.query(`select count(*) n from ${table}`)).rows[0].n), 0, `nota avulsa não escreve em ${table}`);
    }
  } finally { await db.close(); }
});

test('API de nota avulsa recusa sessão, perfil divergente e corpo acima do limite', async () => {
  let saves = 0;
  const access = { authenticated: true, boundary: { companyId, userId: actorId, moduleId: 'vendas', userActive: true, membershipActive: true, companyActive: true, moduleActive: true }, effectivePermissions: { 'fiscal.prepare': true } };
  const runtime = { configured: true, accessResolver: { resolve: async () => access }, standaloneFiscalService: { create: async () => { saves++; return { ok: true, document: { draftId } }; } } };
  const request = (profile = companyId, body = JSON.stringify({ document: input })) => new Request(`http://localhost/api/modulos/vendas/fiscal/documents?companyId=${profile}`, { method: 'POST', body });
  assert.equal((await handleStandaloneFiscalRequest({ request: request(), runtime })).status, 200);
  assert.equal((await handleStandaloneFiscalRequest({ request: request('77777777-7777-4777-8777-777777777777'), runtime })).status, 403);
  assert.equal((await handleStandaloneFiscalRequest({ request: request(companyId, 'x'.repeat(128001)), runtime })).status, 413);
  assert.equal((await handleStandaloneFiscalRequest({ request: request(), runtime: { ...runtime, accessResolver: { resolve: async () => ({ authenticated: false }) } } })).status, 401);
  assert.equal(saves, 1);
});

test('emissão avulsa mantém o meio selecionado e identifica integração, CNPJ ou autorização pendentes',async()=>{
 const {newFiscalNoteFields}=await import('../../app/vendas/lib/fiscal-note-editor.mjs');
 let snapshot;
 const service=createStandaloneFiscalService({repository:{create:async args=>{snapshot=args;return {draftId};}},customerResolver:async()=>customer,catalogResolver:async()=>({items:[product]}),issuerResolver:async()=>issuer});
 const details={integrationType:'2',institutionDocument:'10.573.521/0001-91',authorizationCode:'ABC123'};
 const request={...input,fiscalForm:newFiscalNoteFields(),payment:{...input.payment,method:'Cartão de crédito',details}};
 const saved=await service.create({context,input:request});
 assert.equal(saved.ok,true,JSON.stringify(saved.errors));
 assert.equal(snapshot.payment.method,'Cartão de crédito');
 assert.equal(snapshot.payment.details.institutionDocument,'10573521000191');
 for(const [field,value] of [['integrationType',''],['institutionDocument','1057']]){
  const result=await service.create({context,input:{...request,payment:{...request.payment,details:{...details,[field]:value}}}});
  assert.equal(result.ok,false);assert.equal(result.errors[0].field,field);
 }
});

test('nota avulsa permite cartão externo sem CNPJ nem código de autorização',async()=>{
 const {newFiscalNoteFields}=await import('../../app/vendas/lib/fiscal-note-editor.mjs');
 let snapshot;
 const service=createStandaloneFiscalService({repository:{create:async args=>{snapshot=args;return {draftId};}},customerResolver:async()=>customer,catalogResolver:async()=>({items:[product]}),issuerResolver:async()=>issuer});
 const result=await service.create({context,input:{...input,fiscalForm:newFiscalNoteFields(),payment:{...input.payment,method:'Cartão de crédito',details:{integrationType:'2',institutionDocument:'',authorizationCode:''}}}});
 assert.equal(result.ok,true,JSON.stringify(result.errors));assert.equal(snapshot.payment.details.institutionDocument,'');assert.equal(snapshot.payment.details.authorizationCode,'');assert.equal(snapshot.payment.method,'Cartão de crédito');
});

test('CFOP editado fica somente na nota; inválido é recusado sem gravar',async()=>{
 const {newFiscalNoteFields}=await import('../../app/vendas/lib/fiscal-note-editor.mjs');
 let snapshot,writes=0;const before=JSON.stringify(product);
 const service=createStandaloneFiscalService({repository:{create:async args=>{writes++;snapshot=args;return{draftId};}},customerResolver:async()=>customer,catalogResolver:async()=>({items:[product]}),issuerResolver:async()=>issuer});
 const request={...input,fiscalForm:newFiscalNoteFields(),payment:{...input.payment,method:'Dinheiro'},items:input.items.map(item=>({...item,cfop:'5102'}))};
 assert.equal((await service.create({context,input:request})).ok,true);assert.equal(snapshot.items[0].fiscal.noteCfopOverride,'5102');assert.equal(JSON.stringify(product),before);assert.equal(writes,1);
 for(const cfop of ['9999','51x2','51020',5102]){const result=await service.create({context,input:{...request,items:request.items.map(item=>({...item,cfop}))}});assert.equal(result.ok,false);assert.equal(result.errors[0].field,'items.0');}
 assert.equal(writes,1);
});

test('produto com NCM corrigido apenas na nota prepara sem alterar o cadastro original',async()=>{
 const {newFiscalNoteFields}=await import('../../app/vendas/lib/fiscal-note-editor.mjs');let snapshot;const original={...product,fiscalReady:false,fiscal:{...product.fiscal,ncm:''}};const before=structuredClone(original);
 const service=createStandaloneFiscalService({repository:{create:async args=>{snapshot=args;return{draftId};}},customerResolver:async()=>customer,catalogResolver:async()=>({items:[original]}),issuerResolver:async()=>issuer});
 const noteItem={name:'Descrição exclusiva',unit:'UN',ncm:'96032900',taxableUnit:'UN',pisCst:'08',cofinsCst:'08'};
 const result=await service.create({context,input:{...input,fiscalForm:newFiscalNoteFields(),payment:{...input.payment,method:'Dinheiro'},items:input.items.map(item=>({...item,noteItem}))}});assert.equal(result.ok,true,JSON.stringify(result.errors));assert.equal(snapshot.items[0].name,'Descrição exclusiva');assert.equal(snapshot.items[0].fiscal.noteItemOverrides.pisCst,'08');assert.equal(snapshot.items[0].fiscal.ncm,'96032900');assert.deepEqual(original,before);
});
