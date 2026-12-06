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

function conferirCadastro(markup, reactStyle = false) {
  assert.deepEqual(order(markup), ['apple', 'google']);
  for (const [name, file] of Object.entries(assets)) {
    const label = name === 'apple' ? 'Apple' : 'Google';
    const part = markup.match(new RegExp('<button[^>]*data-provedor="' + name + '"[\\s\\S]*?<\\/button>'))?.[0];
    assert.ok(part);
    assert.ok(part.includes('type="button"'));
    assert.ok(part.includes('aria-label="Cadastrar com ' + label + '"'));
    assert.ok(part.includes(file));
    assert.match(part, new RegExp('>\\s*' + label + '\\s*<\\/span>'));
    if (reactStyle) assert.ok(part.includes('onClick={handle' + label + 'Login}'));
  }
}

test('Gestão React: só o cadastro muda e não oferece login social durante o SMS', () => {
  const cadastro = react.slice(react.indexOf('<div className="avanta-cadastro-social">') - 55);
  assert.match(cadastro, /!smsCadastroEnviado && \(/);
  conferirCadastro(cadastro, true);
  assert.match(cadastro, /disabled=\{authLoading\}/);
});

test('Gestão mobile: CPF/empresa, termos e SMS não dependem da fileira social', () => {
  const source = bloco(mobile, 'function telaCadastro() {', 'function telaSenha()');
  const state = { cadastroTipoPerfil:'empresa', cadastro:{}, smsCadastroEnviado:false };
  const empty = () => '';
  const context = vm.createContext({
    state, normalizarTipoPerfil: value => value, seletorTipoPerfilHtml: empty, inputHtml: empty,
    opcoesDdiHtml: empty, formatarTelefoneCadastroMobile: empty, senhaInputHtml: empty, alertaHtml: empty,
  });
  vm.runInContext(source, context);
  const signup = context.telaCadastro();
  conferirCadastro(signup);
  assert.match(signup, /id="cadastro-termos-link"/);
  assert.match(signup, /id="cadastro-submi/);
  state.smsCadastroEnviado = true;
  const code = context.telaCadastro();
  assert.doesNotMatch(code, /avanta-cadastro-social/);
  assert.match(code, /id="cadastro-codigo"/);
  assert.match(mobile, /bind\('cadastro-apple', entrarApple\)/);
  assert.match(mobile, /bind\('cadastro-google', entrarGoogle\)/);
});

test('AvantaVendas: cadastro usa os callbacks de sempre e login/SMS são preservados', () => {
  const source = bloco(vendas, 'function adicionarBotoesGoogle() {', 'function abrirRecuperacaoSenha()');
  let markup = '';
  const footer = { insertAdjacentHTML(where, html) { assert.equal(where, 'beforebegin'); markup += html; } };
  const form = { querySelector: selector => selector === '.login-register' ? footer : markup ? {} : null };
  const context = vm.createContext({ app: { querySelector: () => form }, modoLogin:'cadastro', cadastroEtapa:'form', loginSocialPendente:'' });
  vm.runInContext(source, context);
  context.adicionarBotoesGoogle();
  conferirCadastro(markup);
  assert.match(markup, /onclick="entrarComApple\(\)"/);
  assert.match(markup, /onclick="entrarComGoogle\(\)"/);
  context.adicionarBotoesGoogle(); // sem duplicar ação ao renderizar novamente
  assert.deepEqual(order(markup), ['apple', 'google']);
  markup = '';
  context.cadastroEtapa = 'sms';
  context.adicionarBotoesGoogle();
  assert.equal(markup, '');
  context.cadastroEtapa = 'form';
  context.modoLogin = 'login';
  context.adicionarBotoesGoogle();
  assert.doesNotMatch(markup, /avanta-cadastro-social/);
  assert.match(markup, /Continuar com Google[\s\S]*Continuar com Apple/);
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
