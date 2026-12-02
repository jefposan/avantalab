import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acompanharCamposComTeclado } from '../../app/recebimentos/colaborador/teclado.ts';

function simularPagina(t, { visual = true } = {}) {
  const viewport = Object.assign(new EventTarget(), { height: 800, width: 390, offsetTop: 0, scale: 1 });
  const deslocamentos = [];
  const estilos = new Map();
  const atributos = new Set();
  const campoRect = { top: 110, bottom: 158 };
  const campo = { matches: () => true, getBoundingClientRect: () => campoRect };
  const quadros = new Map();
  let ultimoQuadro = 0;
  const janela = Object.assign(new EventTarget(), {
    innerWidth: 390,
    innerHeight: 800,
    visualViewport: visual ? viewport : undefined,
    matchMedia: () => ({ matches: true }),
    scrollBy: ({ top }) => deslocamentos.push(top),
    requestAnimationFrame: (callback) => { quadros.set(++ultimoQuadro, callback); return ultimoQuadro; },
    cancelAnimationFrame: (id) => quadros.delete(id),
  });
  const raiz = Object.assign(new EventTarget(), {
    contains: (el) => el === campo,
    querySelector: (seletor) => seletor === '.topo'
      ? { getBoundingClientRect: () => ({ bottom: 76 }) }
      : { getBoundingClientRect: () => ({ top: janela.innerHeight - 130 }) },
    toggleAttribute: (atributo, presente) => presente ? atributos.add(atributo) : atributos.delete(atributo),
    removeAttribute: (atributo) => atributos.delete(atributo),
    style: {
      setProperty: (chave, valor) => estilos.set(chave, valor),
      removeProperty: (chave) => estilos.delete(chave),
    },
  });
  globalThis.window = janela;
  globalThis.document = { activeElement: null };
  const finalizar = acompanharCamposComTeclado(raiz, '.topo', '.rodape');
  t.after(() => { finalizar(); delete globalThis.window; delete globalThis.document; });
  function processarQuadro() {
    for (const [id, callback] of [...quadros]) { quadros.delete(id); callback(); }
  }
  function emitir(alvo, evento) { alvo.dispatchEvent(new Event(evento)); processarQuadro(); }
  processarQuadro();
  return { janela, viewport, raiz, campo, campoRect, estilos, atributos, deslocamentos, emitir, finalizar };
}

test('o teclado que reduz só a área visual revela o campo e reavalia o deslocamento do iOS', (t) => {
  const p = simularPagina(t);
  document.activeElement = p.campo;
  p.emitir(p.raiz, 'focusin');
  assert.deepEqual(p.deslocamentos, []);

  Object.assign(p.campoRect, { top: 565, bottom: 613 });
  p.viewport.height = 410;
  p.emitir(p.viewport, 'resize');
  assert.equal(p.estilos.get('--espaco-teclado'), '402px');
  assert.equal(p.atributos.has('data-teclado-aberto'), true);
  assert.deepEqual(p.deslocamentos, [215]);

  Object.assign(p.campoRect, { top: 350, bottom: 398 });
  p.viewport.offsetTop = 44;
  p.emitir(p.viewport, 'scroll');
  assert.deepEqual(p.deslocamentos, [215]);
  Object.assign(p.campoRect, { top: 515, bottom: 563 });
  p.emitir(p.viewport, 'scroll');
  assert.deepEqual(p.deslocamentos, [215], 'Não disputar a rolagem manual com o teclado parado');

  Object.assign(p.campoRect, { top: 110, bottom: 158 });
  p.viewport.offsetTop = 122;
  p.emitir(p.viewport, 'scroll');
  assert.deepEqual(p.deslocamentos, [215, -24]);

  document.activeElement = null;
  p.emitir(p.raiz, 'focusout');
  assert.equal(p.atributos.has('data-teclado-aberto'), true, 'Manter a folga até o teclado fechar');
  Object.assign(p.viewport, { height: 800, offsetTop: 0 });
  p.emitir(p.viewport, 'resize');
  assert.equal(p.estilos.has('--espaco-teclado'), false);
  assert.equal(p.atributos.has('data-teclado-aberto'), false);
});

test('o redimensionamento da janela mantém o campo visível mesmo sem VisualViewport', (t) => {
  const p = simularPagina(t, { visual: false });
  document.activeElement = p.campo;
  p.emitir(p.raiz, 'focusin');
  Object.assign(p.campoRect, { top: 320, bottom: 444 });
  p.janela.innerHeight = 400;
  p.emitir(p.janela, 'resize');
  assert.deepEqual(p.deslocamentos, [56]);
  assert.equal(p.estilos.get('--espaco-teclado'), '12px');

  p.finalizar();
  p.janela.innerHeight = 315;
  p.emitir(p.janela, 'resize');
  assert.deepEqual(p.deslocamentos, [56]);
  assert.equal(p.estilos.has('--espaco-teclado'), false);
  assert.equal(p.atributos.has('data-teclado-aberto'), false);
});

test('a assistência preserva o zoom e campos que não abrem o teclado', (t) => {
  const p = simularPagina(t);
  document.activeElement = p.campo;
  p.campo.matches = () => false;
  p.viewport.height = 370;
  p.emitir(p.raiz, 'focusin');
  assert.equal(p.estilos.has('--espaco-teclado'), false);

  p.campo.matches = () => true;
  p.viewport.scale = 2;
  Object.assign(p.campoRect, { top: 525, bottom: 573 });
  p.emitir(p.viewport, 'resize');
  assert.deepEqual(p.deslocamentos, []);
  assert.equal(p.atributos.has('data-teclado-aberto'), false);
});
