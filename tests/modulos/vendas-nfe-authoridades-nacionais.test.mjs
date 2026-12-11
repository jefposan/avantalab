import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';

import {
  NFE_AUTHORITIES,
  listNationalNfeUfs,
  isOfficialNfeEndpoint,
  resolveNationalNfeAuthority,
  resolveNationalNfeAuthorityByCode,
} from '../../app/vendas/lib/server/nfe-national-authorities.mjs';
import { createNfeStatusServiceAdapter } from '../../app/vendas/lib/server/nfe-status-service.mjs';
import { createNfeA1MtlsStatusTransport } from '../../app/vendas/lib/server/nfe-a1-mtls-status-transport.mjs';
import { handleNfeProductionStatusRequest } from '../../app/vendas/lib/server/nfe-certificate-installation-http.mjs';
import { buildNfeAuthorizationSoapRequest } from '../../app/vendas/lib/server/nfe-authorization-service.mjs';

test('catálogo nacional cobre as 27 UFs para NF-e 4.00', () => {
  const ufs = listNationalNfeUfs();
  assert.equal(ufs.length, 27);
  assert.deepEqual(ufs.map((item) => item.uf), ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO']);
  for (const item of ufs) {
    for (const environment of ['homologacao', 'producao']) {
      const authority = resolveNationalNfeAuthority({ uf: item.uf, environment });
      assert.ok(authority, `${item.uf}/${environment}`);
      assert.match(authority.endpoints.authorization, /^https:\/\//);
      assert.match(authority.endpoints.receipt, /^https:\/\//);
      assert.match(authority.endpoints.protocol, /^https:\/\//);
      assert.match(authority.endpoints.status, /^https:\/\//);
      assert.match(authority.endpoints.event, /^https:\/\//);
      assert.match(authority.endpoints.inutilization, /^https:\/\//);
      assert.equal(authority.environmentCode, environment === 'producao' ? '1' : '2');
    }
  }
});

test('seleciona autorizador próprio, SVAN ou SVRS segundo a UF emitente', () => {
  assert.equal(resolveNationalNfeAuthority({ uf: 'SP' }).authorityId, 'SP');
  assert.equal(resolveNationalNfeAuthority({ uf: 'MA' }).authorityId, 'SVAN');
  assert.equal(resolveNationalNfeAuthority({ uf: 'CE' }).authorityId, 'SVRS');
  assert.equal(resolveNationalNfeAuthority({ uf: 'RR' }).authorityId, 'SVRS');
  assert.equal(resolveNationalNfeAuthority({ uf: 'XX' }), null);
  assert.equal(resolveNationalNfeAuthority({ uf: 'SP', environment: 'desconhecido' }), null);
  assert.equal(resolveNationalNfeAuthorityByCode({ code: '35' }).issuerUf, 'SP');
  assert.equal(resolveNationalNfeAuthorityByCode({ code: '23' }).authorityId, 'SVRS');
  assert.equal(resolveNationalNfeAuthorityByCode({ code: '99' }), null);
});

test('aceita somente URLs fixadas no catálogo oficial da UF e ambiente', () => {
  const spProduction = resolveNationalNfeAuthority({ uf: 'SP', environment: 'producao' });
  assert.equal(isOfficialNfeEndpoint({ uf: 'SP', environment: 'producao', service: 'authorization', endpoint: spProduction.endpoints.authorization }), true);
  assert.equal(isOfficialNfeEndpoint({ uf: 'SP', environment: 'producao', service: 'authorization', endpoint: NFE_AUTHORITIES.SP.environments.homologacao.authorization }), false);
  assert.equal(isOfficialNfeEndpoint({ uf: 'SP', environment: 'producao', service: 'authorization', endpoint: 'https://example.invalid' }), false);
});

test('consulta de disponibilidade usa o autorizador da UF somente em homologação', async () => {
  const received = [];
  const adapter = createNfeStatusServiceAdapter({
    certificateAdapter: { async inspectBinding() { return { valid: true, readyForMutualTls: true, errors: [] }; } },
    transport: {
      configured: true,
      async postSoap(request) {
        received.push(request);
        return { body: '<?xml version="1.0"?><soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope"><soap12:Body><retConsStatServ versao="4.00"><tpAmb>2</tpAmb><cUF>23</cUF><cStat>107</cStat><xMotivo>Servico em Operacao</xMotivo><dhRecbto>2026-09-14T10:00:00-03:00</dhRecbto></retConsStatServ></soap12:Body></soap12:Envelope>' };
      },
    },
  });
  const result = await adapter.checkAvailability({ secureReference: 'vault://certificate/01234567-89ab-4def-8123-456789abcdef', expectedDocument: '12345678000195', expectedMode: 'production', issuerUf: 'CE' });
  assert.equal(result.valid, true);
  assert.equal(result.authority, 'SEFAZ Virtual Rio Grande do Sul');
  assert.equal(received.length, 1);
  assert.equal(received[0].endpoint, resolveNationalNfeAuthority({ uf: 'CE' }).endpoints.status);
  assert.match(received[0].body, /<tpAmb>2<\/tpAmb>/);
  assert.match(received[0].body, /<cUF>23<\/cUF>/);

  const production = await adapter.checkAvailability({ secureReference: 'vault://certificate/01234567-89ab-4def-8123-456789abcdef', expectedDocument: '12345678000195', expectedMode: 'production', issuerUf: 'CE', environment: 'producao' });
  assert.equal(production.networkAttempted, false);
  assert.ok(production.errors.some((entry) => entry.code === 'AV-NFE-STATUS-ENVIRONMENT-LOCK'));
});

test('autorização deriva o autorizador nacional da chave assinada', () => {
  const accessKey = '23' + '2609' + '12345678000195' + '55' + '001' + '000000001' + '1' + '12345678' + '0';
  assert.equal(accessKey.length, 44);
  const request = buildNfeAuthorizationSoapRequest({
    lotId: '123',
    signedXml: `<NFe><infNFe Id="NFe${accessKey}"><ide><cUF>23</cUF><tpAmb>2</tpAmb><mod>55</mod></ide></infNFe><Signature><SignatureValue>assinatura</SignatureValue></Signature></NFe>`,
  });
  assert.equal(request.valid, true);
  assert.equal(request.issuerUf, 'CE');
  assert.equal(request.endpoint, resolveNationalNfeAuthority({ uf: 'CE' }).endpoints.authorization);
  assert.match(request.envelope, /NFeAutorizacao4/);
});

test('status de produção repete falha transitória e registra apenas códigos seguros se persistir', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const successBody = '<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body><retConsStatServ versao="4.00"><tpAmb>1</tpAmb><cUF>35</cUF><cStat>107</cStat><xMotivo>Servico em Operacao</xMotivo><dhRecbto>2026-12-11T15:00:00-03:00</dhRecbto></retConsStatServ></soap:Body></soap:Envelope>';
  const companyId = '10000000-0000-4000-8000-000000000001';
  for (const { outcomes, expected, httpStatus, message } of [
    { outcomes: ['ECONNRESET', 200] },
    { outcomes: [503, 200] },
    { outcomes: [503, 504], expected: 'HTTP_STATUS', httpStatus: 504, message: /retornou HTTP 504/ },
    { outcomes: [403], expected: 'HTTP_STATUS', httpStatus: 403, message: /recusada \(HTTP 403\)/ },
    { outcomes: ['ETIMEDOUT', 'ETIMEDOUT'], expected: 'ETIMEDOUT', httpStatus: 0, message: /demorou para responder/ },
    { outcomes: ['ECONNRESET', 'ECONNRESET'], expected: 'ECONNRESET', httpStatus: 0, message: /conexão com a SEFAZ foi interrompida/ },
    { outcomes: ['ERR_SSL_SSLV3_ALERT_BAD_CERTIFICATE'], expected: 'ERR_SSL_SSLV3_ALERT_BAD_CERTIFICATE', httpStatus: 0, message: /SEFAZ não aceitou o certificado digital/ },
    { outcomes: ['PRIVATE_DEBUG_CODE'], expected: 'CONNECTION_FAILED', httpStatus: 0, message: /Não foi possível conectar à SEFAZ/ },
  ]) {
    let loads = 0;
    const requests = [];
    const original = Buffer.from('identidade-sintetica');
    const identity = Buffer.from('identidade-mtls-sintetica');
    const transport = createNfeA1MtlsStatusTransport({
      allowProductionSpStatus: true,
      secretLoader: { configured: true, async load() { loads++; return { pkcs12: original, passphrase: 'frase-sintetica' }; } },
      chainResolver: { configured: true, resolve() {} },
      identityPreparer: async () => identity,
      requestImpl(options, receive) {
        const request = new EventEmitter();
        request.setTimeout = () => {};
        request.end = (body) => {
          assert.equal(options.rejectUnauthorized, true);
          assert.match(body, /<consStatServ/);
          assert.doesNotMatch(body, /<enviNFe|<chNFe|<CNPJ/);
          const outcome = outcomes[requests.push(body) - 1];
          if (typeof outcome === 'string') {
            request.emit('error', Object.assign(new Error('dados técnicos privados'), { code: outcome }));
            return;
          }
          const response = Object.assign(new EventEmitter(), { statusCode: outcome, resume() {} });
          receive(response);
          response.emit('data', successBody);
          response.emit('end');
        };
        return request;
      },
    });
    const adapter = createNfeStatusServiceAdapter({
      allowProductionSpStatus: true, transport,
      certificateAdapter: { async inspectBinding() { return { valid: true, readyForMutualTls: true }; } },
    });
    const previousLogs = warn.mock.callCount();
    const result = await adapter.checkAvailability({
      secureReference: 'vault://certificate/01234567-89ab-4def-8123-456789abcdef', issuerUf: 'SP', environment: 'producao',
    });
    assert.equal(loads, 1);
    assert.equal(requests.length, outcomes.length);
    assert.equal(identity.every(byte => byte === 0), true);
    assert.equal(original.every(byte => byte === 0), true);
    assert.equal(result.transmissionAttempted, false);
    if (expected) {
      assert.equal(result.valid, false);
      assert.equal(result.errors[0].code, 'AV-NFE-STATUS-NETWORK');
      assert.match(result.errors[0].message, message);
      const reply = await handleNfeProductionStatusRequest({
        companyId, request: new Request('https://example.test/fiscal/certificate', { method: 'POST' }),
        runtime: {
          configured: true, checkProductionStatus: async () => result,
          accessResolver: { resolve: async () => ({
            authenticated: true,
            boundary: { companyId, userActive: true, membershipActive: true, companyActive: true, moduleActive: true },
            effectivePermissions: { 'fiscal.configure': true },
          }) },
        },
      });
      assert.equal(reply.status, 200);
      const payload = await reply.json();
      assert.equal(payload.ok, false);
      assert.equal(payload.message, result.errors[0].message);
      assert.doesNotMatch(JSON.stringify(payload), /dados técnicos privados|PRIVATE_DEBUG_CODE|vault:|frase-sintetica/);
      const [name, diagnostic] = warn.mock.calls.at(-1).arguments;
      assert.equal(name, 'AVANTA_NFE_STATUS_TRANSPORT');
      assert.deepEqual(diagnostic, { authority: 'SEFAZ São Paulo', environment: 'producao', latencyMs: result.latencyMs, transportErrorCode: expected, httpStatus, transportPhase: httpStatus ? 'response' : 'dns' });
    } else {
      assert.equal(result.valid, true);
      assert.equal(result.cStat, '107');
      assert.equal(warn.mock.callCount(), previousLogs);
    }
  }
});
