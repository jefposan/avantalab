import { createHash } from 'node:crypto';
import { buildNfeProtocolArtifact, persistNfeProtocolArtifact } from './nfe-protocol-artifact.mjs';
import { verifyProtectedSignedNfeXml } from './nfe-signature-lab.mjs';
import { NFE_NUMBER_CONFLICT_REASON, NFE_NUMBER_CONFLICT_STATUS, nfeNumberConflictTransition } from './nfe-number-conflict.mjs';

export const COMMERCIAL_NFE_SUBMISSION_REFERENCE = '2026-09-05';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[A-Za-z0-9:_-]{8,120}$/;
const clean = (value) => String(value ?? '').trim();
const issue = (code, field, message) => ({ code, field, message });
const SUBMISSION_STAGES = {
  document: ['DOCUMENT-READ', 'leitura do documento fiscal'], artifact: ['ARTIFACT-READ', 'leitura do XML assinado'],
  signature: ['SIGNATURE-CHECK', 'conferência da assinatura'], binding: ['BINDING-READ', 'consulta do vínculo do certificado'],
  registration: ['REGISTRATION', 'registro da tentativa de envio na fila fiscal'], authority: ['AUTHORITY', 'comunicação com a SEFAZ'],
  protocol: ['PROTOCOL', 'guarda do protocolo de autorização'], result: ['RESULT', 'registro do retorno da SEFAZ'],
};

function accessError(context) {
  if (!context || !UUID.test(clean(context.companyId)) || !UUID.test(clean(context.actorId))) return issue('AV-COMMERCIAL-SESSION', 'session', 'Confirme novamente a sessão e a empresa ativa.');
  if (context.moduleId && context.moduleId !== 'vendas') return issue('AV-COMMERCIAL-MODULE', 'module', 'O acesso não pertence ao módulo Vendas e Serviços.');
  if (!context.active || !context.moduleActive || context.effectivePermissions?.['fiscal.issue'] !== true) return issue('AV-COMMERCIAL-PERMISSION', 'permission', 'Seu acesso não permite transmitir a nota.');
  return null;
}

export function deriveNfeLotId(operationKey, emissionId) {
  const digest = createHash('sha256').update(`${clean(operationKey)}:${clean(emissionId)}`).digest('hex');
  return String((BigInt(`0x${digest.slice(0, 16)}`) % 999999999999999n) + 1n);
}

function followupKey(prefix, operationKey, emissionId) {
  return `${prefix}:${createHash('sha256').update(`${clean(operationKey)}:${clean(emissionId)}`).digest('hex').slice(0, 48)}`;
}

function validateLoaded(data, expectedVersion, environment) {
  const emission = data?.emission;
  const draft = data?.draft;
  const artifact = data?.signedArtifact;
  if (!emission || !draft || !artifact) return issue('AV-NFE-SUBMISSION-NOT-FOUND', 'emission', 'A NF-e assinada não foi localizada nesta empresa.');
  if (emission.version !== expectedVersion) return issue('AV-NFE-SUBMISSION-CONFLICT', 'expectedVersion', 'A emissão foi alterada; atualize a Central Fiscal antes de enviar.');
  if (emission.state !== 'signed' || emission.documentType !== 'nfe' || emission.model !== '55' || emission.environment !== environment) return issue('AV-NFE-SUBMISSION-STATE', 'state', 'O envio exige uma NF-e assinada no ambiente configurado.');
  if (!/^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(emission.accessKey) || !/^[a-f0-9]{64}$/.test(emission.signedChecksum)) return issue('AV-NFE-SUBMISSION-INTEGRITY', 'signature', 'A identificação do XML assinado está incompleta.');
  if (artifact.artifactType !== 'signed_xml' || artifact.checksum !== emission.signedChecksum || artifact.contentType !== 'application/xml') return issue('AV-NFE-SUBMISSION-ARTIFACT', 'artifact', 'O artefato assinado não corresponde à emissão preparada.');
  if (draft.companyId !== emission.companyId || draft.id !== emission.draftId || draft.issuerSnapshot?.establishmentId !== emission.establishmentId) return issue('AV-NFE-SUBMISSION-LINK', 'draft', 'O vínculo entre emissão, rascunho e empresa não pôde ser confirmado.');
  return null;
}

