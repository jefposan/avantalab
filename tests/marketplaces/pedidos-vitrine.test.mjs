import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const codigo = 'bd509915-e28e-4c25-9f5a-c01cc1e63123';
const vendaId = '0201dbca-bdbc-48b4-8ff5-9c6135aabd4a';

function carregar(path, imports = {}) {
  const exports = {};
  const source = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  runInNewContext(source, { exports, URL, Response, AbortSignal, require: nome => imports[nome] ?? {} });
  return exports;
}
class MarketplaceError extends Error {
  constructor(status, code, mensagem) { super(mensagem); this.status = status; this.code = code; }
}
const parser = carregar('app/modules/marketplaces/pedidos-vitrine.ts');
const { buscarVendaDoPedidoVitrine, pedidosVitrinePorVenda } = carregar('app/modules/marketplaces/services/pedidos-vitrine.ts', {
  '../pedidos-vitrine': parser, './management-access': { MarketplaceError }, './direct-sales': { publicDirectSale: row => ({ id: row.id }) },
});

function banco({ metodo = 'CREDIT_CARD', ambiente = 'producao', pendente = false } = {}) {
  const pedidos = [{ id: codigo, empresa_id: 'saldão', ambiente, metodo, venda_id: pendente ? null : vendaId }];
  const vendas = [{ id: vendaId, empresa_id: 'saldão' }];
  return { from: tabela => {
    const rows = tabela === 'ofertas_pix_asaas' ? pedidos : vendas;
    const filtros = [];
    return {
      select() { return this; },
      eq(campo, valor) { filtros.push([campo, valor]); return this; },
      in(campo, valores) { filtros.push([campo, valores]); return this; },
      order() { return this; },
      async abortSignal() {
        return { data: rows.filter(row => filtros.every(([key, value]) => Array.isArray(value) ? value.includes(row[key]) : value === row[key])) };
      },
      async maybeSingle() { return { data: rows.find(row => filtros.every(([k,v]) => row[k] === v)) ?? null }; },
    };
  } };
}

test('aceita o número completo como recebido na mensagem e rejeita códigos parciais ou ambíguos', () => {
  assert.equal(parser.codigoPedidoVitrine(`Acabei de concluir a compra. Pedido #${codigo.toUpperCase()}`), codigo);
  assert.equal(parser.codigoPedidoVitrine(codigo.slice(0,8)), null);
  assert.equal(parser.codigoPedidoVitrine(`${codigo} ${vendaId}`), null);
});

test('resolve a venda do cartão e do Pix pelo número do comprador, com escopo de empresa e produção', async () => {
  for (const metodo of ['PIX', 'CREDIT_CARD']) {
    const resultado = await buscarVendaDoPedidoVitrine(banco({ metodo }), 'saldão', codigo);
    assert.equal(resultado.id, vendaId);
    assert.equal(resultado.pedidoVitrine.codigo, codigo);
    assert.equal(resultado.pedidoVitrine.metodo, metodo);
  }
  assert.equal(await buscarVendaDoPedidoVitrine(banco(), 'outra empresa', codigo), null);
  assert.equal(await buscarVendaDoPedidoVitrine(banco({ ambiente:'sandbox' }), 'saldão', codigo), null);
  await assert.rejects(buscarVendaDoPedidoVitrine(banco({ pendente:true }), 'saldão', codigo), /ainda aguarda a confirmação/);
});

test('o histórico liga apenas vendas da empresa ao checkout Asaas de produção', async () => {
  const pedidos = await pedidosVitrinePorVenda(banco({ metodo:'PIX' }), 'saldão', [vendaId, 'manual']);
  assert.equal(pedidos.get(vendaId).codigo, codigo);
  assert.equal(pedidos.get(vendaId).metodo, 'PIX');
  assert.equal(pedidos.has('manual'), false);
  assert.equal((await pedidosVitrinePorVenda(banco({ ambiente:'sandbox' }), 'saldão', [vendaId])).size, 0);
  assert.equal((await pedidosVitrinePorVenda(banco(), 'outra empresa', [vendaId])).size, 0);
});

test('as duas rotas de venda validam as respectivas permissões antes da busca', async () => {
  for (const modulo of ['vendas','precos/venda']) {
    const autorizacoes = [];
    const buscas = [];
    const controle = async permissao => {
      autorizacoes.push(permissao);
      throw new MarketplaceError(403, 'forbidden', 'Sem acesso a Vendas.');
    };
    const { GET } = carregar(`app/api/modulos/marketplaces/${modulo}/route.ts`, {
      '@/app/modules/marketplaces/services/management-access': {
        authorizeMarketplace: () => controle('anuncios'), managementFailure: e => new Response(null, { status: e.status }),
      },
      '@/app/modules/marketplaces/services/price-access': { authorizePriceSales: () => controle('avantaprecos') },
      '@/app/modules/marketplaces/services/pedidos-vitrine': { buscarVendaDoPedidoVitrine: () => buscas.push(codigo) },
    });
    const resposta = await GET(new Request(`https://example.invalid/${modulo}?empresaId=sald%C3%A3o&pedidoVitrine=${codigo}`));
    assert.equal(resposta.status, 403);
    assert.deepEqual(autorizacoes, [modulo === 'vendas' ? 'anuncios' : 'avantaprecos']);
    assert.deepEqual(buscas, []);
  }
});

test('as rotas de Anúncios e AvantaPreços mostram o mesmo número e mantêm o ID interno da venda', async () => {
  const acesso = async () => ({ db: banco(), empresaId: 'saldão' });
  const pedidoVitrine = { codigo, metodo: 'CREDIT_CARD' };
  const consulta = async (...args) => ({ ...await buscarVendaDoPedidoVitrine(...args), warehouseName: 'Saldão', productName: 'Oferta de teste', quantity: 1, unitPriceCents: 11990, totalCents: 11990 });
  const { directSaleAsMarketplace } = carregar('app/modules/marketplaces/services/direct-sales.ts');
  const imports = {
    'next/server': { NextResponse: Response },
    '@/app/modules/marketplaces/services/management-access': { authorizeMarketplace: acesso, managementFailure: e => { throw e; } },
    '@/app/modules/marketplaces/services/price-access': { authorizePriceSales: acesso },
    '@/app/modules/marketplaces/services/pedidos-vitrine': { buscarVendaDoPedidoVitrine: consulta },
    '@/app/modules/marketplaces/services/direct-sales': { directSaleAsMarketplace },
  };
  const anuncios = carregar('app/api/modulos/marketplaces/vendas/route.ts', imports);
  const precos = carregar('app/api/modulos/marketplaces/precos/venda/route.ts', imports);
  const request = new Request(`https://example.invalid/vendas?empresaId=sald%C3%A3o&pedidoVitrine=${codigo}`);
  const a = await (await anuncios.GET(request)).json();
  const p = await (await precos.GET(request)).json();
  assert.equal(a.sale.id, vendaId);
  assert.equal(a.sale.orderId, p.orderId);
  assert.equal(p.orderId, codigo);
  assert.deepEqual(a.sale.directSale.pedidoVitrine, pedidoVitrine);
  assert.deepEqual(p.pedidoVitrine, pedidoVitrine);
});
