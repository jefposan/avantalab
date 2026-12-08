import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks,stripTypeScriptTypes} from 'node:module';
import {runInNewContext} from 'node:vm';
import {packageDimensionFields,packageMeasureInBaseUnit} from '../../app/modules/marketplaces/publication-shipping.ts';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const hook=registerHooks({resolve(s,c,next){
 if(s==='server-only')return {url:'data:text/javascript,export {}',shortCircuit:true};
 if(s==='./public-price-page')return {url:'data:text/javascript,'+encodeURIComponent('export async function readPublicPricePage(url){return globalThis.qualityTestPages.get(url)||null}'),shortCircuit:true};
 const file=s.startsWith('.')&&c.parentURL?.startsWith('file:')?resolve(dirname(new URL(c.parentURL).pathname),s):null;if(file&&existsSync(file+'.ts'))return next(pathToFileURL(file+'.ts').href,c);return next(s,c);
}});
const {verifyQualityWebFacts}=await import('../../app/modules/marketplaces/quality-web-evidence.ts');
const {researchQualityFacts}=await import('../../app/modules/marketplaces/services/quality-web-research.ts');
const {qualityUsageCost}=await import('../../app/modules/marketplaces/quality-ai.ts');hook.deregister();
const url='https://fabricante.example/produto/aq-100',identity={name:'Aquecedor Kian AQ-100 1500W',ean:'7899710028120',brand:'Kian',model:'AQ-100'};
const page=(ean=identity.ean,name=identity.name)=>`<html><h1>${name}</h1><p>Potência: 1500 W. EAN ${ean}</p><script type="application/ld+json">${JSON.stringify({'@type':'Product',name,gtin13:ean,model:'AQ-100',brand:{name:'Kian'}})}</script></html>`;
const candidate={field:'POWER',value:'1500 W',evidence:'Potência: 1500 W.',source_url:url};
test('fonte exata, trecho literal e variante confirmados; rejeita EAN/modelo incorreto e prova inventada',()=>{
 const facts=verifyQualityWebFacts(page(),identity,[candidate],url);assert.equal(facts.length,1);assert.equal(facts[0].sourceUrl,url);assert.equal(facts[0].value,'1500 W');
 assert.equal(verifyQualityWebFacts(page('7899882311471'),identity,[candidate],url).length,0);
 assert.equal(verifyQualityWebFacts(page(identity.ean,'Kian AQ-200 1500W'),identity,[candidate],url).length,0);
 assert.equal(verifyQualityWebFacts(page(),identity,[{...candidate,evidence:'Potência: 2000 W.',value:'2000 W'}],url).length,0);
 assert.equal(verifyQualityWebFacts(page(),identity,[{...candidate,evidence:'Potência: 1500 W.',value:'220 V'}],url).length,0);
 assert.equal(verifyQualityWebFacts(page()+page(),identity,[candidate],url).length,0);
 assert.equal(verifyQualityWebFacts(`<h1>Fogão de cozinha</h1><p>Produtos recomendados: EAN ${identity.ean}. Potência: 1500 W.</p>`,{name:'Geladeira Brastemp',ean:identity.ean},[candidate],url).length,0);
});
test('pesquisa uma vez, mini com limite de ferramentas, só usa fonte citada/lida e contabiliza chamadas',async()=>{
 const previous=globalThis.fetch;let calls=0,usage;globalThis.qualityTestPages=new Map([[url,{url,html:page()}]]);
 globalThis.fetch=async(target,options)=>{calls++;assert.equal(target,'https://api.openai.com/v1/responses');const body=JSON.parse(options.body);assert.equal(body.model,'gpt-5.4-mini');assert.equal(body.max_tool_calls,2);assert.equal(body.tool_choice,'required');return Response.json({status:'completed',usage:{input_tokens:1000,output_tokens:100},output:[{type:'web_search_call',action:{sources:[{url}]}},{type:'message',content:[{type:'output_text',text:JSON.stringify({facts:[candidate,{...candidate,source_url:'https://inventada.example/p/aq100'}]})}]}]});};
 try{const field={id:'POWER',name:'Potência',type:'number_unit',options:[],units:['W']};const result=await researchQualityFacts('fake',identity,[field],u=>usage=u);assert.equal(result.length,1);assert.equal(calls,1);assert.deepEqual(usage,{inputTokens:1000,outputTokens:100,webCalls:1});assert.equal(qualityUsageCost(1000,100,1),11200);assert.equal(qualityUsageCost(60000,3000,2),78500);assert.equal(qualityUsageCost(1,1,3),100000);
 globalThis.qualityTestPages.clear();assert.deepEqual(await researchQualityFacts('fake',identity,[field],()=>{}),[]);assert.equal(calls,2);}
 finally{globalThis.fetch=previous;delete globalThis.qualityTestPages;}
});
test('preenchimento complementar é definido no cadastro; contas adicionais permitem ajustar preço e frete',()=>{
 assert.match(readFileSync('app/marketplaces/NewListing.tsx','utf8'),/PublicationOptionalAttributes fields=/);
 const multi=readFileSync('app/marketplaces/MultiAccountPublication.tsx','utf8');assert.doesNotMatch(multi,/PublicationOptionalAttributes fields=/);assert.match(multi,/Preço nesta conta/);assert.match(multi,/o preço e as opções de frete podem variar em Publicações distintas/i);
 const ui=readFileSync('app/marketplaces/QualityAIReview.tsx','utf8');assert.match(ui,/Preencher ficha técnica/);assert.match(ui,/data.suggestions.length>0/);assert.match(ui,/href=\{s.sourceUrl\}/);
 const service=readFileSync('app/modules/marketplaces/services/mercadolivre-publication.ts','utf8');assert.match(service,/prepared.optionalAttributes/);assert.match(service,/if\(!value\)continue/);
});
test('rascunho por EAN exige código na fonte e prova da voltagem na variante certa', () => {
 const oster = {name:'',ean:'7898700216080',requireExactEan:true};
 const html = '<h1>Fritadeira Oster OFRT780</h1><p>127 V EAN 7898700216080. 220 V EAN 7898700216097.</p>';
 const voltage = {field:'VOLTAGE',value:'127 V',evidence:'127 V EAN 7898700216080.',source_url:url};
 assert.equal(verifyQualityWebFacts(html,oster,[voltage],url).length,1);
 assert.equal(verifyQualityWebFacts(html,oster,[{...voltage,value:'220 V',evidence:'220 V EAN 7898700216097.'}],url).length,0);
 assert.equal(verifyQualityWebFacts(html, {...oster,ean:'7899882311471'},[voltage],url).length,0);
});

