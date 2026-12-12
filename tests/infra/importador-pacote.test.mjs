import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {readFile,rm,access} from 'node:fs/promises';import {join} from 'node:path';
import {isImportadorRoute,importadorPages,importadorApis,importadorStatic} from '../../services/importador-web/management-routing.mjs';
import {importadorBridgeFor,importadorBridgeKey} from '../../services/importador-web/host-bridge.mjs';
import ts from 'typescript';import {runInNewContext} from 'node:vm';
test('pacote Importador conserva APIs, componente de conferência, modelo e contrato financeiro',async()=>{
 const output=execFileSync(process.execPath,['services/importador-web/package-build.mjs'],{encoding:'utf8'}).trim();
 try{
  const config=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));assert.equal(config.include.filter(isImportadorRoute).length,5);
  for(const f of [...importadorPages.map(p=>'app'+p+'/page.tsx'),...importadorApis.map(p=>'app'+p+'/route.ts'),...importadorStatic.map(p=>'public'+p),'app/modules/importador-despesas/components/ImportadorDespesasModal.tsx','app/modules/importador-despesas/lib/confirmacao.ts','app/modules/importador-despesas/lib/rascunho.ts'])assert.deepEqual(await readFile(join(output,f)),await readFile(f),f);
  for(const f of ['app/gestao/page.tsx','app/mobile/page.tsx','.env.local','.vercel/project.json'])await assert.rejects(access(join(output,f)),f);
  const vc=JSON.parse(await readFile(join(output,'vercel.json'),'utf8'));assert.equal(vc.git.deploymentEnabled,false);assert.match(vc.buildCommand,/node --test.+next build --webpack/);
  const module=ts.transpileModule(await readFile(join(output,'app/lib/supabase.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  const client={auth:{origem:'gestao'},from(name){return{name,same:this===client}}};const ponte='20000000-0000-4000-8000-000000000002';const win={location:{origin:'https://avantalab.com.br',pathname:'/importador-despesas/incorporado',search:'?empresaId=empresa&ponte='+ponte}};win.parent={location:{origin:win.location.origin},[importadorBridgeKey]:new Map([[ponte,{empresaId:'empresa',frameWindow:()=>win,getClient:()=>client}]])};const exports={};let created=0;
  runInNewContext(module,{exports,window:win,process:{env:{NEXT_PUBLIC_SUPABASE_URL:'https://teste.invalid',NEXT_PUBLIC_SUPABASE_ANON_KEY:'publica'}},Proxy,Reflect,require:id=>id==='@supabase/supabase-js'?{createClient(){created++;return{}}}:{importadorBridgeFor}});assert.equal(created,0);assert.equal(exports.supabase.auth,client.auth);assert.deepEqual(exports.supabase.from('teste'),{name:'teste',same:true});
 }finally{await rm(output,{recursive:true,force:true})}
});
