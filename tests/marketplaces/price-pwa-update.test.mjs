import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function browser({ version = '3.4.0.50', url = 'https://avantalab.com.br/marketplaces/consulta', busy = false, online = true } = {}) {
  let canReload = !busy;
  let now = 120_000;
  const navigations = [];
  const requests = [];
  const registrations = [];
  let refreshes = 0;
  let interval;
  const window = Object.assign(new EventTarget(), {
    setInterval(fn) { interval = fn; return 1; },
    clearInterval() { interval = undefined; },
  });
  const serviceWorker = Object.assign(new EventTarget(), {
    async register(...args) {
      registrations.push(args);
      return { async update() { refreshes++; } };
    },
  });
  const navigator = { serviceWorker, onLine: online };
  const document = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const exports = {};
  const source = readFileSync('app/marketplaces/consulta/pwa-update.ts', 'utf8');
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, window, navigator, document, URL, AbortController,
    Date: { now: () => now },
    location: { href: url, replace: url => navigations.push(new URL(url)) },
    async fetch(path, options) {
      requests.push({ path, options });
      return new Response(null, { headers: { 'X-Avanta-Precos-Version': version } });
    },
  });
  const update = exports.startPricePwaUpdate('3.4.0.50', () => canReload);
  return {
    update, window, navigator, registrations, navigations, requests,
    release() { canReload = true; update.reloadWhenIdle(); },
    tick(serverVersion, elapsed = 60_000) { version = serverVersion; now += elapsed; interval?.(); },
    refreshes: () => refreshes,
  };
}

const settle = () => new Promise(setImmediate);

test('PWA consulta a versão na rede e espera a operação terminar antes de navegar uma vez', async () => {
  const h = browser({ busy: true });
  await settle();
  assert.equal(h.registrations[0][1].updateViaCache, 'none');
  assert.equal(h.requests[0].options.method, 'HEAD');
  assert.equal(h.requests[0].options.cache, 'no-store');
  assert.equal(h.navigations.length, 0);
  h.tick('3.4.0.51');
  await settle();
  assert.equal(h.refreshes(), 1);
  assert.equal(h.navigations.length, 0);
  h.release();
  h.release();
  assert.equal(h.navigations[0].searchParams.get('atualizacao'), '3.4.0.51:180000');
  assert.equal(h.navigations.length, 1);
  h.update.dispose();
  h.window.dispatchEvent(new Event('focus'));
  assert.equal(h.requests.length, 2);
});

test('voltar à rede verifica a versão e tentativa recente impede ciclo com tela antiga', async () => {
  const h = browser({ version: '3.4.0.51', online: false, url: 'https://avantalab.com.br/marketplaces/consulta?atualizacao=3.4.0.51%3A119000' });
  await settle();
  assert.equal(h.requests.length, 0);
  h.navigator.onLine = true;
  h.window.dispatchEvent(new Event('online'));
  await settle();
  assert.equal(h.requests.length, 1);
  assert.equal(h.navigations.length, 0);
  h.tick('3.4.0.51');
  await settle();
  assert.equal(h.navigations.length, 1);
  h.update.dispose();
});

test('worker só guarda HTML da tela inicial e usa esse HTML quando a rede falha', async () => {
  const route = {};
  const code = readFileSync('app/marketplaces/consulta/sw.js/route.ts', 'utf8');
  runInNewContext(ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, {
    exports: route, Response, require: () => ({ APP_VERSION: '3.4.0.51' }),
  });
  const script = await route.GET();
  assert.equal(script.headers.get('X-Avanta-Precos-Version'), '3.4.0.51');
  const handlers = new Map();
  const stored = new Map();
  const requests = [];
  let offline = false;
  runInNewContext(await script.text(), {
    self: { location: { origin: 'https://avantalab.com.br' }, addEventListener: (event, fn) => handlers.set(event, fn) },
    caches: { open: async () => ({ put: (key, value) => stored.set(key, value), match: key => stored.get(key) }) },
    fetch: async request => {
      requests.push(request);
      if (offline) throw Error('offline');
      return new Response('<html>nova versão</html>', { headers: { 'content-type': 'text/html' } });
    },
    Request: class { constructor(request, options) { Object.assign(this, request, options); } },
    Response, URL,
  });
  async function request(path, mode) {
    let response;
    const queued = [];
    handlers.get('fetch')({
      request: { method: 'GET', mode, url: 'https://avantalab.com.br' + path },
      respondWith: promise => { response = promise; },
      waitUntil: promise => queued.push(promise),
    });
    const result = await response;
    await Promise.all(queued);
    return result;
  }
  assert.equal(await request('/marketplaces/consulta?_rsc=1', 'cors'), undefined);
  assert.equal(await request('/marketplaces/consulta/manifest.webmanifest', 'cors'), undefined);
  assert.equal((await request('/marketplaces/consulta?atualizacao=1', 'navigate')).status, 200);
  assert.equal(requests[0].cache, 'no-store');
  offline = true;
  assert.equal(await (await request('/marketplaces/consulta', 'navigate')).text(), '<html>nova versão</html>');
});
