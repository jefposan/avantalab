import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source=readFileSync(new URL('../../app/api/taxa-cdi/route.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function handler(fetch) {
  const logs = [], exports = {};
  vm.runInNewContext(compiled, {
    exports, fetch, AbortSignal, Response, Math, Number, String, Error, Set, Array,
    console: {error: (...args) => logs.push(JSON.parse(JSON.stringify(args)))},
    require: name => {
      assert.equal(name, 'next/server');
      return {NextResponse: {json: (data, init) => new Response(JSON.stringify(data), init)}};
    },
  });
  return {GET: exports.GET, runtime: exports.runtime, preferredRegion: exports.preferredRegion, logs};
}
const valid=()=>new Response(JSON.stringify([{data:'09/12/2026',valor:'0.050700'},{data:'10/12/2026',valor:'0,050788'}]),{headers:{'content-type':'application/json'}});

test('CDI recupera após resposta bruta inválida sem reaproveitar cache de fetch e mantém cache do resultado validado',async()=>{
 let recovered=false,originCalls=0,cached=null;const h=handler(async(_url,options)=>{assert.ok(options.signal instanceof AbortSignal);if(cached&&options.cache!=='no-store')return cached.clone();originCalls++;const response=recovered?valid():new Response('<html>ORIGEM_INVALIDA_NAO_LOGAR</html>',{status:200,headers:{'content-type':'text/html'}});if(options.next?.revalidate)cached=response.clone();return response;});
 const first=await h.GET();assert.equal(first.status,503);assert.equal(first.headers.get('cache-control'),'no-store');recovered=true;
 const second=await h.GET();assert.equal(second.status,200);assert.equal(originCalls,2);assert.equal(second.headers.get('cache-control'),'public, s-maxage=43200, stale-while-revalidate=86400');const data=await second.json();assert.equal(data.referencia,'10/12/2026');assert.equal(data.taxaDiariaPercentual,0.050788);assert.ok(Math.abs(data.taxaAnualPercentual-((1+0.050788/100)**252-1)*100)<1e-10);assert.equal(h.logs[0][1].etapa,'leitura_json');assert.ok(!JSON.stringify(h.logs).includes('ORIGEM_INVALIDA_NAO_LOGAR'));
});

test('CDI recusa corpo inesperado, valor vazio/zero e anual não finito sem cachear erro ou expor payload',async()=>{
 for(const body of [{erro:'CORPO_PRIVADO_NAO_LOGAR'},[],[null],[{data:'10/12/2026',valor:'0'}],[{data:'10/12/2026',valor:'abc'}],[{data:123,valor:'0.05'}],[{data:'10/12/2026',valor:'1e308'}]]){const h=handler(async()=>new Response(JSON.stringify(body),{headers:{'content-type':'application/json'}}));const response=await h.GET();assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');assert.deepEqual(await response.json(),{erro:'Não foi possível atualizar a Taxa DI agora.'});assert.equal(h.logs[0][1].etapa,'validacao');assert.ok(!JSON.stringify(h.logs).includes('CORPO_PRIVADO_NAO_LOGAR'));}
});

test('CDI distingue falha HTTP, rede e timeout apenas no log seguro do servidor',async()=>{
 for(const [fetch,expected] of [[async()=>new Response('SEGREDO_NAO_LOGAR',{status:503,headers:{'content-type':'text/html'}}),{statusOrigem:503,codigo:'FALHA_CONSULTA'}],[async()=>{throw Object.assign(Error('SEGREDO_NAO_LOGAR'),{cause:{code:'ECONNRESET'}})},{statusOrigem:null,codigo:'ECONNRESET'}],[async()=>{throw new DOMException('SEGREDO_NAO_LOGAR','TimeoutError')},{statusOrigem:null,codigo:'TIMEOUT'}]]){const h=handler(fetch),response=await h.GET();assert.equal(response.status,503);assert.equal(h.logs[0][1].etapa,'consulta');for(const [key,value]of Object.entries(expected))assert.equal(h.logs[0][1][key],value);assert.ok(!JSON.stringify(h.logs).includes('SEGREDO_NAO_LOGAR'));assert.ok(!(await response.text()).includes(expected.codigo));}
});

test('consulta pública CDI fixa execução compatível em São Paulo sem alterar outras rotas',()=>{const h=handler(async()=>valid());assert.equal(h.runtime,'edge');assert.equal(h.preferredRegion,'gru1');});
