import test from 'node:test';import assert from 'node:assert/strict';
import {createSyntheticNfeOrchestratorLab} from '../../app/vendas/scripts/verificar-orquestrador-nfe-local.mjs';
import {runFiscalCheckout} from '../../app/vendas/lib/server/fiscal-checkout.mjs';
import {fiscalValidationTarget} from '../../app/vendas/lib/fiscal-validation.mjs';
test('retorno de comunicação/217 não transforma o número preservado em campo inválido',()=>{for(const code of ['AV-NFE-NOT-RECEIVED','AV-NFE-SUBMISSION-PENDING','AV-NFE-SUBMISSION-DUPLICATE-539'])assert.equal(fiscalValidationTarget({code,field:'authorization',message:'A SEFAZ não recebeu a nota. O mesmo número foi preservado.'}),'');assert.equal(fiscalValidationTarget({field:'numbering',message:'Configure o número'}),'series');});
const soap = body => `<s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>${body}</s:Body></s:Envelope>`;
const nfNamespace = 'http://www.portalfiscal.inf.br/nfe';
const alternateKey = '35260900000000000191550020000000011000000010';
const receiptNumber = '351260000000001';

function duplicateProtocol({ accessKey, environment, code }) {
  return `<protNFe versao="4.00"><infProt><tpAmb>${environment}</tpAmb><chNFe>${accessKey}</chNFe><cStat>${code}</cStat><xMotivo>Duplicidade sintética [chNFe:${alternateKey}]</xMotivo></infProt></protNFe>`;
}

test('204 preserva a consulta pendente para a chave transmitida', async () => {
  const lab = await createSyntheticNfeOrchestratorLab({
    authorizationResponder: ({ accessKey }) => soap(`<retEnviNFe xmlns="${nfNamespace}" versao="4.00"><tpAmb>2</tpAmb><cUF>35</cUF><cStat>104</cStat><xMotivo>Lote processado</xMotivo>${duplicateProtocol({ accessKey, environment: 2, code: '204' })}</retEnviNFe>`),
  });
  try {
    const result = await lab.continueEmission();
    assert.equal(result.pendingRecovery, true);
    assert.equal(result.errors[0].code, 'AV-NFE-SUBMISSION-DUPLICATE-204');
    assert.equal(lab.snapshot().state, 'submitted');
  } finally { await lab.cleanup(); }
});

for (const returnedByReceipt of [false, true]) {
  test(`539 em produção preserva a numeração no retorno de ${returnedByReceipt ? 'recibo' : 'envio'}`, async () => {
    const lab = await createSyntheticNfeOrchestratorLab({
      environment: 'producao',
      startPrepared: true,
      authorizationResponder: ({ accessKey }) => soap(`<retEnviNFe xmlns="${nfNamespace}" versao="4.00"><tpAmb>1</tpAmb><cUF>35</cUF>${returnedByReceipt
        ? `<cStat>103</cStat><xMotivo>Lote recebido</xMotivo><infRec><nRec>${receiptNumber}</nRec></infRec>`
        : `<cStat>104</cStat><xMotivo>Lote processado</xMotivo>${duplicateProtocol({ accessKey, environment: 1, code: '539' })}`}</retEnviNFe>`),
      returnResponder: ({ accessKey, kind }) => {
        assert.equal(kind, 'receipt');
        return soap(`<retConsReciNFe xmlns="${nfNamespace}" versao="4.00"><tpAmb>1</tpAmb><cUF>35</cUF><cStat>104</cStat><xMotivo>Lote processado</xMotivo><nRec>${receiptNumber}</nRec>${duplicateProtocol({ accessKey, environment: 1, code: '539' })}</retConsReciNFe>`);
      },
    });
    try {
      const first = await lab.checkout();
      if (returnedByReceipt) {
        assert.equal(first.emission?.state, 'processing', JSON.stringify(first));
        await lab.runRecoveryOnce();
      } else {
        assert.equal(first.code, 'AV-NFE-SUBMISSION-DUPLICATE-539', JSON.stringify(first));
      }
      assert.equal(lab.snapshot().state, 'rejected', JSON.stringify(lab.snapshot()));
      const conflict = lab.repository.state.events.find(event => event.eventType === 'emission.number_conflict');
      assert.equal(conflict?.publicPayload.statusCode, '539');
      assert.equal(conflict.publicPayload.series, '2');
      assert.equal(conflict.publicPayload.number, 1);
      assert.match(conflict.publicPayload.authorityKeyDigest, /^[a-f0-9]{64}$/);
      assert.equal(JSON.stringify(conflict).includes(alternateKey), false);

      assert.equal((await lab.checkout({ action: 'retry', expectedVersion: lab.snapshot().version })).code, 'AV-NFE-SUBMISSION-DUPLICATE-539');
      await lab.consultStatus();
      assert.equal(lab.snapshot().state, 'rejected');
      assert.equal(lab.metrics.protocolQueries, 0);
      assert.equal(lab.reservations, 1);
      assert.equal(lab.snapshot().attempts, 1);
      assert.equal(lab.metrics.syntheticAuthorizationCalls, 1);
      assert.equal(lab.metrics.externalNetworkCalls, 0);
    } finally { await lab.cleanup(); }
  });
}

