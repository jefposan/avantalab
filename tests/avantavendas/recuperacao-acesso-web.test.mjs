import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const origem = readFileSync(new URL('../../app/avantavendas/recuperacao-acesso.ts', import.meta.url), 'utf8');
const script = origem.slice(origem.indexOf('`') + 1, origem.lastIndexOf('`'));
function montar({ online = false, nativo = false } = {}) {
  const eventos = {}, eventosDoc = {};
  const componentes = Object.fromEntries(['h1', 'p', 'small', 'span'].map(chave => [chave, { textContent: '', hidden: false }]));
  let timeout, clique, recargas = 0, exibicoes = 0;
  const botao = { disabled: false, querySelector: (s) => componentes[s], focus() {}, addEventListener: (_, handler) => { clique = handler; } };
  const card = { querySelector: (s) => componentes[s] };
  const app = { replaceChildren() { exibicoes++; botao.disabled = false; }, querySelector: () => botao };
  const window = { Capacitor: { isNativePlatform: () => nativo }, addEventListener: (name, fn) => { eventos[name] = fn; }, setTimeout: (fn) => { timeout = fn; }, location: { reload: () => { recargas++; } } };
  const document = {
    visibilityState: 'visible',
    addEventListener: (name, fn) => { eventosDoc[name] = fn; },
    getElementById: (id) => id === 'app' ? app : { content: { cloneNode: () => ({}) } },
    querySelector: (s) => s.includes('tentar') ? botao : s.includes('recuperacao') ? card : exibicoes ? null : {},
  };
  const navigator = { onLine: online };
  vm.runInNewContext(script, { window, document, navigator });
  return { window, document, navigator, componentes, eventos, eventosDoc, timeout, clicar: () => clique(), recargas: () => recargas, exibicoes: () => exibicoes };
}

test('offline mostra orientação, não recarrega no clique e retoma uma vez quando volta a rede', () => {
  const f = montar();
  f.timeout();
  assert.equal(f.componentes.h1.textContent, 'Sem conexão');
  f.clicar();
  assert.equal(f.recargas(), 0);
  f.navigator.onLine = true;
  f.eventos.online();
  f.eventos.online();
  assert.equal(f.recargas(), 1);
});

test('erro com rede disponível aguarda clique, sem descaracterizar como offline', () => {
  const f = montar({ online: true });
  f.timeout();
  assert.equal(f.componentes.h1.textContent, 'Não foi possível conectar');
  f.eventos.online();
  assert.equal(f.recargas(), 0);
  f.clicar();
  assert.equal(f.recargas(), 1);
});

test('se a rede volta com a aba oculta, retoma somente ao torná-la visível', () => {
  const f = montar();
  let tentativas = 0;
  f.window.__vendasMostrarRecuperacaoWeb(() => { tentativas++; });
  f.document.visibilityState = 'hidden';
  f.navigator.onLine = true;
  f.eventos.online();
  assert.equal(tentativas, 0);
  f.document.visibilityState = 'visible';
  f.eventosDoc.visibilitychange();
  assert.equal(tentativas, 1);
});

test('vigia inicial não intervém depois do bootstrap nem em ambiente nativo', () => {
  const iniciado = montar();
  iniciado.window.__AVANTAVENDAS_BOOTSTRAP_INICIADO__ = true;
  iniciado.timeout();
  assert.equal(iniciado.exibicoes(), 0);
  const appNativo = montar({ nativo: true });
  appNativo.timeout();
  assert.equal(appNativo.exibicoes(), 0);
});
