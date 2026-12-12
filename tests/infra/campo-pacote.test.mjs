import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {readFile,rm,access} from 'node:fs/promises';import {join} from 'node:path';
import ts from 'typescript';import {runInNewContext} from 'node:vm';
import {campoApis,campoPages,campoStatic,isCampoRoute} from '../../services/campo-web/management-routing.mjs';
import {campoSessionOwner} from '../../services/campo-web/native-session.mjs';
test('pacote Campo conserva APIs, PWA, offline e voz oficiais; não compila Ponto ou Gestão',async()=>{
 const output=execFileSync(process.execPath,['services/campo-web/package-build.mjs'],{encoding:'utf8'}).trim();
 try{
  const config=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));const entries=config.include.filter(isCampoRoute);assert.equal(entries.length,campoPages.length+campoApis.length);assert.equal(entries.length,19);
  for(const f of ['app/recebimentos/ColaboradorApp.tsx','app/recebimentos/data/offline.ts','app/recebimentos/data/repo.ts','app/recebimentos/voice/interpreter.ts','app/recebimentos/components/OperacoesCampoVoiceDock.tsx','app/recebimentos/acesso-colaborador.ts',...campoStatic.map(p=>'public'+p),...campoApis.map(p=>'app'+p+'/route.ts')])assert.deepEqual(await readFile(join(output,f)),await readFile(f),f);
  for(const f of ['app/gestao/page.tsx','app/mobile/page.tsx','app/ponto/page.tsx','app/recebimentos/colaborador/ponto/page.tsx','app/api/ponto/campo/route.ts'])await assert.rejects(access(join(output,f)),f);
  const source=await readFile(join(output,'app/recebimentos/RecebimentosPaginaClient.tsx'),'utf8');assert.doesNotMatch(source,/router\.(push|replace|prefetch)\(/);assert.doesNotMatch(source,/<Link/);
  const published=JSON.parse(await readFile(join(output,'vercel.json'),'utf8'));assert.equal(published.git.deploymentEnabled,false);assert.match(published.buildCommand,/node --test.+next build --webpack/);await assert.rejects(access(join(output,'.env.local')));await assert.rejects(access(join(output,'.vercel/project.json')));
  // Executa a seleção real do cliente do pacote sem acessar Supabase ou credenciais reais.
  const module=ts.transpileModule(await readFile(join(output,'app/lib/supabase.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  const client={auth:{origem:'sessao-mobile'},from(name){return {name,original:this===client}}};
  const parent={location:{origin:'https://avantalab.com.br',pathname:'/mobile'},__AVANTALAB_MOBILE_SUPABASE_CLIENT__:client};const win={location:{origin:parent.location.origin,pathname:'/recebimentos/admin-incorporado'},parent};let created=0;const exports={};
  runInNewContext(module,{exports,window:win,process:{env:{NEXT_PUBLIC_SUPABASE_URL:'https://teste.invalid',NEXT_PUBLIC_SUPABASE_ANON_KEY:'publica-ficticia'}},Proxy,Reflect,require:id=>id==='@supabase/supabase-js'?{createClient(){created++;return {}}}:{campoSessionOwner}});
  assert.equal(created,0);assert.equal(exports.supabase.auth,client.auth);assert.deepEqual(exports.supabase.from('teste'),{name:'teste',original:true});
 }finally{await rm(output,{recursive:true,force:true})}
});
test('pacote Gestão Mobile troca a ponte somente com a flag Campo ligada e inclui seu contrato',async()=>{
 for(const flag of ['0','1']){
  const output=execFileSync(process.execPath,['services/gestao-mobile/package-build.mjs'],{encoding:'utf8',env:{...process.env,CAMPO_WEB_INDEPENDENTE:flag}}).trim();
  try{const page=await readFile(join(output,'app/mobile/page.tsx'),'utf8');assert.ok(page.includes("from './"+(flag==='1'?'OperacoesCampoNativoRemotoBridge':'OperacoesCampoNativoBridge')+"'"));await access(join(output,'services/campo-web/native-session.mjs'));await access(join(output,'app/mobile/OperacoesCampoNativoRemotoBridge.tsx'));}finally{await rm(output,{recursive:true,force:true})}
 }
});
