import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const mock = code => ({ url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true });
let active = null, prepared, legacy, writes, webhooks, checkoutCalls;
const oldWallet = '11111111-1111-4111-8111-111111111111', wallet = '22222222-2222-4222-8222-222222222222';
const origin = 'https://avanta-saldao-aline.vercel.app';
const db = { from() { let purpose; let insert; return { select() {return this;}, eq(k,v) {if(k==='finalidade') purpose=v; return this;},
  maybeSingle: async()=>({data:active ? {identificador_publico:active.identificadorPublico}:null}),
  single: async()=>({data:{credencial:{sealed:true},atualizado_em:prepared.atualizadoEm}}),
  insert(row) { writes.push(row); active={valor:prepared.valor,identificadorPublico:row.identificador_publico}; return Promise.resolve({error:null}); }
}; } };
globalThis.__activationFixture={
  read: async scope=>scope.finalidade==='chave-api-em-preparacao'?prepared:null,
  current: async()=>active??legacy,
  save: async data=>{writes.push(data);},
  asaas: ()=>({identificarContaRecebedora:async()=>({estado:'validada'}),consultarWebhooks:async()=>({ok:true,data:{data:webhooks}}),ativarWebhookDePagamento:async id=>{webhooks.find(w=>w.id===id).interrupted=false;return{ok:true};}}),
  checkout: async()=>{checkoutCalls++;return Response.json({status:'PENDING'});}
};
const hooks=registerHooks({resolve(s,c,next){
 if(s==='server-only')return mock('');
 if(s.endsWith('/cofre-integracoes'))return mock('export const lerCredencialIntegracao=(_db,s)=>globalThis.__activationFixture.read(s); export const guardarCredencialIntegracao=(_db,d)=>globalThis.__activationFixture.save(d);');
 if(s.endsWith('/asaas'))return mock('export const criarConexaoPagamentoOfertasAsaas=()=>globalThis.__activationFixture.asaas();');
 if(s.endsWith('/recebedor-pix-asaas'))return mock("export const finalidadeRecebedorAsaas='chave-api-emissora',integracaoRecebedorAsaas='asaas-saldao-aline';export const lerRecebedorOficialNoCofre=()=>globalThis.__activationFixture.current();export const carregarRecebedorPagamentoAsaas=()=>null;");
 if(s.endsWith('/management-access'))return mock('export class MarketplaceError extends Error {constructor(status,code,message){super(message);this.status=status;this.code=code;}}');
 if(s.endsWith('/validacao-privada-asaas'))return mock(`export const configuracaoValidacaoPrivadaAsaas=()=>({carteira:'${wallet}',pix:'pix-private',cartao:'card-private'});`);
 if(s.endsWith('/server'))return mock('export const readPublicOffers=async()=>({offers:[]});');
 if(s.endsWith('/cotacao-checkout'))return mock('export const valorOfertaParaCheckout=()=>null;');
 if(s.endsWith('/checkout-publico-asaas'))return mock('export const iniciarCheckoutPublicoAsaas=()=>globalThis.__activationFixture.checkout();');
 if(s.endsWith('/reconciliar-pix-asaas'))return mock('export const reconciliarPedidoPixAsaas=()=>null;');
 return next(s,c);
}});
const {operarRecebimentoPrivado}=await import('../../app/modules/ofertas/recebimento-privado.ts');hooks.deregister();
const acesso={db,empresaId:'company',usuario:{id:'actor'},ambiente:'producao'};
function reset(){active=null;prepared={valor:'never-return-this-key',identificadorPublico:wallet,atualizadoEm:'agora'};legacy={valor:'old-key',identificadorPublico:oldWallet};writes=[];checkoutCalls=0;webhooks=['/api/ofertas/pix/asaas/webhook','/api/ofertas/pix/asaas/webhook-cartao'].map((path,i)=>({id:'webhook'+i,url:origin+path,enabled:true,interrupted:true,sendType:'SEQUENTIALLY'}));process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO='0';process.env.SALDAO_ASAAS_WEBHOOKS_OFICIAIS='1';process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL='1';process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET='x'.repeat(32);}
test('ativação preserva chave legada, grava nova finalidade e reativa somente os dois avisos',async()=>{reset();const resposta=await operarRecebimentoPrivado(acesso,{acao:'ativar',carteira:wallet});assert.equal(resposta.status,200);assert.equal(writes.length,2);assert.equal(writes[0].finalidade,'carteira-'+oldWallet);assert.equal(writes[1].finalidade,'chave-api-emissora');assert.ok(webhooks.every(w=>!w.interrupted));const body=await resposta.json();assert.equal(body.checkoutPublico,false);assert.doesNotMatch(JSON.stringify(body),/never-return|old-key|sealed/);await operarRecebimentoPrivado(acesso,{acao:'ativar',carteira:wallet});assert.equal(writes.filter(w=>w.finalidade==='chave-api-emissora').length,1);});
test('carteira divergente e webhook ausente bloqueiam antes de qualquer escrita',async()=>{reset();prepared.identificadorPublico=oldWallet;await assert.rejects(()=>operarRecebimentoPrivado(acesso,{acao:'ativar',carteira:wallet}),e=>e.code==='wallet_changed');prepared.identificadorPublico=wallet;assert.equal(writes.length,0);webhooks=[];await assert.rejects(()=>operarRecebimentoPrivado(acesso,{acao:'ativar',carteira:wallet}),e=>e.code==='webhooks_missing');assert.equal(writes.length,0);});
test('teste privado exige emissora preparada ativa e nunca abre checkout público',async()=>{reset();await assert.rejects(()=>operarRecebimentoPrivado(acesso,{acao:'testar',metodo:'PIX',pedido:'pix-private'}),e=>e.code==='issuer_pending');assert.equal(checkoutCalls,0);active=prepared;assert.equal((await operarRecebimentoPrivado(acesso,{acao:'testar',metodo:'PIX',pedido:'pix-private'})).status,200);assert.equal(checkoutCalls,1);process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO='1';await assert.rejects(()=>operarRecebimentoPrivado(acesso,{acao:'testar',metodo:'PIX',pedido:'pix-private'}),e=>e.code==='public_checkout_open');assert.equal(checkoutCalls,1);delete process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO;});
