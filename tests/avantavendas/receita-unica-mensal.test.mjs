import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const migration = readFileSync(new URL('../../supabase/migrations/20261212190000_avantavendas_receita_unica_por_perfil_mes.sql', import.meta.url), 'utf8');
const costCenterMigration = readFileSync(new URL('../../supabase/migrations/20260911195000_corrigir_gatilhos_centros_custo.sql', import.meta.url), 'utf8');
const company = '10000000-0000-4000-8000-000000000001';
const legacy = '10000000-0000-4000-8000-000000000002';
const account = '20000000-0000-4000-8000-000000000001';
const another = '20000000-0000-4000-8000-000000000002';
const user = '30000000-0000-4000-8000-000000000001';
const colleague = '30000000-0000-4000-8000-000000000002';

const schema = `
  create role anon; create role authenticated; create schema auth;
  create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
  create table faturamentos_entradas (
    id uuid primary key default gen_random_uuid(), empresa_id uuid not null,
    ano integer not null, mes text not null, dia integer not null,
    origem text not null, valor numeric(12,2) not null check (valor > 0),
    tipo_obs text, criado_por uuid, created_at timestamptz default now(), centro_custo_id uuid, status text
  );
  create table faturamentos (
    empresa_id uuid, ano integer, mes text, valor numeric(12,2), referencia_total_mensal boolean, primary key (empresa_id, ano, mes)
  );
  create table vendas_mobile_receitas_gestao_conta (
    conta_id uuid, empresa_id uuid, competencia date,
    faturamento_entrada_id uuid not null unique references faturamentos_entradas on delete cascade,
    primary key (conta_id, empresa_id, competencia)
  );
  create table vendas_mobile_receitas_gestao_usuario (
    user_id uuid, empresa_id uuid, competencia date,
    faturamento_entrada_id uuid not null unique references faturamentos_entradas on delete cascade,
    primary key (user_id, empresa_id, competencia)
  );
  create table vendas_mobile_contas_perfis_financeiros (conta_id uuid primary key, empresa_id uuid, vigente_desde date);
  create table vendas_mobile_integracao_gestao (empresa_id uuid primary key, base_receita text);
  create table vendas_mobile_contas_integracao_gestao (conta_id uuid primary key, base_receita text);
  create table vendas_mobile_pagamentos (user_id uuid, conta_id uuid, empresa_id uuid, data_pagamento date, valor numeric);
  create table vendas_mobile_pedidos (user_id uuid, conta_id uuid, empresa_id uuid, criado_em timestamptz, total numeric, status text, forma_pagamento text);
`;

async function entries(db, id, month = 'DEZEMBRO') {
  const { rows } = await db.query(`select origem, valor::float8 from faturamentos_entradas where empresa_id=$1 and mes=$2 order by origem`, [id, month]);
  return rows;
}
async function total(db, id) {
  const { rows } = await db.query(`select valor::float8 from faturamentos where empresa_id=$1 and mes='DEZEMBRO'`, [id]);
  return rows[0]?.valor;
}

test('reconcilia duplicatas do vínculo antigo e mantém só o total escolhido a cada sincronização', async () => {
  const db = new PGlite();
  try {
    await db.exec(schema);
    await db.exec(`
      insert into vendas_mobile_contas_perfis_financeiros values ('${account}', '${company}', '2026-12-01');
      insert into vendas_mobile_contas_integracao_gestao values ('${account}', 'vendidos');
      insert into vendas_mobile_pedidos values
        ('${user}', '${account}', '${company}', '2026-12-01 03:00Z', 3031.20, 'confirmada', 'pix'),
        ('${user}', '${account}', '${company}', '2026-12-02 03:00Z', 90, 'cancelada', 'pix'),
        ('${user}', '${account}', '${company}', '2026-12-02 03:00Z', 180, 'confirmada', 'consignado'),
        ('${user}', '${account}', '${company}', '2026-12-01 02:59Z', 210, 'confirmada', 'pix');
      insert into vendas_mobile_pagamentos values ('${user}', '${account}', '${company}', '2026-12-07', 705.60);
      with origem as (
        insert into faturamentos_entradas(empresa_id, ano, mes, dia, origem, valor, tipo_obs)
        values ('${company}',2026,'DEZEMBRO',12,'Vendas Mobile',3031.20,'vendas_mobile_sistema') returning id
      ) insert into vendas_mobile_receitas_gestao_conta select '${account}','${company}','2026-12-01',id from origem;
      with origem as (
        insert into faturamentos_entradas(empresa_id, ano, mes, dia, origem, valor, tipo_obs)
        values ('${company}',2026,'DEZEMBRO',7,'Vendas Mobile',705.60,'vendas_mobile_sistema') returning id
      ) insert into vendas_mobile_receitas_gestao_usuario select '${user}','${company}','2026-12-01',id from origem;
      insert into faturamentos_entradas(empresa_id,ano,mes,dia,origem,valor) values ('${company}',2026,'DEZEMBRO',8,'Receita manual',50);
      insert into faturamentos values ('${company}',2026,'DEZEMBRO',3786.80);
    `);
    const { rows: [before] } = await db.query('select faturamento_entrada_id from vendas_mobile_receitas_gestao_conta');
    await db.exec(migration);
    assert.deepEqual(await entries(db, company), [{ origem:'Receita manual', valor:50 }, { origem:'Vendas Mobile', valor:3031.20 }]);
    assert.equal(await total(db, company), 3081.20);
    await db.query('select sincronizar_receita_vendas_mobile_usuario($1,$2)', [user, company]);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [account, company]);
    const { rows: [after] } = await db.query(`select faturamento_entrada_id from vendas_mobile_receitas_gestao_conta where competencia='2026-12-01'`);
    assert.deepEqual(after, before);
    assert.equal(await total(db, company), 3081.20);
    assert.deepEqual(await entries(db, company, 'NOVEMBRO'), [{ origem:'Vendas Mobile', valor:210 }]);
    await db.query(`update vendas_mobile_contas_integracao_gestao set base_receita='recebidos' where conta_id=$1`, [account]);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [account, company]);
    assert.deepEqual(await entries(db, company), [{ origem:'Receita manual', valor:50 }, { origem:'Vendas Mobile', valor:705.60 }]);
    assert.equal(await total(db, company), 755.60);
    await db.query('select desvincular_receitas_vendas_mobile_conta($1,$2,false)', [account, company]);
    assert.deepEqual(await entries(db, company), [{ origem:'Receita manual', valor:50 }, { origem:'Vendas Mobile — histórico desvinculado', valor:705.60 }]);
    assert.equal(await total(db, company), 755.60);
  } finally { await db.close(); }
});

