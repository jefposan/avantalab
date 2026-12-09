import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const wallet='1aa2d7a5-9885-4eff-994f-3b30b40a6133',actor='11111111-1111-4111-8111-111111111111';
const origin='https://avanta-saldao-aline.vercel.app';
let role,approved,events,dbCalls,providerCalls,revision=0,walletStored,retirada=false,returnedWallet=wallet;
const notices=()=>[
 {url:origin+'/api/ofertas/pix/asaas/webhook',enabled:true,interrupted:false,sendType:'SEQUENTIALLY',events:['PAYMENT_RECEIVED','PAYMENT_DELETED']},
 {url:origin+'/api/ofertas/pix/asaas/webhook-cartao',enabled:true,interrupted:false,sendType:'SEQUENTIALLY',events:['CHECKOUT_CREATED','CHECKOUT_PAID','CHECKOUT_CANCELED','CHECKOUT_EXPIRED','PAYMENT_CONFIRMED','PAYMENT_RECEIVED']},
];
const db={from(table){dbCalls.push(table);return{select(){return this;},eq(k,v){if(k==='finalidade')this.purpose=v;return this;},async maybeSingle(){return{data:table==='cofre_integracoes'&&this.purpose==='checkout-desativado'?(retirada?{identificador_publico:walletStored}:null):table==='cofre_integracoes'?{identificador_publico:walletStored,atualizado_por:actor,atualizado_em:String(revision)}:table==='usuarios_empresa'?{perfil:role,status:'ativo'}:{ativo:true,expira_em:null}};}};}};
globalThis.__publicReady={load:async()=>({carteira:returnedWallet,chave:'never-return-key',asaas:{identificarContaRecebedora:async()=>{providerCalls++;return{estado:approved?'validada':'cadastro_pendente'};},consultarWebhooks:async()=>({ok:true,data:{data:events}})}})};
const mock=s=>({url:'data:text/javascript,'+encodeURIComponent(s),shortCircuit:true});
const hooks=registerHooks({resolve(s,c,next){
 if(s==='server-only')return mock('');
 if(s.endsWith('/catalog'))return mock("export const OFFERS_COMPANY='company';");
 if(s.endsWith('/recebedor-pix-asaas'))return mock("export const finalidadeRecebedorAsaas='chave-api-emissora',integracaoRecebedorAsaas='asaas-saldao-aline';export const carregarRecebedorPagamentoAsaas=()=>globalThis.__publicReady.load();");
 if(s.endsWith('/emitir-fatura-cartao-asaas'))return mock('export const lerTaxasFaturaCartaoAsaas=async()=>({ateSeis:{pontosBase:300,fixaCentavos:49},ateDez:{pontosBase:400,fixaCentavos:49}});');
 return next(s,c);
}});
const {conferirCheckoutPublico,configuracaoCheckoutPublicoValida}=await import('../../app/modules/ofertas/checkout-publico-prontidao.ts');hooks.deregister();
const original={...process.env};test.after(()=>{for(const name of Object.keys(process.env))if(name.startsWith('SALDAO_ASAAS')||name==='VERCEL_ENV'||name==='CRON_SECRET'){if(original[name]===undefined)delete process.env[name];else process.env[name]=original[name];}delete globalThis.__publicReady;});
function reset(){revision++;retirada=false;returnedWallet=wallet;role='gestor_master';approved=true;events=notices();walletStored=wallet;dbCalls=[];providerCalls=0;Object.assign(process.env,{VERCEL_ENV:'production',CRON_SECRET:'r'.repeat(32),SALDAO_ASAAS_CHECKOUT_PUBLICO:'1',SALDAO_ASAAS_WEBHOOKS_OFICIAIS:'1',SALDAO_ASAAS_AGENDADOR_OFICIAL:'1',SALDAO_ASAAS_CARTEIRA_PUBLICA:wallet,SALDAO_ASAAS_PIX_WEBHOOK_TOKEN:'p'.repeat(32),SALDAO_ASAAS_CARTAO_WEBHOOK_TOKEN:'c'.repeat(32),SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET:'s'.repeat(32),SALDAO_ASAAS_FATURA_CARTAO:'1'});}
test('checkout público exige flags completas antes de consultar banco ou Asaas',async()=>{reset();process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO='0';assert.equal(configuracaoCheckoutPublicoValida(),false);assert.equal(await conferirCheckoutPublico(db),null);assert.deepEqual(dbCalls,[]);assert.equal(providerCalls,0);});
test('emissora Aline e gestor ativo liberam prontidão sem expor a chave e reutilizam somente estado do provedor',async()=>{reset();const result=await conferirCheckoutPublico(db);assert.equal(result.ator,actor);assert.equal(result.conta.carteira,wallet);assert.equal(providerCalls,1);await conferirCheckoutPublico(db);assert.equal(providerCalls,1);assert.equal(dbCalls.filter(t=>t==='usuarios_empresa').length,2);});
test('outra carteira, operador, cadastro pendente ou aviso incompleto mantêm compra fechada',async()=>{for(const setup of [()=>walletStored=crypto.randomUUID(),()=>role='operador_simples',()=>approved=false,()=>events[0].interrupted=true,()=>events[1].events=[],()=>events.push({...events[0]})]){reset();setup();assert.equal(await conferirCheckoutPublico(db),null);}});

test('conta excluída mantém novas compras fechadas e nova carteira validada pode ser usada após ativação autenticada',async()=>{reset();retirada=true;assert.equal(await conferirCheckoutPublico(db),null);reset();walletStored=crypto.randomUUID();returnedWallet=walletStored;assert.equal((await conferirCheckoutPublico(db)).conta.carteira,walletStored);});
