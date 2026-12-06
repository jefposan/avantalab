import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');
const trecho = (inicio, fim) => fonte.slice(fonte.indexOf(inicio), fonte.indexOf(fim, fonte.indexOf(inicio)));

function fluxo(sobrescritas = {}) {
  const rascunho = {
    clienteId: 'cliente', tipo: 'venda', data: '2026-12-04', dataInicial: '2026-12-04',
    itens: [], quantidade: 1, descontoTipo: 'valor', ...sobrescritas,
  };
  const origem = { classList: { contains: (classe) => classe === 'order-new-backdrop' } };
  const ctx = vm.createContext({
    pedidoClienteRascunho: rascunho, pedidoClienteSalvando: false,
    document: { getElementById: () => origem },
    state: { clientes: [{ id: 'cliente' }] }, valor: () => '',
    fecharSheet: () => { ctx.fechamentos++; },
    finalizarPedidoCliente: () => { ctx.finalizacoes++; },
    abrirAvisoSobreSheetVendas: (titulo, mensagem, campo, opcoes) => { ctx.aviso = { titulo, mensagem, campo, ...opcoes.saidaPedido }; },
    fechamentos: 0, finalizacoes: 0,
  });
  vm.runInContext(trecho('function textoFinalizarPedidoCliente(', 'function mostrarCardPedidoCliente('), ctx);
  return { ctx, rascunho };
}

test('abertura vazia fecha sem confirmação e descarta só ao acionar saída', () => {
  const { ctx } = fluxo();
  ctx.solicitarSaidaNovoPedidoCliente();
  assert.equal(ctx.aviso, undefined);
  assert.equal(ctx.pedidoClienteRascunho, null);
  assert.equal(ctx.fechamentos, 1);
});

for (const tipo of ['venda', 'consignado']) {
  test(`${tipo}: só a escolha explícita descarta ou finaliza pelo fluxo normal`, () => {
    const { ctx, rascunho } = fluxo({ tipo, itens: [{ quantidade: 2, preco: 100 }] });
    ctx.solicitarSaidaNovoPedidoCliente();
    assert.equal(ctx.aviso.titulo, 'Sair sem finalizar?');
    assert.equal(ctx.aviso.consignado, tipo === 'consignado');
    assert.equal(ctx.aviso.textoFinalizar, tipo === 'consignado' ? 'Finalizar consignado' : 'Finalizar pedido');
    assert.equal(ctx.pedidoClienteRascunho, rascunho);
    assert.equal(ctx.fechamentos + ctx.finalizacoes, 0);
    ctx.aviso.finalizar();
    assert.equal(ctx.finalizacoes, 1);
    assert.equal(ctx.pedidoClienteRascunho, rascunho);
    ctx.aviso.descartar();
    assert.equal(ctx.fechamentos, 1);
    assert.equal(ctx.pedidoClienteRascunho, null);
  });
}

test('protege produto não inserido, desconto, data e seleção de cliente sem permitir finalizar vazio', () => {
  for (const mudanca of [{ produtoId: 'produto' }, { produtoBusca: 'sérum' }, { desconto: 10 }, { data: '2026-12-03' }, { permitirSelecaoCliente: true }]) {
    const { ctx, rascunho } = fluxo(mudanca);
    ctx.solicitarSaidaNovoPedidoCliente();
    assert.equal(ctx.aviso.finalizar, null);
    assert.equal(ctx.pedidoClienteRascunho, rascunho);
  }
});

test('não permite descartar durante gravação nem depois de trocar de formulário', () => {
  const { ctx, rascunho } = fluxo({ itens: [{}] });
  ctx.pedidoClienteSalvando = true;
  ctx.solicitarSaidaNovoPedidoCliente();
  assert.equal(ctx.aviso, undefined);
  ctx.pedidoClienteSalvando = false;
  ctx.solicitarSaidaNovoPedidoCliente();
  ctx.pedidoClienteSalvando = true;
  ctx.aviso.descartar();
  assert.equal(ctx.pedidoClienteRascunho, rascunho);
  ctx.pedidoClienteRascunho = { itens: [] };
  ctx.pedidoClienteSalvando = false;
  ctx.aviso.finalizar();
  ctx.aviso.descartar();
  assert.equal(ctx.fechamentos + ctx.finalizacoes, 0);
});

test('somente o formulário novo tem fundo estático e botão sem valor', () => {
  const html = trecho('function mostrarCardPedidoCliente(', 'function podeAtualizarPrecosConsignado(');
  assert.match(html, /order-new-backdrop sheet-backdrop-static/);
  assert.match(html, /rascunho\.editandoId \? ` <b id="pedidoClienteBotaoTotal"/);
  const aviso = trecho('function abrirAvisoSobreSheetVendas(', 'function fecharAvisoUsuarioContaVendasNaoEncontrado(');
  assert.match(aviso, /continuar\.textContent = 'Continuar editando'/);
  assert.match(aviso, /if \(event\.target === wrap\) fecharAvisoSobreSheetVendas\(\)/);
});

test('no novo pedido, o rodapé ocupa sua altura real e a lista mantém rolagem própria', () => {
  assert.match(css, /\.order-new-backdrop \.order-transaction-layout \{\s*padding-bottom: 0;\s*\}/);
  assert.match(css, /\.order-new-backdrop \.order-new-footer \{\s*position: static;[^}]*\}/);
  assert.match(css, /\.order-draft-scroll \{[^}]*flex: 1 1 auto;[^}]*overflow-y: auto;/);
  const html = trecho('function mostrarCardPedidoCliente(', 'function podeAtualizarPrecosConsignado(');
  assert.match(html, /order-draft-scroll[\s\S]*transaction-totals[\s\S]*client-transaction-footer/);
});
