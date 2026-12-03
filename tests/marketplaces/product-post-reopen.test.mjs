import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import * as model from '../../app/modules/marketplaces/product-post.ts';
const require=createRequire(import.meta.url);
const draft={company:'Saldão Aline',name:'Nome salvo',description:'Descrição salva https://exemplo.com/produto',voltage:'127 V',condition:'damaged',damage:'Caixa amassada',priceCents:12345,originalPriceCents:23456,primaryColor:'#cf0201'};
function harness({invalid=false,fail=false,missingSource=false}={}){
 const states=[],refs=[],effects=[],cleanups=[],calls={render:[],share:[],save:0},exported={};let cursor=0,refCursor=0,first=true;
 const saved={draft:{...draft,...(invalid?{condition:''}:{})},source:missingSource?null:new Blob(['foto original'],{type:'image/jpeg'}),revision:7,productId:'p'};
 const hooks={useState(initial){const i=cursor++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v;}];},useRef(initial){return refs[refCursor++]??={current:initial};},useEffect(fn){if(first)effects.push(fn);}};
 vm.runInNewContext(ts.transpileModule(readFileSync('app/marketplaces/ProductPost.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{
  exports:exported,Intl,Number,File,Blob,URL,AbortController,crypto,require(name){
   if(name==='react')return hooks;
   if(name==='./ProductPostFlow')return{default:()=>null};
   if(name==='./product-post-store')return{loadProductPost:async()=>({post:saved,stock:{warehousesReady:true,warehouses:[]}}),saveProductPost:async(...args)=>{calls.save++;calls.savedArgs=args;return{revision:8};}};
   if(name==='./product-post-image')return{createProductPostSource:async()=>new Blob(['nova foto'],{type:'image/jpeg'}),createProductPostImage:async(d,signal)=>{calls.render.push(d);const issue=model.validateProductPost(d);if(issue)throw Error(issue.message);if(fail)throw Error('Foto ilegível');signal.throwIfAborted();return new Blob(['arte atual'],{type:'image/png'});}};
   if(name.includes('formatters'))return{formatarMoedaDigitada:v=>(Number(v)/100).toLocaleString('pt-BR',{minimumFractionDigits:2})};
   if(name.includes('modules/marketplaces/product-post'))return model;
   if(name.includes('compartilhar-imagem'))return{compartilharImagem:async(...args)=>{calls.share.push(args);return 'compartilhado';}};
   if(name.includes('CampoMoeda')||name.includes('BotaoAcaoCompacto')||name.includes('DirectSaleActions'))return{default:'button',DirectDialog:'dialog'};
   if(name.endsWith('.module.css'))return{default:{}};
   if(name.includes('product-post-photo'))return{};
   return require(name);
  }
 });
 const props={product:{id:'p',name:'Nome atual diferente',image:'/foto-nova',internalNotes:'Não usar'},companyName:'Perfil atual diferente',referencePrice:999,prices:{medium:888},storageScope:{companyId:'baa8c115-634a-41d3-9e2a-8666dce11454',productId:'p'},request:async()=>{},onClose(){}};
 const all=n=>Array.isArray(n)?n.flatMap(all):n&&typeof n==='object'?[n,...all(n.props?.children)]:[];
 const render=()=>{cursor=refCursor=0;const nodes=all(exported.ProductPostImage(props));first=false;return nodes;};
 render();effects.forEach(fn=>cleanups.push(fn()));
 return{calls,saved,render,async settle(){await new Promise(resolve=>setImmediate(resolve));},close(){cleanups.forEach(fn=>fn?.());}};
}
test('reabrir usa dados e foto salvos no gerador atual; compartilha PNG novo e legenda sem gravar revisão',async()=>{
 const h=harness();await h.settle();assert.equal(h.calls.render.length,0);h.render().find(n=>n.props?.children==='Usar post salvo').props.onClick();await h.settle();const nodes=h.render();
 assert.equal(h.calls.render.length,1);assert.equal(h.calls.render[0].company,draft.company);assert.equal(h.calls.render[0].priceCents,12345);assert.equal(h.calls.render[0].damage,'Caixa amassada');assert.match(h.calls.render[0].image,/^blob:/);
 const share=nodes.find(n=>n.props?.children==='Compartilhar post');assert.equal(share.props.disabled,false);await share.props.onClick();await h.settle();
 assert.equal(await h.calls.share[0][0].text(),'arte atual');assert.equal(h.calls.share[0][1],'Nome salvo');
 const caption=h.calls.share[0][2];assert.match(caption,/Descrição salva https:\/\/exemplo.com\/produto/);assert.match(caption,/Caixa amassada/);assert.match(caption,/123,45/);assert.match(caption,/234,56/);assert.match(caption,/wa.me\/5511983044391/);assert.match(caption,/chat.whatsapp.com/);assert.equal(h.calls.save,0);assert.equal(h.saved.revision,7);h.close();
});
for(const options of [{invalid:true},{fail:true}])test(`falha na regeneração preserva edição e histórico, sem compartilhar arte antiga ${JSON.stringify(options)}`,async()=>{
 const h=harness(options);await h.settle();h.render().find(n=>n.props?.children==='Usar post salvo').props.onClick();await h.settle();const nodes=h.render();assert.ok(nodes.find(n=>n.props?.id==='post-description'));assert.ok(nodes.find(n=>n.props?.role==='alert'));assert.ok(!nodes.find(n=>n.props?.children==='Compartilhar post'));assert.equal(h.calls.save,0);assert.equal(h.saved.revision,7);h.close();
});

for(const missingSource of [false,true])test(`Gerar novo post abre dados atuais e salva nova revisão, inclusive sem foto antiga: ${missingSource}`,async()=>{
 const h=harness({missingSource});await h.settle();let nodes=h.render();
 assert.ok(nodes.find(n=>n.props?.children==='Usar post salvo'));assert.equal(h.calls.render.length,0);
 nodes.find(n=>n.props?.children==='Gerar novo post').props.onClick();nodes=h.render();
 assert.equal(nodes.find(n=>n.props?.id==='post-description').props.value,'Nome atual diferente');
 assert.equal(nodes.find(n=>n.props?.id==='post-image').props.src,'/foto-nova');
 assert.equal(nodes.find(n=>n.props?.id==='post-price').props.value,'888,00');
 nodes.find(n=>n.props?.id==='post-voltage').props.onChange({target:{value:'Não se aplica'}});
 nodes.find(n=>n.props?.id==='post-condition').props.onChange({target:{value:'new'}});
 nodes=h.render();await nodes.find(n=>n.type==='form').props.onSubmit({preventDefault(){}});await h.settle();
 assert.equal(h.calls.save,1);assert.equal(h.calls.savedArgs[5],7,'nova gravação usa revisão atual e conserva controle de concorrência');
 assert.equal(h.calls.savedArgs[2].name,'Nome atual diferente');assert.equal(h.saved.revision,7);h.close();
});
test('foto antiga ausente mantém escolha para gerar novo e explica limite ao usar salvo',async()=>{
 const h=harness({missingSource:true});await h.settle();h.render().find(n=>n.props?.children==='Usar post salvo').props.onClick();await h.settle();const nodes=h.render();
 assert.ok(nodes.find(n=>n.props?.role==='alert'));assert.ok(nodes.find(n=>n.props?.children==='Gerar novo post'));assert.equal(h.calls.save,0);assert.equal(h.calls.render.length,0);h.close();
});
