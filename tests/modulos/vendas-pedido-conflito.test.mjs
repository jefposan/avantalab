import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { PGlite } from '@electric-sql/pglite';
import ts from 'typescript';
import { isCommercialOrderVersionConflict } from '../../app/vendas/lib/commercial-order-bridge.mjs';
import { handleCommercialOperationRequest } from '../../app/vendas/lib/server/commercial-operation-http.mjs';
import { createPostgresCommercialOperationRepository } from '../../app/vendas/lib/server/commercial-operation-repository.mjs';
import { createCommercialOperationService } from '../../app/vendas/lib/server/commercial-operation-service.mjs';
import { createCommercialOrderWorkflow } from '../../app/vendas/lib/server/commercial-order-workflow.mjs';
import { handleCommercialOrderWorkflowRequest } from '../../app/vendas/lib/server/commercial-order-workflow-http.mjs';
import { createCommercialSalesOrderLifecycleService, createPostgresCommercialSalesOrderLifecycleRepository } from '../../app/vendas/lib/server/commercial-sales-order-lifecycle.mjs';

const companyId = '10000000-0000-4000-8000-000000000001';
const personA = '20000000-0000-4000-8000-000000000001';
const personB = '20000000-0000-4000-8000-000000000002';
const customerId = '30000000-0000-4000-8000-000000000001';
const productId = '40000000-0000-4000-8000-000000000001';
const catalogId = '50000000-0000-4000-8000-000000000001';
const permissions = { 'sales.view': true, 'sales.create': true, 'sales.edit': true, 'stock.exit': true };
const customer = { id: customerId, status: 'ativo', document: '12345678901', legalName: 'Cliente sintético', displayName: 'Cliente sintético' };
const product = { id: productId, sku: 'P-1', name: 'Produto sintético', type: 'produto', unit: 'UN', salePrice: 99, active: true, published: true };
const data = (quantity, notes) => ({
  type: 'pedido', channel: 'vendas', customerId, fiscalDocument: 'nenhum', reserveStock: false,
  payment: { method: 'pix', installments: 1, firstDueDate: '2026-12-01' }, internalNotes: notes,
  items: [{ catalogItemId: productId, quantity, unitPrice: 99 }],
});

// Executa a função real do formulário com o rascunho da segunda sessão mantido em memória.
function editorFor(opened, onCreated) {
  const text = readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
  const start = text.indexOf('  const finish = async (status:');
  const end = text.indexOf('  // Saving for navigation', start);
  const issues = [];
  let conflict;
  const env = {
    exports: {}, savingFiscal: false, fiscalAuthorized: false, finishBusyRef: {current:false}, setFiscalSaveTitle(){},
    setSavePhase(){}, setFiscalSaveError(){}, setFiscalSaveIssue(){}, fiscalOnly:false,
    orderReady:true, fiscalAttemptLocked:false, correction:null, fiscalEditor:null,
    initialRecord: null, recipient: { loading: false },
    savedRecordRef:{current:{persistence:{operationId:opened.id, version:opened.version}}},
    draftIdentity:{id:'2026/1',persistenceKey:'sessao-b-confirmar'},
    clientName:customer.legalName, selectedClient:customer, noteFields:{priceTableId:'standard'},
    amountDue:792, commercialTotals:{}, reserveStock:false, seller:'',
    fiscalDocument:'nenhum', notePaymentMethod:'Pix', giftRemittance:false, bonified:false, paymentScheduleDisabled:false, installments:'1',
    firstDueDate:'2026-12-01', channel:'', orderDate:'2026-12-01', deliveryDate:'',
    fulfillment:'', operationNature:'', notes:'Observação digitada na sessão B', editing:true, itemTax:{},
    lines:[{id:'line',catalogItemId:productId,sku:'P-1',name:product.name,kind:'produto',unit:'UN',quantity:8,unitPrice:99,unitDiscount:0,cost:45}],
    onCreated, showIssue:issue=>issues.push(issue), isCommercialOrderVersionConflict,
    setOrderConflict:value=>{conflict=value;},
    setDraftIdentity:()=>assert.fail('A identidade aberta deve permanecer após conflito.'),
  };
  vm.runInNewContext(ts.transpileModule(text.slice(start,end)+'\nexports.finish=finish;', {
    compilerOptions:{target:ts.ScriptTarget.ES2022},
  }).outputText,env);
  return {env,issues,finish:env.exports.finish,getConflict:()=>conflict};
}

