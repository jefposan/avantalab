import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const ler = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const mobile = ler('public/mobile-app.js');
const vendas = ler('app/avantavendas/sistema/app.js');
const react = ler('app/components/AuthCard.tsx');
const css = ler('app/components/CadastroSocial.css');
const assets = { apple: '/images/apple-logo-white.svg', google: '/images/google-logo.svg' };
const order = source => [...source.matchAll(/data-provedor="(apple|google)"/g)].map(match => match[1]);
const bloco = (source, start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start) + start.length));

function conferirProvedores(markup, acao = 'Cadastrar com', reactStyle = false) {
  assert.deepEqual(order(markup), ['apple', 'google']);
  for (const [name, file] of Object.entries(assets)) {
    const label = name === 'apple' ? 'Apple' : 'Google';
    const part = markup.match(new RegExp('<button[^>]*data-provedor="' + name + '"[\\s\\S]*?<\\/button>'))?.[0];
    assert.ok(part);
    assert.ok(part.includes('type="button"'));
    const aria = reactStyle ? 'aria-label={`${acao} ' + label + '`}' : 'aria-label="' + acao + ' ' + label + '"';
    assert.ok(part.includes(aria));
    assert.ok(part.includes(file));
    assert.match(part, new RegExp('>\\s*' + label + '\\s*<\\/span>'));
    if (reactStyle) assert.ok(part.includes('onClick={handle' + label + 'Login}'));
  }
}

