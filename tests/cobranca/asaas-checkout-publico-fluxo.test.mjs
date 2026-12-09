import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const company='baa8c115-634a-41d3-9e2a-8666dce11454',actor='11111111-1111-4111-8111-111111111111',wallet='1aa2d7a5-9885-4eff-994f-3b30b40a6133',product='22222222-2222-4222-8222-222222222222';
let order,ready,reservas,emissoes,valorEnviado;
const asaas={
 obterClienteDoPedido:async()=> 'cus_teste',
 criarCobranca:async dados=>{emissoes++;valorEnviado=dados.value;return{ok:true,data:{id:'pay_teste',customer:dados.customer,externalReference:dados.externalReference,billingType:'PIX',value:dados.value,status:'PENDING'}};},
 obterQrCode:async()=>({ok:true,data:{payload:'NAO-PAGAVEL-TESTE',encodedImage:'dGVzdGU='}}),
};
const conta={carteira:wallet,asaas};
const db={from(table){return{select(){return this;},eq(){return this;},async maybeSingle(){return{data:table==='ofertas_pix_asaas'?order:null};},async single(){return{data:{product_id:product}};}};},async rpc(nome,p){
 if(nome==='ofertas_reservar_checkout_publico'){reservas.push(p);order={id:p.p_pedido,valor_centavos:p.p_valor,carteira_id:p.p_carteira,comprador_hash:p.p_comprador_hash,canal:p.p_canal,metodo:p.p_metodo,reserva_id:crypto.randomUUID(),cliente_id:'cliente_pix_pendente'};return{data:'novo'};}
 if(nome==='ofertas_vincular_cliente_pix_publico')order.cliente_id=p.p_cliente;
 if(nome==='ofertas_vincular_pix_asaas')order.pagamento_id=p.p_pagamento;
 return{data:null};
}};
globalThis.__publicFlow={db,conta,ready:()=>ready?{ator:actor,conta}:null};
const mock=s=>({url:'data:text/javascript,'+encodeURIComponent(s),shortCircuit:true});
const hooks=registerHooks({resolve(s,c,next){
 if(s==='server-only')return mock('');
 if(s==='@supabase/supabase-js')return mock('export const createClient=()=>globalThis.__publicFlow.db;');
 if(s.endsWith('/catalog'))return mock(`export const OFFERS_COMPANY='${company}';`);
 if(s.endsWith('/cotacao-checkout'))return mock(`export const cotarCheckoutOferta=async()=>({produtoId:'${product}',estoqueId:'33333333-3333-4333-8333-333333333333',valorCentavos:5000});`);
 if(s.endsWith('/server'))return mock(`export const readPublicOffers=async()=>({offers:[{id:'${product}',name:'Produto fictício'}]});`);
 if(s.endsWith('/recebedor-pix-asaas'))return mock('export const carregarRecebedorPagamentoAsaas=async()=>globalThis.__publicFlow.conta;');
 if(s.endsWith('/checkout-publico-prontidao'))return mock('export const configuracaoCheckoutPublicoValida=()=>true;export const conferirCheckoutPublico=async()=>globalThis.__publicFlow.ready();');
 if(s.endsWith('/emitir-fatura-cartao-asaas'))return mock('export const cotarFaturaCartaoAsaas=async()=>null;export const emitirFaturaCartaoAsaas=async()=>null;export const urlFaturaCartaoAsaas=()=>null;');
 if(s.endsWith('/confirmar-pix-asaas'))return next(new URL('../../app/modules/ofertas/confirmar-pix-asaas.ts',import.meta.url).href,c);
 return next(s,c);
}});
const {iniciarCheckoutPublicoAsaas}=await import('../../app/modules/ofertas/checkout-publico-asaas.ts');hooks.deregister();
const original={...process.env};test.after(()=>{for(const k of ['VERCEL_ENV','NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET','SALDAO_ASAAS_FATURA_CARTAO'])if(original[k]===undefined)delete process.env[k];else process.env[k]=original[k];delete globalThis.__publicFlow;});
function reset(){order=null;ready=true;reservas=[];emissoes=0;valorEnviado=0;Object.assign(process.env,{VERCEL_ENV:'production',NEXT_PUBLIC_SUPABASE_URL:'https://banco-ficticio.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'servico-ficticio',SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET:'s'.repeat(32),SALDAO_ASAAS_FATURA_CARTAO:'1'});}
function request(id,extras={},origin='https://avantalab.com.br'){return new Request('https://avantalab.com.br/api/ofertas/saldao-aline/pix',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({oferta:product,tentativa:id,canal:'saldao',metodo:'PIX',nome:'Cliente Fictício',cpf:'52998224725',...extras})});}
test('compra pública usa preço do servidor, empresa fixa e ator validado; repetir pedido não duplica cobrança',async()=>{reset();const id=crypto.randomUUID();const r=await iniciarCheckoutPublicoAsaas(request(id,{valorCentavos:1,empresaId:crypto.randomUUID(),ator:crypto.randomUUID()}));assert.equal(r.status,200);assert.equal((await r.json()).pedido,id);assert.equal(reservas.length,1);assert.equal(reservas[0].p_empresa,company);assert.equal(reservas[0].p_ator,actor);assert.equal(reservas[0].p_carteira,wallet);assert.equal(reservas[0].p_valor,5000);assert.equal(valorEnviado,50);assert.equal(emissoes,1);assert.equal((await iniciarCheckoutPublicoAsaas(request(id))).status,200);assert.equal(emissoes,1);assert.equal(reservas.length,1);});
test('origem incorreta, prontidão ausente e cartão sem parcelas não reservam nem cobram',async()=>{reset();assert.equal((await iniciarCheckoutPublicoAsaas(request(crypto.randomUUID(),{},'https://outro.invalid'))).status,403);ready=false;assert.equal((await iniciarCheckoutPublicoAsaas(request(crypto.randomUUID()))).status,503);ready=true;assert.equal((await iniciarCheckoutPublicoAsaas(request(crypto.randomUUID(),{metodo:'CREDIT_CARD'}))).status,422);assert.equal(reservas.length,0);assert.equal(emissoes,0);});
