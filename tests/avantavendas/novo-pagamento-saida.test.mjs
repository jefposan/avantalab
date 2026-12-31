import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');
const saida = app.slice(app.indexOf('function solicitarSaidaNovoPagamentoCliente('), app.indexOf('function abrirPagamentoClienteComSelecao('));
const abrir = app.slice(app.indexOf('function abrirPagamentoClienteComSelecao('), app.indexOf('function selecionarClientePagamento('));

function ambiente({ abatimento = 0, data = '2026-12-06', forma = 'Pix', ...rascunho } = {}) {
  const original = { dataInicial: '2026-12-06', clienteId: 'c1', ...rascunho };
  const ctx = vm.createContext({
    pagamentoClienteRascunho: original,
    pagamentoClienteSalvando: false,
    aba: { classList: { contains: classe => classe === 'payment-new-backdrop' } },
    document: { getElementById: () => ctx.aba },
    resumoPagamentoCliente: () => ({ abatimento }),
    valor: id => id === 'pagamentoClienteData' ? data : forma,
    fecharSheet: () => { ctx.fechamentos++; },
    abrirAvisoSobreSheetVendas: (titulo, mensagem, _, opcoes) => { ctx.aviso = { titulo, ...opcoes.saidaPagamento }; },
    fechamentos: 0,
  });
  vm.runInContext(saida, ctx);
  return { ctx, original };
}

test('novo pagamento ignora clique externo e oferece Cancelar antes de Confirmar recebimento', () => {
  assert.match(abrir, /payment-new-backdrop sheet-backdrop-static/);
  assert.match(abrir, /class="close" data-saida-novo-pagamento onclick="solicitarSaidaNovoPagamentoCliente\(this\)"/);
  assert.match(abrir, /payment-new-footer"><button[^>]+>Cancelar<\/button><button[^>]+>\$\{edicao \? .Salvar alterações. : .Confirmar recebimento.\}<\/button>/);
  assert.match(app, /event.target === wrap && !wrap.classList.contains\('sheet-backdrop-static'\)/);
  assert.match(css, /payment-new-backdrop \.payment-new-footer \{ display: grid; grid-template-columns:/);
});

test('formulário exibe valor e desconto antes de data e forma, com dívida só no resumo', () => {
  const ordem = ['pagamentoClienteValor', 'pagamentoClienteDesconto', 'pagamentoClienteData', 'pagamentoClienteForma', 'pagamentoClienteResumoTitulo'];
  const indices = ordem.map(id => abrir.indexOf(id));
  assert.ok(indices.every((indice, i) => indice >= 0 && (!i || indice > indices[i - 1])));
  assert.match(abrir, /campoDataCentralizado\('pagamentoClienteData', dataInicial, 'Data do pagamento'\)/);
  assert.equal(abrir.match(/Valor total da dívida/g).length, 1);
  assert.doesNotMatch(abrir, /pagamentoClienteDivida/);
  assert.match(css, /payment-entry-money > input \{[^}]*text-align: right/);
  assert.match(css, /:is\(\.order-new-footer, \.payment-new-footer\)\.client-transaction-footer > button:is\(\.ghost, \.transaction-confirm-button\) \{[^}]*min-height: 48px/);
});

test('na abertura com cliente, Valor pago recebe foco e seleção do valor inteiro', () => {
  assert.match(abrir, /else \{\s*focarValorPagamentoCliente\(\);/);
  const acoes = [];
  const campo = { focus: () => acoes.push('focus'), select: () => acoes.push('select') };
  const ctx = vm.createContext({ document: { getElementById: id => id === 'pagamentoClienteValor' ? campo : { contains: el => el === campo } } });
  const foco = app.slice(app.indexOf('function focarValorPagamentoCliente('), app.indexOf('function abrirNovoPagamentoGeral('));
  vm.runInContext(foco, ctx);
  ctx.focarValorPagamentoCliente();
  assert.deepEqual(acoes, ['focus', 'select']);
});

test('campos monetários mostram foco somente no contorno compartilhado com R$', () => {
  assert.equal(abrir.match(/class="payment-entry-money"/g)?.length, 2);
  assert.match(css, /\.payment-entry-form \.transaction-field input:not\(\.payment-entry-money > input\):focus,/);
  assert.match(css, /\.payment-entry-money > input \{[^}]*border: 0;[^}]*box-shadow: none/);
  assert.match(css, /\.payment-entry-money:focus-within \{[^}]*border-color:[^}]*box-shadow: inset/);
});

test('formulário vazio fecha e limpa o rascunho sem confirmação extra', () => {
  const { ctx } = ambiente();
  ctx.solicitarSaidaNovoPagamentoCliente();
  assert.equal(ctx.aviso, undefined);
  assert.equal(ctx.fechamentos, 1);
  assert.equal(ctx.pagamentoClienteRascunho, null);
});

for (const [nome, valores] of [
  ['valor pago ou desconto', { abatimento: 5 }],
  ['data', { data: '2026-12-05' }],
  ['forma de pagamento', { forma: 'Dinheiro' }],
  ['cliente escolhido', { permitirSelecaoCliente: true }],
]) {
  test(`alteração de ${nome} exige confirmação explícita para descartar`, () => {
    const { ctx, original } = ambiente(valores);
    ctx.solicitarSaidaNovoPagamentoCliente();
    assert.match(ctx.aviso.titulo, /sem salvar o pagamento/);
    assert.equal(ctx.pagamentoClienteRascunho, original);
    assert.equal(ctx.fechamentos, 0);
    assert.equal(ctx.aviso.finalizar, undefined);
    ctx.aviso.descartar();
    assert.equal(ctx.pagamentoClienteRascunho, null);
    assert.equal(ctx.fechamentos, 1);
  });
}

test('não descarta durante gravação ou depois de o formulário mudar', () => {
  const { ctx, original } = ambiente({ abatimento: 5 });
  ctx.pagamentoClienteSalvando = true;
  ctx.solicitarSaidaNovoPagamentoCliente();
  assert.equal(ctx.aviso, undefined);
  ctx.pagamentoClienteSalvando = false;
  ctx.solicitarSaidaNovoPagamentoCliente();
  ctx.aba = {};
  ctx.aviso.descartar();
  assert.equal(ctx.pagamentoClienteRascunho, original);
  assert.equal(ctx.fechamentos, 0);
});
