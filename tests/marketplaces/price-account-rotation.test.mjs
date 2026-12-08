import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('EAN alterna contas disponíveis por empresa e acompanha conexões novas e removidas', async () => {
  const db = new PGlite();
  const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const company = id(100);
  const other = id(200);
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create table empresas (id uuid primary key);
      create table marketplace_connections (id uuid primary key, empresa_id uuid, provider text, status text, token_sealed jsonb);
    `);
    await db.exec(await readFile(new URL('../../supabase/migrations/20261208223000_marketplace_price_account_rotation.sql', import.meta.url), 'utf8'));
    await db.query('insert into empresas values ($1), ($2)', [company,other]);
    const add = (n, owner = company) => db.query("insert into marketplace_connections values ($1,$2,'mercado_livre','connected','{}')", [id(n),owner]);
    const next = async (owner = company) => (await db.query('select marketplace_next_price_account($1) as id', [owner])).rows[0].id;
    for (let n = 1; n <= 4; n++) await add(n);
    await add(20, other);
    for (const n of [1,2,3,4,1]) assert.equal(await next(), id(n));
    assert.equal(await next(other), id(20));
    for (let n = 5; n <= 10; n++) await add(n);
    await db.query("update marketplace_connections set status = 'disconnected' where id = $1", [id(3)]);
    await db.query('update marketplace_connections set token_sealed = null where id = $1', [id(5)]);
    for (const n of [2,4,6,7,8,9,10,1]) assert.equal(await next(), id(n));
    await db.exec('set role authenticated');
    await assert.rejects(next(), /permission denied/);
  } finally {
    await db.close();
  }
});
