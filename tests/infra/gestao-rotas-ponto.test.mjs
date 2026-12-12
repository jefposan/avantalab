import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';


test('Ponto retira funcionário, administração, entrada Campo, APIs e recursos e restaura tudo após falha',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'gestao-ponto-test-'));
 const vendas=["app/ponto/page.tsx", "app/ponto/administracao/page.tsx", "app/recebimentos/colaborador/ponto/page.tsx", "app/api/ponto/assinatura/route.ts", "app/api/ponto/campo/route.ts", "app/api/ponto/comprovante/[id]/route.ts", "app/api/ponto/documentos-rep-p/route.ts", "app/api/ponto/documentos-rep-p/espelho/route.ts", "app/api/ponto/documentos-rep-p/manual/route.ts", "app/api/ponto/reconhecimento-facial/cobranca/route.ts", "app/api/ponto/reconhecimento-facial/configuracao/route.ts", "app/api/ponto/reconhecimento-facial/resultado/route.ts", "app/api/ponto/reconhecimento-facial/sessao/route.ts", "app/api/ponto/reconhecimento-facial/status/route.ts", "app/api/ponto/resolver-email/route.ts", "app/api/ponto/verificar-acesso/route.ts", "app/api/criar-funcionario-ponto/route.ts", "app/api/atualizar-funcionario-ponto/route.ts", "app/api/excluir-funcionario-ponto/route.ts", "app/api/redefinir-senha-ponto/route.ts", "public/ponto-app.js", "public/ponto-sw.js", "public/ponto-manifest.json","public/images/ponto-share-meta.jpg","public/images/bg-ponto-facial.webp","public/images/avanta-ponto-icon-180.png","public/images/avanta-ponto-icon-192.png","public/images/avanta-ponto-icon-512.png","public/images/ponto-icon-180.png","public/images/ponto-icon-192.png"];
 const controller="import PontoAdminModal from '@/app/components/PontoAdminModal';\nonFechar={() => areaIntegradaRestrita ? fecharAreaRestrita() : setModalPontoAdmin(false)}";
 const retained=['app/gestao/page.tsx','app/projetos/components/Icon.tsx','app/projetos/components/Modal.tsx','app/projetos/projetos.module.css','app/custos/repository.ts','app/custos/custos.module.css','app/components/ModuloHeader.tsx','app/vendas/VendasIntegrado.tsx','app/vendas/sistema/VendasServicosPrototype.tsx','app/api/perfil-cadastro/route.ts','app/api/modulos/permissoes/route.ts','app/api/vendas/conta/route.ts','app/api/cron/fiscal/route.ts','app/marketplaces/page.tsx','app/api/modulos/marketplaces/conexoes/mercado-livre/callback/route.ts'];
 try{
  for(const file of [...vendas,...retained]){await mkdir(dirname(join(directory,file)),{recursive:true});await writeFile(join(directory,file),file==='app/gestao/page.tsx'?controller:file);}
  for(const active of ['0','1']){
   const check=`const fs=require('node:fs');if(${JSON.stringify(vendas)}.some(f=>fs.existsSync(f)!==${active!=='1'}))process.exit(4);if(${JSON.stringify(retained)}.some(f=>!fs.existsSync(f)))process.exit(5);if(require('node:fs').readFileSync('app/gestao/page.tsx','utf8').includes('PontoAdminRemoto')!==${active==='1'})process.exit(6);process.exit(7);`;
   const result=spawnSync(process.execPath,[resolve('scripts/compilar-gestao.mjs'),process.execPath,'-e',check],{cwd:directory,encoding:'utf8',env:{...process.env,IMPORTADOR_WEB_INDEPENDENTE:'0',CAMPO_WEB_INDEPENDENTE:'0',PONTO_WEB_INDEPENDENTE:active,PONTO_WEB_ORIGIN:'https://avanta-ponto.vercel.app',GESTAO_MOBILE_INDEPENDENTE:'0',CRM_WEB_INDEPENDENTE:'0',PROJETOS_WEB_INDEPENDENTE:'0',PROJETOS_WEB_ORIGIN:'https://avanta-projetos.vercel.app',CUSTOS_WEB_INDEPENDENTE:'0',CUSTOS_WEB_ORIGIN:'https://avanta-custos.vercel.app', AVANTAVENDAS_APP_INDEPENDENTE:'0',VENDAS_WEB_INDEPENDENTE:'0',VENDAS_WEB_ORIGIN:'https://avanta-vendas-web.vercel.app',MARKETPLACE_WEB_INDEPENDENTE:'0',AVANTAPRECOS_WEB_INDEPENDENTE:'0',SALDAO_PWA_INDEPENDENTE:'0'}});
   assert.equal(result.status,7,result.stderr);
   for(const file of [...vendas,...retained])assert.equal(await readFile(join(directory,file),'utf8'),file==='app/gestao/page.tsx'?controller:file);
  }
 }finally{await rm(directory,{recursive:true,force:true});}
});
