import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { saleNotificationBody } from '../../supabase/functions/processar-avisos-venda-avantaprecos/sale-notification.ts';

test('push do AvantaPreços abre o pedido certo com o PWA fechado', async () => {
  const route = await readFile('app/marketplaces/consulta/sw.js/route.ts', 'utf8');
  const script = route.split('const code = `')[1].split('`')[0].replace('${APP_VERSION}', 'test');
  const handlers = new Map();
  const notifications = [], opened = [];
  const companyId = '00000000-0000-4000-8000-000000000001';
  const saleId = '00000000-0000-4000-8000-000000000002';
  vm.runInNewContext(script, { URL, self: {
    location: { origin: 'https://avanta.test' },
    addEventListener: (type, handler) => handlers.set(type, handler),
    registration: { showNotification: async (title, options) => notifications.push({title, ...options}) },
    clients: { matchAll: async () => [], openWindow: async url => opened.push(url) },
  } });
  async function run(type, event) {
    let pending;
    handlers.get(type)({ ...event, waitUntil: promise => { pending = promise; } });
    await pending;
  }
  const body = saleNotificationBody([{ title: 'Fone JBL Wave Buds 2 Preto', quantity: 2 }, { title: 'Fritadeira Oven Fryer 12 L Oster', quantity: 1 }]);
  assert.equal(body, '2 un. · Fone JBL Wave Buds 2 Preto\n1 un. · Fritadeira Oven Fryer 12 L Oster');
  await run('push', { data: { json: () => ({ type: 'avantaprecos-sale', saleId, companyId, body, source: 'Mercado Livre' }) } });
  assert.equal(notifications[0].title, 'Venda confirmada · Mercado Livre');
  assert.equal(notifications[0].body, body);
  assert.equal(notifications[0].tag, `avantaprecos-sale-${saleId}`);
  for (const source of ['APP Saldão','Saldão Ofertas']) {
    await run('push', { data: { json: () => ({ type: 'avantaprecos-sale', saleId, companyId, body, source }) } });
    assert.equal(notifications.at(-1).title, 'Venda confirmada · APP Saldão');
  }
  let closed = false;
  await run('notificationclick', { notification: { ...notifications[0], close: () => { closed = true; } } });
  assert.ok(closed);
  assert.deepEqual(opened, [`https://avanta.test/marketplaces/consulta?empresaVenda=${companyId}&venda=${saleId}`]);
});

test('confirmação de venda enfileira uma vez por aparelho inscrito e desativar remove a fila', async () => {
  const db = new PGlite();
  const company = '00000000-0000-4000-8000-000000000001';
  const user = '00000000-0000-4000-8000-000000000002';
  const order = '00000000-0000-4000-8000-000000000003';
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key);
      create table empresas(id uuid primary key);
      create table marketplace_sales(id uuid primary key, empresa_id uuid, status text, provider text, snapshot jsonb);
      create table marketplace_direct_sales(id uuid primary key, empresa_id uuid, status text);
      insert into empresas values ('${company}');
      insert into auth.users values ('${user}');
    `);
    await db.exec(await readFile('supabase/migrations/20261210180000_avantaprecos_sale_push.sql', 'utf8'));
    await db.exec(await readFile('supabase/migrations/20261210190000_avantaprecos_direct_sale_push.sql', 'utf8'));
    await db.query('insert into marketplace_price_sale_push_subscriptions(empresa_id,user_id,endpoint,p256dh,auth) values ($1,$2,$3,$4,$5)', [company,user,'https://fcm.googleapis.com/example','key','auth']);
    await db.query("insert into marketplace_sales values($1,$2,'pending','mercado_livre',jsonb_build_object('soldAt',now()))", [order,company]);
    const count = async () => Number((await db.query('select count(*) as total from marketplace_price_sale_push_jobs')).rows[0].total);
    assert.equal(await count(),0);
    await db.exec("update marketplace_sales set status='paid'; update marketplace_sales set status='paid';");
    assert.equal(await count(),1);
    assert.equal((await db.query('select * from claim_marketplace_price_sale_push()')).rows.length,1);
    assert.equal((await db.query('select * from claim_marketplace_price_sale_push()')).rows.length,0);
    await db.query("insert into marketplace_direct_sales values($1,$2,'confirmed')", [order,company]);
    await db.exec("update marketplace_direct_sales set status='cancelled'");
    assert.equal(await count(),2);
    const directJobs = (await db.query('select * from claim_marketplace_price_sale_push()')).rows;
    assert.equal(directJobs.length, 1);
    assert.equal(directJobs[0].direct_sale_id, order);
    await db.exec('delete from marketplace_price_sale_push_subscriptions');
    assert.equal(await count(),0);
  } finally { await db.close(); }
});
