import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {mkdtemp,mkdir,writeFile,rm,rename} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';
import {publicarAutomatico,planejarPublicacao} from '../../scripts/publicar-modulos.mjs';
async function fixture(files,body){const dir=await mkdtemp(join(tmpdir(),'avanta-auto-pub-'));const git=args=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();const put=async(f,s)=>{await mkdir(dirname(join(dir,f)),{recursive:true});await writeFile(join(dir,f),s)};try{git(['init','-q']);git(['config','user.name','Jeff']);git(['config','user.email','jefposan@hotmail.com']);for(const f of files)await put(f,'base');await put('app/lib/version.ts',"export const APP_VERSION='3.4.0.135';");git(['add','.']);git(['commit','-qm','base']);const base=git(['rev-parse','HEAD']);await put('avanta-escopo-entrega.json',JSON.stringify({schemaVersion:1,baseSha:base}));for(const f of files)await put(f,'alterado');git(['add','.']);git(['commit','-qm','mudanças']);return await body({dir,git,put,base});}finally{await rm(dir,{recursive:true,force:true})}}
test('pedido genérico escolhe Custos sem flag e considera commits anteriores ao último',()=>fixture(['app/custos/CustosClient.tsx'],async({dir,git,put})=>{
 await put('CHANGELOG.md','último commit documental');git(['add','.']);git(['commit','-qm','registro']);const calls=[];
 await publicarAutomatico(['--diretorio',dir],{log(){},publicar:async(o)=>{calls.push(o);return{id:'dpl_custos',estado:'BUILDING'}}});assert.equal(calls.length,1);assert.equal(calls[0].moduloCustos,true);assert.equal(calls[0].moduloCrm,undefined);assert.match(calls[0].mensagemEntrega,/Custos e Precificação/);
}));
test('vários módulos aguardam o build anterior antes do próximo envio',()=>fixture(['app/custos/CustosClient.tsx','app/crm/CrmClient.tsx'],async({dir})=>{
 const events=[];await publicarAutomatico(['--diretorio',dir],{log(){},publicar:async(o)=>{const id=o.moduloCrm?'crm':'custos';events.push('send '+id);return{id:'dpl_'+id}},esperar:async(r)=>{events.push('ready '+r.id)}});assert.deepEqual(events,['send crm','ready dpl_crm','send custos']);
}));
test('destino incorreto, escopo ausente ou arquivo sem dono não envia nenhum pacote',()=>fixture(['app/custos/CustosClient.tsx'],async({dir,put,git})=>{
 let calls=0;const deps={log(){},publicar:async()=>{calls++}};await assert.rejects(()=>publicarAutomatico(['--diretorio',dir,'--gestao'],deps),/diverge/);await put('nova-funcionalidade/sem-dono.tsx','nova mudança');git(['add','.']);git(['commit','-qm','ponto']);await assert.rejects(()=>publicarAutomatico(['--diretorio',dir],deps),/sem projeto/);await rm(join(dir,'avanta-escopo-entrega.json'));await assert.rejects(()=>publicarAutomatico(['--diretorio',dir],deps),/ausente/);assert.equal(calls,0);
}));
test('renomeação conserva dono antigo e novo; não usa apenas o nome final',()=>fixture(['app/crm/CrmClient.tsx'],async({dir,put,git})=>{
 await mkdir(join(dir,'app/custos'),{recursive:true});await rename(join(dir,'app/crm/CrmClient.tsx'),join(dir,'app/custos/CustosClient.tsx'));git(['add','-A']);git(['commit','-qm','mover']);const p=await planejarPublicacao({pasta:dir});assert.deepEqual(p.afetados,['crm','custos']);
}));
test('resumo inválido de um envio posterior bloqueia toda a sequência',()=>fixture(['app/custos/CustosClient.tsx','app/crm/CrmClient.tsx'],async({dir,put,git,base})=>{
 await put('avanta-escopo-entrega.json',JSON.stringify({schemaVersion:1,baseSha:base,resumos:{custos:'inválido\nlinha'}}));git(['add','.']);git(['commit','-qm','resumos']);let calls=0;await assert.rejects(()=>publicarAutomatico(['--diretorio',dir],{log(){},publicar:async()=>{calls++}}),/Resumo/);assert.equal(calls,0);
}));

test('novos projetos despacham para os próprios módulos e nunca para Gestão',async()=>{
 for(const [file,option]of [['app/ponto/PontoTela.tsx','moduloPonto'],['app/recebimentos/ColaboradorApp.tsx','moduloCampo'],['app/modules/importador-despesas/screens/ImportadorDespesas.tsx','moduloImportador']])await fixture([file],async({dir})=>{const calls=[];await publicarAutomatico(['--diretorio',dir],{log(){},publicar:async(o)=>{calls.push(o);return{id:'dpl_test'}}});assert.equal(calls.length,1);assert.equal(calls[0][option],true);});
});