test('Gestão React: mesma fileira no login e cadastro, preserva ações, bloqueio e SMS', () => {
  const row = bloco(react, 'function BotoesSociaisAcesso(', 'function IconeVendas(');
  conferirProvedores(row, 'Cadastrar com', true);
  assert.match(row, /modo === 'cadastro' \? 'Cadastrar com' : 'Entrar com'/);
  assert.equal([...row.matchAll(/disabled=\{authLoading\}/g)].length, 2);
  assert.match(react, /<BotoesSociaisAcesso modo="login" authLoading=\{authLoading\}/);
  assert.match(react, /!smsCadastroEnviado && \(\s*<BotoesSociaisAcesso modo="cadastro" authLoading=\{authLoading\}/);
});

test('Gestão mobile: login e cadastro usam a mesma fileira e preservam ações e SMS', () => {
  const source = bloco(mobile, 'function botoesSociaisAcessoHtml(', 'function telaSenha()');
  const state = { cadastroTipoPerfil:'empresa', cadastro:{}, smsCadastroEnviado:false, loginAcao:'', carregando:false };
  const empty = () => '';
  const context = vm.createContext({
    state, escapeHtml: value => value, iconeVisibilidadeSenhaMobile: empty,
    normalizarTipoPerfil: value => value, seletorTipoPerfilHtml: empty, inputHtml: empty,
    opcoesDdiHtml: empty, formatarTelefoneCadastroMobile: empty, senhaInputHtml: empty, alertaHtml: empty,
  });
  vm.runInContext(source, context);
  const login = context.telaLoginCampos();
  conferirProvedores(login, 'Entrar com');
  assert.match(login, /id="entrar"[^>]*>[\s\S]*id="entrar-apple"[\s\S]*id="entrar-google"/);
  assert.match(login, /id="manter-conectado"/);
  assert.match(login, /id="esqueci-senha"/);
  for (const [provider, callback] of [['apple', 'entrarApple'], ['google', 'entrarGoogle']]) {
    assert.ok(mobile.includes("bind('entrar-" + provider + "', " + callback + ")"));
    assert.ok(mobile.includes("bind('cadastro-" + provider + "', " + callback + ")"));
  }
  const signup = context.telaCadastro();
  conferirProvedores(signup);
  assert.match(signup, /id="cadastro-termos-link"/);
  assert.match(signup, /id="cadastro-submi/);
  state.smsCadastroEnviado = true;
  const code = context.telaCadastro();
  assert.doesNotMatch(code, /avanta-cadastro-social/);
  assert.match(code, /id="cadastro-codigo"/);
  state.loginAcao = 'apple';
  state.carregando = true;
  const loading = context.botoesSociaisAcessoHtml(false);
  assert.match(loading, /data-provedor="apple"[^>]* disabled>[\s\S]*Conectando\.\.\.<\/span>/);
  assert.match(loading, /data-provedor="google"[^>]* disabled>/);
});

test('AvantaVendas: mesma fileira no login e no cadastro, callbacks e bloqueio por SMS preservados', () => {
  const source = bloco(vendas, 'function adicionarBotoesGoogle() {', 'function abrirRecuperacaoSenha()');
  let markup = '';
  const footer = { insertAdjacentHTML(where, html) { assert.equal(where, 'beforebegin'); markup += html; } };
  const controles = [{ disabled: false }, { disabled: false }];
  const classes = new Set();
  const form = {
    querySelector: selector => selector === '.login-register' ? footer : markup ? {} : null,
    classList: classes, querySelectorAll: () => controles,
  };
  const context = vm.createContext({ app: { querySelector: () => form }, modoLogin:'cadastro', cadastroEtapa:'form', loginSocialPendente:'' });
  vm.runInContext(source, context);
  context.adicionarBotoesGoogle();
  conferirProvedores(markup);
  assert.match(markup, /onclick="entrarComApple\(\)"/);
  assert.match(markup, /onclick="entrarComGoogle\(\)"/);
  context.adicionarBotoesGoogle(); // sem duplicar ação ao renderizar novamente
  assert.deepEqual(order(markup), ['apple', 'google']);
  markup = '';
  context.cadastroEtapa = 'sms';
  context.adicionarBotoesGoogle();
  assert.equal(markup, '');
  context.cadastroEtapa = 'dados';
  context.modoLogin = 'entrar';
  context.adicionarBotoesGoogle();
  conferirProvedores(markup, 'Entrar com');
  assert.match(markup, /onclick="entrarComApple\(\)"/);
  assert.match(markup, /onclick="entrarComGoogle\(\)"/);
  markup = '';
  context.loginSocialPendente = 'google';
  context.adicionarBotoesGoogle();
  assert.match(markup, /data-provedor="google"[\s\S]*Conectando\.\.\.<\/span>/);
  assert.ok(classes.has('google-connecting'));
  assert.ok(controles.every(controle => controle.disabled));
});

test('o botão principal Entrar não perde o azul nem o tamanho ao compactar o acesso social', () => {
  assert.match(react, /type="submit"[^\n]*bg-\[#1687D9\][^\n]*'Entrar'/);
  assert.match(mobile, /id="entrar"[^>]*class="gestao-login-submit"/);
  const mobilePage = ler('app/mobile/page.tsx');
  const regraMobile = mobilePage.match(/\.gestao-login-submit\s*\{([^}]+)\}/)?.[1];
  assert.ok(regraMobile, 'o formulário mobile declara o próprio estilo do Entrar');
  assert.match(regraMobile, /min-height:\s*32px/);
  assert.match(regraMobile, /border-radius:\s*10px/);
  assert.match(regraMobile, /background:\s*#1687d9/i);
  const cssVendas = ler('app/avantavendas/sistema/styles.css');
  assert.match(vendas, /class="primary login-submit" type="submit">Entrar<\/button>/);
  assert.match(cssVendas, /\.login-submit\s*\{\s*min-height:\s*32px/);
  assert.match(cssVendas, /\.login-screen \.login-submit\s*\{[^}]*background:\s*#1687d9/i);
});

test('a fileira usa alvos de 44px, foco visível e a mesma escala para os dois provedores', () => {
  assert.match(css, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /min-height: 32px/);
  assert.match(css, /:focus-visible/);
  assert.match(ler('app/layout.tsx'), /import "\.\/components\/CadastroSocial\.css"/);
  for (const file of Object.values(assets)) assert.match(ler('public' + file), /<svg/);
});

test('URLs de cadastro abrem o formulário; somente o app pode retornar ao login embarcado', async () => {
  const vendasMode = vendas.match(/^let modoLogin = .+;/m)[0];
  for (const [search, expected] of [['?cadastro=1&cadastro_app=1', 'cadastro'], ['', 'entrar']]) {
    assert.equal(vm.runInNewContext(vendasMode + '\nmodoLogin', { URLSearchParams, window: { location: { search } } }), expected);
  }
  assert.match(mobile, /parametrosLanding\.get\('cadastro'\) === '1'/);
  const vendasReturn = bloco(vendas, 'function voltarParaLogin() {', 'function exibirLoginWebVendas()');
  const mobileReturn = bloco(mobile, "    bind('voltar-login-cadastro',", "    bind('cadastro-submit',");
  const awaitBridge = () => new Promise(resolve => setImmediate(resolve));
  for (const [source, fallback] of [[vendasReturn, 'exibirLoginWebVendas'], [mobileReturn, 'voltarLoginCadastroWeb']]) {
    for (const [native, fail] of [[false, false], [true, false], [true, true]]) {
      const calls = [];
      const window = { location: { search: '?cadastro=1&cadastro_app=1' }, Capacitor: {
        isNativePlatform: () => native,
        async nativePromise(plugin, action) { calls.push([plugin, action]); if (fail) throw new Error('Sem ponte'); },
      } };
      const ctx = { URLSearchParams, window, [fallback]: () => calls.push('web'), bind: (_name, fn) => fn() };
      vm.runInNewContext(source + (fallback === 'exibirLoginWebVendas' ? '\nvoltarParaLogin();' : ''), ctx);
      await awaitBridge();
      const expected = native ? [['NativeStartup', 'returnToLocalLogin']] : [];
      if (!native || fail) expected.push('web');
      assert.deepEqual(calls, expected);
    }
  }
});
