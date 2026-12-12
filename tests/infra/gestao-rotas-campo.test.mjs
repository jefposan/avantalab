import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';


test('Campo retira somente entradas próprias, mantém o Ponto e restaura a ponte Mobile e todos os bytes após falha',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-campo-test-'));
 const vendas=["app/recebimentos/page.tsx", "app/recebimentos/colaborador/page.tsx", "app/recebimentos/admin-incorporado/page.tsx", "app/api/recebimentos/agendar-servico/route.ts", "app/api/recebimentos/atualizar-colaborador/route.ts", "app/api/recebimentos/comprovante/route.ts", "app/api/recebimentos/comprovante-servico/route.ts", "app/api/recebimentos/concluir-aviso-servico/route.ts", "app/api/recebimentos/criar-colaborador/route.ts", "app/api/recebimentos/excluir-colaborador/route.ts", "app/api/recebimentos/gerenciar-agendamento-servico/route.ts", "app/api/recebimentos/reabrir-aviso-servico/route.ts", "app/api/recebimentos/redefinir-senha-colaborador/route.ts", "app/api/recebimentos/registrar/route.ts", "app/api/recebimentos/registrar-servico/route.ts", "app/api/recebimentos/resolver-email/route.ts", "app/api/recebimentos/solicitacao-voz/processar/route.ts", "app/api/recebimentos/solicitacao-voz/transcrever/route.ts", "app/api/recebimentos/verificar-acesso/route.ts", "public/recebimentos-manifest.json", "public/recebimentos-sw.js", "public/images/recebimentos-icon-180.png", "public/images/recebimentos-icon-192.png", "public/images/recebimentos-icon-512.png", "public/images/recebimentos-share-meta.jpg"];
 const controller="import OperacoesCampoNativoBridge from './OperacoesCampoNativoBridge';";
 const retained=['app/mobile/page.tsx','app/recebimentos/colaborador/ponto/page.tsx','app/api/ponto/campo/route.ts','app/projetos/components/Icon.tsx','app/projetos/components/Modal.tsx','app/projetos/projetos.module.css','app/custos/repository.ts','app/custos/custos.module.css','app/components/ModuloHeader.tsx','app/vendas/VendasIntegrado.tsx','app/vendas/sistema/VendasServicosPrototype.tsx','app/api/perfil-cadastro/route.ts','app/api/modulos/permissoes/route.ts','app/api/vendas/conta/route.ts','app/api/cron/fiscal/route.ts','app/marketplaces/page.tsx','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts'];
 try{
  for(const file of [...vendas,...retained]){await mkdir(dirname(join(directory,file)),{recursive:true});await writeFile(join(directory,file),file==='app/mobile/page.tsx'?controller:file);}
  for(const active of ['0','1']){
   const check=`const fs=require('node:fs');if(${JSON.stringify(vendas)}.some(f=>fs.existsSync(f)!==${active!=='1'}))process.exit(4);if(${JSON.stringify(retained)}.some(f=>!fs.existsSync(f)))process.exit(5);if(require('node:fs').readFileSync('app/mobile/page.tsx','utf8').includes('OperacoesCampoNativoRemotoBridge')!==${active==='1'})process.exit(6);process.exit(7);`;
   const result=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env:{...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:active,CAMPO_WEB_ORIGIN:'https://avanta-campo.vercel.app',PONTO_WEB_INDEPENDENTE:'0',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',PROJETOS_WEB_ORIGIN:'https://avanta-projetos.vercel.app',CUSTOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_ORIGIN:'https://avanta-custos.vercel.app', AVANTAVENDAS_APP_INDEPENDENTE:'0',VENDAS_WEB_INDEPENDENTE:'0',VENDAS_WEB_ORIGIN:'https://avanta-vendas-web.vercel.app',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0'}});
   assert.equal(result.status,7,result.stderr);
   for(const file of [...vendas,...retained])assert.equal(await readFile(join(directory,file),'utf8'),file==='app/mobile/page.tsx'?controller:file);
  }
 }finally{await rm(directory,{recursive:true,force:true});}
});
