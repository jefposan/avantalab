import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
export const NFE_AUTHORIZATION_REFERENCE = '2026-09-02';
export const NFE_AUTHORIZATION_ENDPOINT = 'https://homologacao.nfe.fazenda.sp.gov.br/ws/nfeautorizacao4.asmx';
export const NFE_AUTHORIZATION_ACTION = 'http://www.portalfiscal.inf.br/nfe/wsdl/NFeAutorizacao4/nfeAutorizacaoLote';
export const NFE_AUTHORIZATION_CONTENT_TYPE = `application/soap+xml; charset=utf-8; action="${NFE_AUTHORIZATION_ACTION}"`;
export const NFE_AUTHORIZATION_TIMEOUT_MS = 30_000;
export const NFE_AUTHORIZATION_RESPONSE_LIMIT = 512 * 1024;

import { isOfficialNfeEndpoint, resolveNationalNfeAuthorityByCode } from './nfe-national-authorities.mjs';
import { nfeTransportDiagnostic } from './nfe-transport-diagnostic.mjs';

const SOAP_NAMESPACE = 'http://www.w3.org/2003/05/soap-envelope';
const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
const AUTHORIZATION_WSDL_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe/wsdl/NFeAutorizacao4';
const MAX_SIGNED_XML_BYTES = 1024 * 1024;

function error(code, field, message) {
  return { code, field, message };
}

function xmlText(value) {
  return String(value || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
}

function tagValue(xml, localName) {
  const match = new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml);
  return match ? xmlText(match[1].replace(/<[^>]+>/g, '')) : '';
}

function tagBlock(xml, localName) {
  return new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>[\\s\\S]*?<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml)?.[0] || '';
}

