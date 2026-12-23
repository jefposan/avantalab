import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import * as model from '../../app/modules/marketplaces/sales-report.ts';
const source=readFileSync('app/modules/marketplaces/services/sales-report.ts','utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
class MarketplaceError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code;}}
const mod={exports:{}};
new Function('require','module','exports',compiled)(name=>name==='server-only'?{}:name==='../sales-report'?model:name==='./pedidos-vitrine'?{pedidosVitrinePorVenda:async(db,company,ids)=>db.pedidosVitrine(company,ids)}:{MarketplaceError},mod,mod.exports);
const {loadSalesReport}=mod.exports;
function database({online=[],direct=[],checkoutIds=[],failPage=false}={}){
 const calls=[];
 return {calls,pedidosVitrine(company,ids){assert.equal(company,'company-a');return new Map(ids.filter(id=>checkoutIds.includes(id)).map(id=>[id,{}]));},from(table){const call={table,filters:[],range:null};calls.push(call);const q={
  select(columns){call.columns=columns;return q;},eq(k,v){call.filters.push(['eq',k,v]);return q;},in(k,v){call.filters.push(['in',k,v]);return q;},gte(k,v){call.filters.push(['gte',k,v]);return q;},lt(k,v){call.filters.push(['lt',k,v]);return q;},order(){return q;},range(a,b){call.range=[a,b];return q;},abortSignal(){return q;},
  then(resolve,reject){let data=table==='marketplace_connections'?[{id:'account-a',provider:'mercado_livre',seller_name:'Adriano'}]:table==='marketplace_warehouses'?[{id:'stock-a',name:'Saldão'}]:table==='marketplace_sales'?online:direct;
   if(['marketplace_sales','marketplace_direct_sales'].includes(table))data=data.filter(row=>call.filters.every(([op,key,value])=>{
    const field=key==='snapshot->>soldAt'?row.sold_at:key==='empresa_id'?row.empresa_id??'company-a':row[key];
    switch(op){case 'eq':return field===value;case 'in':return value.includes(field);case 'gte':return field>=value;default:return field<value;}
   }));
   const offset=call.range?.[0]||0;if(call.range)data=data.slice(offset,call.range[1]+1);
   return Promise.resolve({data,error:failPage&&table==='marketplace_sales'&&offset>0?{message:'timeout'}:null}).then(resolve,reject);
  }};return q;}};
}
const row={id:'sale-a',provider:'mercado_livre',connection_id:'account-a',status:'paid',sold_at:'2026-10-20T12:00:00Z',total:100.11,currency:'BRL',items:[{quantity:2}]};
test('lê colunas mínimas por empresa, agrega no servidor e não consulta produtos/marketplaces',async()=>{
 const db=database({online:[row],direct:[{id:'direct-a',warehouse_id:'stock-a',sold_on:'2026-10-20',total_cents:20000,quantity:3,status:'confirmed'}]});
 const report=await loadSalesReport(db,'company-a',2026,{provider:'',accountId:'',warehouseId:''});
 assert.equal(report.months[9].gross,30011);assert.equal(report.months[9].orders,2);assert.equal(report.months[9].pendingCosts,2);
 assert.equal(report.accounts[0].label,'Adriano');assert.equal(report.warehouses.at(-1).value,'unassigned');
 for(const call of db.calls)assert.ok(call.filters.some(([op,k,v])=>op==='eq'&&k==='empresa_id'&&v==='company-a'));
 assert.equal(db.calls.length,4);assert.ok(db.calls.every(c=>!c.columns.includes('*')));
});
test('APP Saldão e Venda direta separam vendas históricas do mesmo estoque no total mensal',async()=>{
 const template={warehouse_id:'stock-a',sold_on:'2026-10-20',quantity:1,status:'confirmed'};
 const db=database({online:[row],direct:[
  {...template,id:'manual',total_cents:3000},
  {...template,id:'pix',total_cents:5000},
  {...template,id:'cartao',total_cents:7000},
 ],checkoutIds:['pix','cartao']});
 const filters={accountId:'',warehouseId:'stock-a'};
 const app=await loadSalesReport(db,'company-a',2026,{...filters,provider:'app_saldao'});
 const direct=await loadSalesReport(db,'company-a',2026,{...filters,provider:'direct'});
 const all=await loadSalesReport(db,'company-a',2026,{...filters,provider:''});
 assert.deepEqual([app.months[9].orders,app.months[9].gross],[2,12000]);
 assert.deepEqual([direct.months[9].orders,direct.months[9].gross],[1,3000]);
 assert.equal(all.months[9].gross,app.months[9].gross+direct.months[9].gross);
 assert.ok(!db.calls.some(call=>call.table==='marketplace_sales'));
});

