import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import {PGlite} from '@electric-sql/pglite';
import {createPostgresCommercialOperationRepository} from '../../app/vendas/lib/server/commercial-operation-repository.mjs';
import {handleCommercialOperationRequest} from '../../app/vendas/lib/server/commercial-operation-http.mjs';
import {normalizePaymentSettings,paymentFilterOptions,paymentMethodKey} from '../../app/vendas/lib/payment-methods.mjs';
import {orderFinancialStatus} from '../../app/vendas/lib/order-financial-status.mjs';
import {renderToStaticMarkup} from 'react-dom/server';
const source=readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx','utf8');
const sales=source.slice(source.indexOf('function SalesView('),source.indexOf('\nfunction ServicesView('));
function render(created, period = { start: '', end: '' }){
 const context={exports:{},React,orderFinancialStatus,paymentFilterOptions,paymentMethodKey,CampoBusca:props=>React.createElement('input',{'aria-label':'Pesquisar vendas',value:props.value,onChange:()=>{}}),monthPeriod:()=>({start:'2026-11-01',end:'2026-11-30'}),useState:value=>[value && typeof value === 'object' && 'start' in value ? period : value,()=>{}],useMemo:fn=>fn(),useRef:value=>({current:value}),useEffect(){},useContext:()=>({can:()=>true}),PermissionContext:{},money:value=>String(value),normalizeSearch:value=>String(value).toLowerCase(),commercialRecords:[],documentLabel:value=>value,
 SalesPeriodFilter:()=>React.createElement('span',null,'Período das vendas'),BotaoAcaoCompacto:({children,onClick})=>React.createElement('button',{onClick},children),PageHeading:({action})=>React.createElement('header',null,action),Metric:()=>null,Panel:({title,children})=>React.createElement('section',null,React.createElement('h2',null,title),children),Badge:({children})=>React.createElement('span',null,children),
 Table:({children})=>React.createElement('table',null,React.createElement('tbody',null,children)),SearchToolbar:({children})=>React.createElement('div',null,React.createElement('input',{'aria-label':'Pesquisar vendas'}),children),
 Icon:()=>null,EmptyState:({title})=>React.createElement('p',null,title),QuoteActions:()=>React.createElement('button',null,'Compartilhar orçamento'),CommercialRecordIndicators:()=>null,CommercialRecordActions:()=>React.createElement('button',null,'Ações da venda'),OrderDetailsDialog:()=>null,OrderLifecycleDialog:()=>null,OrderStockDialog:()=>null,OrderToolsDialog:()=>null};
 vm.runInNewContext(ts.transpileModule(`${sales}\nexports.Component=SalesView;`,{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022},fileName:'vendas.tsx'}).outputText,context);
 return renderToStaticMarkup(React.createElement(context.exports.Component,{created,payments:normalizePaymentSettings(),company:{name:'Empresa fictícia',document:'teste'},clients:[],connected:true,fiscalDrafts:[],fiscalPrepareState:{},onNew:()=>{}}));
}
const order={id:'PED-1',type:'pedido',client:'Cliente sintético',createdAt:'2026-11-19T12:00:00Z',total:100,status:'Confirmado',order:{fiscalDocument:'nenhum'}};
const quote={id:'ORC-1',type:'orcamento',client:'Cliente sintético',createdAt:'2026-11-19T12:00:00Z',total:80,quote:{source:'vendas'}};
test('sem orçamento salvo não renderiza card vazio, e mantém o botão de novo pedido',()=>{
 const html=render([order]);assert.doesNotMatch(html,/>Novo orçamento<\/button>/);assert.match(html,/> Novo pedido<\/button>/);assert.doesNotMatch(html,/<h2>Vendas<\/h2>/);assert.doesNotMatch(html,/<h2>Orçamentos<\/h2>|Orçamentos salvos|Criar primeiro orçamento|Nenhum orçamento salvo/);assert.match(html,/PED-1/);assert.match(html,/Pesquisar vendas/);
});
test('orçamentos salvos aparecem somente depois de Vendas e mantêm lista e ações',()=>{
 const html=render([order,quote]);assert.ok(html.indexOf('<table>')<html.indexOf('<h2>Orçamentos</h2>'));assert.match(html,/ORC-1/);assert.match(html,/Compartilhar orçamento/);assert.match(html,/Ações da venda/);assert.doesNotMatch(html,/Operações comerciais|Orçamentos salvos/);
});