function rootAttributes(xml, localName) {
  return new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b([^>]*)>`, 'i').exec(xml)?.[1] || '';
}

function attributeValue(attributes, name) {
  return new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i').exec(attributes)?.[2]?.trim() || '';
}

function baseDiagnostic() {
  return {
    ok: true,
    valid: false,
    mode: 'autorizacao-nfe-homologacao',
    environment: 'homologacao',
    authority: 'SEFAZ/SP',
    endpoint: NFE_AUTHORIZATION_ENDPOINT,
    endpointValidated: false,
    requestBuilt: false,
    signedXmlValidated: false,
    certificateActive: false,
    statusServiceOperational: false,
    transportConfigured: false,
    networkAttempted: false,
    transmissionAttempted: false,
    responseReceived: false,
    batchProcessed: false,
    authorized: false,
    needsReceiptConsultation: false,
    needsProtocolConsultation: false,
    batchStatus: '',
    batchReason: '',
    receiptNumber: '',
    protocolStatus: '',
    protocolReason: '',
    protocolNumber: '',
    accessKey: '',
    receivedAt: '',
    signedXmlReturned: false,
    sensitiveMaterialReturned: false,
    errors: [],
    warnings: [],
  };
}

function authorizationAuthority({ issuerCode, environment = 'homologacao' } = {}) {
  return resolveNationalNfeAuthorityByCode({ code: issuerCode, environment });
}

export function validateNfeAuthorizationEndpoint(endpoint, { issuerCode = '35', environment = 'homologacao' } = {}) {
  const authority = authorizationAuthority({ issuerCode, environment });
  if (!authority || !isOfficialNfeEndpoint({ uf: authority.issuerUf, environment, service: 'authorization', endpoint })) return { valid: false, error: 'O endereço não corresponde ao autorizador oficial da UF e do ambiente fiscal.' };
  try {
    const url = new URL(endpoint);
    const valid = url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash;
    return { valid, error: valid ? '' : 'O endereço de autorização precisa usar HTTPS, sem credenciais, parâmetros ou fragmentos.' };
  } catch {
    return { valid: false, error: 'O endereço de autorização não é válido.' };
  }
}

export function validateSignedNfeForAuthorization(value, { environment = 'homologacao' } = {}) {
  const xml = typeof value === 'string' ? value.trim() : '';
  const errors = [];
  if (!xml) errors.push(error('AV-NFE-AUTH-XML-EMPTY', 'signedXml', 'O XML assinado não foi fornecido pelo serviço interno de assinatura.'));
  if (xml && Buffer.byteLength(xml, 'utf8') > MAX_SIGNED_XML_BYTES) errors.push(error('AV-NFE-AUTH-XML-SIZE', 'signedXml', 'O XML assinado excede o limite de 1 MB desta etapa.'));
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) errors.push(error('AV-NFE-AUTH-XML-DOCTYPE', 'signedXml', 'O XML contém declaração externa proibida.'));
  if (/[\r\n\t]/.test(xml) || />[ \r\n\t]+</.test(xml)) errors.push(error('AV-NFE-AUTH-XML-FORMAT', 'signedXml', 'O XML assinado contém formatação incompatível com o padrão da NF-e e precisa ser gerado novamente.'));
  const nfeBlock = tagBlock(xml, 'NFe');
  const infAttributes = rootAttributes(nfeBlock, 'infNFe');
  const accessKey = attributeValue(infAttributes, 'Id').replace(/^NFe/i, '');
  const issuerCode = accessKey.slice(0, 2);
  if (!nfeBlock) errors.push(error('AV-NFE-AUTH-XML-NFE', 'signedXml.NFe', 'O conteúdo não possui uma NF-e reconhecível.'));
  if (!/<(?:[A-Za-z_][\w.-]*:)?Signature\b/i.test(nfeBlock)) errors.push(error('AV-NFE-AUTH-XML-SIGNATURE', 'signedXml.Signature', 'A NF-e precisa estar assinada antes da autorização.'));
  if (!/^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(accessKey)) errors.push(error('AV-NFE-AUTH-XML-KEY', 'signedXml.infNFe.Id', 'A identificação da NF-e não contém uma chave de acesso válida.'));
  const authority = authorizationAuthority({ issuerCode, environment });
  if (tagValue(nfeBlock, 'tpAmb') !== authority?.environmentCode) errors.push(error('AV-NFE-AUTH-XML-ENVIRONMENT', 'signedXml.tpAmb', 'O ambiente do XML deve corresponder ao ambiente de autorização.'));
  if (tagValue(nfeBlock, 'mod') !== '55') errors.push(error('AV-NFE-AUTH-XML-MODEL', 'signedXml.mod', 'O primeiro conector aceita somente NF-e modelo 55.'));
  if (!authority) errors.push(error('AV-NFE-AUTH-XML-UF', 'signedXml.infNFe.Id', 'A chave de acesso não pertence a uma UF NF-e configurada.'));
  return { valid: errors.length === 0, xml, nfeBlock, accessKey, issuerCode, errors };
}

export function buildNfeAuthorizationSoapRequest({ signedXml, lotId, synchronous = true, environment = 'homologacao' } = {}) {
  const validation = validateSignedNfeForAuthorization(signedXml, { environment });
  const authority = authorizationAuthority({ issuerCode: validation.issuerCode, environment });
  const normalizedLotId = String(lotId || '').replace(/\D/g, '').slice(0, 15);
  const errors = [...validation.errors];
  // NT 2025.001 v1.03, GAP03a-3: este emissor envia exatamente uma NF-e por lote.
  if (synchronous !== true) errors.push(error('AV-NFE-AUTH-SYNCHRONOUS-REQUIRED','indSinc','O envio de uma NF-e exige resposta síncrona (indSinc=1).'));
  if (!normalizedLotId || BigInt(normalizedLotId) < 1n) errors.push(error('AV-NFE-AUTH-LOT', 'lotId', 'Informe um identificador numérico de lote entre 1 e 15 dígitos.'));
  if (errors.length) return { valid: false, errors, endpoint: authority?.endpoints.authorization || '', action: NFE_AUTHORIZATION_ACTION, contentType: NFE_AUTHORIZATION_CONTENT_TYPE, envelope: '', accessKey: validation.accessKey, issuerCode: validation.issuerCode, lotId: normalizedLotId };
  const payload = `<enviNFe xmlns="${NFE_NAMESPACE}" versao="4.00"><idLote>${normalizedLotId}</idLote><indSinc>${synchronous ? '1' : '0'}</indSinc>${validation.nfeBlock}</enviNFe>`;
  const envelope = `<?xml version="1.0" encoding="utf-8"?><soap12:Envelope xmlns:soap12="${SOAP_NAMESPACE}"><soap12:Body><nfeDadosMsg xmlns="${AUTHORIZATION_WSDL_NAMESPACE}">${payload}</nfeDadosMsg></soap12:Body></soap12:Envelope>`;
  return { valid: true, errors: [], endpoint: authority.endpoints.authorization, action: NFE_AUTHORIZATION_ACTION, contentType: NFE_AUTHORIZATION_CONTENT_TYPE, environment, issuerCode: authority.issuerCode, issuerUf: authority.issuerUf, authority: authority.authority, payload, envelope, accessKey: validation.accessKey, lotId: normalizedLotId };
}

export function parseNfeAuthorizationSoapResponse(value, { issuerCode = '35', environment = 'homologacao' } = {}) {
  const authority = authorizationAuthority({ issuerCode, environment });
  const xml = typeof value === 'string' ? value.trim() : '';
  const result = { valid: false, environment: '', stateCode: '', version: '', batchStatus: '', batchReason: '', receiptNumber: '', receivedAt: '', protocolStatus: '', protocolReason: '', protocolNumber: '', protocolXml: '', accessKey: '', batchProcessed: false, authorized: false, needsReceiptConsultation: false, needsProtocolConsultation: false, errors: [] };
  if (!xml) { result.errors.push(error('AV-NFE-AUTH-RESPONSE-EMPTY', 'response', 'A SEFAZ não devolveu resposta à autorização.')); return result; }
  if (Buffer.byteLength(xml, 'utf8') > NFE_AUTHORIZATION_RESPONSE_LIMIT) { result.errors.push(error('AV-NFE-AUTH-RESPONSE-SIZE', 'response', 'A resposta de autorização excedeu o limite seguro de 512 KB.')); return result; }
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) { result.errors.push(error('AV-NFE-AUTH-RESPONSE-DOCTYPE', 'response', 'A resposta contém declaração externa proibida.')); return result; }
  let doc;
  try { doc=new DOMParser({onError:()=>{throw new Error('INVALID_XML');}}).parseFromString(xml,'application/xml'); }
  catch { result.errors.push(error('AV-NFE-AUTH-RESPONSE-XML','response','A resposta de autorização não contém XML bem formado.'));return result; }
  const envelope=doc.documentElement;
  const children=(node,name,ns)=>Array.from(node?.childNodes||[]).filter(child=>child.nodeType===1 && child.localName===name && (!ns || child.namespaceURI===ns));
  const body=children(envelope,'Body',SOAP_NAMESPACE)[0];
  if(!envelope||envelope.localName!=='Envelope'||envelope.namespaceURI!==SOAP_NAMESPACE||!body){result.errors.push(error('AV-NFE-AUTH-RESPONSE-SOAP','response','A resposta não contém um envelope SOAP 1.2 reconhecível.'));return result;}
  const returns=Array.from(body.getElementsByTagNameNS(NFE_NAMESPACE,'retEnviNFe'));
  if(returns.length!==1){result.errors.push(error('AV-NFE-AUTH-RESPONSE-ROOT','response.retEnviNFe','A resposta não contém um único retEnviNFe oficial.'));return result;}
  const ret=returns[0];
  const fieldValue=(node,name)=>{const found=children(node,name,NFE_NAMESPACE);return found.length===1?String(found[0].textContent||'').trim():'';};
  result.version=ret.getAttribute('versao')||'';
  result.environment=fieldValue(ret,'tpAmb');result.stateCode=fieldValue(ret,'cUF');
  result.batchStatus=fieldValue(ret,'cStat');result.batchReason=fieldValue(ret,'xMotivo');
  result.receiptNumber=fieldValue(children(ret,'infRec',NFE_NAMESPACE)[0]||ret,'nRec');result.receivedAt=fieldValue(ret,'dhRecbto');
  const protocols=children(ret,'protNFe',NFE_NAMESPACE);
  if(protocols.length>1){result.errors.push(error('AV-NFE-AUTH-RESPONSE-PROTOCOL','response.protNFe','A resposta contém mais de um resultado individual para esta nota.'));return result;}
  const protocol=protocols[0];const infos=children(protocol,'infProt',NFE_NAMESPACE);
  const info=infos.length===1?infos[0]:null;
  result.protocolXml=protocol?new XMLSerializer().serializeToString(protocol):'';
  result.protocolStatus=fieldValue(info,'cStat');result.protocolReason=fieldValue(info,'xMotivo');
  result.protocolNumber=fieldValue(info,'nProt');result.accessKey=fieldValue(info,'chNFe');result.receivedAt=result.receivedAt||fieldValue(info,'dhRecbto');
  if (result.version !== '4.00') result.errors.push(error('AV-NFE-AUTH-RESPONSE-VERSION', 'response.versao', 'A resposta não usa o leiaute 4.00.'));
  if (!authority) result.errors.push(error('AV-NFE-AUTH-RESPONSE-UF', 'response.cUF', 'A UF da emissão não possui autorizador NF-e configurado.'));
  else {
    if (result.environment !== authority.environmentCode) result.errors.push(error('AV-NFE-AUTH-RESPONSE-ENVIRONMENT', 'response.tpAmb', 'A resposta não pertence ao ambiente fiscal esperado.'));
    if (result.stateCode !== authority.issuerCode) result.errors.push(error('AV-NFE-AUTH-RESPONSE-UF', 'response.cUF', 'A resposta não pertence ao autorizador da UF emitente.'));
  }
  if (!/^\d{3,4}$/.test(result.batchStatus) || !result.batchReason) result.errors.push(error('AV-NFE-AUTH-RESPONSE-STATUS', 'response.cStat', 'A resposta do lote não contém situação e motivo válidos.'));
  result.batchProcessed = result.batchStatus === '104';
  result.batchRejected = /^\d{3,4}$/.test(result.batchStatus) && Number(result.batchStatus) >= 200 && !['204', '539'].includes(result.batchStatus) && !result.protocolStatus;
  result.needsReceiptConsultation = result.batchStatus === '103' && /^\d{15}$/.test(result.receiptNumber);
  result.authorized = result.batchProcessed && result.protocolStatus === '100' && /^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(result.accessKey) && Boolean(result.protocolNumber);
  result.needsProtocolConsultation = result.batchProcessed && ['204', '539'].includes(result.protocolStatus);
  if (result.batchProcessed && !/^\d{3,4}$/.test(result.protocolStatus)) result.errors.push(error('AV-NFE-AUTH-RESPONSE-PROTOCOL', 'response.protNFe', 'O lote foi processado sem resultado individual da NF-e.'));
  result.valid = result.errors.length === 0 && (result.authorized || result.needsReceiptConsultation || result.batchRejected || result.batchStatus === '539' || Boolean(result.protocolStatus));
  return result;
}

export function createDisabledNfeAuthorizationTransport() {
  return Object.freeze({ id: 'transporte-autorizacao-nao-configurado', configured: false, async postSoap() { throw new Error('O transporte externo de autorização ainda não foi instalado.'); } });
}

export function createNfeAuthorizationAdapter({ certificateAdapter, statusAdapter, transport = createDisabledNfeAuthorizationTransport(), endpoint = NFE_AUTHORIZATION_ENDPOINT, environment = 'homologacao' } = {}) {
  async function run(options = {}, includeProtocol = false) {
    const { signedXml, lotId, secureReference, expectedDocument, expectedMode, expectedAccessKey } = options;
    const diagnostic = { ...baseDiagnostic(), environment, mode: `autorizacao-nfe-${environment}` };
    const request = buildNfeAuthorizationSoapRequest({ signedXml, lotId, synchronous: true, environment });
    const resolvedEndpoint = endpoint === NFE_AUTHORIZATION_ENDPOINT ? request.endpoint : endpoint;
    diagnostic.endpoint = resolvedEndpoint;
    diagnostic.authority = request.authority || '';
    const endpointResult = validateNfeAuthorizationEndpoint(resolvedEndpoint, { issuerCode: request.issuerCode, environment });
    diagnostic.endpointValidated = endpointResult.valid;
    diagnostic.requestBuilt = request.valid;
    diagnostic.signedXmlValidated = request.valid;
    diagnostic.accessKey = request.accessKey || '';
    diagnostic.transportConfigured = Boolean(transport?.configured === true && typeof transport.postSoap === 'function');
    if (!endpointResult.valid) diagnostic.errors.push(error('AV-NFE-AUTH-ENDPOINT', 'transport.endpoint', endpointResult.error));
    diagnostic.errors.push(...request.errors);
    if (expectedAccessKey && request.accessKey !== String(expectedAccessKey)) diagnostic.errors.push(error('AV-NFE-AUTH-KEY-MISMATCH', 'signedXml.infNFe.Id', 'A chave do XML assinado não corresponde à tentativa preparada.'));
    try {
      const certificate = certificateAdapter && typeof certificateAdapter.inspectBinding === 'function' ? await certificateAdapter.inspectBinding({ secureReference, expectedDocument, expectedMode }) : null;
      diagnostic.certificateActive = certificate?.valid === true && certificate?.readyForMutualTls === true && certificate?.readyForXmlSignature === true;
      if (!diagnostic.certificateActive) diagnostic.errors.push(error('AV-NFE-AUTH-CERTIFICATE', 'certificate', certificate?.errors?.[0]?.message || 'O certificado digital não está pronto para assinatura e conexão segura.'));
    } catch { diagnostic.errors.push(error('AV-NFE-AUTH-CERTIFICATE', 'certificate', 'O certificado digital não pôde ser confirmado com segurança.')); }
    try {
      const status = statusAdapter && typeof statusAdapter.checkAvailability === 'function' ? await statusAdapter.checkAvailability({ secureReference, expectedDocument, expectedMode, issuerUf: request.issuerUf, environment }) : null;
      diagnostic.statusServiceOperational = status?.valid === true && status?.serviceOperational === true;
      if (!diagnostic.statusServiceOperational) {
        const message = status?.errors?.[0]?.message || 'A disponibilidade da SEFAZ não pôde ser confirmada.';
        diagnostic.errors.push(error('AV-NFE-AUTH-STATUS', 'statusService', `${message} Nenhuma NF-e foi enviada nesta tentativa.`));
      }
    } catch {
      diagnostic.errors.push(error('AV-NFE-AUTH-STATUS', 'statusService', 'A consulta à SEFAZ falhou. Nenhuma NF-e foi enviada nesta tentativa.'));
    }
    if (!diagnostic.transportConfigured) diagnostic.errors.push(error('AV-NFE-AUTH-TRANSPORT', 'transport', 'O transporte SOAP 1.2 com mTLS ainda não está instalado.'));
    if (diagnostic.errors.length) { diagnostic.warnings = ['Nenhuma conexão de autorização foi aberta e nenhuma NF-e foi transmitida.']; return diagnostic; }
    if (typeof options.beforeTransmission === 'function') {
      const boundary = await options.beforeTransmission();
      if (boundary?.ok !== true) { diagnostic.errors.push(...(boundary?.errors || [error('AV-NFE-AUTH-REGISTRATION', 'submission', 'A tentativa não pôde ser registrada antes do envio.')])); return diagnostic; }
    }
    diagnostic.networkAttempted = true;
    diagnostic.transmissionAttempted = true;
    let response;
    try {
      response = await transport.postSoap({ endpoint: resolvedEndpoint, action: request.action, contentType: request.contentType, body: request.envelope, secureCertificateReference: String(secureReference || ''), timeoutMs: NFE_AUTHORIZATION_TIMEOUT_MS, maxResponseBytes: NFE_AUTHORIZATION_RESPONSE_LIMIT, followRedirects: false, issuerUf: request.issuerUf, environment });
    } catch (cause) { Object.assign(diagnostic,nfeTransportDiagnostic(cause)); diagnostic.errors.push(error('AV-NFE-AUTH-NETWORK', 'transport', `A conexão segura de autorização não foi concluída${diagnostic.httpStatus ? ` (HTTP ${diagnostic.httpStatus})` : ''}.`)); return diagnostic; }
    diagnostic.responseReceived = true;
    const parsed = parseNfeAuthorizationSoapResponse(response?.body, { issuerCode: request.issuerCode, environment });
    Object.assign(diagnostic, { valid: parsed.valid, batchProcessed: parsed.batchProcessed, batchRejected: parsed.batchRejected, authorized: parsed.authorized, needsReceiptConsultation: parsed.needsReceiptConsultation, needsProtocolConsultation: parsed.needsProtocolConsultation, batchStatus: parsed.batchStatus, batchReason: parsed.batchReason, receiptNumber: parsed.receiptNumber, protocolStatus: parsed.protocolStatus, protocolReason: parsed.protocolReason, protocolNumber: parsed.protocolNumber, accessKey: parsed.accessKey || request.accessKey, receivedAt: parsed.receivedAt });
    if (includeProtocol) diagnostic.protocolXml = parsed.protocolXml;
    diagnostic.errors.push(...parsed.errors);
    if (parsed.accessKey && parsed.accessKey !== request.accessKey) { diagnostic.authorized = false; diagnostic.valid = false; diagnostic.errors.push(error('AV-NFE-AUTH-RESPONSE-KEY', 'response.chNFe', 'A resposta pertence a outra chave de acesso.')); }
    diagnostic.warnings = parsed.authorized ? ['A autorização só poderá ser persistida após gravar procNFe, protocolo e auditoria imutável.'] : [];
    return diagnostic;
  }
  return Object.freeze({
    id: 'avantalab-nfe-authorization-v1',
    authorize(options = {}) { return run(options, false); },
    authorizeProtected(options = {}) { return run(options, true); },
  });
}
