import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const codigo = app.slice(app.indexOf('function renderProdutos()'), app.indexOf('function renderProduto(p)'));

test('Produtos mostra as opções de pacotes somente enquanto houver importações', () => {
  const state = { busca: 'filtro', produtos: Array(137), pacotesProdutos: [] };
  const render = runInNewContext(codigo + '\nrenderProdutos', {
    state, produtosFiltrados: () => [], produtosAtualizando: false, empty: () => '',
    renderBarraBusca: () => '', svgIcon: String, svgIconEstavel: String,
  });
  assert.match(render(), /137<\/b> produtos cadastrados/);
  assert.doesNotMatch(render(), /pacotes ativos|Gerenciar/);
  state.pacotesProdutos.push({ id: 'a' });
  assert.match(render(), />package 1 pacote<\/button>/);
  assert.match(render(), /onclick="abrirGerenciarPacotes\(\)"/);
  state.pacotesProdutos.push({ id: 'b' });
  assert.match(render(), />package 2 pacotes<\/button>/);
  state.pacotesProdutos = [];
  assert.doesNotMatch(render(), /pacotes ativos|Gerenciar/);
});

test('aviso compara a revenda em centavos no perfil todo, sem modificar preços', () => {
  const produto = (preco, revenda) => ({ nome: 'Teste', preco, metadados: { precos_empresa: { revenda, custo: 12 } } });
  const state = { busca: 'outro', pacotesProdutos: [], produtos: [
    produto(15, '15.00'), produto(0.1 + 0.2, 0.3), produto(20, null), produto(10, 0),
    produto(null, 20), produto(15, 'inválido'), { preco: 20 }, { ...produto(5, 10), ativo: false },
  ] };
  let modal;
  const controle = { setAttribute() {}, addEventListener() {}, focus() {} };
  const janela = { ...controle, querySelector: () => controle, querySelectorAll: () => [] };
  const ctx = {
    state, produtosFiltrados: () => [], produtosAtualizando: false, empty: () => '',
    renderBarraBusca: () => '', svgIcon: String, svgIconEstavel: String,
    sheet: html => { modal = html; }, moeda: String, escapeHtml: String, escapeAttr: String,
    document: { getElementById: () => janela },
  };
  runInNewContext(codigo, ctx);
  assert.doesNotMatch(ctx.renderProdutos(), /product-price-diff/);
  state.produtos.push(produto('17.99', 18));
  assert.match(ctx.renderProdutos(), /1 preço diferente /);
  state.produtos.push(produto(23, 20));
  state.pacotesProdutos.push({ id: 'a' });
  const antes = JSON.stringify(state);
  assert.match(ctx.renderProdutos(), /2 preços diferentes[\s\S]*Gerenciar/);
  ctx.abrirDiferencasPrecos();
  assert.equal(modal.match(/<article>/g).length, 2);
  assert.match(modal, /17.99[\s\S]*<b>18<\/b>/);
  assert.equal(JSON.stringify(state), antes);
});