test('a leitura de dezembro anterior respeita filtros e recorte de São Paulo sem alterar o total anual',async()=>{
 const direct={warehouse_id:'stock-a',sold_on:'2025-12-01',quantity:1,status:'confirmed'};
 const db=database({online:[
  {...row,id:'old-month',sold_at:'2025-11-30T20:00:00Z',total:1000},
  {...row,id:'start-of-december',sold_at:'2025-12-01T03:00:00Z',total:150},
  {...row,id:'last-of-december',sold_at:'2026-01-01T02:59:59Z',total:100},
  {...row,id:'start-of-january',sold_at:'2026-01-01T03:00:00Z',total:300},
  {...row,id:'other-account',connection_id:'account-b',sold_at:'2025-12-15T12:00:00Z',total:1000},
  {...row,id:'other-company',empresa_id:'company-b',sold_at:'2025-12-15T12:00:00Z',total:1000},
 ],direct:[
  {...direct,id:'manual',total_cents:8000},
  {...direct,id:'checkout',total_cents:12000},
  {...direct,id:'other-stock',warehouse_id:'stock-b',total_cents:50000},
  {...direct,id:'other-company-direct',empresa_id:'company-b',total_cents:50000},
  {...direct,id:'first-january',sold_on:'2026-01-01',total_cents:18000},
 ],checkoutIds:['checkout','other-stock','other-company-direct','first-january']});
 const account=await loadSalesReport(db,'company-a',2026,{provider:'mercado_livre',accountId:'account-a',warehouseId:''});
 assert.equal(account.previousDecember.gross,25000);
 assert.equal(account.previousDecember.orders,2);
 assert.equal(model.reportTotal(account.months).gross,30000);
 assert.equal(account.months[0].gross,30000);
 const app=await loadSalesReport(db,'company-a',2026,{provider:'app_saldao',accountId:'',warehouseId:'stock-a'});
 assert.equal(app.previousDecember.gross,12000);
 assert.equal(app.previousDecember.orders,1);
 assert.equal(model.reportTotal(app.months).gross,18000);
 assert.equal(app.months[0].gross,18000);
});

test('não retorna total parcial quando segunda página falha',async()=>{
 const db=database({online:Array.from({length:501},(_,i)=>({...row,id:String(i)})),failPage:true});
 await assert.rejects(loadSalesReport(db,'company-a',2026,{provider:'',accountId:'',warehouseId:''}),{code:'report_unavailable'});
 assert.deepEqual(db.calls.filter(c=>c.table==='marketplace_sales').map(c=>c.range),[[0,499],[500,999]]);
});
test('estoque histórico direto não é inferido para pedidos online',async()=>{
 const db=database({online:[row],direct:[{id:'direct-a',warehouse_id:'stock-a',sold_on:'2026-10-20',total_cents:100,quantity:1,status:'confirmed'}]});
 await loadSalesReport(db,'company-a',2026,{provider:'',accountId:'',warehouseId:'stock-a'});
 assert.ok(!db.calls.some(c=>c.table==='marketplace_sales'));
 assert.ok(db.calls.find(c=>c.table==='marketplace_direct_sales').filters.some(([,k,v])=>k==='warehouse_id'&&v==='stock-a'));
});
test('conta/estoque de outra empresa são rejeitados antes de ler vendas',async()=>{
 for(const filters of [{provider:'',accountId:'foreign-account',warehouseId:''},{provider:'',accountId:'',warehouseId:'foreign-stock'},{provider:'magalu',accountId:'account-a',warehouseId:''}]){
  const db=database();await assert.rejects(loadSalesReport(db,'company-a',2026,filters),{code:'invalid_filter'});assert.equal(db.calls.length,2);
 }
});
