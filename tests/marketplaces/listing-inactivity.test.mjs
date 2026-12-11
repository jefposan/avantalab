import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('sinaliza apenas anúncio elegível, adia por usuário e reinicia após venda ou alteração', async () => {
  const db = new PGlite();
  const [company,user,other,account,id]=Array.from({length:5},()=>crypto.randomUUID());
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table empresas(id uuid primary key);
      create table auth.users(id uuid primary key);
      create table marketplace_listings(id uuid primary key,empresa_id uuid, title text, provider text, connection_id uuid, provider_listing_id text,status text,snapshot jsonb,price_changed_at timestamptz);
      create table marketplace_sales(empresa_id uuid,connection_id uuid,provider text,status text,snapshot jsonb,created_at timestamptz default now());
      create table marketplace_connections(id uuid,empresa_id uuid,status text,seller_name text,seller_reference text);
      create table marketplace_connection_labels(connection_id uuid,empresa_id uuid,local_label text);
    `);
    await db.exec(readFileSync(new URL('../../supabase/migrations/20261211160000_marketplace_listing_inactivity.sql',import.meta.url),'utf8'));
    await db.query('insert into empresas values ($1)',[company]);
    await db.query('insert into auth.users values ($1),($2)',[user,other]);
    await db.query("insert into marketplace_connections values ($1,$2,'connected','JEFF','1')",[account,company]);
    await db.query(`insert into marketplace_listings values ($1,$2,'Produto','mercado_livre',$3,'MLB123456','active',
      jsonb_build_object('createdAt',to_char(now()-interval '16 days','YYYY-MM-DD"T"HH24:MI:SS"Z"'),'price',50),null)`,[id,company,account]);
    const notices = async (actor=user) => (await db.query('select * from marketplace_listing_inactivity($1,$2)',[company,actor])).rows;
    assert.equal((await notices())[0].id,id);
    await db.query('select marketplace_snooze_listing_inactivity($1,$2,$3)',[company,user,id]);
    assert.deepEqual(await notices(),[]);
    assert.equal((await notices(other)).length,1);
    await db.exec("update marketplace_listing_inactivity_snoozes set dismissed_at=now()-interval '16 days'");
    assert.equal((await notices()).length,1);
    await db.query(`insert into marketplace_sales(empresa_id,connection_id,provider,status,snapshot)
      values ($1,$2,'mercado_livre','paid','{"inventoryLines":[{"listingId":"MLB123456"}]}')`,[company,account]);
    assert.deepEqual(await notices(),[]);
    await db.exec("update marketplace_sales set status='cancelled'");
    assert.equal((await notices()).length,1);
    await db.exec("update marketplace_listings set snapshot=jsonb_set(snapshot,'{stock}','2')");
    assert.equal((await notices()).length,1);
    await db.exec("update marketplace_listings set snapshot=jsonb_set(snapshot,'{price}','70')");
    assert.deepEqual(await notices(),[]);
  } finally { await db.close(); }
});
