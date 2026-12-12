import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { avantaprecosRoutes, isAvantaprecosRoute, isForwardedRoute } from '../../services/marketplace-web/management-routing.mjs';

const redirected = ['app/marketplaces/page.tsx', 'app/api/modulos/marketplaces/anunciados/route.ts'];
const pricing = [
  'app/marketplaces/consulta/page.tsx',
  'app/marketplaces/consulta/sw.js/route.ts',
  'app/marketplaces/consulta/manifest.webmanifest/route.ts',
  'app/api/modulos/marketplaces/precos/route.ts',
  'app/api/modulos/marketplaces/precos/produto/route.ts',
];
const retained = [
  'app/api/modulos/marketplaces/conexoes/mercado-livre/iniciar/route.ts',
  'app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts',
  'app/api/modulos/marketplaces/conexoes/mercado-livre/renovar/route.ts',
  'app/api/modulos/marketplaces/conexoes/magalu/iniciar/route.ts',
  'app/api/modulos/marketplaces/conexoes/magalu/callback/route.ts',
  'app/api/marketplaces/renovar/route.ts',
  'app/api/modulos/marketplaces/recebimento-pix/route.ts',
  'app/api/modulos/marketplaces/produtos/qualidade/ia/route.ts',
  'app/api/cron/marketplace-quality/route.ts',
];

test('Gestão remove só rotas encaminhadas e restaura o código mesmo quando o comando falha', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'gestao-rotas-teste-'));
  try {
    const all = [...redirected, ...pricing, ...retained];
    for (const file of all) {
      await mkdir(dirname(join(directory, file)), { recursive: true });
      await writeFile(join(directory, file), file);
    }
    assert.deepEqual(all.filter(isForwardedRoute), redirected);
    const launcher = resolve('scripts/compilar-gestao.mjs');
    assert.deepEqual(all.filter(isAvantaprecosRoute), pricing);
    assert.equal(isAvantaprecosRoute('app/api/modulos/marketplaces/precos/produto'), false);
    for (const [active, pricingActive] of [['1','0'], ['0','1'], ['1','1'], ['0','0']]) {
      const hidden = [...(active === '1' ? redirected : []), ...(pricingActive === '1' ? pricing : [])];
      const visible = all.filter(file => !hidden.includes(file));
      const check = `const fs = require('node:fs');
if (${JSON.stringify(hidden)}.some(file => fs.existsSync(file))) process.exit(4);
if (${JSON.stringify(visible)}.some(file => !fs.existsSync(file))) process.exit(5);
process.exit(7);`;
      const result = spawnSync(process.execPath, [launcher, process.execPath, '-e', check], {
        cwd: directory, env: { ...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_INDEPENDENTE:'0', AVANTAVENDAS_APP_INDEPENDENTE:'0', VENDAS_WEB_INDEPENDENTE: '0', MARKETPLACE_TRANSFER_REQUEST: '', SALDAO_PWA_INDEPENDENTE: '0', MARKETPLACE_WEB_INDEPENDENTE: active, AVANTAPRECOS_WEB_INDEPENDENTE: pricingActive,
          AVANTAPRECOS_ORIGIN: 'https://avanta-precos.vercel.app' }, encoding: 'utf8',
      });
      assert.equal(result.status, 7, result.stderr);
      for (const file of all) assert.equal(await readFile(join(directory, file), 'utf8'), file);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('AvantaPreços preserva os endereços públicos e encaminha apenas tela, PWA, API e assets', () => {
  const origin = 'https://avanta-precos.vercel.app';
  const rules = avantaprecosRoutes(origin);
  assert.deepEqual(rules.map(rule => rule.source), [
    '/marketplaces/consulta', '/marketplaces/consulta/manifest.webmanifest', '/marketplaces/consulta/sw.js',
    '/api/modulos/marketplaces/precos', '/api/modulos/marketplaces/precos/:path*', '/avantaprecos-assets/_next/:path*',
  ]);
  assert.ok(rules.every(rule => rule.destination === origin + rule.source));
  assert.throws(() => avantaprecosRoutes('http://avanta-precos.vercel.app'));
  assert.throws(() => avantaprecosRoutes(origin + '/marketplaces/consulta'));
});
