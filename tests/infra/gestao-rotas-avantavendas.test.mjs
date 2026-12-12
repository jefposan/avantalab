import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {isAvantavendasRoute} from '../../services/avantavendas/management-routing.mjs';
test('AvantaVendas exclui só suas entradas, troca os três hosts e restaura tudo após falha',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-avantavendas-test-'));
 const files=[...(await readdir('app/avantavendas',{recursive:true})).map(f=>join('app/avantavendas',f)),...(await readdir('app/api/vendas',{recursive:true})).map(f=>join('app/api/vendas',f)),'app/conteudo-avantavendas/page.tsx','app/api/admin-conteudos-vendas/route.ts','app/api/conteudo-vendas/produtos/indexar-voz/route.ts'].filter(isAvantavendasRoute);
 const hosts=['app/gestao/page.tsx','app/mobile/VendasMobileConteudoBridge.tsx','app/mobile/conteudo-vendas/VendasMobileConteudoClient.tsx'];
 const kept=['app/avantavendas/gestao/page.tsx','app/api/vendas/senha/redefinir/route.ts','app/api/vendas/telefone/confirmar/route.ts','app/api/modulos/vendas/catalogo/route.ts','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts'];
 try{
  for(const d of ['app/api/modulos/marketplaces','app/api/vendas','app/avantavendas'])await mkdir(join(directory,d),{recursive:true});
  for(const f of [...files,...kept,...hosts]){await mkdir(dirname(join(directory,f)),{recursive:true});await writeFile(join(directory,f),hosts.includes(f)?"import NovidadesVendasModal from '@/app/components/NovidadesVendasModal';":f);}
  for(const active of ['0','1']){
   const check=`const fs=require('node:fs');if(${JSON.stringify(files)}.some(f=>fs.existsSync(f)!==${active!=='1'}))process.exit(4);if(${JSON.stringify(kept)}.some(f=>!fs.existsSync(f)))process.exit(5);if(${JSON.stringify(hosts)}.some(f=>fs.readFileSync(f,'utf8').includes('ConteudoAvantaVendasRemoto')!==${active==='1'}))process.exit(6);process.exit(7);`;
   const r=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env:{...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_INDEPENDENTE:'0',AVANTAVENDAS_APP_INDEPENDENTE:active,AVANTAVENDAS_APP_ORIGIN:'https://avanta-avantavendas.vercel.app',VENDAS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0'}});
   assert.equal(r.status,7,r.stderr);
   for(const f of [...files,...kept])assert.equal(await readFile(join(directory,f),'utf8'),f);
   for(const f of hosts)assert.equal(await readFile(join(directory,f),'utf8'),"import NovidadesVendasModal from '@/app/components/NovidadesVendasModal';");
  }
 }finally{await rm(directory,{recursive:true,force:true});}
});
