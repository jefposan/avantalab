import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const route = ts.transpileModule(readFileSync('app/api/cobranca/modulos/assinar/route.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function checkout({ gatewayCustomer = null, cadastro = true, found = [], available = true } = {}) {
  const writes = [];
  const fixtures = {
    modulos: { id: 'crm', nome: 'CRM de Vendas', disponivel: available, perfis: ['empresa'] },
    empresas: { tipo_perfil: 'empresa' },
    assinaturas: { gateway_customer_id: gatewayCustomer },
    assinaturas_modulos: null,
    cadastros_perfil: cadastro ? { razao_social: 'Empresa Fictícia', documento: '52998224725' } : null,
  };
  const db = { from(table) { return {
    select() { return this; },
    eq() { return this; },
    maybeSingle() { return { data: fixtures[table] }; },
    upsert(row) { writes.push([table, row]); return { error: null }; },
  }; } };
  const deps = {
    'next/server': { NextResponse: { json: (data, options) => ({ status: options?.status ?? 200, data }) } },
    '../../../../lib/asaas': {
      listarClientesAsaasPorReferencia: async () => ({ ok: true, data: { data: found } }),
      criarClienteAsaas: async body => { writes.push(['cliente', body]); return { ok: true, data: { id: 'cliente-novo' } }; },
      criarAssinaturaAsaas: async body => { writes.push(['checkout', body]); return { ok: true, data: { id: 'assinatura-ficticia' } }; },
      listarCobrancasAssinaturaAsaas: async () => ({ ok: true, data: { data: [{ status: 'PENDING', invoiceUrl: 'https://teste.invalid/pagar' }] } }),
    },
    '../../../../lib/cobranca-fluxo': {},
    '../../../../lib/cadastro-perfil': { validarCpf: cpf => cpf === '52998224725', validarCnpj: () => false },
    '../../../../lib/email': { normalizarEmail: value => value || '', validarEmail: () => false, emailTecnicoUsuario: () => false },
    '../../../../lib/cobranca': { assinaturaVigente: () => true },
    '../../../../lib/cobranca-servidor': {
      autenticarPerfilCobranca: async () => ({ db }),
      resolverEstadoAcesso: async () => ({ status: 'cortesia', plano: 'business' }),
    },
    '../../../../lib/planos-comerciais': { normalizarPlanoComercial: value => value, VALOR_MODULO_AVULSO_MENSAL: 14.90 },
    '../../../../lib/modulos-disponibilidade': { moduloDisponivelParaEmpresa: () => true },
    '@/app/lib/crm-catalogo-local': { crmDisponivelEmTesteLocal: () => false },
  };
  const exports = {};
  runInNewContext(route, { exports, require: key => deps[key] });
  return { writes, executar: () => exports.POST({ json: async () => ({ empresaId: 'empresa-teste', moduloId: 'crm' }) }) };
}

test('cortesia Business cria cliente e checkout avulso; não instala antes do pagamento', async () => {
  const { executar, writes } = checkout();
  assert.equal((await executar()).status, 200);
  assert.deepEqual(writes.map(([key]) => key), ['cliente', 'checkout', 'assinaturas_modulos']);
  assert.equal(writes[1][1].customer, 'cliente-novo');
  assert.equal(writes[1][1].value, 14.9);
  assert.equal(writes[2][1].status, 'expirada');
  assert.equal(writes[2][1].gateway_customer_id, 'cliente-novo');
});

test('reutiliza o cliente da cortesia após interrupção, mantendo a referência da empresa', async () => {
  const { executar, writes } = checkout({ found: [{ id: 'cliente-existente', externalReference: 'empresa-teste' }] });
  assert.equal((await executar()).status, 200);
  assert.deepEqual(writes.map(([key]) => key), ['checkout', 'assinaturas_modulos']);
  assert.equal(writes[0][1].customer, 'cliente-existente');
});

test('cadastro incompleto solicita edição e catálogo fechado bloqueia cobranças', async () => {
  for (const [options, status] of [[{ cadastro: false }, 422], [{ available: false }, 404]]) {
    const { executar, writes } = checkout(options);
    const resultado = await executar();
    assert.equal(resultado.status, status);
    if (status === 422) assert.equal(resultado.data.codigo, 'cadastro_cobranca_incompleto');
    assert.deepEqual(writes, []);
  }
});