export function createPostgresCommercialNfeSubmissionRepository({ pool } = {}) {
  if (!pool?.query) throw new TypeError('Informe o pool PostgreSQL server-side.');
  return Object.freeze({
    async load({ companyId, emissionId }) {
      const result = await pool.query(`
        select e.*,r.empresa_id as rascunho_empresa_id,
          coalesce(c.issuer_snapshot,r.emitente_retrato) as emitente_retrato,
          proof.previous_key_digest,proof.rejection_code,proof.rejection_sequence,
          a.id as artefato_id,a.artifact_type,a.storage_reference,a.storage_version,
          a.checksum_sha256,a.byte_length,a.content_type,a.created_at as artefato_criado_em
        from fiscal_private.emissions e
        join public.vendas_fiscal_rascunhos r on r.empresa_id=e.company_id and r.id::text=e.draft_id
        left join lateral (
          select x.* from fiscal_private.emission_corrections x
          where x.company_id=e.company_id and x.emission_id=e.id
          order by x.revision desc limit 1
        ) c on true
        join lateral (
          select x.* from fiscal_private.artifacts x
          where x.company_id=e.company_id and x.emission_id=e.id and x.artifact_type='signed_xml'
            and x.checksum_sha256=e.signed_checksum
          order by x.revision desc limit 1
        ) a on true
        left join lateral (
          select encode(sha256(convert_to(previous.access_key,'UTF8')),'hex') as previous_key_digest,
            outcome.public_payload->>'statusCode' as rejection_code, outcome.sequence as rejection_sequence
          from lateral (
            select p.sequence from fiscal_private.events p
            where p.company_id=e.company_id and p.emission_id=e.id and p.sequence<e.version
              and p.event_type='emission.prepared' and p.to_state='prepared'
              and p.public_payload->>'candidateAccessKeyDigest'=encode(sha256(convert_to(e.access_key,'UTF8')),'hex')
            order by p.sequence desc limit 1
          ) prepared
          join lateral (
            select r.sequence,r.event_type,r.from_state,r.to_state,r.public_payload
            from fiscal_private.events r
            where r.company_id=e.company_id and r.emission_id=e.id and r.sequence<prepared.sequence
              and r.to_state in ('rejected','authorized','artifacts_stored','danfe_ready','canceled')
            order by r.sequence desc limit 1
          ) outcome on true
          join lateral (
            select s.public_payload->>'attemptId' as attempt_id
            from fiscal_private.events s
            where s.company_id=e.company_id and s.emission_id=e.id and s.sequence<outcome.sequence
              and s.event_type='emission.submitted' and s.to_state='submitted'
            order by s.sequence desc limit 1
          ) submitted on true
          join fiscal_private.transmission_attempts previous on previous.company_id=e.company_id and previous.emission_id=e.id
            and previous.id::text=submitted.attempt_id
          where e.environment='producao' and outcome.to_state='rejected'
            and outcome.event_type in ('emission.rejected','emission.rejected.after_query')
            and outcome.from_state in ('submitted','processing')
            and outcome.public_payload->>'statusCode' ~ '^([2-9][0-9]{2}|[0-9]{4})$'
            and outcome.public_payload->>'statusCode' not in ('204','205','206','217','218','301','302','303','539','562')
            and previous.access_key<>e.access_key
        ) proof on true
        where e.company_id=$1 and e.id=$2
      `, [companyId, emissionId]);
      const row = result.rows?.[0];
      if (!row) return null;
      return {
        emission: { id: row.id, companyId: row.company_id, establishmentId: row.establishment_id, draftId: row.draft_id, documentType: row.document_type, model: row.model, environment: row.environment, state: row.state, version: Number(row.version), series: row.series || '', number: Number(row.number || 0), reservationId: row.reservation_id || '', accessKey: row.access_key || '', signedChecksum: row.signed_checksum || '' },
        numberRevision: row.previous_key_digest ? {
          previousKeyDigest: row.previous_key_digest,
          rejectionCode: row.rejection_code,
          rejectionSequence: Number(row.rejection_sequence),
        } : undefined,
        draft: { id: row.draft_id, companyId: row.rascunho_empresa_id, issuerSnapshot: row.emitente_retrato || {} },
        signedArtifact: { id: row.artefato_id, companyId: row.company_id, emissionId: row.id, artifactType: row.artifact_type, storageReference: row.storage_reference, storageVersion: row.storage_version || '', checksum: row.checksum_sha256, byteLength: Number(row.byte_length), contentType: row.content_type, createdAt: row.artefato_criado_em instanceof Date ? row.artefato_criado_em.toISOString() : String(row.artefato_criado_em || '') },
      };
    },
  });
}

