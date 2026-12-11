import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);

test('salvamento automático confirma somente o usuário editado e preserva rascunho em falha',async()=>{
  const users=[{id:'a',nome:'Ana',login:'ana',can_edit_stock:false},{id:'b',nome:'Bia',login:'bia',can_edit_stock:false}];
  const writes=[],states=[],effects=[],timers=new Map();let cursor=0,reads=0,release,fail=false,nextTimer=0;
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
  const hooks={
    useId(){return 'configuracoes';},
    useState(initial){const index=cursor++;if(!(index in states))states[index]=typeof initial==='function'?initial():initial;return[states[index],value=>{states[index]=typeof value==='function'?value(states[index]):value;}];},
    useRef(initial){const index=cursor++;if(!(index in states))states[index]={current:initial};return states[index];},
    useCallback(fn,deps){const index=cursor++;if(!same(states[index]?.deps,deps))states[index]={fn,deps};return states[index].fn;},
    useEffect(fn,deps){const index=cursor++;if(!same(states[index]?.deps,deps)){const previous=states[index];states[index]={deps};effects.push(()=>{previous?.cleanup?.();states[index].cleanup=fn();});}}
  };
  const exports={};
  const source=ts.transpileModule(readFileSync('app/marketplaces/PriceUsersPanel.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  vm.runInNewContext(source,{exports,Error,window:{requestAnimationFrame(fn){fn();return 1;},cancelAnimationFrame(){},setTimeout(fn){const id=++nextTimer;timers.set(id,fn);return id;},clearTimeout(id){timers.delete(id);}},require(name){
    if(name==='react')return hooks;
    if(name.endsWith('.module.css'))return{default:new Proxy({},{get:(_,key)=>key})};
    if(name.includes('supabase'))return{supabase:{}};
    if(name.includes('aparencia-perfil'))return{};
    if(name.includes('cores-avanta'))return{corTextoSobreFundo:()=> '#fff'};
    if(name.includes('BotaoAcaoCompacto'))return{default:'button'};
    if(name.includes('CardExpandidoModal'))return{default:'modal'};
    if(name==='@/app/modules/ofertas/catalog')return{OFFERS_COMPANY:'empresa-saldao'};
    if(name==='./RecebimentoPixSettings')return{default:'recebimento-pix-settings'};
    if(name.includes('PriceCalculationSettings'))return{default:'settings'};
    return require(name);
  }});
  const request=async(path,options)=>{
    if(!options?.method){reads++;return{users:structuredClone(users)};}
    const body=JSON.parse(options.body);writes.push(body);
    assert.equal(options.method,'PATCH');const user=users.find(u=>u.id===body.id);assert.ok(user);
    await new Promise(done=>{release=done;});if(fail)throw Error('Falha simulada ao salvar.');
    Object.assign(user,{nome:body.nome,login:body.login,can_edit_stock:body.can_edit_stock});return{user:structuredClone(user)};
  };
  let tree;
  function render(){cursor=0;tree=exports.default({companyId:'company',request,onClose(){},settings:null,settingsError:'',onSettingsSaved(){},onReloadSettings(){}});for(const effect of effects.splice(0))effect();return tree;}
  function all(node){if(Array.isArray(node))return node.flatMap(n=>all(n));if(!node||typeof node!=='object')return[];return[node,...all(node.props?.children)];}
  const find=predicate=>{const result=all(tree).find(predicate);assert.ok(result);return result;};
  const button=label=>find(n=>n.type==='button'&&n.props.children===label);
  const form=()=>find(n=>n.type==='form');
  const checkbox=()=>find(n=>n.type==='input'&&n.props.type==='checkbox');
  render();await new Promise(resolve=>setImmediate(resolve));render();
  assert.equal(find(n=>n.type==='input'&&n.props.type==='password').props.placeholder,'****');
  assert.match(find(n=>n.props?.id==='price-user-edit-scope').props.children,/Ana/);
  checkbox().props.onChange({target:{checked:true}});render();
  assert.equal(find(n=>n.props?.['aria-label']==='Próximo usuário').props.disabled,true,'rascunho pendente continua protegido');
  for(const [id,run] of [...timers]){timers.delete(id);run();}render();
  assert.equal(find(n=>n.type==='input'&&n.props.type==='password').props.disabled,true);assert.equal(find(n=>n.props?.['aria-label']==='Próximo usuário').props.disabled,true);
  release();await new Promise(resolve=>setImmediate(resolve));render();
  assert.equal(checkbox().props.checked,true);assert.deepEqual(users.map(u=>u.can_edit_stock),[true,false]);
  assert.equal(reads,1,'não recarrega nem remove a lista após editar');
  assert.equal(find(n=>n.props?.className==='userMessage').props.children,'Alterações do usuário salvas.');
  assert.match(find(n=>n.props?.id==='price-user-edit-scope').props.children,/Ana/);
  assert.equal(find(n=>n.props?.['aria-label']==='Próximo usuário').props.disabled,false,'troca liberada sem precisar cancelar');
  find(n=>n.props?.['aria-label']==='Próximo usuário').props.onClick();render();
  assert.equal(checkbox().props.checked,false);assert.match(find(n=>n.props?.id==='price-user-edit-scope').props.children,/Bia/);
  await form().props.onSubmit({preventDefault(){}});render();assert.deepEqual(users.map(u=>u.can_edit_stock),[true,false]);
  assert.deepEqual(writes.map(w=>[w.id,w.can_edit_stock]),[['a',true]]);
  assert.equal(find(n=>n.props?.['aria-label']==='Usuário anterior').props.disabled,false);
  checkbox().props.onChange({target:{checked:true}});render();fail=true;
  for(const [id,run] of [...timers]){timers.delete(id);run();}release();await new Promise(resolve=>setImmediate(resolve));render();
  assert.equal(checkbox().props.checked,true,'falha preserva rascunho');
  assert.equal(find(n=>n.props?.['aria-label']==='Usuário anterior').props.disabled,true);
  assert.equal(find(n=>n.props?.className==='userMessage').props.children,'Falha simulada ao salvar.');
  assert.equal(users[1].can_edit_stock,false,'falha não altera o usuário no servidor');
  assert.ok(!all(tree).some(n=>n.type==='button'&&n.props.children==='Salvar alterações'),'não exige confirmação geral');
});
