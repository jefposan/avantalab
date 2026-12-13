import test from 'node:test';import assert from 'node:assert/strict';import {conferirArquivosReuso,verificarReusoCandidato} from '../../scripts/verificar-reuso-candidatos.mjs';
test('reuso aceita somente correções de testes e controlador; nunca código, versão, contratos ou configurações',()=>{
 assert.doesNotThrow(()=>conferirArquivosReuso(['tests/mobile/entrega-otimizada.test.mjs','scripts/publicar-vercel.mjs','scripts/fontes-publicacao.json']));
 for(const file of ['app/lib/version.ts','app/lib/ava-conhecimento.ts','app/lib/supabase.ts','next.config.ts','proxy.ts','services/gestao-mobile/management-routing.mjs','package.json','planejamento/separacoes-modulos-em-lote.json'])assert.throws(()=>conferirArquivosReuso([file]));
});
test('reuso exige ancestralidade Git e confere o diff entre SHAs exatos',async()=>{
 const calls=[];const executar=async(bin,args)=>{calls.push(args);return {stdout:args[0]==='diff'?'tests/mobile/entrega-otimizada.test.mjs\0scripts/publicar-vercel.mjs\0':''}};
 const proof=await verificarReusoCandidato({pasta:'/tmp/ficticio',sourceHash:'a'.repeat(40),hash:'b'.repeat(40),executar});assert.equal(proof.sameSource,false);assert.deepEqual(calls[0],['merge-base','--is-ancestor','a'.repeat(40),'b'.repeat(40)]);assert.equal(proof.changedFiles.length,2);
 await assert.rejects(verificarReusoCandidato({pasta:'/tmp/ficticio',sourceHash:'a'.repeat(40),hash:'b'.repeat(40),executar:async()=>{throw Error('Não ancestral')}}));
});
