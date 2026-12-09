import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const hook=registerHooks({resolve(s,c,next){if(s==='@/app/modules/ofertas/parcelamento-cartao')return next(new URL('../../app/modules/ofertas/parcelamento-cartao.ts',import.meta.url).href,c);return next(s,c);}});
const {pagamentosLocais,estoqueSimulacao,confirmarPagamentoLocal,pagamentoLocalAtivo,ofertaComEstoqueLocal}=await import('../../services/saldao-aline/pagamento-local.ts');hook.deregister();
test('aprovação fictícia registra uma venda e baixa apenas uma vez, mantendo estoque real fora do simulador',()=>{
 pagamentosLocais.clear();estoqueSimulacao.saldao=2;estoqueSimulacao.online=1;estoqueSimulacao.vendas.length=0;
 const pedido=crypto.randomUUID();pagamentosLocais.set(pedido,{metodo:'CREDIT_CARD',confirmado:false,canal:'saldao'});
 assert.equal(ofertaComEstoqueLocal().clearance.quantity,2);assert.equal(confirmarPagamentoLocal(pedido),true);
 assert.equal(estoqueSimulacao.saldao,1);assert.equal(estoqueSimulacao.online,1);assert.equal(estoqueSimulacao.vendas.length,1);
 assert.deepEqual([estoqueSimulacao.vendas[0].antes,estoqueSimulacao.vendas[0].depois],[2,1]);
 assert.equal(confirmarPagamentoLocal(pedido),true);assert.equal(estoqueSimulacao.saldao,1);assert.equal(estoqueSimulacao.vendas.length,1);
 assert.equal(confirmarPagamentoLocal(crypto.randomUUID()),false);
 estoqueSimulacao.saldao=0;const semSaldo=crypto.randomUUID();pagamentosLocais.set(semSaldo,{metodo:'PIX',confirmado:false,canal:'saldao'});assert.equal(confirmarPagamentoLocal(semSaldo),false);assert.equal(estoqueSimulacao.saldao,0);
});
test('simulação nunca abre em produção, preview público ou host externo',()=>{
 const original={NODE_ENV:process.env.NODE_ENV,AVANTA_PWA_PAGAMENTO_LOCAL:process.env.AVANTA_PWA_PAGAMENTO_LOCAL};
 try{process.env.AVANTA_PWA_PAGAMENTO_LOCAL='1';process.env.NODE_ENV='production';assert.equal(pagamentoLocalAtivo(new URL('http://localhost:4236')),false);process.env.NODE_ENV='development';assert.equal(pagamentoLocalAtivo(new URL('https://avantalab.com.br')),false);assert.equal(pagamentoLocalAtivo(new URL('http://127.0.0.1:4236')),true);}finally{for(const[k,v]of Object.entries(original))if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