test('período personalizado inclui os dois limites e filtra a lista de vendas', () => {
 const records = [
  { ...order, id:'ANTES', createdAt:'2026-11-01T12:00:00Z' },
  { ...order, id:'INICIO', createdAt:'2026-11-02T12:00:00Z' },
  { ...order, id:'FIM', createdAt:'2026-11-05T23:00:00Z' },
  { ...order, id:'DEPOIS', createdAt:'2026-11-06T12:00:00Z' },
 ];
 const html=render(records,{start:'2026-11-02',end:'2026-11-05'});
 assert.match(html,/INICIO/);assert.match(html,/FIM/);
 assert.doesNotMatch(html,/ANTES|DEPOIS/);
 assert.ok(html.indexOf('Período das vendas')<html.indexOf('Novo pedido'));
 assert.match(render(records),/ANTES/);
 assert.match(render(records),/DEPOIS/);
});

test('orçamentos distinguem espera de lista vazia e preservam resultados na falha parcial', () => {
 const quotes = source.slice(source.indexOf('function canEditQuote('), source.indexOf('\nfunction SalesView('));
 const env = {exports:{},React,CampoBusca:()=>null,monthPeriod:()=>({}),useState:value=>[typeof value==='function'?value():value,()=>{}],
  matchesCommercialListPeriod:()=>true,SalesPeriodFilter:()=>null,PageHeading:()=>null,Panel:({children})=>children,
  CarregamentoDadosModulo:({mensagem})=>React.createElement('p',{role:'status'},mensagem),
  BotaoAcaoCompacto:({children})=>React.createElement('button',null,children),Badge:({children})=>children,
  Table:({className,headers,children})=>React.createElement('table',{className},React.createElement('thead',null,
    React.createElement('tr',null,headers.map(h=>React.createElement('th',{key:h},h)))),React.createElement('tbody',null,children)),
  RecordActionsDialog:({actions})=>React.createElement('button',{className:'row-action'},
    actions.map(action=>[action.label,action.permission].filter(Boolean).join(' ')).join(' · ')),Icon:()=>null,money:String};
 vm.runInNewContext(ts.transpileModule(quotes+'\nexports.QuotesView=QuotesView;',{
  compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022},fileName:'orcamentos.tsx',
 }).outputText,env);
 const view=(state,created=[])=>renderToStaticMarkup(React.createElement(env.exports.QuotesView,{created,state,canView:()=>true}));
 assert.match(view('loading'),/Carregando orçamentos/);
 assert.doesNotMatch(view('loading'),/Nenhum orçamento/);
 assert.match(view('ready'),/Nenhum orçamento/);
 assert.match(view('error',[quote]),/Tentar novamente/);
 assert.match(view('error',[quote]),/ORC-1/);
 const html=view('ready',[quote]);
 assert.match(html,/commercial-quotes-table/);
 assert.match(html,/<th>Situação<\/th><th>Total<\/th><th>Ações<\/th>/);
 assert.match(html,/data-label="Total" class="numeric"/);
 assert.match(html,/data-label="Ações" class="quote-actions-cell"/);
 assert.match(html,/Editar orçamento sales\.edit/);
 assert.match(view('ready',[{...quote,quote:{...quote.quote,source:'servicos'}}]),/Editar orçamento services\.edit/);
 assert.doesNotMatch(view('ready',[{...quote,status:'Cancelado'}]),/Editar orçamento/);
 assert.doesNotMatch(view('ready',[{...quote,confirmedOrderId:'confirmado'}]),/Editar orçamento/);

});