test('ficha da Oster recupera medidas individuais e alinha modelo e tensão ao EAN', () => {
 const html = `<h1>Fritadeira Oven Fryer 12L Oster</h1><table>
 <tr><th>Modelo</th><td>OFRT780-127</td><td>OFRT780-220</td></tr>
 <tr><th>Tensão</th><td>127V / 220V</td></tr>
 <tr><th>Código de barras</th><td>7898700216080 7898700216097</td></tr>
 <tr><th>Potência</th><td>1800W</td></tr><tr><th>Capacidade</th><td>12 L</td></tr>
 <tr><th>Medidas Embalagem Indiv. [LxAxP]</th><td>390x428x347 mm</td></tr>
 <tr><th>Peso Embalagem Indiv. [Kg]</th><td>7,75 Kg</td></tr>
 <tr><th>Peso Embalagem Master [Kg]</th><td>8,45 Kg</td></tr></table>`;
 const get = ean => Object.fromEntries(verifyQualityWebFacts(html,{ean,name:'',requireExactEan:true},[],url).map(fact=>[fact.field,fact]));
 const values = get('7898700216080');
 assert.equal(values.MODEL.value,'OFRT780-127');
 assert.equal(values.VOLTAGE.value,'127V');
 assert.equal(get('7898700216097').VOLTAGE.value,'220V');
 assert.equal(values.POWER.value,'1800W');
 assert.equal(values.TOTAL_CAPACITY.value,'12 L');
 const service=readFileSync('app/modules/marketplaces/services/registration-ai.ts','utf8');
 const packageFacts=runInNewContext(stripTypeScriptTypes(service.slice(service.indexOf('function packageFacts'),service.indexOf('export async')))+'\npackageFacts',{packageDimensionFields,packageMeasureInBaseUnit});
 assert.equal(Array.from(packageFacts(values.PACKAGE_DIMENSIONS),fact=>fact.value).join(','),'42.8 cm,39 cm,34.7 cm');
 assert.equal(packageFacts(values.PACKAGE_WEIGHT)[0].value,'7.75 kg');
 assert.equal(packageFacts({...values.PACKAGE_WEIGHT,evidence:'Peso da embalagem master 8,45 Kg'}).length,0);
 assert.deepEqual(get('7899882311471'),{});
});

test('cadastro envia todos os campos solicitados e informa os obrigatórios em uma consulta', async () => {
 const previous=globalThis.fetch;
 const fields=Array.from({length:38},(_,i)=>({id:`FIELD_${i}`,name:`Campo ${i}`,type:'string',required:i===0,options:[],units:[]}));
 let requests=0;
 globalThis.qualityTestPages=new Map();
 globalThis.fetch=async(_target,options)=>{
  requests++;
  const body=JSON.parse(options.body);
  assert.equal(body.max_tool_calls,4);
  const requested=JSON.parse(body.input).fields;
  assert.equal(requested.length,38);
  assert.equal(requested[0].required,true);
  assert.equal(requested.at(-1).id,'FIELD_37');
  return Response.json({status:'completed',output:[
   {type:'web_search_call',action:{sources:[]}},
   {type:'message',content:[{type:'output_text',text:'{"facts":[]}'}]},
  ]});
 };
 try {
  assert.deepEqual(await researchQualityFacts('fake',{name:'Oster OFRT780',ean:'7898700216080',requireExactEan:true},fields,()=>{}),[]);
  assert.equal(requests,1);
 } finally { globalThis.fetch=previous; delete globalThis.qualityTestPages; }
});
