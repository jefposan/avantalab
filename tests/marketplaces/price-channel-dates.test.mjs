import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('mudança real do preço grava a data do canal e atualizações de estoque ou nova sincronização não apagam a data', async () => {
 const db = new PGlite();
 try {
  await db.exec(`
   create role anon; create role authenticated; create role service_role;
   create table marketplace_products (id uuid, clearance_price_cents bigint, name text);
   create table marketplace_listings (empresa_id uuid, connection_id uuid, provider text, provider_listing_id text, status text, snapshot jsonb);
   create table marketplace_product_links (empresa_id uuid, connection_id uuid, provider text, provider_listing_id text, product_id uuid, status text, stock_warehouse_id uuid);
   create table marketplace_connections (id uuid, empresa_id uuid, seller_name text, seller_reference text, status text);
   create table marketplace_connection_labels (connection_id uuid, empresa_id uuid, local_label text);
   create table marketplace_warehouses (id uuid, empresa_id uuid, is_online boolean, archived_at timestamptz);
   create table marketplace_product_posts (empresa_id uuid,product_id uuid,draft jsonb,revision int);
  `);
  await db.exec(readFileSync(new URL('../../supabase/migrations/20261211150000_marketplace_catalog_price_dates.sql',import.meta.url),'utf8'));
  await db.exec(`insert into marketplace_products(clearance_price_cents) values (20000);
   insert into marketplace_listings(snapshot) values ('{"price":300,"stock":4,"currency":"BRL"}');`);
  const stamps=async()=>(await db.query('select clearance_price_changed_at,price_changed_at from marketplace_products cross join marketplace_listings')).rows[0];
  assert.deepEqual(await stamps(),{ clearance_price_changed_at:null, price_changed_at:null });
  await db.exec("update marketplace_products set clearance_price_cents=21000");
  const afterClearance = await stamps();
  assert.ok(afterClearance.clearance_price_changed_at);
  assert.equal(afterClearance.price_changed_at,null);
  await db.exec("update marketplace_listings set snapshot=jsonb_set(snapshot,'{price}','310')");
  const afterOnline = await stamps();
  assert.ok(afterOnline.price_changed_at);
  assert.deepEqual(afterOnline.clearance_price_changed_at,afterClearance.clearance_price_changed_at);
  await db.exec("update marketplace_products set clearance_price_cents=21000,name='Outro nome'; update marketplace_listings set snapshot=jsonb_set(snapshot,'{stock}','3');");
  assert.deepEqual(await stamps(),afterOnline);
 } finally { await db.close(); }
});