test('soma várias origens em uma linha por mês e remove do financeiro somente a contribuição desvinculada', async () => {
  const db = new PGlite();
  try {
    await db.exec(schema);
    await db.exec(migration);
    await db.exec(`
      insert into vendas_mobile_contas_perfis_financeiros values ('${account}', '${company}', '2026-12-01'), ('${another}', '${company}', '2026-12-01');
      insert into vendas_mobile_pagamentos values
        ('${user}', '${account}', '${company}', '2026-12-07', 100),
        ('${colleague}', '${another}', '${company}', '2026-12-12', 200),
        ('${user}', '${account}', '${legacy}', '2026-12-07', 10),
        ('${colleague}', '${another}', '${legacy}', '2026-12-12', 20);
    `);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [account, company]);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [another, company]);
    await db.query('select sincronizar_receita_vendas_mobile_usuario($1,$2)', [user, legacy]);
    await db.query('select sincronizar_receita_vendas_mobile_usuario($1,$2)', [colleague, legacy]);
    assert.deepEqual(await entries(db, company), [{ origem:'Vendas Mobile', valor:300 }]);
    assert.deepEqual(await entries(db, legacy), [{ origem:'Vendas Mobile', valor:30 }]);
    await db.query('select desvincular_receitas_vendas_mobile_conta($1,$2,true)', [another, company]);
    await db.query('select desvincular_receitas_vendas_mobile_usuario($1,$2,true)', [user, legacy]);
    assert.equal(await total(db, company), 100);
    assert.equal(await total(db, legacy), 20);
    assert.deepEqual(await entries(db, company), [{ origem:'Vendas Mobile', valor:100 }]);
    assert.deepEqual(await entries(db, legacy), [{ origem:'Vendas Mobile', valor:20 }]);
    await assert.rejects(db.query(`insert into faturamentos_entradas (empresa_id,ano,mes,dia,origem,valor,tipo_obs)
      values ($1,2026,'DEZEMBRO',13,'Vendas Mobile',100,'vendas_mobile_sistema')`, [company]), { code:'23505' });
  } finally { await db.close(); }
});

test('aplica o total uma vez quando o gatilho de centro de custo também recalcula o mês', async () => {
  const db = new PGlite();
  try {
    await db.exec(schema);
    await db.exec(costCenterMigration);
    await db.exec(`
      create trigger recalcular_centro after insert or update or delete on faturamentos_entradas
        for each row execute function recalcular_faturamento_apos_receita_de_centro();
      create function centro_padrao() returns trigger language plpgsql as $$
      begin new.centro_custo_id := new.empresa_id; return new; end $$;
      create trigger centro_padrao before insert on faturamentos_entradas
        for each row execute function centro_padrao();
      insert into vendas_mobile_contas_perfis_financeiros values ('${account}', '${company}', '2026-12-01');
      insert into vendas_mobile_pagamentos values ('${user}', '${account}', '${company}', '2026-12-07', 100);
      insert into faturamentos_entradas (empresa_id,ano,mes,dia,origem,valor,status)
        values ('${company}',2026,'DEZEMBRO',7,'Receita manual',50,null),
               ('${company}',2026,'DEZEMBRO',7,'Receita prevista',500,'prevista');
    `);
    await db.exec(migration);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [account, company]);
    assert.equal(await total(db, company), 150);
    await db.query('update vendas_mobile_pagamentos set valor=120 where conta_id=$1', [account]);
    await db.query('select sincronizar_receita_vendas_mobile_conta($1,$2)', [account, company]);
    assert.equal(await total(db, company), 170);
    await db.query('select desvincular_receitas_vendas_mobile_conta($1,$2,false)', [account, company]);
    assert.equal(await total(db, company), 170);
  } finally { await db.close(); }
});
