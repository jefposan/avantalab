import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);
test('atalho Venda usa o modal existente, preserva produto/estoque, permissão independente e não reabre após fechar/atualizar',async()=>{
 const context={actorId:'actor',canSell:true,canWithdraw:false,warehousesReady:true,warehouses:[{id:'saldao',quantity:3}],product:{id:'product'}};
 const states=[context,'',''],refs=[],deps=[];let stateCursor=0,refCursor=0,effectCursor=0,ticket=0,tree;
 const pending=[],permissions=[],busy=[];
 const hooks={useState(initial){const i=stateCursor++;if(!(i in states))states[i]=initial;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];},useRef(initial){const i=refCursor++;return refs[i]??={current:initial};},useCallback(fn){return fn;},useEffect(fn,next){const i=effectCursor++;if(!deps[i]||next.some((v,j)=>v!==deps[i][j])){deps[i]=next;pending.push(fn);}}};
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync('app/marketplaces/DirectSaleActions.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,AbortController,AbortSignal,queueMicrotask(fn){fn();},requestAnimationFrame(){return 1;},cancelAnimationFrame(){},window:{addEventListener(){},removeEventListener(){}},require(name){
  if(name==='react')return hooks;
  if(name.includes('BotaoAcaoCompacto'))return{default:'button'};
  if(name.endsWith('.module.css'))return{default:new Proxy({},{get:(_,k)=>k})};
  if(name.includes('direct-sales'))return{DIRECT_SALES_PATH:'/direct'};
  if(name.includes('product-stock-events'))return{PRODUCT_STOCK_CHANGED:'stock'};
  if(name.includes('cores-avanta'))return{corTextoSobreFundo(){return'#fff';}};
  if(name.includes('formatters'))return{};
  if(name.includes('price-settings'))return{};
  if(name.includes('useDirectSaleCommand'))return{readPendingDirectSale:()=>null};
  if(name.includes('CardExpandidoModal')||name.includes('CampoData')||name.includes('useDirectSaleCommand')||name.includes('DirectSalesHistory'))return{default:'mock'};
  return require(name);
 }});
 let fresh=context, reads=0;
 const report=allowed=>permissions.push(allowed),reportBusy=v=>busy.push(v),request=async()=>{reads++;return fresh;},trigger={current:{isConnected:true,focus(){}}},acknowledge=()=>{ticket=0;};
 function render(){stateCursor=refCursor=effectCursor=0;tree=exports.default({companyId:'company',productId:'product',initialWarehouseId:'saldao',request,saleRequest:ticket,saleTriggerRef:trigger,onSaleAccessLoaded:report,onSaleRequestHandled:acknowledge,onBusyChange:reportBusy,compactSale:true});const queue=pending.splice(0);queue.forEach(fn=>fn());}
 function all(n){return Array.isArray(n)?n.flatMap(all):n&&typeof n==='object'?[n,...all(n.props?.children)]:[];}
 const form=()=>all(tree).find(n=>typeof n.type==='function'&&n.type.name==='DirectSaleForm');
 async function click(){ticket=1;render();await new Promise(resolve=>setImmediate(resolve));render();}
 render();assert.equal(form(),undefined);assert.equal(permissions.at(-1),true);
 await click();assert.equal(ticket,0);assert.equal(form().props.context.product.id,'product');
 form().props.onClose();render();assert.equal(form(),undefined);assert.equal(reads,1);
 fresh={...context,warehouses:[{id:'saldao',quantity:0}]};
 await click();assert.equal(form(),undefined);assert.match(states[1],/sem saldo/);
 fresh={...context,warehouses:[{id:'saldao',quantity:1}]};
 await click();assert.equal(form().props.context.warehouses[0].quantity,1);
 assert.equal(reads,3);
});
