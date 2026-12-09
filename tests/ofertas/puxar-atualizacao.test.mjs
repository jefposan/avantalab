import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const code=ts.transpileModule(readFileSync('app/hooks/usePuxarParaAtualizar.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function fixture({scroll=0,modal=false,bloqueado=false,tag='div'}={}){const listeners=new Map();let calls=0,prevented=0,cleanup;class Element{closest(selector){return selector.split(',').some(item=>item===tag||(tag==='img-em-link'&&item==='a'))?{}:null;}}
 const win={scrollY:scroll,addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:n=>listeners.delete(n)};
 const context={exports:{},require:()=>({useState:()=>[0,()=>{}],useEffect:f=>{cleanup=f();}}),window:win,document:{querySelector:()=>modal?{}:null},Element};vm.runInNewContext(code,context);context.exports.default(async()=>{calls++;},bloqueado);
 const event=(x,y,n=1)=>({touches:Array.from({length:n},()=>({clientX:x,clientY:y})),target:new Element(),cancelable:true,preventDefault(){prevented++;}});
 return {start:()=>listeners.get('touchstart')?.(event(10,10)),move:(x,y,n)=>listeners.get('touchmove')?.(event(x,y,n)),end:()=>listeners.get('touchend')?.(event(10,10,0)),cancel:()=>listeners.get('touchcancel')?.(),calls:()=>calls,prevented:()=>prevented,cleanup:()=>cleanup?.(),listeners};}
test('puxar no topo só atualiza ao soltar o limite, uma vez por gesto',()=>{const f=fixture();f.start();f.move(12,150);assert.equal(f.calls(),0);f.end();f.end();assert.equal(f.calls(),1);assert.equal(f.prevented(),2);f.cleanup();assert.equal(f.listeners.size,0);});
test('gestos curtos, horizontais, cancelados, fora do topo, com modal, multitouch ou operação bloqueada não atualizam',()=>{for(const options of [{scroll:10},{modal:true},{bloqueado:true}]){const f=fixture(options);f.start();f.move(10,150);f.end();assert.equal(f.calls(),0);}for(const move of [[10,50],[200,80],[10,150,2]]){const f=fixture();f.start();f.move(...move);f.end();assert.equal(f.calls(),0);}const f=fixture();f.start();f.move(10,150);f.cancel();f.end();assert.equal(f.calls(),0);});

test('arraste no topo funciona sobre links, imagens e botões sem disparar a navegação ao soltar',()=>{for(const tag of ['a','button','img-em-link']){const f=fixture({tag});f.start();f.move(12,150);f.end();assert.equal(f.calls(),1,tag);assert.equal(f.prevented(),2,tag);f.cleanup();}});
test('toque sem arraste preserva o clique e campos editáveis não iniciam atualização',()=>{for(const tag of ['a','button','img-em-link']){const f=fixture({tag});f.start();f.end();assert.equal(f.calls(),0,tag);assert.equal(f.prevented(),0,tag);}for(const tag of ['input','textarea','select','[contenteditable="true"]','[data-no-pull-refresh]']){const f=fixture({tag});f.start();f.move(12,150);f.end();assert.equal(f.calls(),0,tag);assert.equal(f.prevented(),0,tag);}});
