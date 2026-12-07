import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const pagina = readFileSync(new URL('../../app/mobile/page.tsx', import.meta.url), 'utf8');
const inicio = pagina.indexOf('window.__avantalabRecuperarAcessoMobile = function ()');
const fim = pagina.indexOf('function telaPreparacaoVisivel()', inicio);
assert.ok(inicio >= 0 && fim > inicio);

function recuperacao(nativo, oauth = false) {
  const timers = [];
  const armazenamento = new Map();
  let recargas = 0;
  const window = {
    __avantaNativeAccessCoordinator: nativo,
    setTimeout: (tarefa, atraso) => timers.push({ tarefa, atraso }),
    location: { reload: () => recargas++ },
  };
  vm.runInNewContext(pagina.slice(inicio, fim), {
    window, chaveRecuperacao: 'recuperacao', progresso: {},
    sessionStorage: { getItem: k => armazenamento.get(k), setItem: (k, v) => armazenamento.set(k, v) },
    document: { getElementById: () => null }, oauthNativoEmAndamento: () => oauth,
  });
  return { window, timers, recargas: () => recargas };
}

test('o app com cobertura nativa não recarrega a página por uma segunda rotina Web', () => {
  const f = recuperacao(true);
  assert.equal(f.window.__avantalabRecuperarAcessoMobile(), false);
  assert.equal(f.timers.length, 0);
  assert.equal(f.recargas(), 0);
});

test('Web e binários antigos mantêm recuperação limitada e não interrompem OAuth', () => {
  const f = recuperacao(false);
  assert.equal(f.window.__avantalabRecuperarAcessoMobile(), true);
  assert.equal(f.window.__avantalabRecuperarAcessoMobile(), false);
  assert.equal(f.timers.length, 1);
  assert.equal(f.timers[0].atraso, 700);
  f.timers[0].tarefa();
  assert.equal(f.recargas(), 1);
  const social = recuperacao(false, true);
  assert.equal(social.window.__avantalabRecuperarAcessoMobile(), false);
  assert.equal(social.timers.length, 0);
});
