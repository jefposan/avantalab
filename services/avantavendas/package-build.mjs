import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {isAvantavendasRoute,avantavendasAssets,sharedManagementPaths} from './management-routing.mjs';
if(process.argv.length!==2)throw Error('Opção de pacote desconhecida.');
const root=resolve(import.meta.dirname,'../..'),output=await mkdtemp(join(tmpdir(),'avanta-avantavendas-'));
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:8000000}).toString().split('\0').filter(Boolean);
const routeFile=/\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles=new Set(['package.json','package-lock.json','tsconfig.json','postcss.config.mjs','proxy.ts','app/layout.tsx']);
const entries=['app/layout.tsx','proxy.ts'];
for(const file of tracked){
 const own=isAvantavendasRoute(file),app=file.startsWith('app/')&&(!routeFile.test(file)||own);
 const script=['scripts/gerar-vendas-otimizado.mjs','scripts/gerar-mobile-otimizado.mjs'].includes(file);
 if(!app&&!rootFiles.has(file)&&!script&&!file.startsWith('public/')&&!file.startsWith('lib/')&&!file.startsWith('services/avantavendas/'))continue;
 if(file.startsWith('app/avantavendas/documentacao/')||/^app\/(?:sitemap|robots)\./.test(file))continue;
 await mkdir(dirname(join(output,file)),{recursive:true});await cp(join(root,file),join(output,file));if(own)entries.push(file);
}
await writeFile(join(output,'app/page.tsx'),"export {default,metadata,viewport} from './avantavendas/page';\n");entries.push('app/page.tsx');
const tsconfig=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));tsconfig.include=['next-env.d.ts','app/types/**/*.d.ts','.next/types/**/*.ts',...entries];await writeFile(join(output,'tsconfig.json'),JSON.stringify(tsconfig,null,2)+'\n');
const version=(await readFile(join(output,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];if(!version)throw Error('Versão ausente.');
const noStore=[{key:'Cache-Control',value:'no-store, no-cache, must-revalidate'},{key:'X-Avanta-Avantavendas-Version',value:version}];
await writeFile(join(output,'next.config.mjs'),`export default {assetPrefix:'${avantavendasAssets}',images:{path:'${avantavendasAssets}/_next/image'},serverExternalPackages:['@electric-sql/pglite'],outputFileTracingIncludes:{'/avantavendas/recursos/*':['./app/avantavendas/sistema/**/*','./app/avantavendas/runtime-compacto/*.js','./app/padrao-avanta/acoes-por-voz/*']},async rewrites(){return ${JSON.stringify(sharedManagementPaths.map(source=>({source,destination:'https://avantalab.com.br'+source})))};},async headers(){return ${JSON.stringify(['/avantavendas','/avantavendas/versao','/avantavendas/sw.js','/avantavendas/manifest.webmanifest','/conteudo-avantavendas'].map(source=>({source,headers:noStore})))};}};\n`);
await writeFile(join(output,'vercel.json'),JSON.stringify({framework:'nextjs',buildCommand:'node --test services/avantavendas/*.test.mjs && node scripts/gerar-vendas-otimizado.mjs && next build --webpack',git:{deploymentEnabled:false}},null,2)+'\n');
await writeFile(join(output,'AGENTS.md'),'PADRAO-AVANTA: leia /Users/JEFF/avantalab/docs/padrao-avanta/README.md. Manter autenticação, chaves e recursos centrais originais.\n');
console.log(output);
