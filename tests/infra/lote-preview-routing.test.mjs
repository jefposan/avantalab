import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync}from'node:fs';import ts from 'typescript';import {runInNewContext}from'node:vm';
import * as routing from '../../app/lib/lote-preview-routing.mjs';
const hash='a'.repeat(40),host='avantalab-ficticio-jeff-projetos.vercel.app';
const config=()=>({schemaVersion:1,id:'b'.repeat(32),sourceMainSha:hash,expiresAt:Date.now()+3600000,origins:Object.fromEntries(Object.entries(routing.loteModules).map(([id,m])=>[id,'https://'+m.name+'-ficticio-jeff-projetos.vercel.app']))});
const options=()=>({config:config(),hash,projectId:routing.gestaoProject,deploymentHost:host,requestUrl:'https://'+host+'/api/validacao-lote/ponto/ponto?teste=1',host,id:'ponto',path:'/ponto'});
test('hosts públicos, projeto alheio e Host adulterado nunca ativam encaminhamento de preview',()=>{
 for(const production of ['avantalab.com.br','app.avantalab.com.br','ponto.avantalab.com.br','avantalab.vercel.app'])assert.equal(routing.loteRequestDestination({...options(),requestUrl:'https://'+production+'/ponto',host:production}),null);
 for(const m of Object.values(routing.loteModules))assert.equal(routing.loteRequestDestination({...options(),projectId:m.project}),null);
 assert.equal(routing.loteRequestDestination({...options(),host:'avantalab.com.br'}),null);
 const a=routing.loteRequestDestination(options());assert.equal(a.destination.origin,config().origins.ponto);assert.equal(a.destination.pathname,'/ponto');assert.equal(a.destination.search,'?teste=1');
 assert.ok(routing.loteRequestDestination({...options(),requestUrl:'https://'+routing.loteValidationHost+'/ponto',host:routing.loteValidationHost}));
});
test('configuração precisa da mesma main, prazo, sete projetos exatos e origem HTTPS sem credenciais',()=>{
 assert.throws(()=>routing.validateLoteConfig(config(),'c'.repeat(40)));assert.throws(()=>routing.validateLoteConfig({...config(),expiresAt:0},hash));
 assert.throws(()=>routing.validateLoteConfig({...config(),segredo:'nao-permitido'},hash));
 for(const origin of ['https://evil.example','http://avanta-ponto-ficticio-jeff-projetos.vercel.app','https://u:p@avanta-ponto-ficticio-jeff-projetos.vercel.app','https://avanta-ponto-ficticio-jeff-projetos.vercel.app/caminho'])assert.throws(()=>routing.validateLoteConfig({...config(),origins:{...config().origins,ponto:origin}},hash));
});
test('rotas vêm dos módulos oficiais, parâmetros funcionam e o destino não permite fuga ou mistura',()=>{
 assert.equal(routing.loteSourceMatches('/foo.js','/foo.js'),true);assert.equal(routing.loteSourceMatches('/foo.js','/fooXjs'),false);
 assert.equal(routing.loteSourceMatches('/api/ponto/comprovante/:id','/api/ponto/comprovante/id-ficticio'),true);
 assert.equal(routing.loteSourceMatches('/ponto-assets/_next/:path*','/ponto-assets/_next/static/a.js'),true);
 for(const path of ['//evil.example','/api/modulos/permissoes','/projetos'])assert.equal(routing.loteRequestDestination({...options(),path}),null);
 const rewrites=routing.lotePreviewRewrites(config(),host);assert.ok(rewrites.length>100);assert.equal(rewrites[0].source,'/ponto');
 for(const rewrite of rewrites){assert.ok([host,routing.loteValidationHost].some(h=>new RegExp('^'+rewrite.has[0].value+'$').test(h)));assert.ok(rewrite.destination.startsWith('/api/validacao-lote/'));assert.equal(rewrite.has[0].type,'host');}
 assert.deepEqual(routing.lotePreviewRewrites(undefined,host),[]);
});
function fixture({denied=false,method='POST',path='/api/ponto/verificar-acesso'}={}){
 const events=[],cfg=config(),env={AVANTA_LOTE_PREVIEW_CONFIG:JSON.stringify(cfg),AVANTA_LOTE_SHA:hash,VERCEL_PROJECT_ID:routing.gestaoProject,VERCEL_URL:host};
 const bypass='segredo-ficticio-somente-servidor';env['AVANTA_LOTE_'+cfg.id.toUpperCase()+'_PONTO_BYPASS']=bypass;
 class NR extends Response{static json(value,init){return Response.json(value,init)}}
 const exports={};const code=ts.transpileModule(readFileSync('app/api/validacao-lote/[[...path]]/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 runInNewContext(code,{exports,require:id=>id==='next/server'?{NextRequest:Request,NextResponse:NR}:id.includes('lote-preview-routing')?routing:{async protegerApiPorLiberacao(request){events.push({kind:'guard',url:request.url,body:await request.json()});return denied?Response.json({mensagem:'Negado'},{status:403}):null;}},process:{env},Headers,Response,Request,URL,AbortSignal,encodeURIComponent,fetch:async(url,init)=>{events.push({kind:'fetch',url:String(url),body:JSON.parse(new TextDecoder().decode(init.body)),headers:init.headers});return new Response('{"ok":true}',{headers:{'content-type':'application/json','content-encoding':'gzip','content-length':'999','x-vercel-protection-bypass':bypass,'set-cookie':'sessao=teste; Domain=avanta-ponto-ficticio-jeff-projetos.vercel.app; Path=/; HttpOnly'}});}});
 const request=new Request('https://'+host+'/api/validacao-lote/ponto'+path,{method,headers:{host,authorization:'Bearer sessao-ficticia','content-type':'application/json'},body:JSON.stringify({empresaId:'empresa-ficticia'})});
 return {events,exports,request,bypass,context:{params:Promise.resolve({path:['ponto',...path.split('/').slice(1)]})}};
}
test('API preserva corpo e sessão, reconfirma liberação na rota original e não expõe bypass',async()=>{
 const f=fixture(),response=await f.exports.POST(f.request,f.context);assert.equal(response.status,200);
 assert.deepEqual(f.events.map(e=>e.kind),['guard','fetch']);assert.ok(f.events[0].url.endsWith('/api/ponto/verificar-acesso'));
 assert.equal(f.events[1].headers.get('authorization'),'Bearer sessao-ficticia');assert.equal(f.events[1].headers.get('x-vercel-protection-bypass'),f.bypass);assert.deepEqual(f.events[1].body,{empresaId:'empresa-ficticia'});
 assert.equal(response.headers.get('x-vercel-protection-bypass'),null);assert.equal(response.headers.get('content-encoding'),null);assert.equal(response.headers.get('content-length'),null);assert.equal(response.headers.get('cache-control'),'no-store');assert.doesNotMatch(response.headers.get('set-cookie'),/Domain=/);assert.equal((await response.text()).includes(f.bypass),false);
});
test('permissão negada não chega ao módulo e não altera a resposta de acesso',async()=>{
 const f=fixture({denied:true}),response=await f.exports.POST(f.request,f.context);assert.equal(response.status,403);assert.deepEqual(f.events.map(e=>e.kind),['guard']);
});
