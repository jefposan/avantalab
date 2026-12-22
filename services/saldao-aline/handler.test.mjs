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
    '/api/ofertas/saldao-aline', '/api/ofertas/saldao-aline/pix', '/api/modulos/marketplaces/recebimento-pix', '/saldao-assets/_next/:path*',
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
    'app/api/ofertas/saldao-aline/pix/route.ts', 'app/api/modulos/marketplaces/recebimento-pix/route.ts']) assert.equal(isSaldaoRoute(path), true, path);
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
  assert.match(catalog, /await catalogoOficial\(request\)/);
  assert.match(page, /metadadosDoSaldao\(\(await searchParams\).oferta, readPublicOffers\)/);
  assert.match(image, /@\/app\/modules\/ofertas\/imagem-publica/);
  for (const source of [catalog, page, image]) assert.doesNotMatch(source, /responderSaldao|handler\.mjs|fetch\(/);
});


test('agendador recusa ausência ou erro de autorização antes de abrir banco; desligado retorna 404', async () => {
  const { registerHooks } = await import('node:module');
  const hooks = registerHooks({ resolve(specifier, context, next) {
    if (specifier === '@/app/modules/ofertas/checkout-publico-asaas') {
      return {url: 'data:text/javascript,export function bancoCheckoutPublicoAsaas(){throw new Error("Banco não pode ser chamado neste teste");}', shortCircuit: true};
    }
    if (specifier === '@/app/modules/ofertas/reconciliar-pix-asaas') {
      return {url: 'data:text/javascript,export function reconciliarLoteCartaoOficial(){throw new Error("Pagamento não pode ser chamado");} export const reconciliarLotePixAsaas=reconciliarLoteCartaoOficial;', shortCircuit: true};
    }
    return next(specifier, context);
  }});
  const oldSecret=process.env.CRON_SECRET, oldActive=process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL;
  try {
    const { GET } = await import('./app/api/cron/saldao-pagamentos/route.ts');
    process.env.CRON_SECRET='segredo-ficticio-exclusivo-do-teste';
    process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL='1';
    for (const headers of [{}, {authorization:'Bearer incorreto'}]) {
      assert.equal((await GET(new Request('https://pwa.test/api/cron/saldao-pagamentos',{headers}))).status,401);
    }
    process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL='0';
    assert.equal((await GET(new Request('https://pwa.test/api/cron/saldao-pagamentos', {
      headers:{authorization:'Bearer segredo-ficticio-exclusivo-do-teste'},
    }))).status,404);
    delete process.env.CRON_SECRET;
    assert.equal((await GET(new Request('https://pwa.test/api/cron/saldao-pagamentos'))).status,401);
  } finally {
    if(oldSecret===undefined)delete process.env.CRON_SECRET;else process.env.CRON_SECRET=oldSecret;
    if(oldActive===undefined)delete process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL;else process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL=oldActive;
    hooks.deregister();
  }
});


test('checkout encaminhado aceita somente as duas origens públicas existentes', async () => {
  const ts = await import('typescript');
  const { runInNewContext } = await import('node:vm');
  const exported = {}, origins = [];
  let contaAtiva = false;
  const compiled = ts.transpileModule(read('app/api/ofertas/saldao-aline/pix/route.ts'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS},
  }).outputText;
  runInNewContext(compiled, {exports: exported, URL, Response, process: {env: {}}, require(name) {
    if (name.endsWith('/checkout-publico-asaas')) return {
      iniciarCheckoutPublicoAsaas(request, expectedOrigin) {
        origins.push(expectedOrigin);
        return new Response(null, {status: request.headers.get('origin') === expectedOrigin ? 200 : 403});
      },
      consultarCheckoutPublicoAsaas() { throw new Error('Consulta não prevista'); },
    };
    if (name.endsWith('/pagamento-local')) return {pagamentoLocalAtivo: () => false};
    if (name.endsWith('/conta-comprador-servidor')) return {contaCompradorAtiva: () => contaAtiva};
    if (name.endsWith('/checkout-comprador')) return {
      autorizarCheckoutComprador: () => new Response(null, {status: 401}),
      iniciarPixComprador() { throw new Error('Compra sem sessão'); },
    };
    if (name.endsWith('/fatura-cartao-oficial') || name.endsWith('/cartao-sandbox-local') || name.endsWith('/parcelamento-cartao') || name === 'qrcode') return {};
    throw new Error('Dependência não prevista: ' + name);
  }});
  for (const origin of ['https://avantalab.com.br', 'https://avanta-saldao-aline.vercel.app', 'https://outro.test', null]) {
    const response = await exported.POST(new Request('https://pwa.test/api/ofertas/saldao-aline/pix', {
      method:'POST', headers: origin ? {origin} : {},
    }));
    assert.equal(response.status, origin && ['https://avantalab.com.br', 'https://avanta-saldao-aline.vercel.app'].includes(origin) ? 200 : 403);
  }
  assert.deepEqual(origins, ['https://avantalab.com.br', 'https://avanta-saldao-aline.vercel.app']);
  contaAtiva = true;
  for (const metodo of ['PIX', 'CREDIT_CARD']) {
    const response = await exported.POST(new Request('https://pwa.test/api/ofertas/saldao-aline/pix', {
      method: 'POST', headers: {origin: 'https://avantalab.com.br'}, body: JSON.stringify({metodo}),
    }));
    assert.equal(response.status, 401);
  }
  assert.equal(origins.length, 2);
});
