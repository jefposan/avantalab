import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {isVendasRoute} from '../../services/vendas-web/management-routing.mjs';

test('Vendas retira exatamente suas 32 entradas e restaura bytes após falha, preservando cadastro, jobs e outros módulos',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-vendas-test-'));
 const api=(await readdir('app/api/modulos/vendas',{recursive:true})).map(f=>join('app/api/modulos/vendas',f)).filter(isVendasRoute);
 const vendas=['app/vendas/page.tsx','app/vendas/sistema/page.tsx',...api];
 assert.equal(vendas.length,32);
 const retained=['app/vendas/VendasIntegrado.tsx','app/vendas/sistema/VendasServicosPrototype.tsx','app/api/perfil-cadastro/route.ts','app/api/modulos/permissoes/route.ts','app/api/vendas/conta/route.ts','app/api/cron/fiscal/route.ts','app/marketplaces/page.tsx','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts'];
 try{
  for(const file of [...vendas,...retained]){await mkdir(dirname(join(directory,file)),{recursive:true});await writeFile(join(directory,file),file);}
  for(const active of ['0','1']){
   const check=`const fs=require('node:fs');if(${JSON.stringify(vendas)}.some(f=>fs.existsSync(f)!==${active!=='1'}))process.exit(4);if(${JSON.stringify(retained)}.some(f=>!fs.existsSync(f)))process.exit(5);process.exit(7);`;
   const result=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env:{...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_INDEPENDENTE:'0', AVANTAVENDAS_APP_INDEPENDENTE:'0',VENDAS_WEB_INDEPENDENTE:active,VENDAS_WEB_ORIGIN:'https://avanta-vendas-web.vercel.app',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0'}});
   assert.equal(result.status,7,result.stderr);
   for(const file of [...vendas,...retained])assert.equal(await readFile(join(directory,file),'utf8'),file);
  }
 }finally{await rm(directory,{recursive:true,force:true});}
});
