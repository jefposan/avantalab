import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {isProjetosRoute,projetosAssets,sharedManagementPaths} from './management-routing.mjs';
if(process.argv.length!==2)throw Error('Opção de pacote desconhecida.');
const root=resolve(import.meta.dirname,'../..'),output=await mkdtemp(join(tmpdir(),'avanta-projetos-'));
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:8_000_000}).toString().split('\0').filter(Boolean);
const routeFile=/\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles=new Set(['package.json','package-lock.json','tsconfig.json','postcss.config.mjs','proxy.ts','app/layout.tsx','services/avantavendas/preview-cookie.mjs','services/avantavendas/management-routing.mjs']);
const entries=['app/layout.tsx','proxy.ts'];
for(const file of tracked){
 if(/^app\/(?:sitemap|robots)\./.test(file)||file.startsWith('app/avantavendas/documentacao/'))continue;
 const own=isProjetosRoute(file);
 if(!(file.startsWith('app/')&&(!routeFile.test(file)||own))&&!rootFiles.has(file)&&!file.startsWith('public/')&&!file.startsWith('lib/')&&!file.startsWith('services/projetos-web/'))continue;
 if(/app\/(?:marketplaces\/(?:consulta\/)?(?:validacao-|simulacao-)|api\/modulos\/marketplaces\/validacao-)/.test(file))continue;
 await mkdir(dirname(join(output,file)),{recursive:true});await cp(join(root,file),join(output,file));
 if(own)entries.push(file);
}
// Preserva navegação interna de Projetos; retornos à Gestão atravessam zonas Next.
const clientFile=join(output,'app/projetos/ProjetosClient.tsx');
let client=await readFile(clientFile,'utf8');
client=client.replace('router.push(destino);','window.location.assign(destino);').replace('    router.prefetch(destinoInicioModulo(effectiveReturnCompanyId));','    // Não pré-carregar recursos de outra zona Next.');
client=client.replace(/<Link href=([\s\S]*?)>([\s\S]*?)<\/Link>/g,'<a href=$1>$2</a>');
await writeFile(clientFile,client);
const selectorFile=join(output,'app/components/SeletorModulos.tsx');await writeFile(selectorFile,(await readFile(selectorFile,'utf8')).replace('router.push(opcao.href);','window.location.assign(opcao.href);'));
// Convites copiados no servidor continuam abrindo o domínio público original.
const sharingFile=join(output,'app/api/modulos/projetos/compartilhamentos/route.ts');
await writeFile(sharingFile,(await readFile(sharingFile,'utf8')).replace('const origem = new URL(request.url).origin;',"const origem = 'https://avantalab.com.br';"));
const tsconfig=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));tsconfig.include=['next-env.d.ts','app/types/**/*.d.ts','.next/types/**/*.ts',...entries];await writeFile(join(output,'tsconfig.json'),JSON.stringify(tsconfig,null,2)+'\n');
const version=(await readFile(join(output,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];if(!version)throw Error('Versão oficial indisponível.');
await writeFile(join(output,'next.config.mjs'),`export default {assetPrefix:'${projetosAssets}',images:{path:'${projetosAssets}/_next/image'},serverExternalPackages:['@electric-sql/pglite'],async rewrites(){return ${JSON.stringify(sharedManagementPaths.map(source=>({source,destination:'https://avantalab.com.br'+source})))};},async headers(){return [{source:'/projetos/:path*',headers:[{key:'X-Avanta-Projetos-Version',value:'${version}'},{key:'Cache-Control',value:'no-store, no-cache, must-revalidate'}]}];}};\n`);
await writeFile(join(output,'vercel.json'),JSON.stringify({framework:'nextjs',buildCommand:'node --test services/projetos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}},null,2)+'\n');
await writeFile(join(output,'AGENTS.md'),'Este projeto segue PADRAO-AVANTA. Leia /Users/JEFF/avantalab/docs/padrao-avanta/README.md antes de alterar o módulo.\n');
console.log(output);
