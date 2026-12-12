import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {readFile,rm,access} from 'node:fs/promises';import {join} from 'node:path';
import {pontoPages,pontoApis,pontoStatic,isPontoRoute} from '../../services/ponto-web/management-routing.mjs';
test('pacote Ponto preserva tela oficial, operações, endpoints e recursos; entrada Campo não arrasta todo o módulo',async()=>{
 const output=execFileSync(process.execPath,['services/ponto-web/package-build.mjs'],{encoding:'utf8'}).trim();
 try{
  const config=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));const entries=config.include.filter(f=>isPontoRoute(f));assert.equal(entries.length,pontoPages.length+pontoApis.length);assert.equal(entries.length,20);
  for(const f of entries)assert.deepEqual(await readFile(join(output,f)),await readFile(f),f);
  for(const f of [...pontoStatic.map(p=>'public'+p),'app/components/PontoAdminModal.tsx','app/components/PontoFacialLiveness.tsx','app/ponto/PontoScripts.tsx','app/ponto/PontoAdminWorkspace.tsx','proxy.ts'])assert.deepEqual(await readFile(join(output,f)),await readFile(f),f);
  for(const f of ['app/gestao/page.tsx','app/recebimentos/page.tsx','app/recebimentos/colaborador/page.tsx','app/mobile/page.tsx','app/api/pontos-restauracao/route.ts'])await assert.rejects(access(join(output,f)),f);
  const gestao=await readFile('app/gestao/page.tsx','utf8');const start=gestao.indexOf('  async function carregarFuncionariosPonto()'),end=gestao.indexOf('  async function sincronizarAgendaSupabaseWeb()',start);assert.ok((await readFile(join(output,'app/ponto/PontoAdminWorkspace.tsx'),'utf8')).includes(gestao.slice(start,end)),'Operações de Ponto preservadas da main auditada');
  const published=JSON.parse(await readFile(join(output,'vercel.json'),'utf8'));assert.equal(published.git.deploymentEnabled,false);assert.match(published.buildCommand,/node --test.+next build --webpack/);await assert.rejects(access(join(output,'.env.local')));await assert.rejects(access(join(output,'.vercel/project.json')));
 }finally{await rm(output,{recursive:true,force:true})}
});
