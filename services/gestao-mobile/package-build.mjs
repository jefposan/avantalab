import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {isMobileRoute,mobileAssets,sharedManagementPaths} from './management-routing.mjs';
if(process.argv.length!==2)throw Error('Opção de pacote desconhecida.');
const root=resolve(import.meta.dirname,'../..'),output=await mkdtemp(join(tmpdir(),'avanta-gestao-mobile-'));
const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:8_000_000}).toString().split('\0').filter(Boolean);
const routeFile=/\/(?:page|route|default|layout|template|loading|error|not-found)\.[cm]?[jt]sx?$/;
const rootFiles=new Set(['package.json','package-lock.json','tsconfig.json','postcss.config.mjs','app/layout.tsx','services/avantavendas/preview-cookie.mjs','services/avantavendas/management-routing.mjs','scripts/gerar-mobile-otimizado.mjs']);
const entries=['app/layout.tsx'];
for(const file of tracked){
 if(/^app\/(?:sitemap|robots)\./.test(file)||file.startsWith('app/avantavendas/documentacao/'))continue;
 const own=isMobileRoute(file);
 if(!(file.startsWith('app/')&&(!routeFile.test(file)||own))&&!rootFiles.has(file)&&!file.startsWith('public/')&&!file.startsWith('lib/')&&!file.startsWith('types/')&&!file.startsWith('services/gestao-mobile/')&&!file.startsWith('services/campo-web/'))continue;
 if(/app\/(?:marketplaces\/(?:consulta\/)?(?:validacao-|simulacao-)|api\/modulos\/marketplaces\/validacao-)/.test(file))continue;
 await mkdir(dirname(join(output,file)),{recursive:true});await cp(join(root,file),join(output,file));
 if(own)entries.push(file);
}
// A hospedagem mobile preserva a ponte já separada do AvantaVendas.
for(const file of ['app/mobile/VendasMobileConteudoBridge.tsx','app/mobile/conteudo-vendas/VendasMobileConteudoClient.tsx']){const path=join(output,file);await writeFile(path,(await readFile(path,'utf8')).replace(/(from ['"][^'"]*\/)NovidadesVendasModal(['"])/g,'$1ConteudoAvantaVendasRemoto$2'));}
if(process.env.CAMPO_WEB_INDEPENDENTE==='1'){const path=join(output,'app/mobile/page.tsx');const original=await readFile(path,'utf8');if(!original.includes("from './OperacoesCampoNativoBridge'"))throw Error('Contrato da ponte Campo mudou; revisar antes de empacotar.');await writeFile(path,original.replace("from './OperacoesCampoNativoBridge'","from './OperacoesCampoNativoRemotoBridge'"));}
// URL relativa mantém a origem pública, inclusive atrás do encaminhamento.
await writeFile(join(output,'app/mobile/recuperar/route.ts'),"import {recoveryResponse} from '../../../services/gestao-mobile/recovery.mjs';\nexport const dynamic='force-dynamic';\nexport async function GET(){return recoveryResponse();}\n");
const tsconfig=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));tsconfig.include=['next-env.d.ts','types/**/*.d.ts','app/types/**/*.d.ts','.next/types/**/*.ts',...entries];await writeFile(join(output,'tsconfig.json'),JSON.stringify(tsconfig,null,2)+'\n');
const version=(await readFile(join(output,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([\d.]+)'/)?.[1];if(!version)throw Error('Versão oficial indisponível.');
await writeFile(join(output,'next.config.mjs'),`export default {assetPrefix:'${mobileAssets}',images:{path:'${mobileAssets}/_next/image'},serverExternalPackages:['@electric-sql/pglite'],async rewrites(){return {beforeFiles:[{source:'/mobile-app.js',destination:'/mobile-runtime/mobile-app.js'}],afterFiles:${JSON.stringify(sharedManagementPaths.map(source=>({source,destination:'https://avantalab.com.br'+source})))}};},async headers(){return ['/avantavendas/gestao','/mobile','/mobile/:path*','/mobile-app.js','/mobile-supabase.js','/mobile-sw.js','/mobile-manifest.json','/mobile-runtime/:path*','/api/mobile/:path*'].map(source=>({source,headers:[{key:'X-Avanta-Mobile-Version',value:'${version}'},{key:'Cache-Control',value:'no-store, no-cache, must-revalidate'},{key:'CDN-Cache-Control',value:'no-store'},{key:'Cloudflare-CDN-Cache-Control',value:'no-store'}]}));}};\n`);
await writeFile(join(output,'vercel.json'),JSON.stringify({framework:'nextjs',buildCommand:'node --test services/gestao-mobile/*.test.mjs && node scripts/gerar-mobile-otimizado.mjs && next build --webpack',git:{deploymentEnabled:false}},null,2)+'\n');
await writeFile(join(output,'AGENTS.md'),'Este projeto segue PADRAO-AVANTA. Leia /Users/JEFF/avantalab/docs/padrao-avanta/README.md antes de alterar o módulo.\n');
console.log(output);
