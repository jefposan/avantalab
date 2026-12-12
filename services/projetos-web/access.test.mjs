import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
process.env.NEXT_PUBLIC_SUPABASE_URL='https://fixture.supabase.co';process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='fixture-anon';process.env.SUPABASE_SERVICE_ROLE_KEY='fixture-service';
const company='10000000-0000-4000-8000-000000000001';let role=null,external=false,shares=[],writes=[];
const original={companyId:company,people:[{id:'editor-person'},{id:'observer-person'},{id:'private-person'}],projects:[{id:'editable',companyId:company,title:'Original',participantIds:['editor-person']},{id:'observer',companyId:company,title:'Read only',participantIds:['observer-person']},{id:'private',companyId:company,title:'Private',participantIds:['private-person']}]};
const db={from(table){const q={select(){return q},eq(){return q},maybeSingle:async()=>({data:{documento:structuredClone(original)},error:null}),upsert(value){writes.push(value);return q},update(value){writes.push(value);return q},then(resolve){return Promise.resolve({data:table==='projetos_compartilhamentos'?shares:[],error:null}).then(resolve)}};return q}};
globalThis.__projectFixture={auth:async(_r,id)=>role&&id===company?{db,vinculo:{perfil:role},usuario:{id:'user'}}:null,client:(_url,key)=>key==='fixture-service'?db:{auth:{getUser:async()=>({data:{user:external?{id:'guest'}:null},error:null})}}};
const hooks=registerHooks({resolve(s,c,n){if(s==='next/server')return n('next/server.js',c);if(s==='@/app/lib/cobranca-servidor')return{url:'data:text/javascript,'+encodeURIComponent('export const autenticarPerfilCobranca=(...a)=>globalThis.__projectFixture.auth(...a)'),shortCircuit:true};if(s==='@supabase/supabase-js')return{url:'data:text/javascript,'+encodeURIComponent('export const createClient=(...a)=>globalThis.__projectFixture.client(...a)'),shortCircuit:true};return n(s,c)}});
const {GET,PUT}=await import('../../app/api/modulos/projetos/documento/route.ts');hooks.deregister();
const request=(documento)=>new Request('https://avantalab.com.br/api/modulos/projetos/documento?empresaId='+company,documento?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({empresaId:company,documento})}:undefined);
test.beforeEach(()=>{role=null;external=false;shares=[];writes=[]});
test('Gestor, administrador e operador completo preservam leitura e gravação; operador simples lê sem gravar',async()=>{
 for(role of ['gestor_master','administrador','operador_completo']){assert.equal((await GET(request())).status,200);assert.equal((await PUT(request(original))).status,200)}
 assert.equal(writes.length,3);role='operador_simples';assert.equal((await GET(request())).status,200);assert.equal((await PUT(request(original))).status,403);assert.equal(writes.length,3);
});
test('sem sessão não lê nem grava documento',async()=>{assert.equal((await GET(request())).status,403);assert.equal((await PUT(request(original))).status,403);assert.equal(writes.length,0)});
test('convidado observador recebe somente seu projeto e pessoas vinculadas, sem escrita',async()=>{
 external=true;shares=[{projeto_id:'observer',acesso:'observador'}];const r=await GET(request());assert.equal(r.status,200);const d=(await r.json()).documento;assert.deepEqual(d.projects.map(p=>p.id),['observer']);assert.deepEqual(d.people.map(p=>p.id),['observer-person']);assert.equal((await PUT(request({projects:d.projects}))).status,403);assert.equal(writes.length,0);
});
test('editor externo não altera projeto privado ou de observador; gravação conserva conteúdo não compartilhado',async()=>{
 external=true;shares=[{projeto_id:'editable',acesso:'editor'},{projeto_id:'observer',acesso:'observador'}];
 assert.equal((await PUT(request({projects:[{id:'private',title:'Changed'}]}))).status,403);
 assert.equal((await PUT(request({projects:[{id:'observer',title:'Changed'}]}))).status,403);assert.equal(writes.length,0);
 assert.equal((await PUT(request({people:[],projects:[{...original.projects[0],companyId:'forged',title:'Updated'}]}))).status,200);
 const saved=writes[0].documento;assert.equal(saved.projects[0].title,'Updated');assert.equal(saved.projects[0].companyId,company);assert.deepEqual(saved.projects.slice(1),original.projects.slice(1));assert.deepEqual(saved.people,original.people);
});
test.after(()=>delete globalThis.__projectFixture);
