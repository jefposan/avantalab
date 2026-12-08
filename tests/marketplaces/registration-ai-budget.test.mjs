import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('pesquisa de cadastro limita tentativas, reutiliza resultado e restringe a chamada ao backend', async () => {
  const db = new PGlite();
  const company = '00000000-0000-4000-8000-000000000001';
  const ean = '7898700216080';
  const claim = async code => (await db.query('select marketplace_registration_ai_claim($1,$2) as result',[company, code])).rows[0].result;
  try {
    await db.exec('create role anon; create role authenticated; create role service_role; create table empresas(id uuid primary key);');
    await db.exec(await readFile(new URL('../../supabase/migrations/20261208230000_marketplace_registration_ai.sql', import.meta.url), 'utf8'));
    await db.query('insert into empresas values ($1)', [company]);
    const job = await claim(ean);
    assert.equal(job.status,'claimed');
    assert.equal((await claim(ean)).status,'busy');
    await db.query("update marketplace_registration_ai set result = '{}' where job_id = $1", [job.jobId]);
    assert.equal((await claim(ean)).status,'cached');
    for (let n = 0; n < 9; n++) assert.equal((await claim(String(n))).status,'claimed');
    assert.equal((await claim('11')).status,'limited');
    await db.exec('set role authenticated');
    await assert.rejects(claim(ean), /permission denied/);
  } finally { await db.close(); }
});