test('duas sessões preservam a versão salva e o que foi digitado no editor após um 409', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create schema auth; create role anon; create role authenticated; create role service_role;
      create table auth.users(id uuid primary key); create table empresas(id uuid primary key);
      create table custos_tabelas_preco(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid);
    `);
    await db.exec(readFileSync('supabase/migrations/20260905152000_vendas_comercial.sql','utf8'));
    await db.exec(readFileSync('supabase/migrations/20261105150000_vendas_reserva_reabertura.sql','utf8'));
    await db.query('insert into empresas values($1)',[companyId]);
    await db.query('insert into auth.users values($1),($2)',[personA,personB]);
    await db.query('insert into vendas_mobile_catalogos values($1,$2)',[catalogId,companyId]);
    await db.query('insert into vendas_mobile_catalogo_produtos values($1,$2)',[productId,catalogId]);
    await db.query(`insert into vendas_clientes(id,empresa_id,codigo,tipo_pessoa,documento_tipo,documento,razao_social,nome_exibicao)
      values($1,$2,1,'fisica','cpf','12345678901','Cliente sintético','Cliente sintético')`,[customerId,companyId]);
    const pool = {query:(...args)=>db.query(...args),connect:async()=>({query:(...args)=>db.query(...args),release(){}})};
    const operationService = createCommercialOperationService({repository:createPostgresCommercialOperationRepository({pool}),
      customerResolver:async()=>customer,catalogResolver:async()=>({items:[product]})});
    const lifecycleService = createCommercialSalesOrderLifecycleService({ repository:createPostgresCommercialSalesOrderLifecycleRepository({pool}) });
    const orderWorkflow = createCommercialOrderWorkflow({
      customerRepository:{findByDocument:()=>assert.fail()},customerService:{create:()=>assert.fail()},
      operationService,lifecycleService,billingService:{invoice:()=>assert.fail()},
    });
    const accessResolver = {resolve:async request=>{
      const userId = {'Bearer sessao-a':personA,'Bearer sessao-b':personB}[request.headers.get('Authorization')];
      return {authenticated:Boolean(userId),boundary:{companyId,userId,moduleId:'vendas',userActive:true,
        membershipActive:true,companyActive:true,moduleActive:true},effectivePermissions:permissions};
    }};
    const runtime={configured:true,operationService,orderWorkflow,accessResolver};
    const call=(handler,session,body)=>handler({request:new Request(`http://localhost/vendas?companyId=${companyId}`,{
      method:body?'POST':'GET',headers:{Authorization:`Bearer ${session}`},...(body?{body:JSON.stringify(body)}:{}),
    }),runtime,companyId});
    const created=await call(handleCommercialOperationRequest,'sessao-a',{operation:{
      ...data(1,'Rascunho inicial'),idempotencyKey:'rascunho-duas-sessoes',
    }});
    assert.equal(created.status,200);
    const load=async session=>(await (await call(handleCommercialOperationRequest,session)).json()).operations[0];
    const [a,b]=await Promise.all([load('sessao-a'),load('sessao-b')]);
    assert.equal(a.id,b.id);
    assert.equal(a.version,b.version);
    const saved=await call(handleCommercialOperationRequest,'sessao-a',{action:'update',operationId:a.id,
      expectedVersion:a.version,operation:{...data(3,'Observação salva pela sessão A'),idempotencyKey:'editar-sessao-a'}});
    assert.equal(saved.status,200);
    const latest=await load('sessao-a');
    assert.equal(latest.version,a.version+1);

    const attempts=[];
    const editor=editorFor(b,async record=>{
      const response=await call(handleCommercialOrderWorkflowRequest,'sessao-b',{
        target:'confirmado',operationId:record.persistence.operationId,persistenceKey:record.persistenceKey,
        order:{...data(record.order.lines[0].quantity,record.order.notes),expectedVersion:record.persistence.version},
      });
      attempts.push(response.status);
      return response.json();
    });
    assert.equal(await editor.finish('Confirmado'),false);
    assert.deepEqual(attempts,[409]);
    assert.equal(editor.issues[0].code,'AV-COMMERCIAL-WORKFLOW-CONFLICT');
    assert.match(editor.issues[0].message,/Suas alterações continuam neste formulário/);
    assert.equal(editor.getConflict().operationId,b.id);
    assert.equal(editor.env.lines[0].quantity,8);
    assert.equal(editor.env.notes,'Observação digitada na sessão B');
    assert.equal(editor.env.savedRecordRef.current.persistence.version,b.version);
    assert.deepEqual(await load('sessao-a'),latest);

    const staleSave=await call(handleCommercialOperationRequest,'sessao-b',{action:'update',operationId:b.id,
      expectedVersion:b.version,operation:{...data(8,editor.env.notes),idempotencyKey:'editar-sessao-b'}});
    assert.equal(staleSave.status,409);
    assert.deepEqual(await load('sessao-a'),latest);
    const confirmed=await call(handleCommercialOrderWorkflowRequest,'sessao-a',{
      target:'confirmado',operationId:a.id,persistenceKey:'confirmar-sessao-a',
      order:{...data(3,'Observação salva pela sessão A'),expectedVersion:latest.version}});
    const result=await confirmed.json();
    assert.equal(confirmed.status,200,JSON.stringify(result));
    assert.equal(result.order.status,'confirmado');
    assert.equal((await load('sessao-b')).items[0].quantity,3);
  } finally {await db.close();}
});
