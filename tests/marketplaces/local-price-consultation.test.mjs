import { sqlDeTesteURL } from '../helpers/sql-historico.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {resolve,dirname} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {PGlite} from '@electric-sql/pglite';
const root=resolve(import.meta.dirname,'../..'),mock=src=>({url:'data:text/javascript,'+encodeURIComponent(src),shortCircuit:true});
const hooks=registerHooks({resolve(s,c,next){
  if(s==='server-only')return mock('export {}');
  if(s==='next/server')return mock('export const NextResponse={json:(v,o)=>Response.json(v,o)}');
  if(s.endsWith('/management-access')||s==='./management-access')return mock(`export class MarketplaceError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code}};export function managementFailure(e){return Response.json({message:e.message},{status:e.status||503})};export async function authorizeMarketplace(req,id,mode){if(mode!=='manage'||req.headers.get('authorization')!=='Bearer manager')throw new MarketplaceError(403,'forbidden','Negado');return {db:globalThis.localPriceDb,empresaId:id,usuario:{id:'actor'}}}`);
  if(s.endsWith('/price-access'))return mock(`export const canManagePriceProductCost=(p,allowed)=>allowed||p==='gestor_master';export async function authorizePriceConsultation(req,id){if(!req.headers.get('authorization'))throw Object.assign(Error('Negado'),{status:401});return {db:globalThis.localPriceDb,empresaId:id,usuario:{id:'actor'},pricePermission:req.headers.get('authorization')==='Bearer price-editor',perfil:req.headers.get('authorization')==='Bearer manager'?'gestor_master':'consulta_precos'}}`);
  if(s.endsWith('/price-settings')||s==='./price-settings')return mock(`export async function readPriceSettings(){return {percentages:{minimum:50,medium:70,ideal:90}}}`);
  if(s==='./mercadolivre-market-prices')return mock(`export async function readProductMarketResearch(){return null}`);
  if(s==='./mercadolivre-price-consultation')return mock(`export function calculatePriceSuggestions(p){return {market:p[0]/100,minimum:p[0]/200,medium:p[0]*.007,ideal:p[0]*.009}}`);
  if(s==='./local-products')return mock(`export async function descriptionEditingChannels(){return ['saldao']};export async function getLocalProduct(db,c,id){return db.product(c,id)};export async function productCommand(db,c,a,action,data,key){return db.command(c,a,action,data,key)}`);
  if(s.endsWith('/local-product-price-research'))return mock(`export async function researchLocalProductPrice(db,c,a,body){globalThis.explicitResearches++;return {status:'no_offers',message:'Sem ofertas; referência mantida.'}}`);
  const file=s.startsWith('@/')?resolve(root,s.slice(2)):s.startsWith('.')&&c.parentURL?.startsWith('file:')?resolve(dirname(new URL(c.parentURL).pathname),s):null;
  if(file&&existsSync(file+'.ts'))return next(pathToFileURL(file+'.ts').href,c);return next(s,c);
}});
const {consultLocalPrice,editLocalReference}=await import('../../app/modules/marketplaces/services/local-price-consultation.ts');
const {POST,PATCH}=await import('../../app/api/modulos/marketplaces/precos/produto/route.ts');hooks.deregister();
const { estimatePublicationProfit } = await import('../../app/modules/marketplaces/publication-shipping.ts');
const company='00000000-0000-4000-8000-000000000001',id='00000000-0000-4000-8000-000000000002';
function dbFake(){const product={id,name:'Nome manual',ean:'7908103790527',description:'Texto manual',pictures:['https://loja.example/manual.jpg'],attributes:[],category_id:'',revision:3,unit_cost_cents:null,clearance_price_cents:null,price_cents:20000,stock_quantity:7};return {current:product,writes:0,snapshots:0,matches:[{id}],filters:[],async product(c,p){assert.equal(c,company);assert.equal(p,id);return {...this.current};},async rpc(name,args){assert.equal(name,'marketplace_price_reference_edit');assert.deepEqual(Object.keys(args).sort(),['p_actor_id','p_empresa_id','p_price_cents','p_product_id','p_request_key','p_revision']);const c=args.p_empresa_id,a=args.p_actor_id,data={revision:args.p_revision,price_cents:args.p_price_cents,pictures:product.pictures,name:product.name},key=args.p_request_key,action='update';assert.equal(c,company);assert.equal(a,'actor');assert.equal(action,'update');assert.equal(data.stock_quantity,undefined);assert.deepEqual(data.pictures,product.pictures);assert.equal(data.name,product.name);assert.equal(data.revision,this.current.revision);assert.match(key,/^[a-f0-9-]{36}$/);this.writes++;this.current.price_cents=data.price_cents;this.current.revision++;return {data:{}};},from(table){const filters={};const self=this;let changes;const q={update(data){changes=data;return q},select(){return q},eq(k,v){filters[k]=v;return q},is(k,v){filters[k]=v;return q},in(k,v){filters[k]=v;return q},limit(){return q},order(){return q},then(done){self.filters.push(filters);done({data:self.matches});},async maybeSingle(){assert.equal(filters.empresa_id,company);if(table==='marketplace_products'){assert.equal(filters.id,id);assert.equal(filters.archived_at,null);if(changes){if(filters.revision!==self.current.revision)return {data:null};Object.assign(self.current,changes);self.writes++;}return {data:{...self.current}};}if(table==='marketplace_product_posts'){assert.equal(filters.product_id,id);return {data:self.post??null};}assert.equal(filters.local_product_id,id);return {data:{id:'snapshot',product_name:product.name,product_description:product.description,image_url:product.pictures[0],ean:product.ean,minimum_price_cents:10000,medium_price_cents:14000,ideal_price_cents:18000}}},insert(data){self.snapshots++;assert.equal(data.sample_source,'local_reference');assert.equal(data.provider_product_id,`LOCAL:${id}`);assert.equal(data.stock_quantity,undefined);return {select(){return {async single(){return {data:{id:'new-snapshot'}}}}}}}};assert.ok(['marketplace_products','marketplace_price_consultations','marketplace_product_posts'].includes(table));return q;}};}
test('EAN existente exibe cadastro/saldo preservados sem nova pesquisa, inserção ou alteração do produto',async()=>{
  const db=dbFake();const result=await consultLocalPrice(db,company,'actor',{ean:'07908103790527'});
  assert.equal(result.localProductId,id);assert.equal(result.localProductRevision,3);assert.equal(result.historyId,'snapshot');assert.equal(result.prices.market,200);assert.equal(result.sample.source,'local_reference');assert.equal(db.current.stock_quantity,7);assert.equal(db.writes,0);assert.equal(db.snapshots,0);assert.ok(db.filters[0].ean.includes('7908103790527'));
  db.current.price_cents=null;const empty=await consultLocalPrice(db,company,'actor',{productId:id});assert.equal(empty.prices,undefined);assert.equal(db.writes,0);assert.equal(db.snapshots,0);
  db.matches=[];assert.equal(await consultLocalPrice(db,company,'actor',{ean:'7908103790527'}),null);
  db.matches=[{id},{id:'other'}];await assert.rejects(consultLocalPrice(db,company,'actor',{ean:'7908103790527'}),{code:'ambiguous_product'});
});
test('edição explícita grava só referência do mesmo produto e preserva estoque/fotos; revisão protege concorrência',async()=>{
  const db=dbFake(),body={productId:id,revision:3,marketPrice:'250,00',requestKey:crypto.randomUUID()};
  assert.equal(await editLocalReference(db,company,'actor',body),id);assert.equal(db.current.price_cents,25000);assert.equal(db.current.stock_quantity,7);assert.equal(db.writes,1);
  await assert.rejects(editLocalReference(db,company,'actor',{...body,marketPrice:300}),{code:'product_conflict'});
  await editLocalReference(db,company,'actor',{...body,revision:4});assert.equal(db.writes,1,'valor igual não grava de novo');
  for(const amount of [-1,0,'texto','10,999'])await assert.rejects(editLocalReference(db,company,'actor',{...body,revision:4,marketPrice:amount}),{code:'invalid_reference'});
});
test('API só permite edição e pesquisa explícita ao usuário autorizado',async()=>{
  globalThis.localPriceDb=dbFake();globalThis.explicitResearches=0;
  const request=(body,role='reader')=>new Request('http://localhost/api',{method:'POST',headers:role?{authorization:'Bearer '+role}:{},body:JSON.stringify({empresaId:company,productId:id,...body})});
  assert.equal((await POST(request({},''))).status,401);let response=await POST(request({}));assert.equal(response.status,200);assert.equal(globalThis.explicitResearches,0);assert.equal(globalThis.localPriceDb.writes,0);
  assert.equal((await PATCH(request({action:'research',revision:3,requestKey:crypto.randomUUID()},''))).status,401);assert.equal(globalThis.explicitResearches,0);
  assert.equal((await PATCH(request({action:'edit',revision:3,marketPrice:'250,00',requestKey:crypto.randomUUID()},'reader'))).status,403);
  assert.equal((await PATCH(request({action:'research',revision:3,requestKey:crypto.randomUUID()},'reader'))).status,403);
  assert.equal(globalThis.localPriceDb.writes,0);
  response=await PATCH(request({action:'edit',revision:3,marketPrice:'250,00',requestKey:crypto.randomUUID()},'price-editor'));assert.equal(response.status,200);const saved=await response.json();assert.equal(saved.result.prices.market,250);assert.equal(saved.result.prices.minimum,125);assert.equal(saved.result.prices.medium,175);assert.equal(Math.round(saved.result.prices.ideal*100),22500);const reopened=await consultLocalPrice(globalThis.localPriceDb,company,'actor',{productId:id});assert.equal(reopened.prices.market,250);assert.equal(globalThis.localPriceDb.current.price_cents,25000);assert.equal(globalThis.localPriceDb.current.stock_quantity,7);
  response=await PATCH(request({action:'research',revision:4,requestKey:crypto.randomUUID()},'price-editor'));assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(globalThis.explicitResearches,1);
  delete globalThis.localPriceDb;delete globalThis.explicitResearches;
});
test('SQL real: snapshot LOCAL nunca duplica produto, nem sem EAN, e não confirma/soma unidades',async()=>{
  const db=new PGlite();try{
    await db.exec(`create schema auth;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key);create table empresas(id uuid primary key);create table usuarios_empresa(user_id uuid,empresa_id uuid,status text,perfil text);create table empresa_modulos(empresa_id uuid,modulo_id text,ativo boolean,expira_em timestamptz);create table marketplace_connections(id uuid primary key,empresa_id uuid,provider text);create table modulos(id text,superficies text[]);`);
    for(const file of ['20261011200000_marketplace_local_products.sql','20261005213000_marketplace_price_consultations.sql','20261005221000_marketplace_price_manual_reference.sql','20261006162000_marketplace_price_history_reuse.sql','20261007114000_marketplace_price_openai_sources.sql','20261019020000_marketplace_price_products_stock.sql','20261019030000_marketplace_local_reference.sql'])await db.exec(readFileSync(sqlDeTesteURL(file),'utf8'));
    const actor=crypto.randomUUID(),other=crypto.randomUUID();await db.query('insert into empresas values($1),($2)',[company,other]);await db.query('insert into auth.users values($1)',[actor]);
    await db.query(`insert into marketplace_products(id,empresa_id,name,price_cents,stock_quantity,stock_confirmed_at,pictures) values($1,$2,'Nome manual',20000,7,now(),'["https://loja.example/manual.jpg"]')`,[id,company]);
    const insert=async tenant=>db.query(`insert into marketplace_price_consultations(empresa_id,created_by,input_type,input_value,provider_product_id,product_name,market_price_cents,minimum_price_cents,medium_price_cents,ideal_price_cents,sample_count,sample_min_cents,sample_max_cents,sample_source) values($1,$2,'text','Nome manual',$3,'Nome manual',20000,10000,14000,18000,1,20000,20000,'local_reference') returning local_product_id`,[tenant,actor,'LOCAL:'+id]);
    for(let n=0;n<3;n++)assert.equal((await insert(company)).rows[0].local_product_id,id);
    assert.equal((await db.query('select count(*)::int n from marketplace_products')).rows[0].n,1);const p=(await db.query('select * from marketplace_products')).rows[0];assert.equal(p.stock_quantity,7);assert.equal(p.price_cents,20000);assert.equal(p.revision,1);assert.deepEqual(p.pictures,['https://loja.example/manual.jpg']);
    assert.equal((await db.query('select count(*)::int n from marketplace_stock_movements')).rows[0].n,0);await assert.rejects(insert(other),/não encontrado/);
  }finally{await db.close();}
});

