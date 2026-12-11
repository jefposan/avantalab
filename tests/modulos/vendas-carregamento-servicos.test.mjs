import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { createPostgresCommercialOperationRepository } from '../../app/vendas/lib/server/commercial-operation-repository.mjs';
import { handleCommercialOperationRequest } from '../../app/vendas/lib/server/commercial-operation-http.mjs';
import { createCommercialOperationService } from '../../app/vendas/lib/server/commercial-operation-service.mjs';

const companyId = '11111111-1111-4111-8111-111111111111';
const actorId = '22222222-2222-4222-8222-222222222222';
const context = { companyId, actorId, moduleId: 'vendas', active: true, moduleActive: true, effectivePermissions: { 'services.view': true } };

test('a página de ordens usa seis consultas, mantém os retratos e não refaz consultas no HTTP', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role;
      create table auth.users(id uuid primary key); create table empresas(id uuid primary key);
      create table custos_tabelas_preco(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid);
      create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid);`);
    await db.exec(readFileSync('supabase/migrations/20260905152000_vendas_comercial.sql', 'utf8'));
    await db.query('insert into empresas values ($1)', [companyId]);
    await db.query(`insert into vendas_operacoes(empresa_id,tipo,canal,situacao,chave_idempotencia,conteudo_hash)
      select $1,'ordem_servico','servicos','agendado','ordem:'||n,repeat('a',64) from generate_series(1,12) n`, [companyId]);
    await db.query(`insert into vendas_ordens_servico (empresa_id,operacao_id,tecnico_nome,custo_mao_obra,custo_real_total)
      select empresa_id,id,chave_idempotencia,12,12 from vendas_operacoes`);
    await db.query(`insert into vendas_os_checklist(empresa_id,operacao_id,posicao,descricao)
      select empresa_id,id,1,chave_idempotencia from vendas_operacoes`);
    let queries = 0;
    const repository = createPostgresCommercialOperationRepository({ pool: { query(...args) { queries++; return db.query(...args); } } });
    const operationService = createCommercialOperationService({ repository, customerResolver: async () => null, catalogResolver: async () => null });
    const response = await handleCommercialOperationRequest({
      request: new Request('http://localhost/commercial/operations?channel=servicos'), companyId,
      runtime: { configured: true, operationService, accessResolver: { resolve: async () => ({
        authenticated: true, effectivePermissions: context.effectivePermissions,
        boundary: { companyId, userId: actorId, moduleId: 'vendas', userActive: true, membershipActive: true, companyActive: true, moduleActive: true },
      }) }, serviceOrderService: { get() { assert.fail('O HTTP já tem o retrato da ordem.'); } } },
    });
    const payload = await response.json();
    assert.equal(response.status, 200, JSON.stringify(payload));
    assert.equal(payload.operations.length, 12);
    for (const { id, serviceOrder } of payload.operations) {
      assert.equal(serviceOrder.id, id);
      assert.equal(serviceOrder.checklist[0].description, serviceOrder.technicianName);
      assert.equal(Object.hasOwn(serviceOrder, 'laborCost'), false);
    }
    assert.equal(queries, 6);
  } finally {
    await db.close();
  }
});
