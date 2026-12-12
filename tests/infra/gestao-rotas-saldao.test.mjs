import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const pwa = ['app/ofertas/saldao-aline/page.tsx', 'app/ofertas/saldao-aline/imagem/route.tsx',
  'app/ofertas/saldao-aline/manifest.webmanifest/route.ts', 'app/ofertas/saldao-aline/sw.js/route.ts',
  'app/ofertas/saldao-aline/informacoes/[documento]/page.tsx',
  'app/api/modulos/marketplaces/recebimento-pix/route.ts', 'app/api/ofertas/saldao-aline/route.ts', 'app/api/ofertas/saldao-aline/pix/route.ts'];
const retained = ['app/ofertas/saldao-aline/Catalog.tsx', 'app/ofertas/saldao-aline/layout.tsx',
  'app/api/ofertas/pix/asaas/webhook/route.ts', 'app/modules/ofertas/server.ts',
  'app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts', 'app/marketplaces/page.tsx'];
test('flag desativada mantém rotas; ativada remove apenas PWA durante build e restaura após falha', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'gestao-pwa-test-'));
  try {
    for (const file of [...pwa, ...retained]) {
      await mkdir(dirname(join(directory, file)), { recursive: true });
      await writeFile(join(directory, file), file);
    }
    for (const active of ['0', '1']) {
      const check = `const fs = require('node:fs');
        if (${JSON.stringify(pwa)}.some(file => fs.existsSync(file) !== ${active !== '1'})) process.exit(4);
        if (${JSON.stringify(retained)}.some(file => !fs.existsSync(file))) process.exit(5);
        process.exit(7);`;
      const result = spawnSync(process.execPath, [resolve('scripts/compilar-gestao.mjs'), process.execPath, '-e', check], {
        cwd: directory, encoding: 'utf8', env: {...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_INDEPENDENTE:'0', AVANTAVENDAS_APP_INDEPENDENTE:'0', VENDAS_WEB_INDEPENDENTE: '0', SALDAO_PWA_INDEPENDENTE: active,
          SALDAO_PWA_ORIGIN: 'https://avanta-saldao-aline.vercel.app',
          MARKETPLACE_WEB_INDEPENDENTE: '0', AVANTAPRECOS_WEB_INDEPENDENTE: '0'},
      });
      assert.equal(result.status, 7, result.stderr);
      for (const file of [...pwa, ...retained]) assert.equal(await readFile(join(directory, file), 'utf8'), file);
    }
  } finally { await rm(directory, {recursive:true, force:true}); }
});
