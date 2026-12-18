import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import { NFE_NAMESPACE, NFE_SP_SCHEMA_PACKAGE } from '../nfe-sp-xml.mjs';
import { nfeXmlDiagnosticTag, nfeXmlFeedback } from '../nfe-xml-feedback.mjs';

export const NFE_XSD_PACKAGE = NFE_SP_SCHEMA_PACKAGE;
export const NFE_XSD_ROOT = 'nfe_v4.00.xsd';
export const NFE_XSD_MAX_XML_BYTES = 1024 * 1024;

const XMLLINT_PATH = '/usr/bin/xmllint';
const MAX_DIAGNOSTIC_BYTES = 64 * 1024;
const VALIDATION_TIMEOUT_MS = 8_000;

export function getNfeXsdPath() {
  return path.join(process.cwd(), 'schemas', 'nfe', NFE_XSD_PACKAGE, NFE_XSD_ROOT);
}

function validationMessage(code, field, message, details = {}) {
  return { code, field, message, ...details };
}

function parseSchemaErrors(stderr, xml) {
  const errors = new Map();
  let document;
  try {
    if (!/<!DOCTYPE|<!ENTITY/i.test(xml)) {
      document = new DOMParser({ onError: () => { throw Error('XML inválido'); } }).parseFromString(xml, 'application/xml');
    }
  } catch { /* Uma falha de leitura recebe o aviso de estrutura. */ }

  for (const diagnostic of stderr.split(/\r?\n/).slice(0, 80)) {
    if (!/validity error|parser error/i.test(diagnostic)) continue;
    const line = Number(diagnostic.match(/^\s*-:(\d+):/)?.[1]) || undefined;
    const { element, tag } = nfeXmlDiagnosticTag(diagnostic);
    const candidates = element ? Array.from(document?.getElementsByTagNameNS(NFE_NAMESPACE, element) || []) : [];
    const onLine = candidates.filter(node => line && node.lineNumber === line);
    const parents = [];
    let itemNumber;
    for (let node = onLine.length === 1 ? onLine[0] : candidates.length === 1 ? candidates[0] : null; node?.nodeType === 1; node = node.parentNode) {
      parents.push(node.localName);
      const nItem = node.localName === 'det' && node.getAttribute('nItem');
      if (nItem && /^\d{1,3}$/.test(nItem)) itemNumber = Number(nItem) || undefined;
    }
    const notice = nfeXmlFeedback(tag, parents, itemNumber);
    errors.set(JSON.stringify(notice), notice);
  }
  return [...errors.values()].sort((a, b) => Number(a.field === 'xml') - Number(b.field === 'xml')).slice(0, 30);
}

function withStructuralSignatureEnvelope(xml) {
  const accessId = xml.match(/<infNFe\s+Id="([^"]+)"/)?.[1] || '';
  const signature = [
    '  <ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">',
    '    <ds:SignedInfo>',
    '      <ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>',
    '      <ds:SignatureMethod Algorithm="http://www.w3.org/2000/09/xmldsig#rsa-sha1"/>',
    `      <ds:Reference URI="#${accessId}">`,
    '        <ds:Transforms>',
    '          <ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/>',
    '          <ds:Transform Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>',
    '        </ds:Transforms>',
    '        <ds:DigestMethod Algorithm="http://www.w3.org/2000/09/xmldsig#sha1"/>',
    '        <ds:DigestValue>AA==</ds:DigestValue>',
    '      </ds:Reference>',
    '    </ds:SignedInfo>',
    '    <ds:SignatureValue>AA==</ds:SignatureValue>',
    '    <ds:KeyInfo><ds:X509Data><ds:X509Certificate>AA==</ds:X509Certificate></ds:X509Data></ds:KeyInfo>',
    '  </ds:Signature>',
  ].join('\n');
  return xml.replace(/<\/NFe>\s*$/, `${signature}</NFe>`);
}

export function nfeXsdRuntimeStatus() {
  const schemaPath = getNfeXsdPath();
  return {
    available: existsSync(XMLLINT_PATH) && existsSync(schemaPath),
    validator: 'xmllint',
    schemaPath,
    schemaPackage: NFE_XSD_PACKAGE,
    schemaRoot: NFE_XSD_ROOT,
  };
}

export async function validateNfeXmlAgainstXsd(xml, options = {}) {
  const source = typeof xml === 'string' ? xml : '';
  const sourceBytes = Buffer.byteLength(source, 'utf8');
  const runtime = nfeXsdRuntimeStatus();

  if (!source) {
    return { executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-EMPTY', 'xml', 'Os dados da NF-e não puderam ser preparados. Abra a nota e tente novamente.')] };
  }
  if (sourceBytes > NFE_XSD_MAX_XML_BYTES) {
    return { executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-SIZE', 'xml', 'O documento ultrapassou o tamanho aceito para conferência. Informe ao suporte a referência AV-NFE-XSD-SIZE.')] };
  }
  if (!runtime.available) {
    return { executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-UNAVAILABLE', 'backend', 'A conferência da NF-e está indisponível. Informe ao suporte a referência AV-NFE-XSD-UNAVAILABLE.')] };
  }
  const signaturePresent = /<(?:\w+:)?Signature\b/.test(source);
  if (signaturePresent && options.allowSignature !== true) {
    return { executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-SIGNED', 'xml', 'O sistema encontrou uma assinatura em uma etapa inesperada. Confira a situação da mesma NF-e antes de prosseguir.')] };
  }
  const validationSource = signaturePresent ? source : withStructuralSignatureEnvelope(source);
  if (!signaturePresent && validationSource === source) {
    return { executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-ROOT', 'xml', 'Não foi possível montar a NF-e para conferência. Informe ao suporte a referência AV-NFE-XSD-ROOT.')] };
  }

  return new Promise((resolve) => {
    const child = spawn(XMLLINT_PATH, ['--nonet', '--schema', runtime.schemaPath, '--noout', '-'], {
      cwd: path.dirname(runtime.schemaPath),
      env: { PATH: process.env.PATH || '/usr/bin:/bin' },
      stdio: ['pipe', 'ignore', 'pipe'],
    });
    let stderr = '';
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      finish({ executed: true, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-TIMEOUT', 'backend', 'A conferência dos dados da NF-e demorou. Tente novamente nesta mesma nota.')] });
    }, VALIDATION_TIMEOUT_MS);
    child.stderr.on('data', (chunk) => {
      if (Buffer.byteLength(stderr, 'utf8') >= MAX_DIAGNOSTIC_BYTES) return;
      stderr += chunk.toString('utf8').slice(0, MAX_DIAGNOSTIC_BYTES);
    });
    child.on('error', () => finish({ executed: false, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [validationMessage('AV-NFE-XSD-RUNTIME', 'backend', 'A conferência da NF-e não pôde ser iniciada. Informe ao suporte a referência AV-NFE-XSD-RUNTIME.')] }));
    child.on('close', (code) => {
      if (code === 0) {
        finish({ executed: true, valid: true, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: [] });
        return;
      }
      const errors = parseSchemaErrors(stderr, validationSource);
      finish({ executed: true, valid: false, schemaPackage: NFE_XSD_PACKAGE, schemaRoot: NFE_XSD_ROOT, errors: errors.length ? errors : [nfeXmlFeedback()] });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(validationSource, 'utf8');
  });
}
