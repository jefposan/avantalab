import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {dirname,join,resolve} from 'node:path';import {spawnSync} from 'node:child_process';
import {importadorPages,importadorApis,importadorStatic} from '../../services/importador-web/management-routing.mjs';
import {pontoPages,pontoApis,pontoStatic} from '../../services/ponto-web/management-routing.mjs';import {campoPages,campoApis,campoStatic} from '../../services/campo-web/management-routing.mjs';
test('lote Mobile/Ponto/Campo/Importador retira entradas sem sobreposição e restaura hospedeiros após falha',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-lote-mobile-ponto-campo-'));const appRoute=p=>'app'+p+'/page.tsx',apiRoute=p=>'app'+p+'/route.ts';
 const own=[...importadorPages.map(appRoute),...importadorApis.map(apiRoute),...importadorStatic.map(p=>'public'+p),...pontoPages.map(appRoute),...campoPages.map(appRoute),...pontoApis.map(apiRoute),...campoApis.map(apiRoute),...pontoStatic.map(p=>'public'+p),...campoStatic.map(p=>'public'+p),'app/avantavendas/gestao/page.tsx','app/mobile/layout.tsx','app/mobile/page.tsx','app/mobile/ava/page.tsx','app/mobile/conteudo-vendas/page.tsx','app/mobile/versao/route.ts','app/mobile/recuperar/route.ts','app/api/mobile/preparar-recorrencias/route.ts','public/mobile-app.js','public/mobile-supabase.js','public/mobile-sw.js','public/mobile-manifest.json','public/mobile-runtime/mobile-app.js','public/mobile-runtime/manifest.json'];
 assert.equal(new Set(own).size,own.length);
 const retained=['app/gestao/page.tsx','app/recebimentos/recebimentos.module.css','app/recebimentos/components/ColaboradorTopbar.tsx','app/api/recebimentos/_lib.ts','app/api/ponto/_campo.ts','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts'];
 const contents=f=>f==='app/gestao/page.tsx'?"import PontoAdminModal from '@/app/components/PontoAdminModal';\nimport ImportadorDespesasModal from '@/app/modules/importador-despesas/components/ImportadorDespesasModal';\nonFechar={() => areaIntegradaRestrita ? fecharAreaRestrita() : setModalPontoAdmin(false)}":f==='app/mobile/page.tsx'?"import OperacoesCampoNativoBridge from './OperacoesCampoNativoBridge';":f;
 try{
  for(const f of [...own,...retained]){await mkdir(dirname(join(directory,f)),{recursive:true});await writeFile(join(directory,f),contents(f));}
  const check=`const fs=require('node:fs');if(${JSON.stringify(own)}.some(f=>fs.existsSync(f)))process.exit(4);if(${JSON.stringify(retained)}.some(f=>!fs.existsSync(f)))process.exit(5);if(!fs.readFileSync('app/gestao/page.tsx','utf8').includes('PontoAdminRemoto'))process.exit(6);if(!fs.readFileSync('app/gestao/page.tsx','utf8').includes('ImportadorDespesasRemoto'))process.exit(8);process.exit(7)`;
  const env={...process.env,CAMPO_WEB_INDEPENDENTE:'1',GESTAO_MOBILE_INDEPENDENTE:'1',PONTO_WEB_INDEPENDENTE:'1',IMPORTADOR_WEB_INDEPENDENTE:'1',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_INDEPENDENTE:'0',AVANTAVENDAS_APP_INDEPENDENTE:'0',VENDAS_WEB_INDEPENDENTE:'0',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0'};
  for(const name of ['CAMPO_WEB_ORIGIN','GESTAO_MOBILE_ORIGIN','PONTO_WEB_ORIGIN','IMPORTADOR_WEB_ORIGIN'])delete env[name];
  const r=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env});assert.equal(r.status,7,r.stderr);
  for(const f of [...own,...retained])assert.equal(await readFile(join(directory,f),'utf8'),contents(f),f);
 }finally{await rm(directory,{recursive:true,force:true})}
});
