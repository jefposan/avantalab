import { execFileSync, spawn } from 'node:child_process';
import { mkdir, readdir, rename, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { avantaprecosRoutes, isAvantaprecosRoute, isForwardedRoute } from '../services/marketplace-web/management-routing.mjs';

// As credenciais ficam nas variáveis sensíveis da Vercel. O exportador só
// executa com uma solicitação temporária e cifra o envelope antes de gravá-lo.
if (process.env.VERCEL_ENV === 'production' && process.env.MARKETPLACE_TRANSFER_REQUEST) {
  execFileSync(process.execPath, ['services/marketplace-web/transfer-connections.mjs', 'export'], { stdio: 'inherit' });
}

const [command, ...args] = process.argv.slice(2);
const independentListings = process.env.MARKETPLACE_WEB_INDEPENDENTE === '1';
const independentPricing = process.env.AVANTAPRECOS_WEB_INDEPENDENTE === '1';
if (independentPricing) avantaprecosRoutes(process.env.AVANTAPRECOS_ORIGIN);
const temporary = independentListings || independentPricing ? resolve('.gestao-rotas-build') : null;
const moved = [];
if (temporary) await mkdir(temporary);

try {
  if (temporary) {
    const api = 'app/api/modulos/marketplaces';
    const consulta = 'app/marketplaces/consulta';
    const candidates = [
      'app/marketplaces/page.tsx',
      ...(await readdir(api, { recursive: true })).map(file => join(api, file)),
      ...(independentPricing ? (await readdir(consulta, { recursive: true })).map(file => join(consulta, file)) : []),
    ];
    for (const file of candidates.filter(file =>
      (independentListings && isForwardedRoute(file)) ||
      (independentPricing && isAvantaprecosRoute(file)))) {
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
