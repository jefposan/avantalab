import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync('public/mobile-app.js', 'utf8');
const token = 'sb-gestao-auth-token';
const verifier = token + '-code-verifier';
const vendas = 'avantalab-vendas-mobile-auth';
const keys = {
  CHAVE_MANTER_CONECTADO_ATE: 'lembrar',
  CHAVE_SESSAO_TEMPORARIA: 'temporaria',
  CHAVE_OAUTH_TEMPORARIO_ATE: 'oauth-ate',
  CHAVE_LOGIN_SOCIAL_PENDENTE_MOBILE: 'oauth-pendente',
  CHAVE_ORIGEM_ACESSO_MOBILE: 'origem',
};

function trecho(inicio, fim) {
  const i = source.indexOf(inicio);
  const j = source.indexOf(fim, i);
  assert.ok(i >= 0 && j > i);
  return source.slice(i, j);
}

function storage(entries) {
  const data = new Map(Object.entries(entries));
  return { getItem: key => data.get(key) ?? null, removeItem: key => data.delete(key) };
}

function ambiente({ origem = 'gestao', nativo = false, ponte, signOut } = {}) {
  const chamadas = [];
  const localStorage = storage({ [token]: 'antigo', [verifier]: 'pkce', [vendas]: 'preservado', lembrar: '1', temporaria: '1', 'oauth-ate': '1' });
  const sessionStorage = storage({ temporaria: '1', 'oauth-pendente': 'apple', origem });
  const state = { pronto: true, cargaPerfilGeracao: 4, financeiroCache: { anterior: true } };
  let emitir;
  function conferirLimpeza() {
    for (const chave of [token, verifier, 'lembrar', 'temporaria', 'oauth-ate']) assert.equal(localStorage.getItem(chave), null, chave);
    for (const chave of ['temporaria', 'oauth-pendente']) assert.equal(sessionStorage.getItem(chave), null, chave);
    assert.equal(localStorage.getItem(vendas), 'preservado');
    assert.equal(sessionStorage.getItem('origem'), origem);
  }
  const ctx = vm.createContext({
    state, URL, localStorage, sessionStorage, ...keys,
    config: { supabaseUrl: 'https://gestao.supabase.co' },
    console: { warn: () => chamadas.push('aviso') },
    CustomEvent: class { constructor(type) { this.type = type; } },
    window: {
      location: { replace: destino => { conferirLimpeza(); chamadas.push(destino); } },
      Capacitor: nativo && { Plugins: { NativeStartup: ponte ? {
        returnToLocalLoginAfterLogout(...args) {
          conferirLimpeza();
          chamadas.push(['NativeStartup', 'returnToLocalLoginAfterLogout', args]);
          return ponte();
        },
      } : { returnToLocalLogin() { assert.fail('método reservado para o cadastro'); } } } },
      dispatchEvent: evento => chamadas.push(evento.type),
      setTimeout: fn => setTimeout(fn, 5),
      clearTimeout,
    },
    recuperacaoSessaoMobilePromise: null,
    ehLojaNativaMobile: () => nativo,
    renovarSessaoPersistenteMobile() { chamadas.push('renovou'); },
    db: { auth: {
      onAuthStateChange: callback => { emitir = callback; },
      signOut: async opcoes => {
        chamadas.push(opcoes.scope);
        if (signOut) return signOut(emitir);
        emitir('SIGNED_OUT', null);
        return { error: null };
      },
    } },
  });
  for (const [inicio, fim] of [
    ['  function limparLoginSocialPendenteMobile()', '  var loginSocialPendenteInicialMobile'],
    ['  function limparPreferenciaSessaoMobile()', '  function registrarPreferenciaSessaoMobile'],
    ['  var logoutManualEmCursoMobile = false;', '  function permitirRetornoOAuthTemporarioMobile'],
    ['  function promessaMobileComPrazo(', '  function registrarAtividadeGestaoMobile'],
    ['  function limparSessaoLocalMobile()', '  function abrirLoginAposFalhaSessaoMobile'],
    ['  function destinoLogoutMobile()', '  async function confirmarModuloVendasMobileNoPerfil'],
    ['  function invalidarCacheFinanceiroMobile()', '  function financeiroCacheVigenteMobile'],
    ['  async function sair()', '  function executarAcaoRodapeMenuMobile'],
  ]) vm.runInContext(trecho(inicio, fim), ctx);
  return { ctx, state, chamadas, emitir, conferirLimpeza };
}

