import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {isCampoRoute,campoAssets,sharedManagementPaths} from './management-routing.mjs';
if(process.argv.length!==2)throw Error('Opção de pacote desconhecida.');
const root=resolve(import.meta.dirname,'../..'),output=await mkdtemp(join(tmpdir(),'avanta-campo-'));
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:8_000_000}).toString().split('\0').filter(Boolean);
const routeFile=/\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles=new Set(['package.json','package-lock.json','tsconfig.json','postcss.config.mjs','proxy.ts','app/layout.tsx','services/avantavendas/preview-cookie.mjs','services/avantavendas/management-routing.mjs']);
const entries=['app/layout.tsx','proxy.ts'];
for(const file of tracked){
 if(/^app\/(?:sitemap|robots)\./.test(file)||file.startsWith('app/avantavendas/documentacao/'))continue;
 const own=isCampoRoute(file);
 if(!(file.startsWith('app/')&&(!routeFile.test(file)||own))&&!rootFiles.has(file)&&!file.startsWith('public/')&&!file.startsWith('lib/')&&!file.startsWith('types/')&&!file.startsWith('services/campo-web/'))continue;
 if(/app\/(?:marketplaces\/(?:consulta\/)?(?:validacao-|simulacao-)|api\/modulos\/marketplaces\/validacao-)/.test(file))continue;
 await mkdir(dirname(join(output,file)),{recursive:true});await cp(join(root,file),join(output,file));
 if(own)entries.push(file);
}
// Navegação entre zonas usa carregamento completo; contratos do PWA seguem intactos.
const clientFile=join(output,'app/recebimentos/RecebimentosPaginaClient.tsx');await writeFile(clientFile,(await readFile(clientFile,'utf8')).replace("import Link from 'next/link';",'').replace(/<Link href=\{inicioHref\}>/g,'<a href={inicioHref}>').replace(/<\/Link>/g,'</a>').replace(/router\.replace\(/g,'window.location.replace(').replace(/router\.push\(/g,'window.location.assign(').replace('router.prefetch(empresaId ? destinoInicioModulo(empresaId) : inicioHref);','// Navegação externa não faz prefetch entre zonas.'));
const selectorFile=join(output,'app/components/SeletorModulos.tsx');await writeFile(selectorFile,(await readFile(selectorFile,'utf8')).replace('router.push(opcao.href);','window.location.assign(opcao.href);'));
// Apenas a moldura nativa de mesma origem reutiliza o proprietário da sessão.
const sessionFile=join(output,'app/lib/supabase.ts');let session=await readFile(sessionFile,'utf8');session="import {campoSessionOwner} from '../../services/campo-web/native-session.mjs';\n"+session;session=session.replace("return window.location.pathname === '/mobile';","return window.location.pathname === '/mobile' || campoSessionOwner(window)!==window;").replace('(window as JanelaGestaoMobile).__AVANTALAB_MOBILE_SUPABASE_CLIENT__','(campoSessionOwner(window) as JanelaGestaoMobile).__AVANTALAB_MOBILE_SUPABASE_CLIENT__');await writeFile(sessionFile,session);
const tsconfig=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));tsconfig.include=['next-env.d.ts','types/**/*.d.ts','app/types/**/*.d.ts','.next/types/**/*.ts',...entries];await writeFile(join(output,'tsconfig.json'),JSON.stringify(tsconfig,null,2)+'\n');
const version=(await readFile(join(output,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];if(!version)throw Error('Versão oficial indisponível.');
await writeFile(join(output,'next.config.mjs'),`export default {assetPrefix:'${campoAssets}',images:{path:'${campoAssets}/_next/image'},serverExternalPackages:['@electric-sql/pglite'],async rewrites(){return ${JSON.stringify(sharedManagementPaths.map(source=>({source,destination:'https://avantalab.com.br'+source})))};},async headers(){return ['/recebimentos','/recebimentos/:path*','/api/recebimentos/:path*','/recebimentos-sw.js','/recebimentos-manifest.json'].map(source=>({source,headers:[{key:'X-Avanta-Campo-Version',value:'${version}'},{key:'Cache-Control',value:'no-store, no-cache, must-revalidate'}]}));}};\n`);
await writeFile(join(output,'vercel.json'),JSON.stringify({framework:'nextjs',buildCommand:'node --test services/campo-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}},null,2)+'\n');
await writeFile(join(output,'AGENTS.md'),'Este projeto segue PADRAO-AVANTA. Leia /Users/JEFF/avantalab/docs/padrao-avanta/README.md antes de alterar o módulo.\n');
console.log(output);
