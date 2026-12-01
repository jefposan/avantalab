import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import vm from 'node:vm';import ts from 'typescript';
import {formatarMoedaDigitada} from '../../app/lib/formatters.ts';
import * as model from '../../app/modules/marketplaces/product-shopping-link.ts';import {postSummary,postPrimaryColor,suggestedPostVoltage,POST_CONDITIONS,productPostConditionIssue} from '../../app/modules/marketplaces/product-post.ts';
const require=createRequire(import.meta.url),code=readFileSync('app/marketplaces/ProductPostFlow.tsx','utf8'),names=[...code.matchAll(/\[(\w+),set\w+\]=useState/g)].map(x=>x[1]);
const context=()=>({stock:{warehousesReady:true,warehouses:[{is_online:true,name:'Online',quantity:1},{is_online:false,name:'Saldão',quantity:1}]},referencePriceCents:33030,caption:{description:'Fogão do post salvo',details:'Sem caixa'},links:[{id:'a:MLB123456',accountId:'a',accountName:'ALINE',marketplace:'Mercado Livre',listingId:'MLB123456',url:'https://produto.mercadolivre.com.br/MLB-123456-fogao-_JM',priceCents:29727},{id:'b:MLB234567',accountId:'b',accountName:'CIDY',marketplace:'Mercado Livre',listingId:'MLB234567',url:'https://produto.mercadolivre.com.br/MLB-234567-fogao-_JM',priceCents:29727}]});
function fixture(first=context(),next=first,withPhoto=false){
 const states=new Map(),refs=[],effects=[],requests=[],shares=[],busy=[],artCalls=[];let cursor=0,refCursor=0,tree;
 const exports={};vm.runInNewContext(ts.transpileModule(code.replace('onClick={()=>void generate()}','onClick={()=>generate()}').replace('onClick={()=>void share()}','onClick={()=>share()}'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,AbortController,AbortSignal,URLSearchParams,Intl,Number,Error,Promise,File,navigator:{canShare:()=>true,share:async data=>shares.push(data),clipboard:{writeText:async()=>{}}},require(id){if(id==='react')return{useState:initial=>{const name=names[cursor++];if(!states.has(name))states.set(name,typeof initial==='function'?initial():initial);return[states.get(name),value=>states.set(name,typeof value==='function'?value(states.get(name)):value)];},useRef:initial=>refs[refCursor++]??(refs[refCursor-1]={current:initial}),useEffect:fn=>effects.push(fn)};if(id.includes('CampoMoeda'))return{default:'money'};if(id.includes('formatters'))return{formatarMoedaDigitada};if(id.includes('product-shopping-link'))return model;if(id==='./product-post-image')return{renderProductPostArt:async data=>{artCalls.push(data);return new Blob(['png'],{type:'image/png'});}};if(id.includes('compartilhar-imagem'))return{baixarImagem(){}};if(id.endsWith('.css'))return{default:{}};if(id.includes('/product-post'))return{postSummary,postPrimaryColor,suggestedPostVoltage,POST_CONDITIONS,productPostConditionIssue};if(id.includes('BotaoAcaoCompacto'))return{default:'button'};if(id.includes('MarketplaceSelect'))return{default:'select'};if(id.includes('DirectSaleActions'))return{DirectDialog:'dialog'};return require(id);}});
 const props={product:{id:'p',name:'Fogão',internalNotes:'',image:withPhoto?'/foto.png':null,attributes:[{id:'VOLTAGE',name:'Voltagem',value:'220 V'}]},companyName:'Perfil',storageScope:{companyId:'c',productId:'p'},request:async(path)=>{requests.push(path);return structuredClone(requests.length===1?first:next);},onClose(){},onBusyChange:value=>busy.push(value),renderImage:back=>({type:'image-flow',props:{back}})};
 const nodes=(n,out=[])=>{if(!n||typeof n!=='object')return out;if(Array.isArray(n)){n.forEach(x=>nodes(x,out));return out;}out.push(n);nodes(n.props?.children,out);return out;};
 const render=()=>{cursor=refCursor=0;effects.length=0;tree=exports.default(props);return nodes(tree);};render();const cleanups=effects.map(fn=>fn());
 return{states,requests,shares,busy,artCalls,render,async ready(){for(let n=0;states.get('loading')&&n<50;n++)await new Promise(r=>setImmediate(r));assert.equal(states.get('loading'),false);},select(id){render().find(n=>n.type==='select'&&n.props.id==='post-shopping-account').props.onChange(id);},selectCondition(id){render().find(n=>n.type==='select'&&n.props.id==='post-shopping-condition').props.onChange(id);},async click(text){const button=render().find(n=>n.type==='button'&&(Array.isArray(n.props.children)?n.props.children.join(''):n.props.children)===text);assert.ok(button,text);assert.equal(Boolean(button.props.disabled),false);await button.props.onClick();},cleanup(){for(const f of cleanups)f?.();}};
}
test('dois estoques oferecem escolha; conta nunca é escolhida automaticamente',async()=>{const f=fixture();await f.ready();assert.equal(f.states.get('mode'),'choose');await f.click('Online · Link de compra');assert.equal(f.states.get('selected'),'');assert.equal(f.states.get('description'),'Fogão do post salvo');const generate=f.render().find(n=>n.props?.children==='Gerar link');assert.equal(generate.props.disabled,true);f.cleanup();});
test('Online gera texto da conta escolhida, usa média e preço anunciado, mantém compartilhamento por texto quando falta foto',async()=>{const f=fixture();await f.ready();await f.click('Online · Link de compra');f.select('b:MLB234567');f.selectCondition('new');await f.click('Gerar link');assert.match(f.states.get('caption'),/MLB-234567/);assert.doesNotMatch(f.states.get('caption'),/MLB-123456/);assert.match(f.states.get('caption'),/💰 \*POR APENAS R\$\s297,27\*/);assert.match(f.states.get('caption'),/330,30/);await f.click('Compartilhar link');assert.equal(f.shares.length,1);assert.ok(!('files' in f.shares[0]));assert.equal(f.requests.length,2);assert.ok(f.requests.every(p=>p.includes('empresaId=c')&&p.includes('productId=p')));f.cleanup();assert.equal(f.busy.at(-1),false);});
test('exemplo real 550,90 / 495,00 é aceito sem percentual; preço atualizado da conta prevalece',async()=>{
 const first=context(),fresh=context();first.referencePriceCents=fresh.referencePriceCents=55090;first.links[0].priceCents=49581;fresh.links[0].priceCents=49500;
 const f=fixture(first,fresh);await f.ready();await f.click('Online · Link de compra');f.select('a:MLB123456');f.selectCondition('new');await f.click('Gerar link');assert.equal(f.states.get('error'),'');assert.match(f.states.get('caption'),/550,90/);assert.match(f.states.get('caption'),/495,00/);assert.doesNotMatch(f.states.get('caption'),/495,81|%|desconto/);f.cleanup();
});
test('anúncio removido continua bloqueado mesmo sem regra percentual',async()=>{const first=context(),fresh=context();fresh.links=[];const f=fixture(first,fresh);await f.ready();await f.click('Online · Link de compra');f.select('a:MLB123456');f.selectCondition('new');await f.click('Gerar link');assert.equal(f.states.get('caption'),'');assert.ok(f.states.get('error'));assert.equal(f.shares.length,0);f.cleanup();});
test('Saldão conserva fluxo de imagem, e saldo desconhecido não vira Online presumido',async()=>{const f=fixture();await f.ready();await f.click('Saldão · Imagem');assert.ok(f.render().some(n=>n.type==='image-flow'));f.cleanup();const unknown=context();unknown.stock.warehousesReady=false;const g=fixture(unknown);await g.ready();assert.ok(g.states.get('error'));assert.ok(!g.render().some(n=>n.type==='image-flow'));g.cleanup();});

test('condição Online é explícita, Com detalhe pede descrição e entra na mensagem final',async()=>{
 const f=fixture();await f.ready();await f.click('Online · Link de compra');f.select('a:MLB123456');
 let generate=f.render().find(n=>n.props?.children==='Gerar link');assert.equal(generate.props.disabled,true);assert.equal(f.states.get('condition'),'');
 const select=f.render().find(n=>n.type==='select'&&n.props.id==='post-shopping-condition');assert.deepEqual([...select.props.options].map(o=>o.label),['Novo','Usado','Recondicionado','Avaria','Com detalhe']);
 f.selectCondition('detailed');f.render().filter(n=>n.type==='textarea')[1].props.onChange({target:{value:''}});await f.click('Gerar link');assert.equal(f.requests.length,1);assert.match(f.states.get('error'),/detalhe/);
 f.render().filter(n=>n.type==='textarea')[1].props.onChange({target:{value:'Marca na lateral'}});await f.click('Gerar link');assert.match(f.states.get('caption'),/Condição: Com detalhe/);assert.match(f.states.get('caption'),/Detalhe: Marca na lateral/);f.cleanup();
});

test('Online compartilha a arte e a legenda com o link e preço da conta escolhida',async()=>{
 const f=fixture(context(),undefined,true);
 await f.ready();
 await f.click('Online · Link de compra');
 f.select('b:MLB234567');
 f.selectCondition('new');
 await f.click('Gerar link');
 assert.equal(f.artCalls[0].priceCents,29727);
 assert.equal(f.artCalls[0].image,'/foto.png');
 await f.click('Compartilhar link');
 assert.equal(f.shares[0].files[0].type,'image/png');
 assert.match(f.shares[0].text,/Voltagem: 220 V/);
 assert.match(f.shares[0].text,/MLB-234567/);
 f.cleanup();
});

test('De editado é usado na arte e no texto, sem substituir o Por relido no anúncio',async()=>{
 const first=context(),fresh=context();
 first.referencePriceCents=17000;fresh.referencePriceCents=17600;
 first.links[0].priceCents=16900;fresh.links[0].priceCents=16800;
 const f=fixture(first,fresh,true);
 await f.ready();await f.click('Online · Link de compra');
 f.select('a:MLB123456');f.selectCondition('new');
 const reference=()=>f.render().find(n=>n.props?.id==='post-shopping-reference').props;
 assert.equal(reference().value,'170,00');
 reference().onChange('');await f.click('Gerar link');
 assert.match(f.states.get('error'),/campo De/);
 assert.equal(f.requests.length,1);
 reference().onChange('190,00');await f.click('Gerar link');
 assert.match(f.states.get('caption'),/190,00/);
 assert.match(f.states.get('caption'),/168,00/);
 assert.doesNotMatch(f.states.get('caption'),/176,00|169,00/);
 assert.equal(f.artCalls[0].originalPriceCents,19000);
 assert.equal(f.artCalls[0].priceCents,16800);
 f.cleanup();
});
