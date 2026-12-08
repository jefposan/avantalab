import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
test('saldo ao vivo: evento da empresa invalida leitura, agrupa disparos, recupera conexão/foco e limpa assinatura',()=>{
 const effects=[],changes=[],prices=[],listings=[],broadcasts=new Map(),timers=new Map(),intervals=new Map();let id=0,subscribed,eventCallback,removed=0,filter;
 const window=new EventTarget(),document=new EventTarget();document.visibilityState='visible';
 const channel={on(_kind,options,fn){filter=options;eventCallback=fn;return channel;},subscribe(fn){subscribed=fn;return channel;}};
 const pricing={on(kind,options,fn){assert.equal(kind,'broadcast');broadcasts.set(options.event,fn);return pricing;},subscribe(){return pricing;}};
 const supabase={channel(topic,options){
  if(topic.startsWith('stock:'))return channel;
  assert.equal(topic,'marketplace-pricing:empresa');assert.equal(options.config.private,true);return pricing;
 },removeChannel(c){assert.ok(c===channel||c===pricing);removed++;}};
 const module={exports:{}};
 const source=readFileSync('app/marketplaces/useLiveProductStock.ts','utf8');
 runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{
  module,exports:module.exports,require(name){if(name==='react')return{useEffect:fn=>effects.push(fn)};if(name.endsWith('/supabase'))return{supabase};if(name.endsWith('/product-stock-events'))return{invalidateListingPricing:detail=>listings.push(detail.listingId),invalidateProductPricing:(company,id)=>prices.push([company,id]),notifyProductStockChanged:(company,options)=>{assert.equal(options?.passive,true);changes.push(company)}};throw Error(name);},
  window,document,crypto,setTimeout(fn){timers.set(++id,fn);return id;},clearTimeout:key=>timers.delete(key),setInterval(fn){intervals.set(++id,fn);return id;},clearInterval:key=>intervals.delete(key)
 });
 module.exports.default('empresa');const stop=effects[0]();
 assert.equal(filter.filter,'empresa_id=eq.empresa');assert.equal(filter.table,'marketplace_warehouse_balances');
 broadcasts.get('pricing_changed')({payload:{productId:'produto'}});
 broadcasts.get('listing_pricing_changed')({payload:{connectionId:'conta',listingId:'MLB1'}});
 assert.deepEqual(prices,[['empresa','produto']]);assert.deepEqual(listings,['MLB1']);
 const flush=()=>{const pending=[...timers.values()];timers.clear();for(const fn of pending)fn();};
 subscribed('SUBSCRIBED');eventCallback();eventCallback();flush();assert.deepEqual(changes,['empresa']);
 document.visibilityState='hidden';eventCallback();flush();assert.equal(changes.length,1);
 document.visibilityState='visible';document.dispatchEvent(new Event('visibilitychange'));flush();assert.equal(changes.length,2);
 for(const fn of intervals.values())fn();flush();assert.equal(changes.length,3,'recupera evento perdido sem atualização manual');
 window.dispatchEvent(new Event('online'));window.dispatchEvent(new Event('focus'));flush();assert.equal(changes.length,4);
 eventCallback();stop();flush();eventCallback();flush();assert.equal(changes.length,4);assert.equal(removed,2);assert.equal(intervals.size,0);
});
