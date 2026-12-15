import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import test from 'node:test';

test('cópia fiscal confirma a entrega antes de remover a fila e restaura o histórico', async () => {
  const source = new PGlite();
  const target = new PGlite();
  const fixture = `
    create role anon;
    create role authenticated;
    create role service_role;
    create role avanta_vendas_runtime;
    create schema extensions;
    create schema vault;
    create table vault.decrypted_secrets (name text primary key, decrypted_secret text not null);
    insert into vault.decrypted_secrets values
      ('avanta_fiscal_history_v1','test-only-key'),('avanta_fiscal_history_backup_gateway','test-gateway');
    -- Teste unitário do SQL. O OpenPGP real é validado entre os projetos Supabase.
    create function extensions.hmac(body text, key text, algorithm text) returns bytea
      language sql as $$ select sha256(convert_to(key || ':' || body, 'UTF8')) $$;
    create function extensions.pgp_sym_encrypt(body text, key text, options text) returns bytea
      language sql as $$ select convert_to(body, 'UTF8') $$;
    create function extensions.pgp_sym_decrypt(body bytea, key text) returns text
      language sql as $$ select convert_from(body, 'UTF8') $$;
  `;
  const production = '00000000-0000-4000-8000-000000000001';
  const company = '00000000-0000-4000-8000-000000000002';
  try {
    await source.exec(fixture);
    await target.exec(fixture);
    await source.exec(`
      create schema fiscal_private;
      create schema net;
      create table net._http_response (id bigint generated always as identity, status_code int, content text, error_msg text);
      create table net.requests (id bigint generated always as identity, body jsonb);
      create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint
        language sql as $$ insert into net.requests(body) values (body) returning id $$;
      create table fiscal_private.emissions (id uuid primary key, company_id uuid, document_type text, environment text, status_code text);
      create table fiscal_private.number_sequences (like fiscal_private.emissions including all);
      create table fiscal_private.number_reservations (like fiscal_private.emissions including all);
      create table fiscal_private.number_voids (like fiscal_private.emissions including all);
      create table fiscal_private.events (emission_id uuid, company_id uuid, state text);
      create table fiscal_private.artifacts (like fiscal_private.events);
      create table fiscal_private.transmission_attempts (like fiscal_private.events);
      insert into fiscal_private.emissions values ('${production}','${company}','nfe','producao',null);
      insert into fiscal_private.number_sequences values ('${production}','${company}','nfe','producao',null);
      insert into fiscal_private.number_sequences values (gen_random_uuid(),'${company}','nfe','homologacao',null);
    `);
    await target.exec(await readFile(new URL('../../supabase/operations/vendas_backup_historico_fiscal_destino.sql', import.meta.url), 'utf8'));
    await source.exec(await readFile(new URL('../../supabase/migrations/20261215114000_vendas_backup_historico_fiscal.sql', import.meta.url), 'utf8'));
    await source.query("update fiscal_private.emissions set status_code='539' where id=$1", [production]);
    const flush = async () => (await source.query('select fiscal_private.flush_history_backup() as status')).rows[0].status;
    const request = async () => (await source.query('select body from net.requests order by id desc limit 1')).rows[0].body;
    const receive = async (payload) => (await target.query('select public.vendas_receber_historico_fiscal_v1($1,$2) as ack', [payload.encrypted_body, payload.signature])).rows[0].ack;
    assert.equal(await flush(),'enviado');
    const initial = await request();
    await assert.rejects(receive({...initial, signature: '0'.repeat(64)}), {code:'42501'});
    const ack = await receive(initial);
    assert.deepEqual(await receive(initial), ack);
    const restored = (await target.query('select fiscal_history_backup.read_batch($1) as batch', [ack.checksum])).rows[0].batch;
    assert.equal(restored.entries.length, 3);
    assert.deepEqual(restored.entries.map(x => x.row_data.environment), ['producao','producao','producao']);
    assert.equal(restored.entries.filter(x => x.row_data.status_code === '539').length, 1);
    await assert.rejects(target.exec("delete from fiscal_history_backup.batches"), {code:'55000'});
    await target.exec("set role anon");
    await assert.rejects(target.exec("select * from fiscal_history_backup.batches"), {code:'42501'});
    await target.exec("reset role");

    await source.exec("insert into net._http_response(status_code,content) values(200,'{}')");
    assert.equal(await flush(),'aguardando-repeticao');
    assert.equal((await source.query('select count(*)::int as total from fiscal_private.history_backup_pending')).rows[0].total,3);
    await source.exec("update fiscal_private.history_backup_control set sent_at = now() - interval '4 minutes'");
    assert.equal(await flush(),'enviado');
    assert.deepEqual(await request(),initial);
    await source.query('insert into net._http_response(status_code,content) values(200,$1)',[JSON.stringify(ack)]);
    assert.equal(await flush(),'em-dia');
    assert.equal((await source.query('select count(*)::int as total from fiscal_private.history_backup_pending')).rows[0].total,0);
  } finally {
    await source.close();
    await target.close();
  }
});
