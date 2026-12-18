import { evaluateAccessDecision } from '../access-control.mjs';
import { normalizeDanfeLabelOptions } from '../nfe-label-options.mjs';
import { buildDanfeLabel } from './nfe-danfe-label.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PERMISSION = 'fiscal.documents.danfe.download';
const AUTHORIZED_STATES = new Set(['authorized', 'artifacts_stored', 'danfe_ready']);
const headers = { 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' };

const failureMessages = {
  SESSION: 'Não foi possível verificar sua sessão para gerar a etiqueta.',
  CATALOG: 'Não foi possível consultar a situação fiscal desta nota para gerar a etiqueta.',
  STORAGE: 'Não foi possível acessar o XML autorizado na guarda fiscal.',
  RENDER: 'Não foi possível converter o XML autorizado no PDF da etiqueta.',
  AUDIT: 'O PDF ficou pronto, mas o registro de segurança da impressão falhou.',
};

function reply(status, message, code) {
  return Response.json({ ok: false, message, ...(code ? { code } : {}) }, { status, headers });
}

function isAuthorized(emission) {
  return emission?.documentType === 'nfe' && emission.model === '55'
    && AUTHORIZED_STATES.has(emission.state) && !emission.canceledAt
    && ['homologacao', 'producao'].includes(emission.environment) && Boolean(emission.protocolNumber);
}

export async function handleFiscalDanfeLabel({ request, emissionId, runtime }) {
  const companyId = new URL(request.url).searchParams.get('companyId') || '';
  if (!UUID.test(emissionId) || !UUID.test(companyId) || Number(request.headers.get('content-length')) > 512) {
    return reply(400, 'A solicitação da etiqueta fiscal é inválida.');
  }
  let options;
  try {
    const body = await request.text();
    if (body.length <= 512) options = normalizeDanfeLabelOptions(JSON.parse(body));
  } catch { /* A mesma resposta cobre opções inválidas e JSON incompleto. */ }
  if (!options) return reply(400, 'Selecione um formato e opções válidas para a etiqueta.');
  const { accessResolver, repository, storageProvider } = runtime.labelDependencies || {};
  if (!runtime.configured || !repository || !storageProvider || !accessResolver) return reply(503, 'A guarda fiscal está indisponível neste momento.');

  let phase = 'SESSION';
  try {
    const access = await accessResolver.resolve(request, { companyId });
    if (!access?.authenticated) return reply(401, 'Confirme novamente sua sessão.');
    const decision = evaluateAccessDecision({ boundary: access.boundary, effectivePermissions: access.effectivePermissions, permission: PERMISSION });
    if (!decision.allowed || decision.session.companyId !== companyId) return reply(403, 'Seu acesso não permite imprimir esta etiqueta.');
    phase = 'CATALOG';
    const emission = await repository.findEmissionStatus({ companyId, emissionId });
    if (!emission || emission.id !== emissionId || emission.companyId !== companyId) return reply(404, 'A nota fiscal não foi encontrada.');
    if (!isAuthorized(emission)) return reply(409, 'A etiqueta exige uma NF-e modelo 55 autorizada e vigente.');
    const artifact = await repository.findProcessedXmlForPresentation({ companyId, emissionId });
    if (!artifact || artifact.companyId !== companyId || artifact.emissionId !== emissionId
      || artifact.environment !== emission.environment || artifact.accessKey !== emission.accessKey
      || artifact.artifactType !== 'processed_xml' || artifact.contentType !== 'application/xml' || !/^[0-9a-f]{64}$/i.test(artifact.checksum)) {
      return reply(409, 'O XML autorizado desta NF-e ainda não está disponível para a etiqueta.');
    }
    phase = 'STORAGE';
    const source = await storageProvider.readByReference({
      accessKey: artifact.accessKey, storageReference: artifact.storageReference, storageVersion: artifact.storageVersion,
      expectedChecksum: artifact.checksum, contentType: 'application/xml',
    });
    const processedXml = new TextDecoder('utf-8', { fatal: true }).decode(source.content);
    phase = 'RENDER';
    const pdf = await buildDanfeLabel({
      processedXml,
      expectedAccessKey: artifact.accessKey, expectedEnvironment: emission.environment,
      expectedProtocol: emission.protocolNumber, options,
    });
    phase = 'CATALOG';
    const latest = await repository.findEmissionStatus({ companyId, emissionId });
    if (!isAuthorized(latest) || latest.version !== emission.version || latest.accessKey !== artifact.accessKey) {
      return reply(409, 'A situação da nota mudou. Atualize a lista antes de imprimir.');
    }
    phase = 'AUDIT';
    const occurredAt = new Date().toISOString();
    const audit = await repository.appendArtifactAccessEvent({
      companyId, actorId: decision.session.userId, emissionId, artifactId: artifact.id,
      artifactType: 'processed_xml', permission: PERMISSION, outcome: 'granted',
      // A autorização cobre somente a resposta direta desta requisição.
      reasonCode: 'danfe_label', grantExpiresAt: occurredAt, occurredAt,
    });
    if (audit?.recorded !== true) throw new Error('Auditoria não registrada.');
    return new Response(pdf, { headers: { ...headers, 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="DANFE-Etiqueta.pdf"' } });
  } catch (cause) {
    const causeCode = String(cause?.code ?? '');
    if (phase === 'RENDER' && /^AV-DANFE-LABEL-[A-Z-]+$/.test(causeCode)) return reply(422, cause.message, causeCode);
    const code = 'AV-DANFE-LABEL-' + phase;
    console.warn(code, /^[0-9A-Z]{5}$/.test(causeCode) ? causeCode : 'UNAVAILABLE');
    return reply(503, failureMessages[phase] + ' Referência ' + code + '.', code);
  }
}
