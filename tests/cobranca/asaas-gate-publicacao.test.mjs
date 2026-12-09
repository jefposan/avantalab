import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const calls=[];
let pronta=true,cancelar=true,sequencia=0;
globalThis.__publicationGate={get:()=>pronta?{conta:{asaas:{
 criarCheckoutCartao:async data=>{calls.push(['emitir',data.metodo,data.valorCentavos]);return{ok:true,data:{id:'11111111-1111-4111-8111-111111111111'}};},
 cancelarCheckoutCartao:async id=>{calls.push(['cancelar',id]);return{ok:cancelar,data:{id,status:cancelar?'CANCELED':'ACTIVE'}};},
 listarPagamentosDoCheckout:async()=>{calls.push(['pagamentos']);return{ok:true,data:{data:[]}};},
}}}:null};
const mock=s=>({url:'data:text/javascript,'+encodeURIComponent(s),shortCircuit:true});
const hooks=registerHooks({resolve(s,c,next){if(s.endsWith('/checkout-publico-asaas.ts'))return mock('export const bancoCheckoutPublicoAsaas=()=>({from(){let p;return{select(){return this;},eq(k,v){if(k==="finalidade")p=v;return this;},maybeSingle:async()=>({data:p==="chave-api-emissora"?{identificador_publico:"11111111-1111-4111-8111-111111111111"}:null})};}});');if(s.endsWith('/checkout-publico-prontidao.ts'))return mock('export const conferirCheckoutPublico=async()=>globalThis.__publicationGate.get();');return next(s,c);}});
const original={VERCEL_ENV:process.env.VERCEL_ENV,SALDAO_ASAAS_CHECKOUT_PUBLICO:process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO};
test.after(()=>{hooks.deregister();delete globalThis.__publicationGate;for(const[k,v]of Object.entries(original))if(v===undefined)delete process.env[k];else process.env[k]=v;});
const run=()=>import(new URL('../../services/saldao-aline/verificar-checkout-publico.mjs',import.meta.url).href+'?caso='+sequencia++);
test('gate real exige prontidão e confirma emissão/cancelamento Pix e cartão sem pagamentos',async()=>{Object.assign(process.env,{VERCEL_ENV:'production',SALDAO_ASAAS_CHECKOUT_PUBLICO:'1'});calls.length=0;await run();assert.deepEqual(calls.filter(c=>c[0]==='emitir').map(c=>c.slice(1)),[['PIX',500],['CREDIT_CARD',500]]);assert.equal(calls.filter(c=>c[0]==='cancelar').length,2);assert.equal(calls.filter(c=>c[0]==='pagamentos').length,2);});
test('falha de prontidão ou cancelamento bloqueia publicação e tenta encerrar o checkout técnico',async()=>{pronta=false;calls.length=0;await assert.rejects(run,/bloqueado/);assert.equal(calls.length,0);pronta=true;cancelar=false;await assert.rejects(run,/Cancelamento técnico/);assert.equal(calls.filter(c=>c[0]==='cancelar').length,2);cancelar=true;});
