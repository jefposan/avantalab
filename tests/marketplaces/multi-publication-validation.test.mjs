import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {failedPublicationAccounts,publicationAttemptCsv} from '../../app/marketplaces/publication-attempt-report.ts';
import {listingSaleState} from '../../app/modules/marketplaces/listing-sale-state.ts';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire,registerHooks} from 'node:module';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const require=createRequire(import.meta.url),root=resolve(import.meta.dirname,'../..');
const hook=registerHooks({resolve(s,c,next){const file=s.startsWith('@/')?resolve(root,s.slice(2)):s.startsWith('.')&&c.parentURL?.startsWith('file:')?resolve(dirname(new URL(c.parentURL).pathname),s):null;if(file&&existsSync(file+'.ts'))return next(pathToFileURL(file+'.ts').href,c);return next(s,c);}});
const helpers=await import('../../app/marketplaces/multi-publication-validation.ts');
const catalog=await import('../../app/modules/marketplaces/services/catalog-publication.ts');
const multi=await import('../../app/modules/marketplaces/multi-publication.ts');hook.deregister();
const form={ean:'7899882311471',productId:'MLB123456',categoryId:'MLB9188',price:189.9,stock:1,listingType:'gold_pro',shippingMode:'me2',condition:'new',warrantyType:'seller',warrantyTime:'3 meses',description:'Descrição',attributes:{},localProductId:'local'};
const prepared={status:'found',ean:form.ean,localProductId:'local',product:{id:form.productId,pictures:[],source:'mercadolivre_catalog'},categories:[{id:form.categoryId}],listingTypes:[{id:'gold_pro'}],shippingModes:[{id:'me2'},{id:'custom'}],conditions:[{id:'new'}],requiredAttributes:[],constraints:{maxDescriptionLength:50000}};
const all=n=>Array.isArray(n)?n.flatMap(all):n&&typeof n==='object'?[n,...all(n.props?.children)]:[];
function harness({defer=false}={}){
 const states=[],effects=[],pending=[],timers=new Map(),calls=[],focused=[],busy=[],deferred=[];let cursor=0,ec=0,tid=0,tree,handle;
 const props={companyId:'company',form:{...form},confirmed:true,disabled:false,accounts:[{id:'a',seller_name:'JEFF',provider:'mercado_livre',status:'connected'},{id:'b',seller_name:'CIDY',provider:'mercado_livre',status:'connected'}],onBusyChange:v=>busy.push(v),onReviewResult(){},onCompleted(){throw Error('Não deve publicar neste teste')},request:async(path,body,signal)=>{calls.push({path,body,signal});assert.equal(path,'publicacao-multiconta');if(body.action==='context')return {links:[]};if(body.action==='preflight')return {status:'validated'};if(body.action==='begin_review')return {status:'registered'};assert.equal(body.action,'review','nenhuma publicação automática');if(defer)return await new Promise(r=>deferred.push({resolve:r,body,signal}));return {form:{...body.form},prepared,errors:catalog.publicationErrors(body.form,prepared)};}};
 const exported={};vm.runInNewContext(ts.transpileModule(readFileSync(resolve(root,'app/marketplaces/MultiAccountPublication.tsx'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports:exported,crypto,AbortController,AbortSignal,Error,Object,JSON,window:{dispatchEvent(){}},CustomEvent,requestAnimationFrame:fn=>fn(),setTimeout(fn){const id=++tid;timers.set(id,fn);return id},clearTimeout:id=>timers.delete(id),require(name){
  if(name==='react')return {forwardRef:fn=>p=>fn(p,{}),useImperativeHandle(_ref,create){handle=create()},useRef(value){const i=cursor++;return states[i]??={current:value}},useState(initial){const i=cursor++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return [states[i],v=>states[i]=typeof v==='function'?v(states[i]):v]},useEffect(fn,deps){const i=ec++,old=effects[i];if(!old||deps.some((d,n)=>!Object.is(d,old.deps[n])))pending.push(()=>{old?.cleanup?.();effects[i]={deps,cleanup:fn()}})}};
  if(name.endsWith('multi-publication-validation'))return helpers;if(name.endsWith('/catalog-publication'))return catalog;if(name.endsWith('/multi-publication'))return multi;
  if(name.endsWith('/listing-sale-state'))return {listingSaleState};
  if(name==='./MarketplaceSelect')return {default:'marketplace-select'};
  if(name==='./PublicationShipping')return {default:'shipping',ShippingDimensions:'shipping-dimensions'};
  if(name.includes('BotaoExpandirCard'))return {default:'shipping-toggle'};
  if(name==='./SellerReputation')return {SellerReputationDot:'seller-reputation'};

  if(name.endsWith('/Icon'))return {Icon:'icon'};if(name.endsWith('/Tooltip'))return {default:'tooltip'};if(name.includes('BotaoAcaoCompacto'))return {default:'button'};if(name.includes('CampoMoeda'))return {default:'money'};if(name.includes('formatters'))return {moedaDigitadaParaNumero:s=>Number(s.replace(',','.'))};
  if(name==='./account-identification')return {accountDisplayName:a=>a?.seller_name||'Conta'};if(name.endsWith('.module.css'))return {default:{}};if(name==='./Anunciados')return {};return require(name);
 }});
 function render(){cursor=0;ec=0;tree=exported.default(props);tree.props.ref.current={ownerDocument:{getElementById(id){return {closest(){return null},scrollIntoView(){},focus(){focused.push(id)}}}}};pending.splice(0).forEach(fn=>fn());return tree;}
 async function settle(){await new Promise(setImmediate);render();render();}
 async function mount(){render();await settle();}
 async function select(index){all(render()).filter(n=>n.type==='input'&&n.props.type==='checkbox')[index+1].props.onChange({target:{checked:true}});render();render();const mode=all(tree).filter(n=>n.type==='input'&&n.props.type==='radio'&&n.props.name?.startsWith('publication-mode-'))[1];mode.props.onChange();render();render();}
 async function run(){const tasks=[...timers.values()];timers.clear();tasks.forEach(fn=>fn());await settle();}
 return {props,calls,focused,busy,deferred,mount,select,run,render,settle,timers,nodes:()=>all(tree),publish:()=>handle.publish(),reviewFailedAccounts:ids=>handle.reviewFailedAccounts(ids),focusPackaging:id=>handle.focusPackaging(id),focusIssue:(id,field)=>handle.focusIssue(id,field),packageDimensionsToSave:()=>handle.packageDimensionsToSave(),unmount:()=>effects.forEach(e=>e?.cleanup?.())};
}
test('selecionar contas valida automaticamente sem atraso, sem publicar, e oferece somente preço por conta',async()=>{
 const h=harness();await h.mount();await h.select(0);await h.select(1);assert.equal(h.calls.filter(c=>c.body.action==='review'&&!c.signal.aborted).length,2);await h.run();assert.equal(h.nodes().filter(n=>n.type==='money').length,2);assert.deepEqual(h.busy,[]);h.render();h.render();assert.equal(h.timers.size,0);h.unmount();
});
test('mudar rascunho cancela leituras antigas e ignora resposta atrasada',async()=>{
 const h=harness({defer:true});await h.mount();await h.select(0);await h.run();const old=h.deferred.findLast(r=>!r.signal.aborted);h.props.form={...h.props.form,price:200};h.render();h.render();assert.equal(old.signal.aborted,true);await h.run();const fresh=h.deferred.findLast(r=>!r.signal.aborted);old.resolve({form:old.body.form,prepared,errors:{}});await h.settle();assert.equal(h.nodes().filter(n=>n.type==='money').length,0);fresh.resolve({form:fresh.body.form,prepared,errors:{}});await h.settle();assert.equal(h.nodes().find(n=>n.type==='money').props.value,'200,00');h.unmount();
});
test('recusa de validação oferece revalidar, sem repetir automaticamente nem publicar',async()=>{
 const h=harness();h.props.request=async(path,body)=>{h.calls.push({path,body});if(body.action==='context')return {links:[]};throw Error('Conta sem permissão para esta categoria')};await h.mount();await h.select(0);await h.run();assert.ok(h.nodes().some(n=>n.props?.children==='Conta sem permissão para esta categoria'));const count=h.calls.length;h.render();h.render();assert.equal(h.calls.length,count);assert.equal(h.timers.size,0);h.unmount();
});
test('confirmação e preço inválido levam ao controle correto sem chegar ao envio',async()=>{
 const h=harness();await h.mount();await h.select(0);await h.run();h.props.confirmed=false;h.render();await h.publish();assert.equal(h.focused.at(-1),'catalog-match');h.props.confirmed=true;h.render();h.nodes().find(n=>n.type==='money').props.onChange('');h.render();await h.publish();h.render();assert.equal(h.focused.at(-1),'destination-a-price');assert.ok(h.nodes().some(n=>n.props?.role==='alert'&&String(n.props.children).includes('preço válido')));h.unmount();
});
test('pendências vêm da validação da conta e apontam para o cadastro; nunca para um EAN de busca',()=>{
 const row={form:{...form,shippingQuoteToken:'proof'},prepared,errors:{shippingMode:'Forma de envio não permitida nesta conta.'}};assert.deepEqual(helpers.destinationErrors(row),row.errors);
 assert.equal(helpers.destinationFieldId('a','title'),'new-title');assert.equal(helpers.destinationFieldId('a','shippingMode'),'new-shippingMode');assert.equal(helpers.destinationFieldId('a','attribute:EMPTY_GTIN_REASON'),'new-attribute:EMPTY_GTIN_REASON');assert.equal(helpers.destinationFieldId('a','ean'),'new-local-ean');assert.notEqual(helpers.destinationFieldId('a','ean'),'new-ean');
});
test('frete de cada conta impede envio sem cotação e exige ciência quando o custo falta',async()=>{
 const h=harness();await h.mount();await h.select(0);await h.run();assert.equal(h.nodes().filter(n=>n.type==='shipping').length,1);
 await h.publish();assert.equal(h.calls.some(c=>c.body.action==='publish'),false);assert.equal(h.focused.at(-1),'destination-a-freeShipping');
 h.nodes().find(n=>n.type==='shipping').props.onReview({shippingQuoteToken:'proof'},true);h.render();await h.publish();assert.equal(h.focused.at(-1),'destination-a-shipping-acknowledgement');
 assert.deepEqual(helpers.destinationErrors({form:{...form,shippingQuoteToken:'proof',acknowledgeUnavailableShippingCost:true},prepared,errors:{},costUnavailable:true}),{});h.unmount();
});
test('salvar uma nova revisão do nome mantém a conta escolhida e revalida o cadastro',async()=>{
 const h=harness();await h.mount();await h.select(0);await h.run();const count=h.calls.length;h.props.productRevision=8;h.render();h.render();await h.run();assert.equal(h.calls.length,count+1);assert.equal(h.nodes().filter(n=>n.type==='input'&&n.props.type==='checkbox')[1].props.checked,true);h.unmount();
});
test('recusa mantém diagnóstico técnico e Conferir cadastro alcança nome; cotação não apaga recusa do título',async()=>{
 const h=harness(),read=h.props.request;h.props.request=async(path,body,signal)=>{if(body.action==='publish')throw Object.assign(Error('Título recusado'),{code:'invalid_fields',fields:{title:'Confira o nome'},details:'Resposta do Mercado Livre — HTTP 400\nitem.title.invalid_length'});return read(path,body,signal)};
 await h.mount();await h.select(0);await h.run();h.nodes().find(n=>n.type==='shipping').props.onReview({shippingQuoteToken:'proof'},false);h.render();await h.publish();h.render();assert.equal(h.focused.at(-1),'new-title');assert.ok(h.nodes().some(n=>n.type==='p'&&String(n.props.children).includes('item.title.invalid_length')));
 h.nodes().find(n=>n.type==='shipping').props.onReview({shippingQuoteToken:'refreshed'},false);h.render();assert.ok(h.nodes().some(n=>n.type==='span'&&n.props.children==='Confira o nome'));h.unmount();
});
test('concorrência de leitura limitada a duas, falha isolada e aborto não entregam resultados antigos',async()=>{
 let active=0,max=0;const results=[],controller=new AbortController();await helpers.validateDestinations(['a','b','c'],controller.signal,async id=>{max=Math.max(max,++active);await new Promise(setImmediate);active--;if(id==='b')throw Error('Recusado');return id},(id,value,error)=>results.push({id,value,error}));assert.equal(max,2);assert.equal(results.length,3);assert.ok(results.find(r=>r.id==='b').error);
 active=0;max=0;
 await helpers.validateDestinations(['a','b','c'],controller.signal,async id=>{max=Math.max(max,++active);await new Promise(setImmediate);active--;return id},()=>{},true);
 assert.equal(max,1);
 let resolveOld;const stopped=helpers.validateDestinations(['a'],controller.signal,()=>new Promise(r=>resolveOld=r),()=>assert.fail('resposta cancelada'));controller.abort();resolveOld('old');await stopped;
});

for(const partial of [false,true])test(`publicações iguais ${partial?'expõem criação parcial sem confirmar sucesso':'concluem e notificam o formulário pai após todas as contas'}`,async()=>{
 const h=harness(),read=h.props.request;const completed=[];
 h.props.onCompleted=summary=>completed.push(summary);
 h.props.request=async(path,body,signal)=>{if(body.action==='publish'){h.calls.push({path,body});if(partial)throw Object.assign(Error('O anúncio foi criado, mas a sincronização não foi confirmada.'),{code:'publication_partial'});return{status:'published',listing:{id:'MLB123',status:'paused',substatus:['paused_by_seller']}};}return read(path,body,signal);};
 await h.mount();await h.select(0);await h.select(1);await h.run();
 h.nodes().filter(node=>node.type==='input'&&node.props.type==='radio')[0].props.onChange();h.render();h.render();await h.run();
 h.nodes().filter(node=>node.type==='shipping').forEach(node=>node.props.onReview({shippingQuoteToken:'proof'},false));h.render();
 await h.publish();h.render();
 const journal=h.calls.findIndex(call=>call.body.action==='begin_review');
 assert.ok(journal>=0&&journal<h.calls.findIndex(call=>call.body.action==='publish'));
 assert.deepEqual(Array.from(h.calls[journal].body.targets,target=>target.connectionId),['a','b']);
 assert.equal(completed.length,partial?0:1);if(!partial)assert.match(completed[0],/JEFF.*Anúncio pausado pelo vendedor\.\nCIDY.*Anúncio pausado pelo vendedor/);assert.deepEqual(h.busy,[true,false]);
 if(partial){assert.equal(h.nodes().filter(node=>node.type==='input'&&node.props.type==='radio')[1].props.checked,true);assert.ok(h.nodes().some(node=>node.type==='p'&&String(node.props.children).includes('O anúncio foi criado')));}
 h.unmount();
});


test('frete compartilhado revalida todas as contas e bloqueia regra conflitante sem mudar o modo',async()=>{
 const h=harness(),read=h.props.request;
 h.props.request=async(path,body,signal)=>{
  if(body.action==='publish'){h.calls.push({path,body});return {status:'published',listing:{id:'MLB123',status:'active',substatus:[]}};}
  return read(path,body,signal);
 };
 await h.mount();await h.select(0);await h.select(1);await h.run();
 const same=()=>h.nodes().find(node=>node.type==='input'&&node.props.type==='radio');
 same().props.onChange();h.render();h.render();await h.run();
 h.nodes().find(node=>node.type==='marketplace-select'&&node.props.id==='shared-freeShipping').props.onChange('false');
 h.nodes().find(node=>node.type==='shipping-dimensions').props.onChange({height:12,width:20,length:30,weightKg:2});
 h.render();
 assert.equal(h.packageDimensionsToSave().weightKg,2);h.render();await h.run();
 for(const call of h.calls.filter(call=>call.body.action==='review').slice(-2)){
  assert.equal(call.body.form.freeShipping,false);
  assert.equal(call.body.form.packageDimensions.weightKg,2);
 }
 const estimates=h.nodes().filter(node=>node.type==='shipping');
 assert.equal(estimates.length,2);
 assert.ok(estimates.every(node=>node.props.shared));
 estimates[0].props.onReview({shippingQuoteToken:'a',freeShipping:false},false);
 estimates[1].props.onReview({shippingQuoteToken:'b',freeShipping:true},false);
 h.render();await h.publish();h.render();
 assert.ok(same().props.checked);
 assert.ok(h.nodes().some(node=>node.props?.role==='alert'&&String(node.props.children).includes('CIDY: Esta conta exige frete grátis')));
 assert.deepEqual(h.calls.filter(call=>call.body.action==='publish').map(call=>call.body.connectionId),['a']);
 h.unmount();
});

test('pendência na validação de uma conta permite publicar apenas a aprovada',async()=>{
 const h=harness(),read=h.props.request, summaries=[], outcomes=[];
 h.props.onReviewResult=(summary,rows)=>{summaries.push(summary);outcomes.push(...rows);};
 h.props.request=async(path,body,signal)=>{
  if(body.action==='preflight'&&body.connectionId==='b'){
   h.calls.push({path,body});
   throw Object.assign(Error('Informe altura, largura, comprimento e peso da embalagem.'),{fields:{packageDimensions:'Preencha as medidas.'}});
  }
  if(body.action==='publish'){h.calls.push({path,body});return {status:'published',listing:{id:'MLB123',status:'active',substatus:[]}};}
  return read(path,body,signal);
 };
 await h.mount();await h.select(0);await h.select(1);await h.run();
 h.nodes().filter(node=>node.type==='shipping').forEach(node=>node.props.onReview({shippingQuoteToken:'proof'},false));h.render();
 await h.publish();
 assert.deepEqual(Array.from(h.calls.find(call=>call.body.action==='begin_review').body.targets,target=>target.connectionId),['a']);
 assert.deepEqual(h.calls.filter(call=>call.body.action==='publish').map(call=>call.body.connectionId),['a']);
 assert.match(summaries[0],/JEFF · Publicado · MLB123/);
 assert.match(summaries[0],/CIDY · Não publicado · Informe altura/);
 assert.equal(outcomes.find(row=>row.fields?.packageDimensions).accountId,'b');
 h.render();
 await h.publish();
 assert.equal(summaries.length,2,'a pendência reabre o painel na segunda tentativa');
 assert.equal(outcomes.filter(row=>row.fields?.packageDimensions).length,2);
 assert.equal(h.calls.filter(call=>call.body.action==='publish').length,1,'repetir não reenvia a conta confirmada');

 assert.equal(h.focused.at(-1),'destination-b-packageDimensions');
 h.focusPackaging('b');
 assert.equal(h.focused.at(-1),'destination-b-packageDimensions');
 h.nodes().find(node=>node.type==='input'&&node.props.type==='radio').props.onChange();
 h.render();
 h.focusPackaging('b');
 assert.equal(h.focused.at(-1),'shared-packageDimensions');
 h.unmount();
});

test('pré-validação do Kian: JEFF válida, três recusas, CSV e revisão restrita sem envio', async()=>{
 const h=harness(),read=h.props.request,outcomes=[];
 h.props.form={...h.props.form,price:98.91,warrantyType:'seller',warrantyTime:'3 meses',packageDimensions:{height:23,width:20,length:14,weightKg:1}};
 h.props.accounts=['JEFF','ADRIANO','ALINE','CIDY'].map((seller_name,index)=>({id:String(index),seller_name,provider:'mercado_livre',status:'connected'}));
 h.props.onReviewResult=(_summary,rows)=>outcomes.push(...rows);
 h.props.request=async(path,body,signal)=>{
  if(body.action==='preflight'&&body.connectionId!=='0'){
   h.calls.push({path,body});
   throw Object.assign(Error('Embalagem abaixo do mínimo.'),{fields:{packageDimensions:'Confira a embalagem.'},details:'HTTP 400 · item.attribute.invalid.seller.package.dimensions'});
  }
  return read(path,body,signal);
 };
 await h.mount();
 for(let i=0;i<4;i++)await h.select(i);
 await h.run();
 for(const shipping of h.nodes().filter(node=>node.type==='shipping')) shipping.props.onReview({shippingQuoteToken:'proof'},false);
 h.render();
 const validate=h.nodes().find(node=>node.type==='button'&&String(node.props.children).includes('Validar no Mercado Livre sem publicar'));
 assert.equal(validate.props.disabled,false);
 validate.props.onClick();
 await h.settle();
 assert.deepEqual(outcomes.map(({account,status})=>[account,status]),[
  ['JEFF','Validado'],['ADRIANO','Não publicado'],['ALINE','Não publicado'],['CIDY','Não publicado'],
 ]);
 const requests=h.calls.filter(call=>call.body.action==='preflight');
 assert.deepEqual(requests.map(call=>call.body.connectionId),['0','1','2','3']);
 assert.ok(requests.every(({body})=>body.form.price===98.91&&body.form.stock===1&&body.form.packageDimensions.width===20));
 const csv=publicationAttemptCsv({product:'Kian AQ-100',ean:'7899710028120',date:'2026-12-07T22:00:00Z',outcomes});
 assert.equal(csv.match(/"23";"20";"14";"1000"/g)?.length,4);
 assert.equal(csv.match(/HTTP 400/g)?.length,3);
 h.reviewFailedAccounts(failedPublicationAccounts(outcomes));h.render();
 assert.deepEqual(h.nodes().filter(n=>n.type==='input'&&n.props.type==='checkbox').slice(1).map(node=>node.props.checked),[false,true,true,true]);
 assert.ok(!h.calls.some(call=>['begin_review','publish','update'].includes(call.body.action)));
 h.unmount();
});

test('conferir embalagem abre as medidas e foca o primeiro campo faltante',()=>{
 const actions=[];
 const valid={value:'20',validity:{valid:true}};
 const missing={value:'',validity:{valid:true},scrollIntoView(){actions.push('scroll')},focus(){actions.push('width')}};
 const details={setAttribute(name){actions.push(name)},querySelectorAll(){return [valid,missing]}};
 const root={ownerDocument:{getElementById(id){assert.equal(id,'shared-packageDimensions');return {closest:()=>details};}}};
 helpers.focusPublicationField('shared-packageDimensions',root,true);
 assert.deepEqual(actions,['open','scroll','width']);
});


test('salvar ficha usa medida alterada em uma conta e pede revisão se duas caixas divergem',async()=>{
 const h=harness();
 h.props.form.packageDimensions={height:10,width:20,length:30,weightKg:2};
 await h.mount();await h.select(0);await h.select(1);await h.run();
 const accounts=h.nodes().filter(node=>node.type==='shipping');
 accounts[0].props.onReview({packageDimensions:{...h.props.form.packageDimensions,width:19.5}});
 h.render();
 assert.equal(h.packageDimensionsToSave().width,19.5);
 accounts[1].props.onReview({packageDimensions:{...h.props.form.packageDimensions,width:18}});
 h.render();
 assert.throws(()=>h.packageDimensionsToSave(),/medidas diferentes/);
 h.unmount();
});

test('alterar preço atualiza as pendências ao editar, sem executar publicação',async()=>{
 const h=harness();
 let rows=[];
 h.props.onPendingChange=value=>{rows=value;};
 await h.mount();await h.select(0);await h.run();
 const shipping=()=>h.nodes().find(node=>node.type==='shipping');
 h.nodes().find(node=>node.type==='money').props.onChange('');h.render();
 assert.ok(rows[0].fields.price);
 h.nodes().find(node=>node.type==='money').props.onChange('189,90');h.render();
 assert.equal(rows[0].fields.price,undefined);
 shipping().props.onReview({shippingQuoteToken:'proof'},false);h.render();
 assert.deepEqual(Object.keys(rows[0].fields),[]);
 assert.ok(h.calls.every(call=>['context','review'].includes(call.body.action)));
 h.unmount();
});

test('a embalagem da frigideira tem prioridade sobre o frete pendente e abre o editor compartilhado',async()=>{
 const h=harness();
 const outcomes=[];
 h.props.form={...h.props.form,ean:'7702073037060',categoryId:'MLB9188'};
 h.props.onReviewResult=(_summary,rows)=>outcomes.push(...rows);
 const read=h.props.request;
 h.props.request=async(path,body,signal)=>{
  const result=await read(path,body,signal);
  return body.action==='review'?{...result,errors:{packageDimensions:'Informe as medidas da embalagem.'}}:result;
 };
 await h.mount();await h.select(0);await h.select(1);await h.run();
 h.nodes().find(node=>node.type==='input'&&node.props.type==='radio').props.onChange();
 h.render();h.render();await h.run();
 assert.ok(h.nodes().filter(node=>node.type==='shipping').every(node=>node.props.packagingPending));
 await h.publish();
 assert.equal(outcomes.length,2);
 assert.ok(outcomes.every(row=>Object.keys(row.fields).join() === 'packageDimensions'));
 assert.equal(h.focused.at(-1),'shared-packageDimensions');
 assert.ok(!h.calls.some(call=>['preflight','begin_review','publish'].includes(call.body.action)));
 h.unmount();
});

test('validação no Mercado Livre consulta só as contas selecionadas e não cria nem atualiza anúncios',async()=>{
 const h=harness(),result=[];
 h.props.onReviewResult=(summary,rows)=>result.push({summary,rows});
 await h.mount();await h.select(0);await h.run();
 h.nodes().find(node=>node.type==='shipping').props.onReview({shippingQuoteToken:'proof'},false);h.render();
 h.nodes().find(node=>node.type==='button'&&String(node.props.children).includes('Validar no Mercado Livre sem publicar')).props.onClick();
 await h.settle();
 assert.deepEqual(h.calls.filter(call=>call.body.action==='preflight').map(call=>call.body.connectionId),['a']);
 assert.ok(!h.calls.some(call=>['begin_review','publish','update'].includes(call.body.action)));
 assert.match(result[0].summary,/Nenhum anúncio foi enviado/);
 h.unmount();
});

test('frete da primeira conta começa enquanto a segunda ainda está em validação',async()=>{
 const h=harness({defer:true});
 await h.mount();await h.select(0);await h.select(1);
 const active=h.deferred.filter(review=>!review.signal.aborted);
 assert.equal(active.length,2);
 active[0].resolve({form:active[0].body.form,prepared,errors:{}});
 await h.settle();
 const first=h.nodes().find(node=>node.type==='shipping'&&node.props.accountId==='a');
 assert.equal(first.props.disabled,false);
 assert.equal(h.nodes().some(node=>node.type==='shipping'&&node.props.accountId==='b'),false);
 h.unmount();
});

test('quadros de frete recolhem individualmente e preservam a cotação antes das ações e da confirmação',async()=>{
 const h=harness();
 h.props.productConfirmation={type:'product-confirmation',props:{}};
 await h.mount();await h.select(0);await h.run();
 const panelId='shipping-panel-a';
 const toggle=()=>h.nodes().find(n=>n.type==='shipping-toggle'&&n.props.controlsId===panelId);
 const panel=()=>h.nodes().find(n=>n.props?.id===panelId);
 assert.equal(toggle().props.expandido,true);
 const shippingIndex=h.nodes().findIndex(n=>n.type==='shipping');
 const actionsIndex=h.nodes().findIndex(n=>n.props?.['aria-label']==='Ações de validação');
 const confirmationIndex=h.nodes().findIndex(n=>n.type==='product-confirmation');
 assert.ok(shippingIndex>=0&&shippingIndex<actionsIndex&&actionsIndex<confirmationIndex);
 const calls=h.calls.length;
 toggle().props.onClick();h.render();assert.equal(panel().props.hidden,true);
 assert.ok(h.nodes().some(n=>n.type==='shipping'&&n.props.accountId==='a'));
 h.focusIssue('a','freeShipping');h.render();assert.equal(panel().props.hidden,false);
 assert.equal(h.calls.length,calls);h.unmount();
});

test('formato acompanha rascunho compartilhado ou conta distinta e invalida o frete antigo',async()=>{
 const h=harness();h.props.catalogAvailable=true;
 await h.mount();await h.select(0);await h.select(1);await h.run();
 const shipping=id=>h.nodes().find(n=>n.type==='shipping'&&n.props.accountId===id);
 const field=id=>{const node=h.nodes().find(n=>n.props?.id===id);return all(node.type(node.props)).find(n=>n.type==='select');};
 shipping('a').props.onReview({shippingQuoteToken:'old'},false);h.render();
 assert.equal(field('destination-a-publicationFormat').props.value,'catalog');
 field('destination-a-publicationFormat').props.onChange({target:{value:'own'}});h.render();
 assert.equal(shipping('a').props.form.publicationFormat,'own');
 assert.equal(shipping('a').props.form.shippingQuoteToken,undefined);
 assert.equal(field('destination-b-publicationFormat').props.value,'catalog');
 h.nodes().find(n=>n.type==='input'&&n.props.type==='radio').props.onChange();
 h.render();await h.run();
 assert.equal(field('shared-publicationFormat').props.value,'catalog');
 const sharedFreight=h.nodes().find(n=>n.type==='marketplace-select'&&n.props.id==='shared-freeShipping');
 assert.equal(sharedFreight.props.value,'automatic');
 assert.equal(h.nodes().some(n=>n.type==='shipping-toggle'&&n.props.controlsId==='shipping-panel-shared'),false);
 sharedFreight.props.onChange('true');h.render();await h.run();
 assert.equal(h.nodes().find(n=>n.props?.id==='shared-freeShipping').props.value,'true');
 field('shared-publicationFormat').props.onChange({target:{value:'own'}});h.render();await h.run();
 assert.ok(['a','b'].every(id=>shipping(id).props.form.publicationFormat==='own'));
 h.unmount();
});
