import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {isVendasRoute,vendasRoutes,sharedManagementPaths} from './management-routing.mjs';
const root=new URL('../../',import.meta.url);
function walk(path){return readdirSync(new URL(path,root),{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path+'/'+d.name):[path+'/'+d.name]);}
test('todas as APIs próprias e as duas telas pertencem ao módulo, sem capturar AvantaVendas ou outros módulos',()=>{const routes=walk('app/api/modulos/vendas').filter(f=>/\/route\.ts$/.test(f));assert.equal(routes.length,31);assert.ok(routes.includes('app/api/modulos/vendas/fiscal/documents/[artifactId]/label/route.ts'));for(const file of routes)assert.equal(isVendasRoute(file),true,file);for(const file of ['app/vendas/page.tsx','app/vendas/sistema/page.tsx'])assert.equal(isVendasRoute(file),true);for(const file of ['app/avantavendas/page.tsx','app/vendas-lab/page.tsx','app/api/vendas/conta/route.ts','app/api/modulos/permissoes/route.ts','app/api/modulos/marketplaces/vendas/route.ts'])assert.equal(isVendasRoute(file),false,file)});
test('encaminhamento mantém URLs, consultas e ativos próprios sem copiar OAuth ou permissões',()=>{const routes=vendasRoutes();assert.equal(routes.length,4);assert.ok(routes.some(r=>r.source==='/vendas/sistema'));assert.ok(routes.some(r=>r.source==='/api/modulos/vendas/:path*'));assert.ok(routes.some(r=>r.source==='/vendas-assets/_next/:path*'));assert.ok(sharedManagementPaths.includes('/api/modulos/permissoes'));for(const r of routes){assert.ok(r.destination.startsWith('https://avanta-vendas-web.vercel.app/'));assert.equal(new URL(r.destination).pathname,r.source)}for(const bad of ['http://example.com','https://u:p@example.com','https://example.com/prefix','https://example.com?token=x'])assert.throws(()=>vendasRoutes(bad))});
test('pacote inclui schemas fiscais e mantém tipagem e build reais',()=>{const source=readFileSync(new URL('services/vendas-web/package-build.mjs',root),'utf8');assert.match(source,/schemas\/nfe/);assert.match(source,/next build --webpack/);assert.match(source,/deploymentEnabled: false/);assert.doesNotMatch(source,/ignoreBuildErrors|--prebuilt/);const management=readFileSync(new URL('scripts/compilar-gestao.mjs',root),'utf8');assert.match(management,/independentVendas && isVendasRoute/);assert.match(management,/finally/);assert.match(management,/moved\.reverse/)});

test('retorno entre projetos não usa navegação suave de outro build',()=>{const source=readFileSync(new URL('services/vendas-web/package-build.mjs',root),'utf8');assert.match(source,/window.location.assign\(destino\)/);assert.match(source,/window.location.assign\(rota\)/)});

test('o pacote independente carrega o CSS pela entrada de layout de Vendas', () => {
  const packageDir = execFileSync(process.execPath, ['services/vendas-web/package-build.mjs'], { cwd: root, encoding: 'utf8' }).trim();
  try {
    const layout = readFileSync(join(packageDir, 'app/vendas/sistema/layout.tsx'), 'utf8');
    assert.match(layout, /import '\.\/vendas\.css'/);
    assert.ok(readFileSync(join(packageDir, 'app/vendas/sistema/vendas.css'), 'utf8').includes('.sidebar'));
  } finally {
    rmSync(packageDir, { recursive: true, force: true });
  }
});
