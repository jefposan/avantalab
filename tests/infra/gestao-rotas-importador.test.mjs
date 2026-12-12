import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';


test('Importador retira entradas e modelo, troca o hospedeiro e restaura bytes após falha',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-importador-test-'));
 const vendas=["app/importador-despesas/page.tsx", "app/importador-despesas/incorporado/page.tsx", "app/api/importador-despesas/analisar/route.ts", "app/api/importador-despesas/sugestoes/route.ts", "app/api/importador-despesas/confirmar/route.ts", "public/modelos/modelo-importacao-despesas-avantalab.xlsx"];
 const controller="import ImportadorDespesasModal, {existeRascunhoImportador} from '@/app/modules/importador-despesas/components/ImportadorDespesasModal';";
 const retained=['app/gestao/page.tsx','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts','app/lib/database.ts','public/modelos/modelo-importacao-catalogo-produtos-avantalab.xlsx'];
 try{
  for(const file of [...vendas,...retained]){await mkdir(dirname(join(directory,file)),{recursive:true});await writeFile(join(directory,file),file==='app/gestao/page.tsx'?controller:file);}
  for(const active of ['0','1']){
   const check=`const fs=require('node:fs');if(${JSON.stringify(vendas)}.some(f=>fs.existsSync(f)!==${active!=='1'}))process.exit(4);if(${JSON.stringify(retained)}.some(f=>!fs.existsSync(f)))process.exit(5);if(require('node:fs').readFileSync('app/gestao/page.tsx','utf8').includes('ImportadorDespesasRemoto')!==${active==='1'})process.exit(6);process.exit(7);`;
   const result=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env:{...process.env,IMPORTADOR_WEB_INDEPENDENTE:active,IMPORTADOR_WEB_ORIGIN:'https://avanta-importador.vercel.app',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',PROJETOS_WEB_ORIGIN:'https://avanta-projetos.vercel.app',CUSTOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_ORIGIN:'https://avanta-custos.vercel.app', AVANTAVENDAS_APP_INDEPENDENTE:'0',VENDAS_WEB_INDEPENDENTE:'0',VENDAS_WEB_ORIGIN:'https://avanta-vendas-web.vercel.app',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0'}});
   assert.equal(result.status,7,result.stderr);
   for(const file of [...vendas,...retained])assert.equal(await readFile(join(directory,file),'utf8'),file==='app/gestao/page.tsx'?controller:file);
  }
 }finally{await rm(directory,{recursive:true,force:true});}
});
