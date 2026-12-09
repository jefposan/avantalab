import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const company = 'baa8c115-634a-41d3-9e2a-8666dce11454';
const wallet = 'a1876203-97f8-4584-8405-deeef0f84bb3';
let role, active = true, calls = [], saved = [], current = null;
const db = { from(table) {
  const query = {
    select(fields) { calls.push([table, fields]); return query; }, eq() { return query; }, in() { return query; },
    maybeSingle() { return Promise.resolve({ data: table === 'empresa_modulos' ? { ativo: active } : current, error: null }); },
    then(resolve) { return Promise.resolve({ data: [{ finalidade: 'chave-api-pix', identificador_publico: wallet, atualizado_em: 'agora' }], error: null }).then(resolve); },
  }; return query;
} };
globalThis.__asaasReceiptFixture = {
  auth: () => role ? { db, usuario: { id: 'actor', email: 'teste@example.com' }, vinculo: { perfil: role } } : null,
  save: dados => { saved.push(dados); return { identificador_publico: wallet, atualizado_em: 'agora' }; },
  identify: () => { calls.push(['asaas']); return { estado: 'validada', carteira: wallet }; },
};
const mock = source => ({ url: 'data:text/javascript,' + encodeURIComponent(source), shortCircuit: true });
const hooks = registerHooks({ resolve(s, ctx, next) {
  if (s === 'server-only') return mock('');
  if (s.endsWith('/cobranca-servidor')) return mock('export async function autenticarPerfilCobranca(){return globalThis.__asaasReceiptFixture.auth()}');
  if (s.endsWith('/listing-model')) return mock('export function uuidIsValid(v){return typeof v === "string" && /^[a-f0-9-]{36}$/.test(v)}');
  if (s.endsWith('/cofre-integracoes')) return mock('export async function guardarCredencialIntegracao(db,dados){return globalThis.__asaasReceiptFixture.save(dados)}');
  if (s.endsWith('/asaas')) return mock('export function criarConexaoPagamentoOfertasAsaas(){return {identificarContaRecebedora:async()=>globalThis.__asaasReceiptFixture.identify()}}');
  if (s.endsWith('/catalog')) return mock(`export const OFFERS_COMPANY='${company}';`);
  if (s.endsWith('/recebedor-pix-asaas')) return mock("export const integracaoRecebedorAsaas='asaas-saldao-aline',finalidadeRecebedorAsaas='chave-api-pix';");
  if (s.endsWith('/secret-vault')) return mock('export function sealMarketplaceSecret(){throw Error("Não deve gravar na conta atual")}');
  if (s.endsWith('/preparar-webhooks-asaas')) return mock("export async function prepararWebhooksAsaas(){return 'fila_pausada'}");
  if (s === '@/app/modules/marketplaces/services/management-access') return next(new URL('../../app/modules/marketplaces/services/management-access.ts', import.meta.url).href, ctx);
  return next(s, ctx);
} });
const { GET, POST, PATCH } = await import('../../app/modules/ofertas/recebimento-api.ts');
hooks.deregister();
const originals = { VERCEL_ENV: process.env.VERCEL_ENV, SALDAO_ASAAS_AJUSTES_PRODUCAO: process.env.SALDAO_ASAAS_AJUSTES_PRODUCAO, NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL };
process.env.VERCEL_ENV = 'production'; process.env.SALDAO_ASAAS_AJUSTES_PRODUCAO = '1'; process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://banco-oficial.example';
test.after(() => { for (const [key, value] of Object.entries(originals)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } delete globalThis.__asaasReceiptFixture; });
function request(method = 'GET', tenant = company) {
  return new Request('https://avantalab.com.br/api/modulos/marketplaces/recebimento-pix?empresaId=' + tenant, {
    method, ...(['POST', 'PATCH'].includes(method) ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ empresaId: tenant, chave: '$aact_prod_' + 'x'.repeat(30), role: 'gestor_master' }) } : {}),
  });
}
test('autorizador real bloqueia anônimo, operadores e consulta antes de ler carteira ou chamar Asaas', async () => {
  for (const denied of [undefined, 'operador_simples', 'operador_completo', 'consulta_precos']) {
    role = denied; calls = []; saved = [];
    assert.equal((await GET(request())).status, 403);
    assert.equal((await POST(request('POST'))).status, 403);
    assert.equal((await PATCH(request('PATCH'))).status, 403);
    assert.deepEqual(calls, []); assert.deepEqual(saved, []);
  }
});
test('gestor e administrador consultam apenas identificação pública e salvam em preparação', async () => {
  for (const allowed of ['gestor_master', 'administrador']) {
    role = allowed; calls = []; saved = []; current = null;
    const response = await GET(request()); assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(JSON.stringify(await response.json()), /credencial|\$aact/);
    const post = await POST(request('POST')); assert.equal(post.status, 200);
    const body = await post.json(); assert.equal(body.preparada.carteira_id, wallet); assert.equal(body.conta, undefined);
    assert.equal(saved.length, 1); assert.equal(saved[0].finalidade, 'chave-api-em-preparacao');
    assert.equal(saved[0].empresaId, company); assert.equal(body.estadoWebhooks, 'aguardando_confirmacao');
    assert.doesNotMatch(JSON.stringify(body), /\$aact/);
  }
});
test('outra empresa, módulo inativo e emissora atual não podem ser conectados como conta nova', async () => {
  role = 'gestor_master'; calls = []; saved = [];
  assert.equal((await POST(request('POST', crypto.randomUUID()))).status, 404); assert.deepEqual(calls, []);
  active = false; assert.equal((await POST(request('POST'))).status, 403);
    assert.equal((await PATCH(request('PATCH'))).status, 403); assert.deepEqual(saved, []);
  active = true; current = { identificador_publico: wallet };
  const mesma=await POST(request('POST'));assert.equal(mesma.status,200);assert.equal((await mesma.json()).jaAtiva,true);assert.deepEqual(saved,[]);current=null;
});
