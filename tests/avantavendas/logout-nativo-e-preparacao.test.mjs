import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const funcaoSaida = fonte.slice(fonte.indexOf('async function sairSistema('), fonte.indexOf('async function entrarSistema('));

async function sair({ nativo = true, origem = 'vendas', dominio = 'https://vendas.avantalab.com.br',
  destino = '', ponte = 'ok', erroRemoto = false } = {}) {
  const eventos = [];
  const cliente = {
    async signOut(options) {
      eventos.push(['sair', options.limparSessaoLocal]);
      if (erroRemoto) throw new Error('offline');
    },
  };
  const window = {
    VendasDb: cliente,
    location: { origin: dominio, replace: url => eventos.push(['fallback', url]) },
    Capacitor: { Plugins: { NativeStartup: ponte === 'antiga' ? {} : {
      async returnToLocalLoginAfterLogout(...args) {
        eventos.push(['local', args.length]);
        if (ponte === 'rejeitada') throw new Error('recusada');
      },
    } } },
    clearInterval() {},
    clearTimeout() {},
  };
  await vm.runInNewContext(funcaoSaida + 'sairSistema(destino)', {
    destino, window, console: { warn() {} },
    document: { getElementById: () => null },
    state: { autenticado: true }, backendAtivo: true,
    ehAplicativoNativoVendas: () => nativo, origemAcessoVendas: () => origem,
    timerVerificacaoAprovacao: null, timerAtualizacaoVinculo: null, timerRetomadaVendas: null,
    revisaoContaVendasAtiva: 0, sincronizacaoRetomadaAguardandoTela: false,
    limparTentativaRedeVendas() {}, limparAcessoOfflineVendas() {}, limparCacheVendas() {},
    suspenderSincronizacaoPreferenciasVendas: async () => {},
    limparPreferenciaSessaoVendas: () => eventos.push(['limpar-preferencias']),
    limparLoginSocialPendenteVendas: () => eventos.push(['limpar-oauth']),
    ORIGEM_ACESSO_VENDAS_KEY: 'origem', ENTRADA_VENDAS_PELA_GESTAO_KEY: 'gestao',
    chaveContextoRetomadaVendas: () => 'retomada',
    localStorage: { removeItem() {} }, sessionStorage: { removeItem() {} },
    render: () => eventos.push(['render-web']), comLimiteDeTempo: async promessa => promessa,
  });
  return eventos;
}

test('AvantaVendas encerra a sessão antes de voltar ao login local, inclusive se a revogação remota falhar', async () => {
  for (const erroRemoto of [false, true]) {
    assert.deepEqual(await sair({ erroRemoto }), [
      ['sair', true], ['limpar-preferencias'], ['limpar-oauth'], ['local', 0],
    ]);
  }
});

test('Web, acesso pela Gestão, destino explícito e binário antigo preservam os redirecionamentos', async () => {
  const padrao = '/avantavendas?entrar=1';
  for (const [options, url] of [
    [{ nativo: false }, padrao],
    [{ dominio: 'https://app.avantalab.com.br' }, padrao],
    [{ origem: 'gestao' }, '/?entrar=1'],
    [{ destino: '/avantavendas?conta_excluida=1' }, '/avantavendas?conta_excluida=1'],
    [{ ponte: 'antiga' }, padrao],
    [{ ponte: 'rejeitada' }, padrao],
  ]) {
    const eventos = await sair(options);
    assert.deepEqual(eventos.at(-1), ['fallback', url]);
    assert.equal(eventos.some(([evento]) => evento === 'local'), options.ponte === 'rejeitada');
  }
});

test('preparação carrega a marcação oficial e mantém o texto inicial nativo enquanto avança a porcentagem', () => {
  const trecho = (inicio, fim) => fonte.slice(fonte.indexOf(inicio), fonte.indexOf(fim));
  const elementos = {
    vendasAccessLoadingTemplate: { firstElementChild: { outerHTML: '<span class="avanta-loading-pontos"></span>' } },
    accessProgressBar: { style: {} }, accessProgressValue: {}, accessProgressLabel: { textContent: 'Iniciando o AvantaVendas' },
    dataProgressLabel: {},
  };
  const context = vm.createContext({
    window: { __AVANTALAB_VENDAS_PROGRESSO__: { valor: 65, rotulo: 'Sessão autenticada' } },
    document: { getElementById: id => elementos[id] },
    renderMarcaAcesso: () => '', escapeHtml: String, ehAplicativoNativoVendas: () => true,
  });
  vm.runInNewContext(trecho('function renderLoadingPreparacaoVendas(', 'function atualizarProgressoPreparacao('), context);
  const sincronizacao = fonte.match(/function sincronizarProgressoPreparacao\(\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(sincronizacao);
  assert.match(vm.runInContext('renderPreparandoAcesso()', context), /avanta-loading-pontos[\s\S]+Iniciando o AvantaVendas[\s\S]+65%/);
  vm.runInContext(sincronizacao + '\nsincronizarProgressoPreparacao()', context);
  assert.equal(elementos.accessProgressBar.style.width, '65%');
  assert.equal(elementos.accessProgressValue.textContent, '65%');
  assert.equal(elementos.accessProgressLabel.textContent, 'Iniciando o AvantaVendas');
  assert.equal(elementos.dataProgressLabel.textContent, 'Sessão autenticada');
});