test('checkout não substitui duplicidade do envio por 217 da consulta; autorização confirmada prevalece',async()=>{
 const companyId='10000000-0000-4000-8000-000000000001',actorId='10000000-0000-4000-8000-000000000002',draftId='10000000-0000-4000-8000-000000000003';
 let emission={id:draftId,state:'signed',statusCode:'217',series:'1',number:1,version:8};const runtime={fiscalExecution:{environment:'homologacao',transmissionAllowed:true,productionTransmissionAllowed:false},fiscalDraftRepository:{get:async()=>({id:draftId,companyId,documentType:'nfe',emission})},nfeAutomaticIssuanceService:{continue:async()=>({ok:false,pendingRecovery:true,errors:[{code:'AV-NFE-SUBMISSION-DUPLICATE-539',field:'authorization',message:'SEFAZ 539: diferença de chave'}]})}};const context={companyId,actorId,moduleId:'vendas',active:true,moduleActive:true,effectivePermissions:{'fiscal.prepare':true,'fiscal.issue':true}};
 let result=await runFiscalCheckout({runtime,context,input:{action:'issue',draftId,idempotencyKey:'test:duplicate:original'}});assert.equal(result.ok,false);assert.equal(result.code,'AV-NFE-SUBMISSION-DUPLICATE-539');assert.match(result.message,/539/);assert.equal(result.emission.number,1);
 runtime.nfeAutomaticIssuanceService.continue=async()=>({ok:false,pendingRecovery:true,errors:[{code:'AV-NFE-AUTH-RESPONSE-PROTOCOL',field:'response.protNFe',message:'Lote processado sem resultado individual válido'}]});result=await runFiscalCheckout({runtime,context,input:{action:'issue',draftId,idempotencyKey:'test:original:xml-response'}});assert.equal(result.code,'AV-NFE-AUTH-RESPONSE-PROTOCOL');assert.match(result.message,/resultado individual/);assert.equal(fiscalValidationTarget(result),'');
 runtime.nfeAutomaticIssuanceService.continue=async()=>{emission={...emission,state:'authorized',version:9};return {ok:false,pendingRecovery:true,errors:[{code:'AV-NFE-SUBMISSION-DUPLICATE-204'}]};};result=await runFiscalCheckout({runtime,context,input:{action:'issue',draftId,idempotencyKey:'test:duplicate:authorized'}});assert.equal(result.ok,true);assert.equal(result.emission.authorized,true);
});

test('checkout de produção envia NF-e assinada pelo transporte simulado e recupera XML e DANFE', async () => {
 const lab=await createSyntheticNfeOrchestratorLab({environment:'producao',startPrepared:true});
 try {
  const result=await lab.checkout();
  assert.equal(result.ok,true,JSON.stringify(result));
  assert.equal(result.emission.series,'2');
  assert.equal(result.emission.number,1);
  for (let step=0;step<3;step++) await lab.runRecoveryOnce();
  assert.equal(lab.snapshot().state,'danfe_ready',JSON.stringify(lab.snapshot()));
  assert.equal((await lab.checkout()).ok,true);
  assert.equal(lab.reservations,1);
  assert.equal(lab.snapshot().attempts,1);
  assert.equal(lab.metrics.syntheticAuthorizationCalls,1);
  assert.equal(lab.metrics.externalNetworkCalls,0);
 } finally { await lab.cleanup(); }
});

test('guarda da numeração confirma a cópia antes do envio e impede retransmissão após restauração', async () => {
  for (const alreadyProtected of [false, true]) {
    let guardCalls = 0;
    let authorizationCalls = 0;
    const lab = await createSyntheticNfeOrchestratorLab({
      environment: 'producao',
      startPrepared: true,
      async protectProductionNumber({ series, number, attempt }) {
        assert.equal(series, '2');
        assert.equal(number, 1);
        assert.equal(attempt, 1);
        guardCalls += 1;
        return !alreadyProtected;
      },
      authorizationResponder() {
        assert.equal(guardCalls, 1);
        authorizationCalls += 1;
        throw new Error('Conexão sintética interrompida');
      },
    });
    try {
      const result = await lab.checkout();
      assert.equal(result.ok, false);
      assert.equal(guardCalls, 1);
      assert.equal(authorizationCalls, alreadyProtected ? 0 : 1);
      assert.equal(lab.snapshot().attempts, 1);
    } finally {
      await lab.cleanup();
    }
  }
});
