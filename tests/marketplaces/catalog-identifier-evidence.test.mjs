import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {existsSync} from 'node:fs';import {resolve,dirname} from 'node:path';import {pathToFileURL} from 'node:url';
const data=s=>({url:'data:text/javascript,'+encodeURIComponent(s),shortCircuit:true});
const hooks=registerHooks({resolve(s,c,next){
 if(s==='server-only')return data('export{}');if(s==='./management-access')return data('export class MarketplaceError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code}}');
 if(s==='./mercadolivre-management')return data('export async function mlRequest(db,c,path){db.paths.push(path);return path.startsWith("/products/search")?structuredClone(path.includes("status=inactive")&&db.inactive?db.inactive:path.includes("&q=")&&db.fallback?db.fallback:db.search):structuredClone(db.details?.[path]??db.detail)}');
 const f=s.startsWith('.')&&c.parentURL?.startsWith('file:')?resolve(dirname(new URL(c.parentURL).pathname),s):null;if(f&&existsSync(f+'.ts'))return next(pathToFileURL(f+'.ts').href,c);return next(s,c);
}});
const {identifyMercadoLivreCatalog}=await import('../../app/modules/marketplaces/services/mercadolivre-catalog.ts');hooks.deregister();
test('evidência vem da resposta ML a product_identifier único, não de eco do pedido ou pesquisa textual',async()=>{
 const before=process.env.MARKETPLACE_SECRETS_KEY;process.env.MARKETPLACE_SECRETS_KEY='test-only';try{
 const detail={id:'MLB123',name:'Liquidificador',domain_id:'MLB-BLENDERS',status:'active',attributes:[],pictures:[]};const db={paths:[],detail,search:{product_identifier:'7896347195829',paging:{total:1},results:[detail]}};
 let result=await identifyMercadoLivreCatalog(db,{}, {ean:'7896347195829'});assert.deepEqual(result.identifierEvidence,{ean:'7896347195829',productId:'MLB123'});assert.match(db.paths[0],/product_identifier=7896347195829/);assert.ok(!db.paths[0].includes('&q='));
 db.search.product_identifier='7896006214007';result=await identifyMercadoLivreCatalog(db,{}, {ean:'7896347195829'});assert.equal(result.identifierEvidence,undefined);
 delete db.search.product_identifier;result=await identifyMercadoLivreCatalog(db,{}, {ean:'7896347195829'});assert.equal(result.identifierEvidence,undefined);
 db.search.product_identifier='7896347195829';db.search.paging.total=2;result=await identifyMercadoLivreCatalog(db,{}, {ean:'7896347195829',productId:'MLB123'});assert.equal(result.identifierEvidence,undefined);
 db.search.paging.total=1;result=await identifyMercadoLivreCatalog(db,{}, {query:'Liquidificador'});assert.equal(result.identifierEvidence,undefined);
 }finally{if(before===undefined)delete process.env.MARKETPLACE_SECRETS_KEY;else process.env.MARKETPLACE_SECRETS_KEY=before;}
});

test('Oster 127 V é recuperada pela busca complementar e a variante 220 V é descartada', async () => {
 const before=process.env.MARKETPLACE_SECRETS_KEY;process.env.MARKETPLACE_SECRETS_KEY='test-only';try{
  const detail=(id,ean)=>({id,name:'Oster OFRT780',domain_id:'MLB-AIR_FRYERS',status:'active',attributes:[{id:'GTIN',value_name:ean}],pictures:[]});
  const correct=detail('MLB123','7898700216080'), wrong=detail('MLB124','7898700216097');
  const db={paths:[],search:{results:[]},fallback:{results:[wrong,correct]},details:{'/products/MLB123':correct,'/products/MLB124':wrong}};
  const ean=correct.attributes[0].value_name;
  const exact = await identifyMercadoLivreCatalog(db, {}, { ean, exactEanOnly: true });
  assert.equal(exact.status, 'not_found');
  assert.equal(db.paths.length, 1);
  assert.match(db.paths[0], /product_identifier=7898700216080/);
  db.paths.length = 0;
  const result=await identifyMercadoLivreCatalog(db,{}, {ean});
  assert.equal(result.product?.id,correct.id);
  assert.equal(result.identifierEvidence,undefined);
  assert.match(db.paths[0],/product_identifier=7898700216080/);
  assert.match(db.paths[1],/&q=7898700216080/);
  assert.equal(db.paths.filter(path=>path==='/products/MLB123').length,1);
  const parent={...correct,attributes:[...correct.attributes,...wrong.attributes]};
  db.details['/products/MLB123']=parent;
  db.fallback.results=[parent,wrong];

  const manual=await identifyMercadoLivreCatalog(db,{}, {ean,eanSearchQuery:'Oster OFRT780 127V'});
  assert.equal(manual.status,'not_found');
  assert.match(db.paths.filter(path=>path.includes("&q=")).at(-1),/&q=Oster\+OFRT780\+127V/);
 }finally{if(before===undefined)delete process.env.MARKETPLACE_SECRETS_KEY;else process.env.MARKETPLACE_SECRETS_KEY=before;}
});

test('ficha inativa com GTIN único pode preencher cadastro, sem virar vínculo publicável', async () => {
 const before = process.env.MARKETPLACE_SECRETS_KEY;
 process.env.MARKETPLACE_SECRETS_KEY = 'test-only';
 try {
  const ean = '7898700216080';
  const row = { id: 'MLB21885542', name: 'Oster OFRT780 127 V', domain_id: 'MLB-AIR_FRYERS', status: 'inactive', attributes: [{ id: 'GTIN', value_name: ean }] };
  const db = { paths: [], search: { results: [] }, inactive: { results: [row] }, detail: row };
  assert.equal((await identifyMercadoLivreCatalog(db, {}, { ean })).status, 'not_found');
  assert.ok(db.paths.every(path => !path.includes('status=inactive')));
  const found = await identifyMercadoLivreCatalog(db, {}, { ean, includeInactiveForRegistration: true });
  assert.equal(found.product?.id, 'ML-INACTIVE:MLB21885542');
  assert.match(db.paths.find(path => path.includes('status=inactive')), /product_identifier=7898700216080/);
  db.detail = { ...row, attributes: [...row.attributes, { id: 'GTIN', value_name: '7898700216097' }] };
  assert.equal((await identifyMercadoLivreCatalog(db, {}, { ean, includeInactiveForRegistration: true })).status, 'not_found');
 } finally {
  if (before === undefined) delete process.env.MARKETPLACE_SECRETS_KEY;
  else process.env.MARKETPLACE_SECRETS_KEY = before;
 }
});
