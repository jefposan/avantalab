import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const output = await mkdtemp(join(tmpdir(), 'avanta-marketplace-web-'));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 8_000_000 })
  .toString().split('\0').filter(Boolean);

const modulePath = /^app\/(?:marketplaces(?:\/|$)|api\/(?:modulos\/marketplaces|marketplaces)(?:\/|$))/;
const routeFile = /\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs', 'proxy.ts', 'app/layout.tsx']);

const entryPoints = ['app/layout.tsx', 'proxy.ts'];
for (const file of tracked) {
  const applicationFile = file.startsWith('app/') && (!routeFile.test(file) || modulePath.test(file));
  if (!applicationFile && !rootFiles.has(file) && !file.startsWith('public/')) continue;
  if (file.startsWith('app/marketplaces/validacao-') || file.startsWith('app/marketplaces/consulta/validacao-')
      || file.startsWith('app/marketplaces/simulacao-') || file.startsWith('app/api/modulos/marketplaces/validacao-')) continue;
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(join(root, file), destination);
  if (modulePath.test(file) && routeFile.test(file)) entryPoints.push(file);
}

const pilotRoute = 'app/api/validate/route.ts';
await mkdir(join(output, dirname(pilotRoute)), { recursive: true });
await cp(join(root, 'services/marketplace-validation/handler.ts'), join(output, pilotRoute));
entryPoints.push(pilotRoute);

const tsconfig = JSON.parse(await readFile(join(output, 'tsconfig.json'), 'utf8'));
tsconfig.include = ['next-env.d.ts', '.next/types/**/*.ts', ...entryPoints];
await writeFile(join(output, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');

const versionSource = await readFile(join(output, 'app/lib/version.ts'), 'utf8');
const version = versionSource.match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];
if (!version) throw new Error('Versão oficial indisponível para o pacote de Anúncios.');

await writeFile(join(output, 'next.config.mjs'), `export default {
  assetPrefix: '/marketplace-assets',
  serverExternalPackages: ['@electric-sql/pglite'],
  async headers() {
    return [{
      source: '/marketplaces',
      headers: [{ key: 'X-Avanta-Marketplace-Version', value: '${version}' }],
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
