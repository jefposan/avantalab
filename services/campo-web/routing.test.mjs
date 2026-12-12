import test from 'node:test';import assert from 'node:assert/strict';
import {isCampoRoute,isCampoAsset,campoRoutes,campoApis} from './management-routing.mjs';
import {campoSessionOwner,campoAdminAccessAllowed,readCampoBridge} from './native-session.mjs';
test('Campo possui suas telas, dezesseis APIs e seis recursos; Ponto e serviços centrais não são capturados',()=>{
 for(const f of ['app/recebimentos/page.tsx','app/recebimentos/colaborador/page.tsx','app/recebimentos/admin-incorporado/page.tsx','app/api/recebimentos/registrar/route.ts','app/api/recebimentos/solicitacao-voz/processar/route.ts'])assert.ok(isCampoRoute(f));
 for(const f of ['app/recebimentos/colaborador/ponto/page.tsx','app/api/ponto/campo/route.ts','app/api/cobranca/estado/route.ts'])assert.equal(isCampoRoute(f),false);
 assert.equal(campoApis.length,16);assert.ok(isCampoAsset('public/recebimentos-sw.js'));assert.equal(isCampoAsset('public/mobile-supabase.js'),false);assert.equal(isCampoAsset('public/ponto-sw.js'),false);
 for(const r of campoRoutes())assert.equal(r.destination,'https://avanta-campo.vercel.app'+r.source);
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>campoRoutes(bad));
});
test('cliente de sessão proprietário só é compartilhado com a moldura nativa conhecida de mesma origem',()=>{
 const parent={location:{origin:'https://avantalab.com.br',pathname:'/mobile'},__AVANTALAB_MOBILE_SUPABASE_CLIENT__:{auth:{}}};const child={location:{origin:parent.location.origin,pathname:'/recebimentos/admin-incorporado'},parent};
 assert.equal(campoSessionOwner(child),parent);
 for(const w of [{...child,location:{...child.location,pathname:'/recebimentos/colaborador'}},{...child,parent:{...parent,location:{...parent.location,origin:'https://intruso.invalid'}}},{...child,parent:{...parent,location:{...parent.location,pathname:'/outro'}}},{...child,parent:{...parent,__AVANTALAB_MOBILE_SUPABASE_CLIENT__:null}}])assert.equal(campoSessionOwner(w),w);
 const blocked={...child};Object.defineProperty(blocked,'parent',{get(){throw Error('SecurityError')}});assert.equal(campoSessionOwner(blocked),blocked);
});
test('ponte recusa outras janelas, origem, empresa, instância e ações; perfil administrativo é reconfirmado',()=>{
 const source={},c={source,origin:'https://avantalab.com.br',empresaId:'empresa',ponte:'instancia'};const e={source,origin:c.origin,data:{type:'avanta:campo:nativo:v1',empresaId:c.empresaId,ponte:c.ponte,action:'ready'}};
 assert.deepEqual(readCampoBridge(e,c),{action:'ready'});
 for(const bad of [{...e,source:{}},{...e,origin:'https://intruso.invalid'},{...e,data:{...e.data,empresaId:'outra'}},{...e,data:{...e.data,ponte:'outra'}},{...e,data:{...e.data,action:'registrar'}}])assert.equal(readCampoBridge(bad,c),null);
 const access={ok:true,empresa:{id:'empresa'},perfil:'administrador',podeGerenciarModulo:true};assert.ok(campoAdminAccessAllowed(access,'empresa'));assert.equal(campoAdminAccessAllowed(access,'outra'),false);
 for(const perfil of ['operador_completo','operador_simples','funcionario_ponto','colaborador'])assert.equal(campoAdminAccessAllowed({...access,perfil},'empresa'),false);
 assert.equal(campoAdminAccessAllowed({...access,podeGerenciarModulo:false},'empresa'),false);
});