export function createCommercialNfeSubmissionService({ repository, certificateBindingResolver, artifactStorage, authorizationAdapter, lifecycle, internalErrorReporter, environment = 'homologacao' } = {}) {
  if (!repository?.load || typeof certificateBindingResolver !== 'function') throw new TypeError('Informe o repositório e o resolvedor interno do envio.');
  if (!artifactStorage?.readByReference || !artifactStorage?.putImmutable) throw new TypeError('Informe o armazenamento fiscal imutável com leitura protegida.');
  if (!authorizationAdapter?.authorizeProtected || !lifecycle?.beginSubmission || !lifecycle?.endSubmission || !lifecycle?.commitAuthorization || !lifecycle?.transition) throw new TypeError('Informe o autorizador protegido e o ciclo fiscal transacional.');
  return Object.freeze({
    id: 'avantalab-commercial-nfe-submission-v1',
    async submit({ context, emissionId, expectedVersion, idempotencyKey } = {}) {
      const denied = accessError(context);
      if (denied) return { ok: false, errors: [denied] };
      const normalizedEmissionId = clean(emissionId);
      const normalizedKey = clean(idempotencyKey);
      if (!UUID.test(normalizedEmissionId) || !Number.isInteger(expectedVersion) || expectedVersion < 1 || !KEY.test(normalizedKey)) return { ok: false, errors: [issue('AV-NFE-SUBMISSION-INPUT', 'emission', 'Atualize a Central Fiscal e tente novamente.')] };
      let stage = 'document';
      let transmissionAttempted = false;
      let begun;
      try {
        const data = await repository.load({ companyId: context.companyId, emissionId: normalizedEmissionId });
        const invalid = validateLoaded(data, expectedVersion, environment);
        if (invalid) return { ok: false, errors: [invalid] };
        stage = 'artifact';
        const loaded = await artifactStorage.readByReference({ accessKey: data.emission.accessKey, storageReference: data.signedArtifact.storageReference, storageVersion: data.signedArtifact.storageVersion, contentType: 'application/xml', expectedChecksum: data.signedArtifact.checksum });
        const signedXml = new TextDecoder().decode(loaded.content);
        stage = 'signature';
        const verification = await verifyProtectedSignedNfeXml(signedXml, data.draft.issuerSnapshot.document);
        if (!verification.valid || verification.accessKey !== data.emission.accessKey) return { ok: false, errors: [issue('AV-NFE-SUBMISSION-VERIFY', 'signature', 'O XML assinado armazenado não passou pela conferência anterior ao envio.')] };
        stage = 'binding';
        const binding = await certificateBindingResolver({ companyId: context.companyId, establishmentId: data.emission.establishmentId, documentType: 'nfe' });
        if (!binding?.secureReference) return { ok: false, errors: [issue('AV-NFE-SUBMISSION-CERTIFICATE', 'certificate', 'Ative o certificado digital da empresa antes de transmitir a NF-e.')] };
        const batchId = deriveNfeLotId(normalizedKey, normalizedEmissionId);
        stage = 'authority';
        const authorization = await authorizationAdapter.authorizeProtected({ signedXml, lotId: batchId, secureReference: binding.secureReference, expectedDocument: data.draft.issuerSnapshot.document, expectedMode: binding.expectedMode || 'Certificado A1', expectedAccessKey: data.emission.accessKey, beforeTransmission: async () => {
          stage = 'registration';
          begun = await lifecycle.beginSubmission({ companyId: context.companyId, emissionId: normalizedEmissionId, expectedVersion, operationKey: normalizedKey, actorId: context.actorId, accessKey: data.emission.accessKey, signedChecksum: data.emission.signedChecksum, batchId, publicPayload: { authority: 'SEFAZ/SP', environment, synchronous: true } });
          if (begun?.reused) return { ok: false, errors: [issue('AV-NFE-SUBMISSION-IN-PROGRESS', 'authorization', 'Esta tentativa já foi registrada. Consulte a situação desta NF-e.')] };
          if (begun?.ok) {
            if (environment === 'producao' && artifactStorage.protectProductionNumber) {
              const protectedNumber = await artifactStorage.protectProductionNumber({
                issuer: data.draft.issuerSnapshot.document,
                series: data.emission.series,
                number: data.emission.number,
                accessKey: data.emission.accessKey,
                emissionId: normalizedEmissionId,
                attempt: begun.attempt?.attemptNumber,
                revision: data.numberRevision,
              });
              if (!protectedNumber) return { ok: false, errors: [issue('AV-NFE-SUBMISSION-NUMBER-BACKUP', 'number', 'A cópia fiscal não liberou esta chave para o número reservado. O envio à SEFAZ foi interrompido antes da transmissão.')] };
            }
            stage = 'authority';
            transmissionAttempted = true;
          }
          return begun;
        } });
        if (begun?.ok && !transmissionAttempted) return { ok: false, pendingRecovery: true, errors: authorization.errors || [] };
        if (!begun?.ok) return { ok: false, pendingRecovery: false, errors: authorization.errors?.length ? authorization.errors : [issue('AV-NFE-SUBMISSION-PREFLIGHT', 'submission', 'A conferência anterior ao envio não foi concluída. Nenhuma nota foi transmitida.')] };
        if (authorization.authorized === true && authorization.valid === true && authorization.protocolXml) {
          stage = 'protocol';
          const protocol = buildNfeProtocolArtifact({ signedXml, protocolXml: authorization.protocolXml, expectedAccessKey: data.emission.accessKey, expectedEnvironment: environment });
          if (!protocol.valid) return { ok: false, pendingRecovery: true, state: begun.emission.state, errors: [issue('AV-NFE-SUBMISSION-PROTOCOL', 'protocol', 'A autorização foi recebida, mas o protocolo aguarda reconciliação segura.')] };
          const stored = await persistNfeProtocolArtifact({ artifact: protocol, provider: artifactStorage });
          if (!stored.valid) return { ok: false, pendingRecovery: true, state: begun.emission.state, errors: stored.errors };
          stage = 'result';
          const committed = await lifecycle.commitAuthorization({ companyId: context.companyId, emissionId: normalizedEmissionId, expectedVersion: begun.emission.version, operationKey: followupKey('authorize', normalizedKey, normalizedEmissionId), actorId: context.actorId, accessKey: data.emission.accessKey, protocolNumber: protocol.protocolNumber, authorizedAt: protocol.receivedAt, statusReason: protocol.reason, artifact: { artifactType: 'protocol_xml', storageReference: stored.storageReference, storageVersion: stored.storageVersion, checksum: protocol.checksum, byteLength: protocol.byteLength, contentType: 'application/xml', createdAt: stored.storedAt }, publicPayload: { batchStatus: authorization.batchStatus, statusCode: protocol.status, authority: 'SEFAZ/SP', environment } });
          if (!committed?.ok) return committed;
          return { ok: true, result: { emissionId: committed.emission.id, state: committed.emission.state, version: committed.emission.version, batchId, accessKey: committed.emission.accessKey, authorized: true, protocolNumber: committed.emission.protocolNumber, protocolStored: true, processedDocumentPending: true, externalContentReturned: false, sensitiveMaterialReturned: false }, errors: [] };
        }
        if (authorization.valid === true && authorization.needsReceiptConsultation === true) {
          stage = 'result';
          const processing = await lifecycle.transition({ companyId: context.companyId, emissionId: normalizedEmissionId, expectedVersion: begun.emission.version, operationKey: followupKey('receipt', normalizedKey, normalizedEmissionId), actorId: context.actorId, toState: 'processing', patch: { receiptNumber: authorization.receiptNumber }, eventType: 'emission.processing', publicPayload: { batchStatus: authorization.batchStatus, authority: 'SEFAZ/SP', environment } });
          if (!processing?.ok) return processing;
          return { ok: true, result: { emissionId: processing.emission.id, state: processing.emission.state, version: processing.emission.version, batchId, receiptNumber: processing.emission.receiptNumber, authorized: false, receiptConsultationPending: true, externalContentReturned: false, sensitiveMaterialReturned: false }, errors: [] };
        }
        if (authorization.valid === true && (authorization.batchRejected === true || (authorization.batchProcessed === true && /^\d{3,4}$/.test(clean(authorization.protocolStatus)) && authorization.protocolStatus !== '100' && !['204', NFE_NUMBER_CONFLICT_STATUS].includes(authorization.protocolStatus)))) {
          stage = 'result';
          const rejectedCode = authorization.batchRejected ? authorization.batchStatus : authorization.protocolStatus;
          const rejected = await lifecycle.transition({ companyId: context.companyId, emissionId: normalizedEmissionId, expectedVersion: begun.emission.version, operationKey: followupKey('reject', normalizedKey, normalizedEmissionId), actorId: context.actorId, toState: 'rejected', patch: { statusCode: rejectedCode, statusReason: authorization.protocolReason || authorization.batchReason }, eventType: 'emission.rejected', publicPayload: { batchStatus: authorization.batchStatus, statusCode: rejectedCode, authority: 'SEFAZ/SP', environment } });
          if (!rejected?.ok) return rejected;
          return { ok: true, result: { emissionId: rejected.emission.id, state: rejected.emission.state, version: rejected.emission.version, batchId, authorized: false, rejected: true, statusCode: rejected.emission.statusCode, statusReason: rejected.emission.statusReason, externalContentReturned: false, sensitiveMaterialReturned: false }, errors: [] };
        }
        if (authorization.valid === true && [authorization.protocolStatus, authorization.batchStatus].includes(NFE_NUMBER_CONFLICT_STATUS)) {
          stage = 'result';
          const rejected = await lifecycle.transition({
            ...nfeNumberConflictTransition(begun.emission, authorization.protocolReason || authorization.batchReason),
            actorId: context.actorId,
            operationKey: followupKey('number-conflict', normalizedKey, normalizedEmissionId),
          });
          if (!rejected?.ok) return { ...rejected, pendingRecovery: true };
          return { ok: false, pendingRecovery: false, state: rejected.emission.state, version: rejected.emission.version,
            errors: [issue('AV-NFE-SUBMISSION-DUPLICATE-539', 'authorization', NFE_NUMBER_CONFLICT_REASON)] };
        }
        if (authorization.valid === true && authorization.needsProtocolConsultation === true && authorization.protocolStatus === '204') {
          const code=authorization.protocolStatus;
          console.error('AVANTA_FISCAL_AUTHORIZATION_DUPLICATE',{batchStatus:authorization.batchStatus,protocolStatus:code,transmissionAttempted:true});
          return {ok:false,pendingRecovery:true,state:begun.emission.state,version:begun.emission.version,errors:[issue(`AV-NFE-SUBMISSION-DUPLICATE-${code}`,'authorization',`SEFAZ ${code}: ${clean(authorization.protocolReason).slice(0,1200)||'Duplicidade informada pelo autorizador.'} A autorização ainda não foi confirmada para esta chave. Os dados e a numeração foram preservados.`)]};
        }
        const responseErrors=(authorization.errors||[]).filter(item=>/^AV-NFE-AUTH-RESPONSE-/.test(item.code||''));
        if(authorization.responseReceived===true && responseErrors.length)return {ok:false,pendingRecovery:true,state:begun.emission.state,version:begun.emission.version,errors:responseErrors};
        const diagnosticCodes = (authorization.errors || []).map(item => /^[A-Z0-9-]{1,80}$/.test(item.code || '') ? item.code : 'AV-NFE-AUTH-RETURN');
        console.error('AVANTA_FISCAL_AUTHORIZATION_UNCONFIRMED', { codes: diagnosticCodes, batchStatus: /^\d{3,4}$/.test(authorization.batchStatus || '') ? authorization.batchStatus : '', protocolStatus: /^\d{3,4}$/.test(authorization.protocolStatus || '') ? authorization.protocolStatus : '', transmissionAttempted: authorization.transmissionAttempted === true, transportErrorCode:authorization.transportErrorCode || '',transportPhase:authorization.transportPhase || '',httpStatus:authorization.httpStatus || 0 });
        const reason = authorization.transportErrorCode === 'ECONNRESET'
          ? 'A conexão caiu durante a autorização.'
          : authorization.transportErrorCode === 'ETIMEDOUT'
            ? 'A autorização demorou para responder.'
            : authorization.httpStatus
              ? `O serviço de autorização retornou HTTP ${authorization.httpStatus}.`
              : 'O retorno da autorização não foi confirmado.';
        return { ok: false, pendingRecovery: true, state: begun.emission.state, version: begun.emission.version, errors: [issue('AV-NFE-SUBMISSION-PENDING', 'authorization', `${reason} Consulte a situação desta NF-e antes de reenviar.`)] };
      } catch (cause) {
        const diagnosticCode = /^(?:[0-9A-Z]{5}|AV-[A-Z0-9-]{1,80})$/.test(clean(cause?.code)) ? clean(cause.code) : 'INTERNAL';
        const diagnostic = { stage, code: diagnosticCode, transmissionAttempted };
        if (typeof internalErrorReporter === 'function') {
          try { await internalErrorReporter({ service: 'commercial-nfe-submission', cause, diagnostic }); } catch {}
        } else console.error('AVANTA_FISCAL_SUBMISSION', diagnostic);
        const [suffix, label] = SUBMISSION_STAGES[stage];
        const next = transmissionAttempted ? 'O resultado precisa ser consultado antes de qualquer nova transmissão.' : 'A SEFAZ não foi acionada nesta tentativa. Consulte a situação da mesma nota, sem criar outra.';
        return { ok: false, pendingRecovery: transmissionAttempted || begun?.ok === true, errors: [issue(`AV-NFE-SUBMISSION-${suffix}`, 'submission', `Falha interna na etapa de ${label}. ${next} Referência: ${diagnosticCode}.`)] };
      } finally {
        if (begun?.consultationLease) {
          try {
            await lifecycle.endSubmission({ companyId: context.companyId, emissionId: normalizedEmissionId, consultationLease: begun.consultationLease });
          } catch {
            console.error('AVANTA_FISCAL_SUBMISSION_RECOVERY_RELEASE', { code: 'AV-FISCAL-SUBMISSION-LEASE' });
          }
        }
      }
    },
  });
}
