import test from 'node:test';import assert from 'node:assert/strict';
import {isPontoRoute,isPontoAsset,pontoRoutes,pontoApis} from './management-routing.mjs';
import {readPontoBridge,pontoAdminAccessAllowed} from './admin-bridge.mjs';
const empresaId='10000000-0000-4000-8000-000000000001',ponte='20000000-0000-4000-8000-000000000002';
test('Ponto separa funcionário, administração, entrada Campo e APIs sem capturar outros serviços',()=>{
 for(const f of ['app/ponto/page.tsx','app/ponto/administracao/page.tsx','app/recebimentos/colaborador/ponto/page.tsx','app/api/ponto/comprovante/[id]/route.ts','app/api/criar-funcionario-ponto/route.ts','app/api/excluir-funcionario-ponto/route.ts'])assert.ok(isPontoRoute(f),f);
 for(const f of ['app/recebimentos/page.tsx','app/recebimentos/colaborador/page.tsx','app/api/admin-rep-p-afd/route.ts','app/api/cobranca/estado/route.ts','app/api/pontos-restauracao/route.ts','app/api/modulos/acesso/route.ts'])assert.equal(isPontoRoute(f),false,f);
 for(const f of ['public/ponto-app.js','public/ponto-sw.js','public/ponto-manifest.json'])assert.ok(isPontoAsset(f));
 assert.equal(isPontoAsset('public/mobile-supabase.js'),false);assert.equal(isPontoAsset('public/recebimentos-sw.js'),false);
 for(const r of pontoRoutes()){assert.equal(r.destination,'https://avanta-ponto.vercel.app'+r.source);assert.doesNotMatch(r.source,/\[/)}
 assert.ok(pontoApis.length>10);for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>pontoRoutes(bad));
});
test('ponte recusa origem, janela, perfil, instância ou ação divergentes e não retorna dados arbitrários',()=>{
 const source={},other={},context={origin:'https://avantalab.com.br',source,empresaId,ponte};
 const valid={origin:context.origin,source,data:{type:'avanta:ponto:admin:v1',empresaId,ponte,action:'ready',token:'nao-transferir'}};
 assert.deepEqual(readPontoBridge(valid,context),{action:'ready'});
 for(const e of [{...valid,origin:'https://intruso.invalid'},{...valid,source:other},{...valid,data:{...valid.data,ponte:empresaId}},{...valid,data:{...valid.data,empresaId:ponte}},{...valid,data:{...valid.data,action:'contratar'}}])assert.equal(readPontoBridge(e,context),null);
 assert.equal(readPontoBridge(valid,{...context,source:null}),null);
});
test('confirmação de administração exige empresa certa, papel e direito retornado pelo servidor',()=>{
 const a={ok:true,empresa:{id:empresaId},perfil:'gestor_master',podeGerenciarModulo:true};
 for(const perfil of ['gestor_master','administrador'])assert.equal(pontoAdminAccessAllowed({...a,perfil},empresaId),true);
 for(const perfil of ['operador_completo','operador_simples','funcionario_ponto',null])assert.equal(pontoAdminAccessAllowed({...a,perfil},empresaId),false);
 assert.equal(pontoAdminAccessAllowed(a,ponte),false);assert.equal(pontoAdminAccessAllowed({...a,podeGerenciarModulo:false},empresaId),false);assert.equal(pontoAdminAccessAllowed({...a,ok:false},empresaId),false);
});
