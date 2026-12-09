import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saldaoRoutes, isSaldaoRoute, pwaOrigin } from './management-routing.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
test('encaminhamento é explícito e mantém URLs instaladas e links existentes', () => {
  const rules = saldaoRoutes();
  assert.deepEqual(rules.map(rule => rule.source), [
    '/ofertas/saldao-aline', '/ofertas/saldao-aline/manifest.webmanifest', '/ofertas/saldao-aline/sw.js',
    '/ofertas/saldao-aline/imagem', '/ofertas/saldao-aline/informacoes/:documento',
    '/api/ofertas/saldao-aline', '/api/ofertas/saldao-aline/pix', '/saldao-assets/_next/:path*',
    '/ofertas/aline-192.png', '/ofertas/aline-512.png', '/ofertas/aline-logo.png',
    '/ofertas/ofertas-saldao-aline-compartilhar-v1.jpg',
  ]);
  assert.ok(rules.every(rule => rule.destination === pwaOrigin + rule.source));
  for (const url of ['http://pwa.test', 'https://user:pass@pwa.test', pwaOrigin + '/path', pwaOrigin + '?a=b', pwaOrigin + '#fragment']) {
    assert.throws(() => saldaoRoutes(url));
  }
});

test('somente rotas próprias saem da compilação da Gestão; webhooks e administração permanecem', () => {
  for (const path of ['app/ofertas/saldao-aline/page.tsx', 'app/ofertas/saldao-aline/imagem/route.tsx',
    'app/ofertas/saldao-aline/informacoes/[documento]/page.tsx', 'app/api/ofertas/saldao-aline/route.ts',
    'app/api/ofertas/saldao-aline/pix/route.ts']) assert.equal(isSaldaoRoute(path), true, path);
  for (const path of ['app/api/ofertas/pix/asaas/webhook/route.ts', 'app/api/ofertas/pix/asaas/webhook-cartao/route.ts',
    'app/api/modulos/marketplaces/conexoes/route.ts', 'app/ofertas/saldao-aline/Catalog.tsx',
    'app/ofertas/outra-loja/page.tsx', 'app/ofertas/saldao-aline/cartao-teste/route.ts',
    'app/ofertas/saldao-aline/layout.tsx']) assert.equal(isSaldaoRoute(path), false, path);
});

test('catálogo, metadados e imagem executam no pacote sem proxy para APIs da Gestão', () => {
  const catalog = read('app/api/ofertas/saldao-aline/route.ts');
  const page = read('app/ofertas/saldao-aline/page.tsx');
  const image = read('app/ofertas/saldao-aline/imagem/route.ts');
  assert.match(catalog, /@\/app\/modules\/ofertas\/catalogo-publico/);
  assert.match(catalog, /return catalogoOficial\(request\)/);
  assert.match(page, /metadadosDoSaldao\(\(await searchParams\).oferta, readPublicOffers\)/);
  assert.match(image, /@\/app\/modules\/ofertas\/imagem-publica/);
  for (const source of [catalog, page, image]) assert.doesNotMatch(source, /responderSaldao|handler\.mjs|fetch\(/);
});
