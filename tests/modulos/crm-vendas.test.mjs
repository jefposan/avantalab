import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { crmBoard, newCrmBoard } from '../../app/modules/crm/model.ts';

test('CRM preserva ordem e valida datas, ids e referências do documento', () => {
  const board = newCrmBoard('Comercial');
  board.cards = [{ id: 'cliente-1', name: 'Cliente', phone: '11999990000', columnId: 'col-2', followUpDate: '2026-12-01' }];
  assert.equal(crmBoard.parse(board).cards[0].columnId, 'col-2');
  board.cards[0].followUpDate = '2026-02-31';
  assert.equal(crmBoard.safeParse(board).success, false);
  board.cards[0].followUpDate = '';
  board.cards[0].columnId = 'inexistente';
  assert.equal(crmBoard.safeParse(board).success, false);
});

test('migração cadastra o mesmo contrato comercial e isola quadros por perfil', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create table empresas (id uuid primary key);
      create table modulos (
        id text primary key, nome text, descricao text, icone text, disponivel boolean, perfis text[],
        ordem integer, preco_mensal numeric, vendavel_business boolean, incluido_business_pro boolean,
        modo_navegacao text, rota_web text, superficies text[]
      );
    `);
    await db.exec(await readFile(new URL('../../supabase/migrations/20261130200000_crm_vendas.sql', import.meta.url), 'utf8'));
    const catalog = (await db.query('select * from modulos where id=$1', ['crm'])).rows[0];
    assert.equal(catalog.preco_mensal, '14.90');
    assert.equal(catalog.disponivel, false);
    assert.equal(catalog.vendavel_business, true);
    assert.equal(catalog.incluido_business_pro, true);
    assert.deepEqual(catalog.perfis, ['empresa']);

    const a = '00000000-0000-4000-8000-000000000001';
    const b = '00000000-0000-4000-8000-000000000002';
    await db.query('insert into empresas values ($1), ($2)', [a, b]);
    await db.exec('set role service_role');
    const insert = 'insert into crm_quadros (empresa_id,nome,documento) values ($1,$2,$3) returning id';
    const row = (await db.query(insert, [a, 'CRM', '{}'])).rows[0];
    await db.query(insert, [b, 'CRM', '{}']);
    await db.exec('reset role; create schema cron; create function cron.schedule(text,text,text) returns integer language sql as $$ select 1 $$;');
    await db.exec(await readFile(new URL('../../supabase/migrations/20261130212000_crm_lixeira.sql', import.meta.url), 'utf8'));
    await db.exec('set role service_role');
    await db.query('update crm_quadros set excluido_em = now() where id = $1 and empresa_id = $2', [row.id, a]);
    assert.equal((await db.query('select id from crm_quadros where empresa_id=$1 and excluido_em is null', [a])).rows.length, 0);
    assert.equal((await db.query('select id from crm_quadros where empresa_id=$1 and excluido_em is null', [b])).rows.length, 1);
    const restaurar = "update crm_quadros set excluido_em=null where id=$1 and empresa_id=$2 and excluido_em > now()-interval '720 hours' returning documento";
    assert.equal((await db.query(restaurar, [row.id, b])).rows.length, 0);
    await db.query("update crm_quadros set excluido_em=now()-interval '721 hours' where id=$1", [row.id]);
    assert.equal((await db.query(restaurar, [row.id, a])).rows.length, 0);
    await db.query('update crm_quadros set excluido_em=now() where id=$1', [row.id]);
    assert.deepEqual((await db.query(restaurar, [row.id, a])).rows[0].documento, {});

    await assert.rejects(db.query(insert, [a, 'crm', '{}']), { code: '23505' });
    const update = 'update crm_quadros set revisao=revisao+1 where empresa_id=$1 and id=$2 and revisao=$3 returning revisao';
    assert.equal((await db.query(update, [b, row.id, 0])).rows.length, 0);
    assert.equal((await db.query(update, [a, row.id, 0])).rows[0].revisao, 1);
    assert.equal((await db.query(update, [a, row.id, 0])).rows.length, 0);
    await db.exec('set role authenticated');
    await assert.rejects(db.query('select * from crm_quadros'), { code: '42501' });
  } finally {
    await db.close();
  }
});
