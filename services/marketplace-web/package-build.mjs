import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { avantaprecosAssets, avantaprecosPage, isAvantaprecosRoute } from './management-routing.mjs';

const pricingOnly = process.argv[2] === '--avantaprecos';
if (process.argv.length > (pricingOnly ? 3 : 2)) throw new Error('Opção de pacote desconhecida.');

const root = resolve(import.meta.dirname, '../..');
const output = await mkdtemp(join(tmpdir(), pricingOnly ? 'avanta-precos-web-' : 'avanta-marketplace-web-'));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 8_000_000 })
  .toString().split('\0').filter(Boolean);

const modulePath = /^app\/(?:marketplaces(?:\/|$)|api\/(?:modulos\/marketplaces|marketplaces)(?:\/|$))/;
const routeFile = /\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs', 'proxy.ts', 'app/layout.tsx',
  'services/avantavendas/preview-cookie.mjs', 'services/avantavendas/management-routing.mjs']);

const entryPoints = ['app/layout.tsx', 'proxy.ts'];
for (const file of tracked) {
  if (file === 'app/api/modulos/marketplaces/recebimento-pix/route.ts') continue;
  const includedRoute = pricingOnly ? isAvantaprecosRoute(file) : modulePath.test(file);
  const applicationFile = file.startsWith('app/') && (!routeFile.test(file) || includedRoute);
  if (!applicationFile && !rootFiles.has(file) && !file.startsWith('public/')) continue;
  if (file.startsWith('app/marketplaces/validacao-') || file.startsWith('app/marketplaces/consulta/validacao-')
      || file.startsWith('app/marketplaces/simulacao-') || file.startsWith('app/api/modulos/marketplaces/validacao-')) continue;
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(join(root, file), destination);
  if (includedRoute && routeFile.test(file)) entryPoints.push(file);
}

if (!pricingOnly) {
  const pilotRoute = 'app/api/validate/route.ts';
  await mkdir(join(output, dirname(pilotRoute)), { recursive: true });
  await cp(join(root, 'services/marketplace-validation/handler.ts'), join(output, pilotRoute));
  entryPoints.push(pilotRoute);
}

const tsconfig = JSON.parse(await readFile(join(output, 'tsconfig.json'), 'utf8'));
tsconfig.include = ['next-env.d.ts', '.next/types/**/*.ts', ...entryPoints];
await writeFile(join(output, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');

const versionSource = await readFile(join(output, 'app/lib/version.ts'), 'utf8');
const version = versionSource.match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];
if (!version) throw new Error('Versão oficial indisponível para o pacote de Anúncios.');

const assetPrefix = pricingOnly ? avantaprecosAssets : '/marketplace-assets';
const page = pricingOnly ? avantaprecosPage : '/marketplaces';
const versionHeader = pricingOnly ? 'X-Avanta-Precos-Version' : 'X-Avanta-Marketplace-Version';
const pageHeaders = [{ key: versionHeader, value: version }];
if (pricingOnly) pageHeaders.push({ key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' });

await writeFile(join(output, 'next.config.mjs'), `export default {
  assetPrefix: '${assetPrefix}',
  ${pricingOnly ? `images: { path: '${assetPrefix}/_next/image' },` : ''}
  serverExternalPackages: ['@electric-sql/pglite'],
  async headers() {
    return [{
      source: '${page}',
      headers: ${JSON.stringify(pageHeaders)},
    }];
  },
};
`);
await writeFile(join(output, 'vercel.json'), JSON.stringify({
  framework: 'nextjs',
  buildCommand: 'next build --webpack',
  git: { deploymentEnabled: false },
}, null, 2) + '\n');
await writeFile(join(output, 'AGENTS.md'), 'Este projeto segue o PADRÃO AVANTA. Leia /Users/JEFF/avantalab/docs/padrao-avanta/README.md antes de alterar o módulo.\n');
console.log(output);
