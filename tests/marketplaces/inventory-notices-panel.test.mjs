import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import * as feedHelpers from '../../app/modules/marketplaces/live-feed.ts';
import {inventoryNoticeTarget} from '../../app/modules/marketplaces/notice-navigation.ts';
const require=createRequire(import.meta.url);
test('alerta abre somente por clique, fecha durante atualização e renova contador sem abrir ou reconhecer avisos',async()=>{
  const values=[],effects=[];let index=0,first=true;
  const window=new EventTarget();
  class CustomEvent extends Event{constructor(name,options){super(name);this.detail=options.detail;}}
  const hooks={useCallback:fn=>fn,useState(initial){const key=index++;if(!(key in values))values[key]=typeof initial==='function'?initial():initial;return[values[key],next=>{values[key]=typeof next==='function'?next(values[key]):next;}];},useEffect(effect){if(first)effects.push(effect);}};
  const exports={};const source=ts.transpileModule(readFileSync('app/marketplaces/InventoryNotices.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  runInNewContext(source,{exports,window,Error,document:{body:{}},CustomEvent,requestAnimationFrame:fn=>fn(),require(name){
    if(name==='react')return hooks;
    if(name.endsWith('/formatters'))return{formatarDataISO:value=>value};
    if(name==='./ListingInactivityNotices')return {ListingInactivityCards:'inactivity-cards',useListingInactivity:()=>({notices:[],refresh(){}})};
    if(name==='./StockSync')return{StockSyncDialog:'sync-dialog'};
    if(name==='./ImportStockChoice')return{default:'import-stock-choice'};
    if(name==='./Anunciados')return{marketplaceClientRequest:async()=>({})};
    if(name.endsWith('/live-feed'))return feedHelpers;
    if(name.endsWith('/notice-navigation'))return{inventoryNoticeTarget};
    if(name.endsWith('.module.css'))return{default:new Proxy({},{get:(_,k)=>k})};
    if(name.endsWith('/corTextoSobreFundo')||name.endsWith('/cores-avanta'))return{corTextoSobreFundo:()=> '#fff'};
    if(name.endsWith('/Tooltip'))return{default:'tooltip'};
    if(name.endsWith('/CardExpandidoModal'))return{default:'panel'};
    if(name.endsWith('/BotaoAcaoCompacto'))return{default:'button'};
    if(name.endsWith('/Icon'))return{Icon:'svg'};
    return require(name);
  }});
  let feed={enabled:true,workerHealthy:true,notices:[{id:'1',code:'queued'}],pendingStock:1,pendingSales:0};let tree;
  const adjusted=[],dismissed=[]; let rejectDismissal=true;
  function render(){index=0;tree=exports.default({companyId:'company',feed,unavailable:false,brand:'#003E73',onAdjust:notice=>adjusted.push(notice),onDismiss:async notice=>{if(rejectDismissal)throw Error('Falha ao salvar');dismissed.push(notice);}});first=false;}
  function all(n){return Array.isArray(n)?n.flatMap(all):n&&typeof n==='object'?[n,...all(n.props?.children)]:[];}
  const find=fn=>{const node=all(tree).find(fn);assert.ok(node);return node;};
  const trigger=()=>find(n=>n.props?.className==='inventoryAlertButton');
  const panel=()=>find(n=>n.type==='panel');
  let focused=0;const open=()=>trigger().props.onClick({currentTarget:{focus(){focused++;}}});
  render();effects.forEach(fn=>fn());assert.equal(panel().props.aberto,false);
  assert.equal(trigger().props['aria-expanded'],false);open();render();assert.equal(panel().props.aberto,true);assert.equal(focused,1);
  assert.equal(panel().props.variante,'avisos');
  let reads=0;window.addEventListener('avanta:marketplace-refresh-notices',()=>reads++);
  find(n=>n.props?.children==='Atualizar avisos').props.onClick();assert.equal(reads,1);
  window.dispatchEvent(new CustomEvent('avanta:marketplace-notices-refresh-state',{detail:{companyId:'company',loading:true,error:''}}));render();
  assert.equal(find(n=>n.props?.children==='Atualizando…').props.disabled,true);
  find(n=>n.props?.['aria-label']==='Fechar pendências').props.onClick();render();assert.equal(panel().props.aberto,false);
  feed={...feed,notices:[],pendingStock:0};
  window.dispatchEvent(new CustomEvent('avanta:marketplace-notices-refresh-state',{detail:{companyId:'company',loading:false,error:''}}));render();assert.equal(panel().props.aberto,false);
  assert.equal(trigger().props['data-has-notices'],false);
  window.dispatchEvent(new CustomEvent('avanta:marketplace-notices-refresh-state',{detail:{companyId:'foreign',loading:false,error:'Falha externa'}}));render();assert.equal(trigger().props['data-has-notices'],false);
  window.dispatchEvent(new CustomEvent('avanta:marketplace-notices-refresh-state',{detail:{companyId:'company',loading:false,error:'Falha de consulta'}}));render();assert.equal(trigger().props['data-has-notices'],false);assert.equal(trigger().props['data-needs-attention'],true);assert.equal(panel().props.aberto,false);
  open();render();panel().props.onFechar();render();assert.equal(panel().props.aberto,false);
  const notice={id:'stock:1',source:'stock',code:'stock_divergence',productId:'product-1',connectionId:'account',provider:'mercado_livre'};
  feed={...feed,notices:[notice],pendingStock:1};open();render();
  const list=find(n=>n.type===exports.InventoryNoticeList);
  tree=exports.InventoryNoticeList(list.props);
  find(n=>n.props?.children==='Conferir e ajustar').props.onClick();render();
  assert.equal(panel().props.aberto,false);assert.deepEqual(adjusted,[notice]);
  assert.equal(feed.notices.length,1,'abrir não resolve/apaga a pendência');
  assert.equal(reads,1,'conferir não dispara atualização ou sincronização');
  const accountNotice={...notice,id:'listing-account',source:'account',code:'listing_refresh_partial',productId:null};
  const listingNotice={...accountNotice,id:'listing-item',code:'listing_status_unconfirmed',listingId:'MLB123'};
  for (const [item,label] of [[accountNotice,'Conferir conta'],[listingNotice,'Conferir anúncio']]) {
    feed={...feed,notices:[item]};
    open();render();
    assert.equal(panel().props.aberto,true);
    tree=exports.InventoryNoticeList(find(n=>n.type===exports.InventoryNoticeList).props);
    find(n=>n.props?.children===label).props.onClick();render();
    assert.equal(adjusted.at(-1),item);
    assert.equal(panel().props.aberto,false);
  }
  assert.equal(reads,1,'abrir anúncio ou conta também é somente navegação');

  window.dispatchEvent(new CustomEvent('avanta:marketplace-notices-refresh-state',{detail:{companyId:'company',loading:false,error:''}}));
  const cancelled={...notice,id:'sale:1',source:'sale',code:'cancelled_requires_manual_return'};
  feed={...feed,notices:[notice,cancelled]};
  open();render();
  const inventoryList=()=>find(n=>n.type===exports.InventoryNoticeList).props;
  const clickOK=async()=>{
    const props=inventoryList();
    tree=exports.InventoryNoticeList(props);
    find(n=>n.props?.children==='OK').props.onClick({currentTarget:{closest:()=>null}});
    await new Promise(setImmediate);
    render();
  };
  await clickOK();
  assert.equal(inventoryList().error,'Falha ao salvar');
  assert.equal(inventoryList().feed.notices.length,2,'erro mantém o aviso disponível');
  rejectDismissal=false;
  await clickOK();
  assert.deepEqual(dismissed,[cancelled]);
  assert.equal(inventoryList().feed.notices.length,1);
  assert.match(trigger().props['aria-label'],/^1 aviso/,'contador muda sem aguardar nova consulta');
  assert.equal(feed.notices.length,2,'a resposta anterior não restaura o aviso já dispensado');
  feed={...feed,notices:[notice,{...cancelled,code:'cancelled_stock_review'},{...cancelled,id:'sale:2'}]};
  render();
  assert.deepEqual(Array.from(inventoryList().feed.notices,n=>n.id),['stock:1','sale:2'],'motivo revisado não reabre a dispensa, mas outro evento aparece');

});
