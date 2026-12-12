import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import {isVendasRoute,vendasAssets,sharedManagementPaths} from './management-routing.mjs';

if(process.argv.length!==2)throw Error('Opção de pacote desconhecida.');

const root = resolve(import.meta.dirname, '../..');
const output = await mkdtemp(join(tmpdir(), 'avanta-vendas-web-'));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 8_000_000 })
  .toString().split('\0').filter(Boolean);

const routeFile = /\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'postcss.config.mjs', 'proxy.ts', 'app/layout.tsx',
  'services/custos-web/product-bridge.mjs', 'services/avantavendas/preview-cookie.mjs', 'services/avantavendas/management-routing.mjs']);

const entryPoints = ['app/layout.tsx', 'proxy.ts'];
for (const file of tracked) {
  const includedRoute = isVendasRoute(file) || file === 'app/vendas/sistema/layout.tsx';
  const applicationFile = file.startsWith('app/') && (!routeFile.test(file) || includedRoute);
  if (!applicationFile && !rootFiles.has(file) && !file.startsWith('public/') && !file.startsWith('schemas/nfe/') && !file.startsWith('lib/')) continue;
  if (file.startsWith('app/marketplaces/validacao-') || file.startsWith('app/marketplaces/consulta/validacao-')
      || file.startsWith('app/marketplaces/simulacao-') || file.startsWith('app/api/modulos/marketplaces/validacao-')) continue;
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(join(root, file), destination);
  if (includedRoute && routeFile.test(file)) entryPoints.push(file);
}

// Reutiliza o mesmo handler de leitura cadastral sem publicar a API central no módulo.
const sharedProfileHandler='app/api/perfil-cadastro/implementation.ts';
await mkdir(dirname(join(output,sharedProfileHandler)),{recursive:true});
await cp(join(root,'app/api/perfil-cadastro/route.ts'),join(output,sharedProfileHandler));
const profileRoute=join(output,'app/api/modulos/vendas/perfil/route.ts');
await writeFile(profileRoute,(await readFile(profileRoute,'utf8')).replace("../../../perfil-cadastro/route","../../../perfil-cadastro/implementation"));

// Entre projetos Next independentes, o retorno fora do iframe usa navegação completa.
const integratedPath=join(output,'app/vendas/VendasIntegrado.tsx');
let integrated=await readFile(integratedPath,'utf8');
integrated=integrated.replace('router.push(destino);','window.location.assign(destino);').replace('router.push(rota);','window.location.assign(rota);');
await writeFile(integratedPath,integrated);

// A ativação será incluída na entrega conjunta; até lá Vendas conserva seu editor atual.
if(process.env.CUSTOS_WEB_INDEPENDENTE==='1'){
 const file=join(output,'app/vendas/sistema/VendasServicosPrototype.tsx');
 await writeFile(file,(await readFile(file,'utf8')).replace("import('../../custos/CustosClient')","import('../../components/CustosProdutoRemoto')"));
}

const tsconfig = JSON.parse(await readFile(join(output, 'tsconfig.json'), 'utf8'));
tsconfig.include = ['next-env.d.ts', '.next/types/**/*.ts', ...entryPoints];
await writeFile(join(output, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');

const versionSource = await readFile(join(output, 'app/lib/version.ts'), 'utf8');
const version = versionSource.match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];
if (!version) throw new Error('Versão oficial indisponível para Vendas.');

const pageHeaders=[{key:'X-Avanta-Vendas-Version',value:version},{key:'Cache-Control',value:'no-store, no-cache, must-revalidate'}];

await writeFile(join(output, 'next.config.mjs'), `export default {
  assetPrefix: '${vendasAssets}',
  images: {path:'${vendasAssets}/_next/image'},
  outputFileTracingIncludes: {'/api/modulos/vendas/**/*':['./schemas/nfe/**/*']},
  serverExternalPackages: ['@electric-sql/pglite'],
  async rewrites() {return ${JSON.stringify(sharedManagementPaths.map(source=>({source,destination:'https://avantalab.com.br'+source})))};},
  async headers() {
    return [{
      source: '/vendas/:path*',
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
