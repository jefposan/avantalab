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
  assert.match(render(), /1<\/b> pacote ativo/);
  assert.match(render(), /onclick="abrirGerenciarPacotes\(\)"/);
  state.pacotesProdutos.push({ id: 'b' });
  assert.match(render(), /2<\/b> pacotes ativos/);
  state.pacotesProdutos = [];
  assert.doesNotMatch(render(), /pacotes ativos|Gerenciar/);
});
