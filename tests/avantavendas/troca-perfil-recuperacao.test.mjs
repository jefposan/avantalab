import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');
const db = readFileSync(new URL('../../app/avantavendas/sistema/supabase-client.js', import.meta.url), 'utf8');
const trecho = (de, ate) => fonte.slice(fonte.indexOf(de), fonte.indexOf(ate, fonte.indexOf(de)));

function ambiente(carregar, ids = ['a', 'b']) {
  const fases = [];
  const estado = { autenticado: true, contaVendasAtiva: { id: ids[0] }, contasVendas: ids.map((id) => ({ id })) };
  const ctx = {
    state: estado, trocaContaVendasEmCurso: null, revisaoContaVendasAtiva: 0,
    requisicaoCarregamentoBackendVendas: 0, carregandoBackend: false,
    navigator: { onLine: true }, window: { VendasDb: { definirContaAtiva() {} }, setTimeout: (fn) => fn() },
    prepararTrocaContaVendas: (id) => {
      ctx.revisaoContaVendasAtiva++;
      estado.contaVendasAtiva = { id };
      estado.vendas = [];
    },
    contextoContaVendasPermaneceAtual: (revisao, id) => revisao === ctx.revisaoContaVendasAtiva && id === estado.contaVendasAtiva.id,
    carregarDadosBackend: (...args) => carregar(args[4].contaId),
    carregarConteudosSecundariosVendas: async () => {},
    erroTemporarioPersistencia: (erro) => erro.message === 'timeout',
    erroSessaoExpiradaVendas: () => false,
    invalidarSessaoRetomadaVendas: () => { estado.autenticado = false; },
    svgIconEstavel: () => '',
    renderLoadingPreparacaoVendas: () => '<span class="avanta-loading-pontos"></span>',
    render: () => fases.push(ctx.trocaContaVendasEmCurso?.fase ?? 'pronta'),
  };
  runInNewContext(trecho('async function trocarContaVendas(', '\nfunction abrirContasVendas('), ctx);
  return { ctx, fases };
}

test('até duas novas tentativas em falha temporária, sem liberar a sala antes da resposta', async () => {
  let chamadas = 0;
  const { ctx, fases } = ambiente(async () => {
    chamadas++;
    if (chamadas < 3) throw new Error('timeout');
    return true;
  });
  await ctx.trocarContaVendas('b');
  assert.equal(chamadas, 3);
  assert.deepEqual(fases, ['carregando', 'pronta']);
});

test('offline não consulta; o card de um único perfil só oferece tentar novamente', async () => {
  let chamadas = 0;
  const { ctx, fases } = ambiente(async () => { chamadas++; return true; }, ['b']);
  ctx.navigator.onLine = false;
  ctx.trocaContaVendasEmCurso = { contaId: 'b', revisao: 0, fase: 'carregando' };
  await ctx.carregarContaSelecionadaVendas();
  assert.equal(chamadas, 0);
  assert.match(ctx.renderErroTrocaContaVendas(), /Tentar novamente/);
  assert.doesNotMatch(ctx.renderErroTrocaContaVendas(), /Trocar de perfil|sem fechar o app/);
  ctx.state.contasVendas.push({ id: 'a' });
  assert.match(ctx.renderErroTrocaContaVendas(), /Trocar de perfil/);
  ctx.navigator.onLine = true;
  await ctx.carregarContaSelecionadaVendas();
  assert.deepEqual(fases, ['carregando', 'erro', 'carregando', 'pronta']);
  assert.equal(chamadas, 1);
  assert.match(fonte, /window.addEventListener\('online'[\s\S]{0,225}void carregarContaSelecionadaVendas/);
});

test('falha definitiva não vira sucesso nem dispara loop de tentativas', async () => {
  let chamadas = 0;
  const { ctx, fases } = ambiente(async () => { chamadas++; throw Object.assign(new Error('timeout'), { status: 403 }); });
  await ctx.trocarContaVendas('b');
  assert.equal(chamadas, 1);
  assert.deepEqual(fases, ['carregando', 'erro']);
  assert.equal(ctx.state.autenticado, true);
});

test('uma resposta atrasada não altera o resultado de uma troca mais recente', async () => {
  let concluir;
  const { ctx, fases } = ambiente(async (id) => id === 'b' ? new Promise((resolve) => { concluir = resolve; }) : true);
  const antiga = ctx.trocarContaVendas('b');
  await ctx.trocarContaVendas('a');
  concluir(true);
  await antiga;
  assert.equal(ctx.state.contaVendasAtiva.id, 'a');
  assert.deepEqual(fases, ['carregando', 'carregando', 'pronta']);
});

test('a troca fixa o perfil da consulta e usa a posição absoluta já reservada ao lápis', () => {
  assert.match(fonte, /loadAll\(null, troca\.contaId\)/);
  assert.match(db, /listarCatalogoVendas\(contaId\), 'Carregando produtos'/);
  assert.match(fonte, /mobile-menu-organize-row[^\n]*\$\{controleOrganizar\}/);
  assert.match(css, /\.mobile-menu-organize-row \{ position: absolute/);
});

test('o aviso central só existe durante o carregamento e reutiliza a animação oficial', () => {
  const { ctx } = ambiente(async () => true);
  assert.equal(ctx.renderCarregamentoTrocaContaVendas(), '');
  ctx.trocaContaVendasEmCurso = { fase: 'carregando' };
  assert.match(ctx.renderCarregamentoTrocaContaVendas(), /role="status"[\s\S]*avanta-loading-pontos[\s\S]*Carregando conta/);
  assert.match(css, /\.troca-conta-loading\s*\{[^}]*backdrop-filter: blur/);
  ctx.trocaContaVendasEmCurso.fase = 'erro';
  assert.equal(ctx.renderCarregamentoTrocaContaVendas(), '');
});
