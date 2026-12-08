import { test } from 'node:test';
import assert from 'node:assert/strict';
import { responderSaldao } from './handler.mjs';

test('catálogo mantém ofertas e descarta sinalizadores de checkout', async () => {
  const resposta = await responderSaldao(new Request('https://pwa.test/api/ofertas/saldao-aline'), async (url, opcoes) => {
    assert.equal(url.href, 'https://avantalab.com.br/api/ofertas/saldao-aline');
    assert.equal(opcoes.redirect, 'error');
    return Response.json({ updatedAt: 'agora', offers: [{id:'oferta'}], pixAtivo: true, pagamentoOficial: true });
  });
  assert.deepEqual(await resposta.json(), { updatedAt: 'agora', offers: [{id:'oferta'}] });
  assert.equal(resposta.headers.get('cache-control'), 'no-store');
});

test('pacote não encaminha pagamentos, Ajustes, nem rotas da Gestão', async () => {
  for (const rota of ['/api/ofertas/saldao-aline/pix','/api/ofertas/pix/asaas/webhook','/gestao']) {
    const resposta = await responderSaldao(new Request('https://pwa.test' + rota + '?oferta=produto'), () => assert.fail());
    assert.equal(resposta.status, 404);
  }
  const resposta = await responderSaldao(new Request('https://pwa.test/api/ofertas/saldao-aline/pix', {method:'POST'}), () => assert.fail());
  assert.equal(resposta.status, 405);
});

test('a arte mantém o link da oferta e descarta cookies da Gestão', async () => {
  const rota = '/ofertas/saldao-aline/imagem';
  const resposta = await responderSaldao(new Request('https://pwa.test' + rota + '?oferta=produto'), async url => {
    assert.equal(url.pathname, rota);
    assert.equal(url.searchParams.get('oferta'), 'produto');
    return new Response('arte', {headers:{'Content-Type':'image/png','Set-Cookie':'oculto'}});
  });
  assert.equal(await resposta.text(), 'arte');
  assert.equal(resposta.headers.get('Content-Type'), 'image/png');
  assert.equal(resposta.headers.has('Set-Cookie'), false);
});