test('evento do Supabase e dois toques não antecipam nem duplicam o retorno ao login', async () => {
  const a = ambiente();
  await Promise.all([a.ctx.sair(), a.ctx.sair()]);
  assert.deepEqual(a.chamadas, ['local', '/mobile?entrar=1']);
  assert.equal(a.state.cargaPerfilGeracao, 5);
  assert.deepEqual(Object.keys(a.state.financeiroCache), []);
});

test('erro devolvido pelo SDK ou rejeição de rede não deixam o token anterior', async () => {
  for (const signOut of [
    () => ({ error: new Error('revogação rejeitada') }),
    () => { throw new Error('rede indisponível'); },
  ]) {
    const a = ambiente({ signOut });
    await a.ctx.sair();
    assert.deepEqual(a.chamadas, ['local', 'aviso', '/mobile?entrar=1']);
  }
});

test('prazo esgotado libera o logout; eventos tardios do SDK não renovam ou redirecionam', async () => {
  let concluir;
  const a = ambiente({ signOut: () => new Promise(resolve => { concluir = resolve; }) });
  await a.ctx.sair();
  a.emitir('TOKEN_REFRESHED', { access_token: 'atrasado' });
  a.emitir('SIGNED_OUT', null);
  concluir({ error: null });
  assert.deepEqual(a.chamadas, ['local', 'aviso', '/mobile?entrar=1']);
});

test('uma sessão ausente não é um erro de saída', async () => {
  const a = ambiente({ signOut: () => ({ error: { name: 'AuthSessionMissingError' } }) });
  await a.ctx.sair();
  assert.deepEqual(a.chamadas, ['local', '/mobile?entrar=1']);
});

test('app com ponte nova abre o formulário local depois da limpeza, sem recarregar a web', async () => {
  const a = ambiente({ nativo: true, ponte: async () => {} });
  await a.ctx.sair();
  assert.deepEqual(a.chamadas, ['avantalab:close-native-modules', 'local', ['NativeStartup', 'returnToLocalLoginAfterLogout', []]]);
});

test('se a ponte recusar o retorno local, o login continua no próprio WebView', async () => {
  const a = ambiente({ nativo: true, ponte: async () => { throw new Error('UNIMPLEMENTED'); } });
  await a.ctx.sair();
  assert.deepEqual(a.chamadas, ['avantalab:close-native-modules', 'local', ['NativeStartup', 'returnToLocalLoginAfterLogout', []], '/mobile?entrar=1']);
});

test('app antigo com plugin, mas sem método de logout, volta ao login sem esperar a ponte', async () => {
  const a = ambiente({ nativo: true });
  await a.ctx.sair();
  assert.deepEqual(a.chamadas, ['avantalab:close-native-modules', 'local', '/mobile?entrar=1']);
});

test('reabrir a Gestão depois do logout com erro exibe login, sem restaurar o perfil anterior', async () => {
  const a = ambiente({ nativo: true, signOut: () => ({ error: new Error('rede indisponível') }) });
  await a.ctx.sair();
  const state = { pronto: false, carregando: true, autenticado: false, telaAcesso: 'login' };
  const telas = [];
  const recarregada = vm.createContext({
    state,
    window: {},
    ehLojaNativaMobile: () => true,
    deveEncerrarSessaoSalvaMobile: () => false,
    promessaMobileComPrazo: async promise => promise,
    db: { auth: { async getSession() {
      const anterior = a.ctx.localStorage.getItem(token);
      return { data: { session: anterior ? { user: { id: 'antigo' } } : null } };
    } } },
    atualizarProgressoAcessoMobile() {},
    loginSocialMobileEmAndamento: () => Boolean(a.ctx.sessionStorage.getItem('oauth-pendente')),
    registrarDiagnosticoAcessoMobile(...args) { assert.fail('restauração indevida: ' + args[0]); },
    render: () => telas.push([state.telaAcesso, state.carregando, state.autenticado]),
  });
  const restauracao = trecho(
    '    if (ehLojaNativaMobile() && state.oauthRetornoProcessado) return;',
    '  function garantirRenderDepoisDaHidratacao()',
  );
  await vm.runInContext('(async function () { var revisaoInicializacao = 0, etapaAcessoMobile;\n' + restauracao + ')()', recarregada);
  assert.deepEqual(telas, [['login', false, false]]);
});

test('acesso iniciado no AvantaVendas mantém seu destino anterior e não aciona a ponte da Gestão', async () => {
  const a = ambiente({ origem: 'vendas', nativo: true, ponte: async () => { assert.fail('ponte indevida'); } });
  await a.ctx.sair();
  assert.deepEqual(a.chamadas, ['avantalab:close-native-modules', 'local', '/avantavendas?entrar=1']);
});
