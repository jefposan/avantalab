import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const trecho = (de, ate) => fonte.slice(fonte.indexOf(de), fonte.indexOf(ate, fonte.indexOf(de)));

function ambiente() {
  const voz = { id: 'voz', cliente_id: 'cliente', valor: 200, criado_em: '2026-12-29T20:10:00Z' };
  const manual = {
    id: 'manual', cliente_id: 'cliente', valor: 200, criado_em: '2026-12-29T20:12:00Z',
    saldo_anterior: 180, saldo_final: 0, comprovante_financeiro_confirmado: true,
  };
  const state = {
    clientes: [{ id: 'cliente', nome: 'Cliente de teste' }],
    vendas: [{ id: 'pedido', total: 380, cliente_id: 'cliente', registrado_em: '2026-12-28T13:00:00Z' }],
    pagamentos: [voz, manual],
  };
  const ctx = {
    state, backendAtivo: false, pedidosDoCliente: id => state.vendas.filter(venda => venda.cliente_id === id),
    pedidoGeraDebito: pedido => pedido.forma_pagamento !== 'Consignado',
    moeda: valor => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor),
    dataComprovante: String, escapeHtml: String, svgIcon: () => '',
    iniciarMutacaoDadosVendas() {}, finalizarMutacaoDadosVendas() {},
    confirmarMutacaoDadosVendas: async () => {}, fecharSheet() {}, render() {}, toast() {},
    sheet: html => { ctx.html = html; },
    window: { PaymentReceiptV2: { criarCanvas: async dados => { ctx.imagem = dados; } } },
    nomeEmpresaParaComprovantes: () => '', compartilharCanvasComprovante: async () => true,
  };
  runInNewContext(trecho('function pagamentosDoCliente(', 'function saldoFinanceiroCliente(')
    + trecho('function timestampPedido(', 'function metadadosPedido(')
    + trecho('function resumoFinanceiroParaConfirmarPagamento(', 'function caminhoRetanguloArredondado(')
    + trecho('async function excluirPagamentoCliente(', 'function telefoneCliente(')
    + trecho('function abrirPagamentoClienteDetalhe(', 'function abrirPedidoCliente(')
    + trecho('async function compartilharPagamento(', 'function clientesPagamentosFiltrados('), ctx);
  return { state, ctx, manual, voz };
}

test('excluir o recebimento por voz corrige o saldo do comprovante na tela e no compartilhamento', async () => {
  const { state, ctx, manual } = ambiente();
  assert.equal(ctx.resumoComprovantePagamento(manual).saldoAtual, 0);
  await ctx.excluirPagamentoCliente('voz');
  assert.deepEqual(state.pagamentos.map(item => item.id), ['manual']);
  ctx.abrirPagamentoClienteDetalhe('manual');
  await ctx.compartilharPagamento('manual');
  for (const [campo, valor] of [['saldoAnterior', 380], ['valorPago', 200], ['saldoAtual', 180]]) {
    assert.equal(ctx.imagem[campo], ctx.moeda(valor));
    assert.ok(ctx.html.includes(ctx.moeda(valor)));
  }
  assert.equal(manual.saldo_final, 0);
});

test('reemissão considera descontos, ignora movimentos posteriores e preserva o retrato quando falta ordem', () => {
  const { state, ctx, manual, voz } = ambiente();
  state.pagamentos = [manual, { ...voz, criado_em: '2026-12-29T20:15:00Z' }];
  state.vendas.push(
    { cliente_id: 'cliente', total: 90, criado_em: '2026-12-20T15:00:00Z', registrado_em: '2026-12-29T20:20:00Z' },
    { cliente_id: 'cliente', total: 70, status: 'cancelada' },
    { cliente_id: 'cliente', total: 50, forma_pagamento: 'Consignado' },
  );
  manual.desconto = 20;
  assert.equal(ctx.resumoComprovantePagamento(manual).saldoAnterior, 380);
  assert.equal(ctx.resumoComprovantePagamento(manual).saldoAtual, 160);
  delete state.vendas[0].registrado_em;
  assert.equal(ctx.resumoComprovantePagamento(manual).saldoAnterior, 180);
});

test('o recibo da última baixa usa vendas legadas anteriores mesmo sem timestamp de inclusão', async () => {
  const { state, ctx, manual } = ambiente();
  state.pagamentos = [manual]; // O primeiro pagamento já havia sido excluído.
  manual.data_pagamento = '2026-12-29';
  delete state.vendas[0].registrado_em;
  state.vendas[0].criado_em = '2026-12-12T15:00:00Z';
  ctx.abrirPagamentoClienteDetalhe('manual');
  await ctx.compartilharPagamento('manual');
  assert.equal(ctx.imagem.saldoAnterior, ctx.moeda(380));
  assert.equal(ctx.imagem.valorPago, ctx.moeda(200));
  assert.equal(ctx.imagem.saldoAtual, ctx.moeda(180));
  assert.ok(ctx.html.includes(ctx.moeda(180)));
});