test('EAN bipado: custo salvo no cadastro por perfil autorizado alimenta o lucro de cada conta', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create table marketplace_products (
        id uuid primary key, empresa_id uuid, ean text, name text, description text,
        pictures jsonb, attributes jsonb, price_cents bigint, stock_quantity integer,
        revision integer, updated_at timestamptz, archived_at timestamptz
      );
      create role anon; create role authenticated; create role service_role;
    `);
    const migration = await import('node:fs/promises').then(fs => fs.readFile(new URL('../../supabase/migrations/20261208170000_marketplace_product_unit_cost.sql', import.meta.url), 'utf8'));
    await db.exec(migration);
    await db.exec(await import('node:fs/promises').then(fs => fs.readFile(new URL('../../supabase/migrations/20261210200000_marketplace_clearance_price.sql', import.meta.url), 'utf8')));
    const ean = '7908103790527';
    await db.query(`insert into marketplace_products
      (id,empresa_id,ean,name,description,pictures,attributes,stock_quantity,revision)
      values ($1,$2,$3,'Produto','Ficha','[]','[]',7,1)`, [id, company, ean]);
    const readProduct = async (tenant, productId) => (await db.query(
      'select * from marketplace_products where empresa_id=$1 and id=$2 and archived_at is null', [tenant, productId],
    )).rows[0];
    globalThis.localPriceDb = {
      product: readProduct,
      from(table) {
        if (table === 'marketplace_product_posts') { const query = { select: () => query, eq: () => query, order: () => query, limit: () => query, maybeSingle: async () => ({ data: null }) }; return query; }
        assert.equal(table, 'marketplace_products');
        const filters = {};
        let change;
        const builder = {
          select() { return this; },
          eq(field, value) { filters[field] = value; return this; },
          is(field, value) { assert.equal(field, 'archived_at'); assert.equal(value, null); return this; },
          in(field, values) { assert.equal(field, 'ean'); filters.ean = values; return this; },
          async limit() {
            return { data: (await db.query('select id from marketplace_products where empresa_id=$1 and ean=any($2::text[]) and archived_at is null limit 2', [filters.empresa_id, filters.ean])).rows };
          },
          update(fields) { change = fields; return this; },
          async maybeSingle() {
            if (!change) return { data: await readProduct(filters.empresa_id, filters.id) };
            const { rows } = await db.query(`update marketplace_products set unit_cost_cents=$1,revision=$2,updated_at=$3
              where empresa_id=$4 and id=$5 and revision=$6 and archived_at is null
              returning unit_cost_cents,revision`, [change.unit_cost_cents, change.revision, change.updated_at, filters.empresa_id, filters.id, filters.revision]);
            return { data: rows[0] ?? null };
          },
        };
        return builder;
      },
    };
    const request = (body, role = 'manager') => new Request('http://localhost/api', {
      method: 'POST', headers: { authorization: 'Bearer ' + role },
      body: JSON.stringify({ empresaId: company, ...body }),
    });
    const scan = await (await POST(request({ ean }))).json();
    assert.equal(scan.result.localProductId, id);
    assert.equal(scan.result.unitCostCents, null);
    const edit = { action: 'edit_cost', productId: id, revision: scan.result.localProductRevision, unitCost: 110 };
    assert.equal((await PATCH(request(edit, 'reader'))).status, 403);
    const saved = await (await PATCH(request(edit))).json();
    assert.deepEqual(saved.cost, { localProductRevision: 2, unitCostCents: 11000 });
    assert.equal((await PATCH(request(edit))).status, 409);
    const reopened = await (await POST(request({ ean }))).json();
    assert.equal(reopened.result.unitCostCents, 11000);
    assert.equal((await (await POST(request({ ean }, 'reader'))).json()).result.unitCostCents, undefined);
    const product = await readProduct(company, id);
    assert.equal(product.stock_quantity, 7);
    assert.equal(product.price_cents, null);
    assert.equal(estimatePublicationProfit(189, product.unit_cost_cents, 34.02, 52.70).profitCents, -772);
    assert.equal(estimatePublicationProfit(189, product.unit_cost_cents, 34.02, 29.25).profitCents, 1573);
  } finally {
    delete globalThis.localPriceDb;
    await db.close();
  }
});

test('Preço do Saldão respeita permissão e revisão, sem sobrescrever outros valores', async () => {
 const db=globalThis.localPriceDb=dbFake();
 const request=(role,revision)=>new Request('http://localhost/api',{method:'PATCH',headers:{authorization:'Bearer '+role},body:JSON.stringify({empresaId:company,productId:id,action:'edit_clearance_price',revision,clearancePriceCents:44990})});
 assert.equal((await PATCH(request('reader',3))).status,403);
 const saved=await PATCH(request('price-editor',3));
 assert.equal(saved.status,200);
 assert.equal((await saved.json()).price.clearancePriceCents,44990);
 assert.equal((await PATCH(request('price-editor',3))).status,409);
 assert.equal((await consultLocalPrice(db,company,'actor',{productId:id})).clearancePriceCents,44990);
 assert.equal(db.current.price_cents,20000);
 assert.equal(db.current.stock_quantity,7);
});

test('Destaque do Saldão salva e desativa na ficha com permissão e revisão', async () => {
 const db=globalThis.localPriceDb=dbFake();
 const request=(role,revision,featured)=>new Request('http://localhost/api',{method:'PATCH',headers:{authorization:'Bearer '+role},body:JSON.stringify({empresaId:company,productId:id,action:'edit_clearance_featured',revision,featured})});
 assert.equal((await PATCH(request('reader',3,true))).status,403);
 assert.equal((await PATCH(request('price-editor',3,true))).status,200);
 assert.equal((await consultLocalPrice(db,company,'actor',{productId:id})).clearanceFeatured,true);
 assert.equal((await PATCH(request('price-editor',3,false))).status,409);
 assert.equal((await PATCH(request('price-editor',4,false))).status,200);
 assert.equal((await consultLocalPrice(db,company,'actor',{productId:id})).clearanceFeatured,false);
});

test('Oferta do Saldão abre com o post anterior e mantém campos ao salvar', async () => {
 const db=globalThis.localPriceDb=dbFake();
 db.post={draft:{condition:'detailed',description:'Air Fryer sem uso',damage:'Caixa rasgada'}};
 const before=await consultLocalPrice(db,company,'actor',{productId:id});
 assert.deepEqual(before.clearanceOffer,{condition:'detailed',description:'Air Fryer sem uso',details:'Caixa rasgada'});
 assert.equal(db.writes,0);
 const save=changes=>PATCH(new Request('http://localhost/api',{
   method:'PATCH',
   headers:{authorization:'Bearer price-editor'},
   body:JSON.stringify({empresaId:company,productId:id,action:'edit_clearance_offer',...changes}),
 }));
 const textEdit=await save({revision:before.localProductRevision,offer:{...before.clearanceOffer,description:'Air Fryer revisada'}});
 assert.equal(textEdit.status,200);
 const { offer: savedText }=await textEdit.json();
 assert.equal(savedText.clearanceOffer.description,'Air Fryer revisada');
 const response=await save({
   revision:savedText.localProductRevision,
   offer:{...savedText.clearanceOffer,details:'Sem a caixa original'},
   clearancePriceCents:22990,
   featured:true,
 });
 assert.equal(response.status,200);
 const after=await consultLocalPrice(db,company,'actor',{productId:id});
 assert.deepEqual(after.clearanceOffer,{condition:'detailed',description:'Air Fryer revisada',details:'Sem a caixa original'});
 assert.equal(db.writes,2);
 assert.equal(after.clearancePriceCents,22990);
 assert.equal(after.clearanceFeatured,true);
 const originalFeaturedAt=db.current.clearance_featured_at;
 const saved=(await response.json()).offer;
 const editAgain=await save({revision:saved.localProductRevision,clearancePriceCents:21990});
 assert.equal(editAgain.status,200);
 const updated=(await editAgain.json()).offer;
 assert.equal(updated.localProductRevision,saved.localProductRevision+1);
 assert.equal(updated.clearancePriceCents,21990);
 assert.deepEqual(updated.clearanceOffer,after.clearanceOffer);
 assert.equal(db.current.clearance_featured_at,originalFeaturedAt);
 assert.equal(db.post.draft.damage,'Caixa rasgada');
 assert.equal(db.current.stock_quantity,7);
});
