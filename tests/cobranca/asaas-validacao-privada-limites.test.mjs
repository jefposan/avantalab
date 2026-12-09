import test from 'node:test';
import assert from 'node:assert/strict';
import {configuracaoValidacaoPrivadaAsaas,eventoPrivadoPermitido} from '../../app/modules/ofertas/validacao-privada-asaas.ts';
test('modo privado aceita somente os dois pedidos exatos e não habilita sandbox, produção sem configuração ou outros pagamentos',()=>{
 const env=process.env.VERCEL_ENV,config=process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA;
 try {
 const wallet=crypto.randomUUID(),pix=crypto.randomUUID(),cartao=crypto.randomUUID();
 process.env.VERCEL_ENV='production';process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA=[wallet,pix,cartao].join('|');
 assert.deepEqual(configuracaoValidacaoPrivadaAsaas(),{carteira:wallet,pix,cartao});
 assert.equal(eventoPrivadoPermitido({payment:{externalReference:pix}},'PIX'),true);
 assert.equal(eventoPrivadoPermitido({checkout:{externalReference:cartao}},'CREDIT_CARD'),true);
 for(const evento of [null,{}, {payment:{externalReference:cartao}}, {payment:{externalReference:crypto.randomUUID()}}])assert.equal(eventoPrivadoPermitido(evento,'PIX'),false);
 process.env.VERCEL_ENV='preview';assert.equal(configuracaoValidacaoPrivadaAsaas(),null);
 process.env.VERCEL_ENV='production';process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA='1';assert.equal(configuracaoValidacaoPrivadaAsaas(),null);
 } finally {if(env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=env;if(config===undefined)delete process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA;else process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA=config;}
});
