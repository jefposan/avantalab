import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const read=path=>readFileSync(new URL(`../../${path}`,import.meta.url),'utf8');
async function fixture() {
  const db=new PGlite();
  await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role;
    create table auth.users(id uuid primary key); create table empresas(id uuid primary key);
    create table usuarios_empresa(user_id uuid,empresa_id uuid,status text,perfil text);
    create table empresa_modulos(empresa_id uuid,modulo_id text,ativo boolean,expira_em timestamptz);
    create table marketplace_connections(id uuid primary key,empresa_id uuid,provider text,status text,seller_name text);
    create table marketplace_connection_labels(connection_id uuid,empresa_id uuid,local_label text);
    create table marketplace_listings(id uuid primary key default gen_random_uuid(),empresa_id uuid,connection_id uuid,provider_listing_id text,search_text text,status text,snapshot jsonb,synced_at timestamptz default now());`);
  await db.exec(read('supabase/migrations/20261007230000_marketplace_sales_notifications.sql'));
  await db.exec(read('supabase/historico-sem-registro/20261011200000_marketplace_local_products.sql'));
  const company=crypto.randomUUID(),other=crypto.randomUUID(),actor=crypto.randomUUID(),second=crypto.randomUUID(),conn=crypto.randomUUID(),conn2=crypto.randomUUID(),wrong=crypto.randomUUID();
  await db.query('insert into empresas values($1),($2)',[company,other]); await db.query('insert into auth.users values($1),($2)',[actor,second]);
  await db.query("insert into usuarios_empresa values($1,$2,'ativo','administrador'),($3,$2,'ativo','operador_simples')",[actor,company,second]);
  await db.query("insert into empresa_modulos values($1,'marketplaces',true,null)",[company]);
  await db.query("insert into marketplace_connections values($1,$2,'mercado_livre','connected','Conta A'),($3,$2,'mercado_livre','connected','Conta B'),($4,$5,'mercado_livre','connected','Outra empresa')",[conn,company,conn2,wrong,other]);
  await db.exec(read('supabase/historico-sem-registro/20261012010000_marketplace_inventory_sync.sql'));
  await db.exec(read('supabase/historico-sem-registro/20261012230000_marketplace_sales_history.sql'));
  await db.exec("alter table marketplace_sale_alerts add column alert_kind text not null default 'new_sale'; alter table marketplace_connections add column last_error_code text;");
  await db.exec(read('supabase/historico-sem-registro/20261024150000_marketplace_inventory_protection.sql'));
  await db.query("update marketplace_inventory_settings set activated_at=now()-interval '2 days'");
  const command=async(action,data)=>(await db.query('select marketplace_product_command($1,$2,$3,$4,$5) as r',[company,actor,action,JSON.stringify(data),crypto.randomUUID()])).rows[0].r;
  const product=async(name='Produto',stock=8)=>{
    const result=await command('create',{name,...(stock===null?{}:{stock_quantity:stock,physical_confirmation:true})});
    if(stock!==null) await db.query("update marketplace_products set stock_baseline_at=now()-interval '1 day' where id=$1",[result.product_id]);
    return result.product_id;
  };
  const link=async(product_id,connection_id=conn,provider_listing_id='MLB123456')=>command('link',{product_id,connection_id,provider:'mercado_livre',provider_listing_id,title:'Produto',reported_stock:8,status:'active'});
  const save=async(orderId='100',connection=conn,lines=[{listingId:'MLB123456',variationId:'',quantity:2,title:'Produto'}],patch={})=>{
    const snapshot={confirmedAt:new Date(Date.now()-3_600_000).toISOString(),providerUpdatedAt:new Date().toISOString(),inventoryLines:lines,...patch};
    return db.query(`insert into marketplace_sales(empresa_id,connection_id,provider_order_id,status,shipment_status,label_status,snapshot)
      values($1,$2,$3,$4,$5,$6,$7) on conflict(connection_id,provider_order_id) do update set status=excluded.status,shipment_status=excluded.shipment_status,label_status=excluded.label_status,snapshot=excluded.snapshot,updated_at=now() returning id`,[company,connection,orderId,patch.status||'paid',patch.shipmentStatus||null,patch.labelStatus||'unavailable',JSON.stringify(snapshot)]);
  };
  await db.exec(read('supabase/migrations/20261006090000_avantaprecos_users.sql'));
  await db.exec(`create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create function marketplace_price_stock_authorized(uuid,uuid,text) returns boolean language sql as $$select false$$;`);
  await db.exec(read('supabase/migrations/20261019230000_marketplace_warehouses.sql'));
  await db.exec(read('supabase/migrations/20261020010000_marketplace_direct_sales.sql'));
  await db.exec(read('supabase/migrations/20261114160000_marketplace_stock_reservations.sql'));
  const access=read('supabase/migrations/20261021050000_marketplace_price_reference_access.sql');
  await db.exec(access.slice(access.indexOf('create function'),access.indexOf('create function public.marketplace_price_reference_edit')));
  const reconciliation=read('supabase/migrations/20261021010000_marketplace_stock_reconciliation.sql');
  const enqueue=reconciliation.slice(reconciliation.indexOf('create or replace function public.marketplace_enqueue_stock'),reconciliation.indexOf('create or replace function public.marketplace_observe_listing'));
  await db.exec(enqueue.replace("l.provider='mercado_livre'","l.provider in ('mercado_livre','magalu')"));
  await db.exec(read('supabase/migrations/20261029160000_preservar_autorizacao_estoque_pendente.sql'));
  await db.exec(read('supabase/migrations/20261203190000_marketplace_listing_warehouse.sql'));
  return {db,company,other,actor,second,conn,conn2,wrong,product,link,save,command,
    stock:async(id)=>(await db.query('select stock_quantity from marketplace_products where id=$1',[id])).rows[0].stock_quantity,
    feed:async(user=actor)=>(await db.query('select marketplace_live_feed($1,$2) as r',[company,user])).rows[0].r};
}


test('Saldão: baixa local e venda ML atualizam todos os vínculos, sem tocar Online; recibos e cancelamentos idempotentes',async()=>{
 const f=await fixture();try{
  const p=await f.product('Teste',10);
  const warehouse=(await f.db.query("insert into marketplace_warehouses(empresa_id,name) values($1,'Saldão') returning id",[f.company])).rows[0].id;
  await f.db.query("insert into marketplace_warehouse_balances(empresa_id,warehouse_id,product_id,quantity,confirmed_at) values($1,$2,$3,8,now()-interval '1 day')",[f.company,warehouse,p]);
  const routed=async(conn,id)=>f.command('link',{product_id:p,connection_id:conn,provider:'mercado_livre',provider_listing_id:id,status:'active',source_snapshot:{condition:'open_box',stockWarehouseId:warehouse}});
  await routed(f.conn,'MLB123456');await routed(f.conn2,'MLB654321');await f.link(p,f.conn,'MLB999999');
  const qty=async()=>(await f.db.query('select quantity from marketplace_warehouse_balances where warehouse_id=$1 and product_id=$2',[warehouse,p])).rows[0].quantity;
  const jobs=async()=>(await f.db.query('select l.provider_listing_id as id,o.desired_quantity as qty from marketplace_inventory_outbox o join marketplace_product_links l on l.id=o.link_id order by id')).rows;
  const {sold_on: soldOn}=(await f.db.query("select to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as sold_on")).rows[0];
  const direct={productId:p,warehouseId:warehouse,revision:1,quantity:3,unitPriceCents:10000,soldOn},key=crypto.randomUUID();
  for(let i=0;i<2;i++)await f.db.query('select marketplace_direct_sale_command($1,$2,$3,$4,$5)',[f.company,f.actor,'sell',JSON.stringify(direct),key]);
  assert.equal(await qty(),5);assert.equal(await f.stock(p),10);
  assert.deepEqual(await jobs(),[{id:'MLB123456',qty:5},{id:'MLB654321',qty:5},{id:'MLB999999',qty:10}]);
  await f.save();await f.save();assert.equal(await qty(),3);assert.equal(await f.stock(p),10);
  await f.save('100',f.conn,undefined,{status:'cancelled'});await f.save('100',f.conn,undefined,{status:'cancelled'});assert.equal(await qty(),5);
  await f.save('101',f.conn,undefined,{status:'paid',labelStatus:'ready',shipmentStatus:'shipped'});assert.equal(await qty(),3);
  await f.save('101',f.conn,undefined,{status:'cancelled',labelStatus:'ready',shipmentStatus:'shipped'});assert.equal(await qty(),3,'cancelamento após envio exige retorno físico');
  await f.save('102',f.conn,[{listingId:'MLB999999',variationId:'',quantity:2,title:'Teste'}]);assert.equal(await f.stock(p),8);assert.equal(await qty(),3);
  assert.deepEqual(await jobs(),[{id:'MLB123456',qty:3},{id:'MLB654321',qty:3},{id:'MLB999999',qty:8}]);
  assert.equal((await f.db.query("select count(*)::int n from marketplace_warehouse_movements where kind='sale_reversal'")).rows[0].n,1);
  const balance=async()=>(await f.db.query('select revision from marketplace_warehouse_balances where warehouse_id=$1 and product_id=$2',[warehouse,p])).rows[0];
  const reserve=async(action,data)=>(await f.db.query('select marketplace_reservation_command($1,$2,$3,$4,$5) r',[f.company,f.actor,action,JSON.stringify(data),crypto.randomUUID()])).rows[0].r;
  const r=await reserve('reserve',{productId:p,warehouseId:warehouse,revision:(await balance()).revision,quantity:1,buyer:'Cliente'});
  assert.equal(await qty(),2);assert.equal(await f.stock(p),8);
  assert.deepEqual(await jobs(),[{id:'MLB123456',qty:2},{id:'MLB654321',qty:2},{id:'MLB999999',qty:8}]);
  await reserve('cancel',{reservationId:r.reservationId,reservationRevision:1});assert.equal(await qty(),3);
  const released=(await f.db.query('select warehouse_id,revision from marketplace_warehouse_reservation_releases where empresa_id=$1 and product_id=$2',[f.company,p])).rows[0];assert.equal(released.warehouse_id,warehouse);assert.equal(Number(released.revision),(await balance()).revision);
  const onlineJob=(await f.db.query("select * from marketplace_inventory_outbox o join marketplace_product_links l on l.id=o.link_id where l.stock_warehouse_id is null")).rows[0];
  assert.equal(onlineJob.allow_increase,false,'cancelar reserva Saldão não autoriza reposição no Online');
  const data={productId:p,warehouseId:warehouse,revision:(await balance()).revision,quantity:3,reason:'damage'};
  await f.db.query('select marketplace_direct_sale_command($1,$2,$3,$4,$5)',[f.company,f.actor,'withdraw',JSON.stringify(data),crypto.randomUUID()]);
  assert.equal(await qty(),0);assert.equal(await f.stock(p),8);
  assert.deepEqual(await jobs(),[{id:'MLB123456',qty:0},{id:'MLB654321',qty:0},{id:'MLB999999',qty:8}]);

  await assert.rejects(f.db.query('update marketplace_product_links set stock_warehouse_id=null where stock_warehouse_id=$1',[warehouse]),/reconciliação/);
  await assert.rejects(f.db.query('update marketplace_warehouses set is_online=true where id=$1',[warehouse]),/vinculado/);
  await assert.rejects(f.command('link',{product_id:p,connection_id:f.conn,provider:'mercado_livre',provider_listing_id:'MLB111111',source_snapshot:{condition:'open_box'}}),/Confirme/);
  await f.db.exec('alter table marketplace_product_links disable trigger marketplace_pin_listing_warehouse');
  await f.command('link',{product_id:p,connection_id:f.conn,provider:'mercado_livre',provider_listing_id:'MLB222222',source_snapshot:{condition:'open_box'}});
  await f.db.exec('alter table marketplace_product_links enable trigger marketplace_pin_listing_warehouse');
  await f.save('200',f.conn,[{listingId:'MLB222222',variationId:'',quantity:1,title:'Caixa aberta antiga'}]);
  assert.equal(await f.stock(p),8,'evento antigo reconhecido como Caixa aberta não baixa Online por tentativa');
  assert.equal((await f.db.query("select issue from marketplace_inventory_events where order_id='200'")).rows[0].issue,'saldao_link_required');
  await f.db.exec(`set role authenticated;set request.jwt.claim.sub='${f.actor}';`);
  assert.equal((await f.db.query('select count(*)::int n from marketplace_warehouse_balances')).rows[0].n,2);
  await f.db.exec(`set request.jwt.claim.sub='${f.second}';`);
  assert.equal((await f.db.query('select count(*)::int n from marketplace_warehouse_balances')).rows[0].n,2);
  await f.db.exec(`set request.jwt.claim.sub='${crypto.randomUUID()}';`);
  assert.equal((await f.db.query('select count(*)::int n from marketplace_warehouse_balances')).rows[0].n,0,'não vaza outra empresa ou usuário revogado');
  await f.db.exec('reset role');
  const beforePreflight=await f.stock(p),proof=await f.db.exec(read('supabase/operations/marketplace_saldao_preflight.sql'));
  const contracts=proof.find(result=>result.rows.some(row=>row.check_name==='enqueue_contract')).rows;
  assert.ok(contracts.filter(row=>row.check_name!=='realtime_publication').every(row=>row.ready),'contratos do preflight conferidos em SQL real');
  assert.equal(await f.stock(p),beforePreflight,'preflight somente leitura não altera estoque');
 }finally{await f.db.close();}
});
