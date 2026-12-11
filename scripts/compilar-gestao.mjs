import { spawn } from 'node:child_process';
import { mkdir, readdir, rename, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { avantaprecosRoutes, isAvantaprecosRoute, isForwardedRoute } from '../services/marketplace-web/management-routing.mjs';

import { isSaldaoRoute, saldaoRoutes } from '../services/saldao-aline/management-routing.mjs';

import {isVendasRoute,vendasRoutes} from '../services/vendas-web/management-routing.mjs';
const independentVendas=process.env.VENDAS_WEB_INDEPENDENTE==='1';
if(independentVendas)vendasRoutes(process.env.VENDAS_WEB_ORIGIN);

const [command, ...args] = process.argv.slice(2);
const independentListings = process.env.MARKETPLACE_WEB_INDEPENDENTE === '1';
const independentPricing = process.env.AVANTAPRECOS_WEB_INDEPENDENTE === '1';
if (independentPricing) avantaprecosRoutes(process.env.AVANTAPRECOS_ORIGIN);
const independentPwa = process.env.SALDAO_PWA_INDEPENDENTE === '1';
if (independentPwa) saldaoRoutes(process.env.SALDAO_PWA_ORIGIN);
const temporary = independentListings || independentPricing || independentPwa || independentVendas ? resolve('.gestao-rotas-build') : null;
const moved = [];
if (temporary) await mkdir(temporary);

try {
  if (temporary) {
    const api = 'app/api/modulos/marketplaces';
    const consulta = 'app/marketplaces/consulta';
    const candidates = [
      'app/marketplaces/page.tsx',
      ...(independentVendas?['app/vendas/page.tsx','app/vendas/sistema/page.tsx',...(await readdir('app/api/modulos/vendas',{recursive:true})).map(file=>join('app/api/modulos/vendas',file))]:[]),
      ...(independentPwa ? (await readdir('app/ofertas/saldao-aline', { recursive: true })).map(file => join('app/ofertas/saldao-aline', file)) : []),
      ...(independentPwa ? (await readdir('app/api/ofertas/saldao-aline', { recursive: true })).map(file => join('app/api/ofertas/saldao-aline', file)) : []),
      ...(await readdir(api, { recursive: true })).map(file => join(api, file)),
      ...(independentPricing ? (await readdir(consulta, { recursive: true })).map(file => join(consulta, file)) : []),
    ];
    for (const file of candidates.filter(file =>
      (independentVendas && isVendasRoute(file)) ||
      (independentListings && isForwardedRoute(file)) ||
      (independentPricing && isAvantaprecosRoute(file)) ||
      (independentPwa && isSaldaoRoute(file)))) {
      const backup = join(temporary, file);
      await mkdir(dirname(backup), { recursive: true });
      await rename(file, backup);
      moved.push({ file, backup });
    }
    console.log(`Gestão: ${moved.length} rotas serão atendidas pelos módulos independentes.`);
  }
  process.exitCode = await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' });
    const stop = () => child.kill('SIGTERM');
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    const cleanup = () => {
      process.removeListener('SIGINT', stop);
      process.removeListener('SIGTERM', stop);
    };
    child.once('error', (error) => { cleanup(); reject(error); });
    child.once('exit', (status) => { cleanup(); resolve(status ?? 1); });
  });
} finally {
  for (const { file, backup } of moved.reverse()) await rename(backup, file);
  if (temporary) await rm(temporary, { recursive: true });
}
