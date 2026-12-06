import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ler = (path) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const versao = ler('app/lib/version.ts').match(/APP_VERSION = '([^']+)'/)[1];
const caminhoLogo = '/images/avantalab-positivo-com-slogan-20261110.webp';
const pagina = ler('app/mobile/page.tsx');
const aplicativo = ler('public/mobile-app.js');
const registroAnterior = 'avantalab-mobile-v301-marca-20261110';
const novaUrl = caminhoLogo + '?v=' + encodeURIComponent(versao);

test('preparação inicial, login e preparação após login usam a mesma URL versionada', () => {
  const declaracao = pagina.match(/const mobileAccessLogo = [^\n]+;/)?.[0];
  assert.ok(declaracao);
  assert.match(pagina, /data-app-version=\{APP_VERSION\}/);
  assert.match(pagina, /src=\{mobileAccessLogo\}\s+alt="AvantaLab — Do zero ao operacional"\s+className="gestao-access-brand/);
  const logoInicial = vm.runInNewContext(declaracao + '\nmobileAccessLogo', { mobileAssetVersion: versao });
  const comeco = aplicativo.indexOf('function cenaAcessoGestaoMobile(');
  const fim = aplicativo.indexOf('function rolarPaginaParaCampoCadastroNoNavegador(', comeco);
  assert.ok(comeco >= 0 && fim > comeco);
  const declaracaoMobile = aplicativo.match(/var MOBILE_ACCESS_LOGO = [^\n]+;/)?.[0];
  assert.ok(declaracaoMobile);
  const renderizar = vm.runInNewContext(declaracaoMobile + '\n' + aplicativo.slice(comeco, fim) + '\ncenaAcessoGestaoMobile', { APP_VERSION: versao });
  assert.equal(logoInicial, novaUrl);
  assert.ok(renderizar('<form>Login</form>').includes('src="' + novaUrl + '"'));
  assert.ok(renderizar('<h1>Preparando acesso</h1>').includes('src="' + novaUrl + '"'));
  assert.match(aplicativo, /function telaCarregandoMobile\(\)\s*\{[\s\S]*?cenaAcessoGestaoMobile\([\s\S]*?Preparando acesso/);
  assert.match(aplicativo, /function telaLogin\(\)\s*\{[\s\S]*?cenaAcessoGestaoMobile\([\s\S]*?<form class="gestao-login-form"/);
  assert.match(aplicativo, /register\('\/mobile-sw\.js\?v=' \+ encodeURIComponent\(APP_VERSION\)/);
});

test('aviso de conexão no início também usa a marca já inicializada', () => {
  const contexto = {
    root: {
      getAttribute: name => name === 'data-app-version' ? versao : '',
      setAttribute: () => {},
      innerHTML: '',
    },
  };
  vm.runInNewContext(aplicativo, {
    document: { getElementById: () => contexto.root },
    window: { location: { pathname: '/mobile', search: '' }, matchMedia: () => ({ matches: true }) },
    URLSearchParams,
  });
  assert.match(contexto.root.innerHTML, /Conexao necessaria/);
  assert.ok(contexto.root.innerHTML.includes('src="' + novaUrl + '"'));
});

test('service worker aquece a URL exata e remove só o cache antigo da Gestão', async () => {
  const cachesDistintos = ['sald', 'avanta-vendas-shell'];
  const cacheEsperado = 'avantalab-mobile-v302';
  assert.ok(aplicativo.includes("key !== '" + cacheEsperado + "'"));
  const listeners = new Map();
  const removidos = [];
  const armazenados = [];
  let abriu;
  const location = new URL('https://app.avantalab.com.br/mobile-sw.js?v=' + encodeURIComponent(versao));
  vm.runInNewContext(ler('public/mobile-sw.js'), {
    URL,
    self: {
      location,
      addEventListener: (evento, fn) => listeners.set(evento, fn),
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() },
    },
    caches: {
      open: async (cache) => {
        abriu = cache;
        return { addAll: async (urls) => armazenados.push(...urls) };
      },
      keys: async () => [registroAnterior, cacheEsperado, ...cachesDistintos],
      delete: async (chave) => removidos.push(chave),
    },
  });
  const rodar = (nome) => new Promise((resolve, reject) => {
    listeners.get(nome)({ waitUntil: promise => promise.then(resolve, reject) });
  });
  await rodar('install');
  await rodar('activate');
  assert.equal(abriu, cacheEsperado);
  assert.ok(armazenados.includes(novaUrl));
  assert.ok(!armazenados.includes(caminhoLogo));
  assert.deepEqual(removidos, [registroAnterior]);
});
