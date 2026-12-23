import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

const raiz = resolve(import.meta.dirname, '../..');
const app = readFileSync(resolve(raiz, 'app/avantavendas/sistema/app.js'), 'utf8');

test('a troca abre a sala do perfil selecionado antes da carga, inclusive ao voltar para uma conta anterior', async () => {
  const trecho = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
  const estado = { autenticado: true, aba: 'clientes', menuAberto: false, busca: 'pesquisa anterior', contasVendas: [{ id: 'a' }, { id: 'b' }], contaVendasAtiva: { id: 'a' } };
  const cargas = [];
  const rolagens = [];
  const contexto = {
    state: estado, revisaoContaVendasAtiva: 0, revisaoNavegacaoManual: 0,
    trocaContaVendasEmCurso: null, requisicaoCarregamentoBackendVendas: 0, carregandoBackend: false,
    rolagemPorAba: { clientes: 300 }, timerPreferenciasServidor: null,
    requisicaoConteudosSecundariosVendas: 0, requisicaoAtualizacaoDivulgacao: 0,
    sessionStorage: { removeItem: () => {} },
    window: { VendasDb: { definirContaAtiva: () => {} } },
    fecharSheet: () => {}, fecharCamadasAgenda: () => {},
    cancelarGestoAtualizacaoDivulgacao: () => {}, limparSelecaoMateriaisDivulgacao: () => {},
    encerrarPreparoArquivoMaterialDivulgacao: () => {},
    rolarConteudoPrincipalVendas: (y) => rolagens.push(y),
    navigator: { onLine: true }, render: () => {},
    contextoContaVendasPermaneceAtual: (revisao, contaId) => contexto.revisaoContaVendasAtiva === revisao && estado.contaVendasAtiva.id === contaId,
    carregarConteudosSecundariosVendas: async () => {},
    carregarDadosBackend: async (visivel, manter, preservar, retomada, troca) => {
      cargas.push([troca.contaId, estado.aba, estado.menuAberto, visivel, manter, preservar, retomada]);
      return true;
    },
    toast: () => {}, traduzErro: (erro) => { throw erro; },
  };
  runInNewContext(trecho('function prepararTrocaContaVendas(', '\nfunction salvarNomeEmpresaComprovantes(')
    + trecho('async function trocarContaVendas(', '\nfunction abrirContasVendas('), contexto);
  await contexto.trocarContaVendas('b');
  assert.equal(estado.busca, '');
  assert.equal(Object.keys(contexto.rolagemPorAba).length, 0);
  estado.aba = 'produtos';
  estado.menuAberto = false;
  await contexto.trocarContaVendas('b');
  assert.equal(estado.aba, 'produtos');
  await contexto.trocarContaVendas('a');
  assert.deepEqual(cargas, [
    ['b', 'dashboard', true, false, false, true, false],
    ['a', 'dashboard', true, false, false, true, false],
  ]);
  assert.deepEqual(rolagens, [0, 0]);
  assert.match(app, /async function criarContaVendas\(\)[\s\S]*?await trocarContaVendas\(conta\.id\)/);
});

test('troca de perfil limpa dados visíveis e invalida respostas do perfil anterior', () => {
  const inicioTroca = app.indexOf('function prepararTrocaContaVendas(contaId)');
  const fimTroca = app.indexOf('\nfunction salvarNomeEmpresaComprovantes()', inicioTroca);
  const troca = app.slice(inicioTroca, fimTroca);

  assert.ok(inicioTroca >= 0 && fimTroca > inicioTroca, 'A preparação de troca de perfil deve existir.');
  for (const campo of [
    'state.produtos = [];',
    'state.clientes = [];',
    'state.vendas = [];',
    'state.pagamentos = [];',
    'state.conteudosVendas = [];',
    'state.divulgacaoPastas = [];',
    'state.divulgacaoMateriais = [];',
  ]) assert.ok(troca.includes(campo), `A troca deve limpar ${campo}.`);
  assert.match(troca, /conteudosSecundariosCarregados = false/);
  assert.match(troca, /revisaoContaVendasAtiva \+= 1/);
  assert.match(app, /function contextoContaVendasPermaneceAtual\(revisao, contaId\)/);
  assert.match(app, /if \(!contextoContaVendasPermaneceAtual\(revisaoContaAoIniciar, contaAoIniciar\)\) return;/);
  assert.match(app, /async function atualizarCatalogoPublicadoAutomaticamente\(\)[\s\S]*contextoContaVendasPermaneceAtual\(revisaoContaAoIniciar, contaAoIniciar\)/);
  assert.match(app, /window\.VendasDb\.definirContaAtiva\(contaId\);\s*prepararTrocaContaVendas\(contaId\);[\s\S]*?await carregarContaSelecionadaVendas\(troca\)/);
});

test('pedido gerado do consignado permite selecionar uma data passada ou atual', () => {
  const inicioAbertura = app.indexOf('function abrirConversaoConsignado(');
  const fimAbertura = app.indexOf('\nfunction confirmarExclusaoPedido', inicioAbertura);
  const abertura = app.slice(inicioAbertura, fimAbertura);
  const inicioGeracao = app.indexOf('async function gerarPedidoDoConsignado(');
  const fimGeracao = app.indexOf('\nfunction dataComprovante', inicioGeracao);
  const geracao = app.slice(inicioGeracao, fimGeracao);

  assert.match(abertura, /dataPedido: isoData\(new Date\(\)\)/);
  assert.match(abertura, /campoDataCentralizado\('consignadoPedidoData', conversaoConsignadoRascunho\.dataPedido, 'Data do pedido'\)/);
  assert.match(geracao, /const dataPedido = String\(document\.getElementById\('consignadoPedidoData'\)\?\.value/);
  assert.match(geracao, /dataEhFutura\(dataPedido\)/);
  assert.match(geracao, /criado_em: new Date\(`\$\{dataPedido\}T12:00:00`\)\.toISOString\(\)/);
});
