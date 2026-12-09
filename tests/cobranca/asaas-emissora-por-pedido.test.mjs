import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const old='11111111-1111-4111-8111-111111111111',current='22222222-2222-4222-8222-222222222222';
const mock=s=>({url:'data:text/javascript,'+encodeURIComponent(s),shortCircuit:true});
globalThis.__issuers=new Map([['chave-api-emissora',{valor:'new-key',identificadorPublico:current}],['chave-api-pix',{valor:'old-key',identificadorPublico:old}]]);
const hooks=registerHooks({resolve(s,c,next){
 if(s.endsWith('/cofre-integracoes'))return mock('export const lerCredencialIntegracao=async(db,s)=>globalThis.__issuers.get(s.finalidade)??null;');
 if(s.endsWith('/catalog'))return mock("export const OFFERS_COMPANY='company';");
 if(s.endsWith('/asaas'))return mock('export const criarConexaoPagamentoOfertasAsaas=(ambiente,key)=>({key});');
 if(s.endsWith('/secret-vault'))return mock('export const openMarketplaceSecret=x=>x;');
 return next(s,c);
}});
const {carregarRecebedorPagamentoAsaas}=await import('../../app/modules/ofertas/recebedor-pix-asaas.ts');hooks.deregister();
const db={from(){return{select(){return this;},eq(){return this;},maybeSingle:async()=>({data:null})}}};
test('pedidos novos usam Aline; pedidos antigos mantêm a chave original; carteira desconhecida falha fechada',async()=>{
 assert.equal((await carregarRecebedorPagamentoAsaas(db,'producao')).chave,'new-key');
 assert.equal((await carregarRecebedorPagamentoAsaas(db,'producao',old)).chave,'old-key');
 assert.equal((await carregarRecebedorPagamentoAsaas(db,'producao',current)).chave,'new-key');
 assert.equal(await carregarRecebedorPagamentoAsaas(db,'producao','33333333-3333-4333-8333-333333333333'),null);
});