test('a lista de Vendas chega ao iframe mesmo quando a consulta de Serviços falha', async () => {
 const parent=readFileSync('app/vendas/VendasIntegrado.tsx','utf8');
 const start=parent.indexOf('  const carregarOperacoes = useCallback');
 const end=parent.indexOf('  const carregarResumo',start);
 const messages=[];
 const destination={postMessage:payload=>messages.push(payload)};
 let rejectServices;
 const services=new Promise((_,reject)=>{rejectServices=reject;});
 const env={exports:{},URLSearchParams,AbortSignal,useCallback:fn=>fn,aguardarComLimite:promise=>promise,iframeRef:{current:{contentWindow:destination}},
  operacoesGenerationRef:{current:0},activeCompanyRef:{current:'perfil'},UUID_PATTERN:/^perfil$/,
  OPERATION_SNAPSHOT_TYPE:'operacoes',origemPrototipo:'http://localhost:3000',
  supabase:{auth:{getSession:async()=>({data:{session:{access_token:'sessao-sintetica'}}})}},
  fetchCommercialPages:({url})=>url.includes('channel=servicos')?services:Promise.resolve([{id:'ORC-1',channel:'vendas'}]),
 };
 vm.runInNewContext(ts.transpileModule(parent.slice(start,end)+'\nexports.load=carregarOperacoes;',{
  compilerOptions:{target:ts.ScriptTarget.ES2022},
 }).outputText,env);
 const loaded=env.exports.load('perfil');
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(messages[0].state,'loading');
 assert.equal(messages[1].channel,'vendas');
 assert.equal(messages[1].state,'ready');
 assert.equal(messages.length,2);
 assert.equal(messages[1].operations[0].id,'ORC-1');
 rejectServices(new Error('Resposta sintética indisponível'));
 assert.equal(await loaded,false);
 assert.equal(messages.at(-2).channel,'servicos');
 assert.equal(messages.at(-2).state,'error');
 assert.equal(messages.at(-1).state,'error');
});


test('página com 40 documentos carrega cada registro completo em duas consultas PostgreSQL', async () => {
 const companyId='10000000-0000-4000-8000-000000000001';
 const db=new PGlite();
 try {
  await db.exec(`
   create table vendas_operacoes(id uuid primary key, empresa_id uuid, tipo text, canal text, ano int, numero int,
     total numeric, criado_em timestamptz, confirmado_em timestamptz, convertido_de_id uuid, situacao text, cliente_retrato jsonb);
   create table vendas_operacao_itens(id uuid primary key, empresa_id uuid, operacao_id uuid, posicao int, nome text);
   create table vendas_eventos(empresa_id uuid, recurso_tipo text, recurso_id uuid, evento text);
  `);
  await db.query(`
   insert into vendas_operacoes(id,empresa_id,tipo,canal,ano,numero,total,criado_em,situacao)
   select gen_random_uuid(),$1,case when n=1 then 'orcamento' else 'pedido' end,'vendas',2026,n,100,
     '2026-11-30'::timestamptz - n * interval '1 second','salvo' from generate_series(1,40) as n`,[companyId]);
  await db.exec(`
   update vendas_operacoes set confirmado_em=criado_em,
     convertido_de_id=(select id from vendas_operacoes where numero=1) where numero=2;
   insert into vendas_operacao_itens select gen_random_uuid(),empresa_id,id,1,'Produto sintético' from vendas_operacoes;
  `);
  const statements=[];
  const pool={query:async(sql,params)=>{
   statements.push(sql);
   assert.equal(params[0],companyId);
   return db.query(sql,params);
  }};
  const repository=createPostgresCommercialOperationRepository({pool});
  const runtime={configured:true,accessResolver:{resolve:async()=>({authenticated:true,boundary:{companyId}})},
   operationService:{list:async()=>({ok:true,operations:await repository.list({companyId,channel:'vendas',limit:100})}),
    get:()=>assert.fail('A lista já contém os registros completos.')}};
  const request=new Request(`http://localhost/operations?companyId=${companyId}&channel=vendas`);
  const response=await handleCommercialOperationRequest({request,runtime,companyId});
  assert.equal(response.status,200);
  const {operations}=await response.json();
  assert.equal(operations.length,40);
  assert.equal(operations[0].confirmedOrderId,operations[1].id);
  assert.equal(operations[0].items[0].name,'Produto sintético');
  assert.equal(statements.length,2);
 } finally {await db.close();}
});
