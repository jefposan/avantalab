import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fiscalRecipientCorrectionField,fiscalValidationTarget} from '../../app/vendas/lib/fiscal-validation.mjs';
import {buildUnsignedNfeSpXml} from '../../app/vendas/lib/nfe-sp-xml.mjs';
import {runFiscalCheckout} from '../../app/vendas/lib/server/fiscal-checkout.mjs';
import {createSyntheticNfeOrchestratorLab} from '../../app/vendas/scripts/verificar-orquestrador-nfe-local.mjs';

const [{input: nota}] = JSON.parse(readFileSync(new URL('../fixtures/fiscal/nfe-numerico-pre-alfa.json', import.meta.url), 'utf8'));

test('XML preserva todos os dígitos das inscrições estaduais com máscara', () => {
  const input = structuredClone(nota);
  input.issuer.stateRegistration = '110.042.490.114';
  input.recipient.stateRegistration = '669.327.441.110';
  const result = buildUnsignedNfeSpXml(input, {environment:'producao'});
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.match(result.xml, /<IE>110042490114<\/IE>/);
  assert.match(result.xml, /<IE>669327441110<\/IE>/);
  input.recipient.stateRegistration = '123.456.789.012.345';
  const invalid = buildUnsignedNfeSpXml(input, {environment:'producao'});
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.some(error => error.field === 'recipient.stateRegistration'));
});

test('valida CPF com e sem máscara e impede reserva ou envio quando inválido', async () => {
  const input = structuredClone(nota);
  input.consumerFinal = true;
  input.recipient.stateRegistrationIndicator = '9';
  input.recipient.stateRegistration = '';
  for (const cpf of ['529.982.247-25', '52998224725']) {
    input.recipient.document = cpf;
    const result = buildUnsignedNfeSpXml(input, {environment:'producao'});
    assert.equal(result.valid, true, JSON.stringify(result.errors));
    assert.match(result.xml, /<CPF>52998224725<\/CPF>/);
  }
  for (const cpf of ['529.982.247-26', '11111111111', '5299822472A', '529982247259999']) {
    input.recipient.document = cpf;
    const result = buildUnsignedNfeSpXml(input, {environment:'producao'});
    assert.equal(result.valid, false);
    assert.equal(result.xml, '');
    assert.equal(fiscalRecipientCorrectionField(result.errors[0]), 'document');
  }
  const runtime = checkoutRuntime();
  runtime.fiscalDraftRepository.get = async () => ({companyId, documentType:'nfe', emission:{id:draftId,state:'draft'}});
  runtime.nfePreparationService = {prepare: async () => {
    input.recipient.document = '529.982.247-26';
    return {ok:false, errors:buildUnsignedNfeSpXml(input, {environment:'producao'}).errors};
  }};
  const result = await runFiscalCheckout({runtime, context, input: checkoutInput});
  assert.equal(result.code, 'NFE-E03');
  assert.equal(result.field, 'recipient.document');
  assert.deepEqual(runtime.sideEffects, []);
});

const companyId = '10000000-0000-4000-8000-000000000001';
const actorId = '10000000-0000-4000-8000-000000000002';
const draftId = '10000000-0000-4000-8000-000000000003';
const context = {companyId, actorId, moduleId:'vendas', active:true, moduleActive:true, effectivePermissions:{'fiscal.prepare':true,'fiscal.issue':true}};
const checkoutInput = {action:'issue', draftId, idempotencyKey:'test:rejeicao:identidade'};

function checkoutRuntime() {
  const sideEffects = [];
  return {
    fiscalExecution: {environment:'producao', transmissionAllowed:true, productionTransmissionAllowed:true},
    fiscalDraftRepository: {},
    nfeNumberReservationService: {reserve: async () => sideEffects.push('reserve')},
    nfeAutomaticIssuanceService: {continue: async () => sideEffects.push('continue')},
    sideEffects,
  };
}

test('cStat dirige os 34 retornos oficiais relacionados a CPF ao grupo correspondente', async () => {
  const groups = [
    {codes:[237,623], target:'customerId', edit:'document'},
    {codes:[624], target:'customerId', edit:'stateRegistration'},
    {codes:[543,846,848], target:'carrierDocument'},
    {codes:[847,849], target:'freightMode'},
    {codes:[269,552], target:'referenceKey'},
    {codes:[308,325,326,331,332,401,407,495,540,541,550,560,621,622,689,944,948,1208,1215,1291,1292,1298,1299,1300], target:''},
  ];
  assert.equal(groups.flatMap(group => group.codes).length, 34);
  const runtime = checkoutRuntime();
  for (const {codes, target, edit = ''} of groups) {
    for (const code of codes) {
      const statusCode = String(code);
      const statusReason = 'Aviso sintético de CPF que também menciona série, destinatário e entrega.';
      const emission = {id:draftId, state:'rejected', version:8, series:'2', number:5, statusCode, statusReason};
      runtime.fiscalDraftRepository.get = async () => ({companyId,documentType:'nfe',emission});
      const result = await runFiscalCheckout({runtime, context, input:checkoutInput});
      assert.equal(result.code, 'AV-FISCAL-CHECKOUT-REJECTED', statusCode);
      assert.equal(result.statusCode, statusCode);
      assert.equal(result.message, statusReason);
      assert.equal(result.emission.number, 5);
      assert.equal(fiscalValidationTarget(result), target, statusCode);
      assert.equal(fiscalRecipientCorrectionField(result), edit, statusCode);
      assert.equal(fiscalRecipientCorrectionField({statusCode}), edit, statusCode);
    }
  }
  assert.deepEqual(runtime.sideEffects, []);
});

test('checkout propaga rejeição 237 do transporte simulado e mantém a reserva ao reabrir', async () => {
  const lab = await createSyntheticNfeOrchestratorLab({
    environment:'producao',
    startPrepared:true,
    authorizationResponder: ({accessKey}) => [
      '<s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>',
      '<retEnviNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>1</tpAmb><cUF>35</cUF>',
      '<cStat>104</cStat><xMotivo>Lote processado</xMotivo><protNFe versao="4.00"><infProt><tpAmb>1</tpAmb>',
      '<chNFe>', accessKey, '</chNFe><cStat>237</cStat><xMotivo>CPF do destinatário inválido</xMotivo>',
      '</infProt></protNFe></retEnviNFe></s:Body></s:Envelope>',
    ].join(''),
  });
  try {
    for (const result of [await lab.checkout(), await lab.checkout()]) {
      assert.equal(result.statusCode, '237', JSON.stringify(result));
      assert.equal(result.field, 'recipient.document');
      assert.equal(result.emission.series, '2');
      assert.equal(result.emission.number, 1);
    }
    assert.equal(lab.reservations, 1);
    assert.equal(lab.metrics.syntheticAuthorizationCalls, 1);
    assert.equal(lab.metrics.externalNetworkCalls, 0);
  } finally { await lab.cleanup(); }
});
