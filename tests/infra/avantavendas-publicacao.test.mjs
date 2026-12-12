import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {publicar} from '../../scripts/publicar-vercel.mjs';
test('preview AvantaVendas empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — AvantaVendas: preparar separação';
 try{
  for(const d of ['app/lib','services/avantavendas','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/avantavendas/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/avantavendas/*.test.mjs && node scripts/gerar-vendas-otimizado.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/avantavendas/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-avantavendas.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_1oYfhD38clekjyxQl2FJex5dYn16',name:'avanta-avantavendas',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_1oYfhD38clekjyxQl2FJex5dYn16',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloAvantaVendas:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'preview');assert.ok(calls.some(c=>c.args[0]==='services/avantavendas/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});
