import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { createCommercialNfeNumberReservationService } from '../../app/vendas/lib/server/commercial-nfe-number-reservation.mjs';
import { createFiscalNumberingConfigurationService } from '../../app/vendas/lib/server/fiscal-numbering-configuration.mjs';
import { createFiscalEmissionLifecycleService } from '../../app/vendas/lib/server/fiscal-emission-lifecycle.mjs';
import { createPostgresFiscalRepository } from '../../app/vendas/lib/server/fiscal-postgres-repository.mjs';

const companyId = '00000000-0000-4000-8000-000000000001';
const actorId = '00000000-0000-4000-8000-000000000002';
const homologation = '00000000-0000-4000-8000-000000000003';
const production = '00000000-0000-4000-8000-000000000004';
const nextProduction = '00000000-0000-4000-8000-000000000005';
const duplicate = '00000000-0000-4000-8000-000000000006';
const historical = '00000000-0000-4000-8000-000000000007';
const correction = '20261215103500_vendas_unicidade_nfe_por_ambiente';

async function apply(db, name) {
  await db.exec(await readFile(new URL(`../../supabase/migrations/${name}.sql`, import.meta.url), 'utf8'));
}

test('reserva a mesma série e número em ambientes distintos e mantém a sequência isolada', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create role avanta_vendas_runtime;
      create schema auth;
      create table auth.users (id uuid primary key);
      create table public.empresas (id uuid primary key);
      create table public.vendas_fiscal_rascunhos (id uuid, empresa_id uuid, operacao_id uuid, emitente_retrato jsonb, primary key (empresa_id,id));
      create function public.vendas_rejeitar_alteracao_imutavel() returns trigger language plpgsql as $$
      begin raise exception 'Histórico imutável'; end; $$;
    `);
    for (const migration of [
      '20260905153000_vendas_fiscal_privado',
      '20261106031000_vendas_exclusao_rascunho',
      '20261110180000_vendas_numeracao_ambiente',
      '20261110180100_vendas_numeracao_remover_chave_legada',
      '20261110180200_vendas_emissao_ambiente',
      '20261201174500_vendas_nf_e_reserva_ao_emitir',
    ]) await apply(db, migration);
    await db.query('insert into public.empresas values ($1)', [companyId]);
    await db.query('insert into auth.users values ($1)', [actorId]);
    await db.query(`insert into fiscal_private.number_sequences (company_id,establishment_id,document_type,environment,series,next_number)
      values ($1,$1,'nfe','homologacao','2',1), ($1,$1,'nfe','producao','2',1)`, [companyId]);
    await db.query(`insert into fiscal_private.emissions (id,company_id,establishment_id,draft_id,document_type,model,environment,state)
      values ($2,$1,$1,'homologation','nfe','55','homologacao','prepared'),
        ($3,$1,$1,'production','nfe','55','producao','prepared'),
        ($4,$1,$1,'next-production','nfe','55','producao','prepared'),
        ($5,$1,$1,'duplicate','nfe','55','producao','prepared')`, [companyId, homologation, production, nextProduction, duplicate]);

    const pool = { async query(sql, params) {
      const result = await db.query(sql, params);
      return { ...result, rowCount: result.affectedRows };
    } };
    pool.connect = async () => ({ query: pool.query, release() {} });
    const repository = createPostgresFiscalRepository({ pool });
    const lifecycle = createFiscalEmissionLifecycleService({ repository });
    const service = createCommercialNfeNumberReservationService({ emissionLifecycle: lifecycle });
    const context = { companyId, actorId, active: true, moduleActive: true, effectivePermissions: { 'fiscal.issue': true } };
    const reserve = (emissionId) => service.reserve({ context, emissionId, expectedVersion: 1, idempotencyKey: `number:${emissionId}` });
    const sequences = async () => (await db.query('select environment,next_number from fiscal_private.number_sequences order by environment')).rows;

    assert.equal((await reserve(homologation)).result?.number, 1);
    assert.equal((await reserve(production)).errors[0]?.code, 'AV-NFE-NUMBER-STORAGE');
    const prior = await sequences();
    assert.equal(prior[1].next_number, 1, 'falha de persistência não avança a produção');

    await apply(db, correction);
    assert.deepEqual(await sequences(), prior);
    const reserved = await reserve(production);
    assert.equal(reserved.ok, true, JSON.stringify(reserved.errors));
    assert.equal(reserved.result.series, '2');
    assert.equal(reserved.result.environment, 'producao');
    assert.equal(reserved.result.number, 1);
    const repeated = await reserve(production);
    assert.equal(repeated.result?.reused, true);
    assert.equal(repeated.result?.number, 1);
    assert.equal((await reserve(nextProduction)).result?.number, 2);
    await assert.rejects(db.query(`update fiscal_private.emissions
      set series='2', number=1, reservation_id=gen_random_uuid() where id=$1`, [duplicate]),
    { code: '23505', constraint: 'emissions_company_environment_number_uq' });
    assert.deepEqual(await sequences(), [
      { environment: 'homologacao', next_number: 2 },
      { environment: 'producao', next_number: 3 },
    ]);
    // Um contador antigo pode conviver com uma emissão recuperada do histórico.
    await db.query(`insert into fiscal_private.emissions
      (id,company_id,establishment_id,draft_id,document_type,model,environment,state,series,number,reservation_id)
      values ($1,$2,$2,'historical','nfe','55','producao','rejected','2',8,gen_random_uuid())`, [historical, companyId]);
    await db.query("update fiscal_private.number_sequences set next_number=1,last_reserved_number=0 where environment='producao'");
    const settings = createFiscalNumberingConfigurationService({
      pool, environment: 'producao', issuerResolver: async () => ({ establishmentId: companyId, uf: 'SP' }),
    });
    const settingsContext = { ...context, moduleId: 'vendas', effectivePermissions: { 'fiscal.configure': true } };
    const inspected = await settings.run({ context: settingsContext, input: { action: 'numbering' } });
    assert.equal(inspected.numbering?.nextNumber, 9, JSON.stringify(inspected));
    assert.equal((await sequences())[1].next_number, 1, 'a consulta não altera o contador');
    const stale = await settings.run({ context: settingsContext, input: {
      action: 'save-numbering', series: '2', nextNumber: 3, expectedVersion: inspected.numbering.version,
    } });
    assert.equal(stale.code, 'AV-NUMBERING-LOWER');
    assert.equal((await reserve(duplicate)).result?.number, 9);
    assert.deepEqual(await sequences(), [
      { environment: 'homologacao', next_number: 2 },
      { environment: 'producao', next_number: 10 },
    ]);
    // Simula restaurar o banco com um contador que não viu as transmissões mais recentes.
    await db.query(`insert into public.vendas_fiscal_rascunhos (id,empresa_id,emitente_retrato)
      values ($1,$2,'{"document":"12345678000195"}')`, [historical, companyId]);
    await db.query("update fiscal_private.emissions set draft_id=$1,state='prepared',number=null,series=null,reservation_id=null where id=$1", [historical]);
    let backupFloor = null;
    const readProductionNumberFloor = async (input) => {
      assert.deepEqual(input, { issuer: '12345678000195', series: '2' });
      return backupFloor;
    };
    const protectedService = createCommercialNfeNumberReservationService({
      emissionLifecycle: createFiscalEmissionLifecycleService({
        repository: createPostgresFiscalRepository({ pool, readProductionNumberFloor }),
      }),
    });
    const reserveWithBackup = () => protectedService.reserve({
      context, emissionId: historical, expectedVersion: 1, idempotencyKey: `guarded:${historical}`,
    });
    assert.equal((await reserveWithBackup()).errors[0].code, 'AV-FISCAL-NUMBER-BACKUP');
    assert.equal((await sequences())[1].next_number, 10);
    backupFloor = 15;
    assert.equal((await reserveWithBackup()).result?.number, 16);
    assert.equal((await reserveWithBackup()).result?.number, 16);
    assert.equal((await db.query('select count(*)::int as total from fiscal_private.transmission_attempts')).rows[0].total, 0);
  } finally {
    await db.close();
  }
});
