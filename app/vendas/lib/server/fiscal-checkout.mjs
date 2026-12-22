import { NFE_REJECTION_CORRECTION_CONFIRMATION } from './commercial-nfe-rejection-correction.mjs';
import { createHash } from 'node:crypto';
import { fiscalConsultationFeedback } from '../fiscal-status-bridge.mjs';
import { fiscalSefazRejectionField } from '../fiscal-validation.mjs';
import { publicNfeFailure } from '../nfe-xml-feedback.mjs';
import { evaluateAccessDecision } from '../access-control.mjs';
import { NFE_NUMBER_CONFLICT_REASON, NFE_NUMBER_CONFLICT_STATUS } from './nfe-number-conflict.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[A-Za-z0-9:_-]{8,120}$/;
const fail = (code, message) => ({ ok: false, code, message });
const stageKey = (stage, key, id) => `${stage}:${createHash('sha256').update(`${key}:${id}`).digest('hex').slice(0,48)}`;
const errorOf = result => publicNfeFailure({...fail(result?.errors?.[0]?.code || 'AV-FISCAL-CHECKOUT', result?.errors?.[0]?.message || 'Não foi possível concluir a emissão. Tente novamente nesta mesma nota.'), field:String(result?.errors?.[0]?.field||'').slice(0,160)});
const publicEmission = emission => ({ emissionId: emission.id || emission.emissionId, state: emission.state, version: Number(emission.version), series: emission.series || '', number: Number(emission.number || 0), authorized: ['authorized','artifacts_stored','danfe_ready'].includes(emission.state), processing: ['submitted','processing'].includes(emission.state) });

function rejection(emission, draftId) {
  const statusCode = String(emission.statusCode || '');
  const reason = publicNfeFailure({ statusCode, message: emission.statusReason || 'A SEFAZ rejeitou a nota. Revise o retorno fiscal.' });
  const field = fiscalSefazRejectionField(statusCode) || reason.field;
  return {
    ...fail('AV-FISCAL-CHECKOUT-REJECTED', reason.message),
    draftId,
    emission: publicEmission(emission),
    ...(/^\d{3,4}$/.test(statusCode) ? {statusCode} : {}),
    ...(field ? {field} : {}),
  };
}

function notReceived(emission, draftId) {
  const statusCode = '217';
  const statusReason = publicNfeFailure({ statusCode, message: String(emission.statusReason || '').trim() }).message;
  const {message} = fiscalConsultationFeedback({state:'signed',statusCode,statusReason});
  return {...fail('AV-NFE-NOT-RECEIVED', message), statusCode, statusReason, draftId, emission:publicEmission(emission)};
}

/** Uma ação do usuário; etapas internas continuam usando todos os serviços protegidos. */
export async function runFiscalCheckout({ runtime, context, input }) {
  const retry = input?.action === 'retry';
  const issue = input?.action === 'issue' || retry;
  const expectedCorrectionRevision = input?.expectedCorrectionRevision;
  if (!['save','issue','retry'].includes(input?.action) || !KEY.test(input?.idempotencyKey || '') || (input.draftId ? !UUID.test(input.draftId) : !UUID.test(input.originOrderId || ''))
    || (retry && (!input.draftId || !Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1))
    || (expectedCorrectionRevision !== undefined && (input.action !== 'issue' || !input.draftId
      || !Number.isSafeInteger(expectedCorrectionRevision) || expectedCorrectionRevision < 1))) return fail('AV-FISCAL-CHECKOUT-INPUT','Atualize a nota antes de continuar.');
  const permissions = context?.effectivePermissions || {};
  if (!context?.active || !context.moduleActive || context.moduleId !== 'vendas' || !UUID.test(context.companyId || '') || !UUID.test(context.actorId || '') || permissions['fiscal.prepare'] !== true || (issue && permissions['fiscal.issue'] !== true)) return fail('AV-FISCAL-CHECKOUT-PERMISSION','Seu acesso não permite esta ação na nota fiscal.');
  const execution = runtime.fiscalExecution;
  const production = execution?.environment === 'producao';
  if (issue && (!['homologacao', 'producao'].includes(execution?.environment) || execution.transmissionAllowed !== true || execution.productionTransmissionAllowed !== production)) return fail('AV-FISCAL-CHECKOUT-SERVICE','O serviço de emissão não está disponível. Consulte Ver serviço.');
  const authorizationMessage = production ? 'NF-e autorizada pela SEFAZ.' : 'NF-e autorizada em homologação, sem valor fiscal.';
  try {
    let draftId = input.draftId;
    if (!draftId) {
      const saved = await runtime.orderFiscalDraftService.create({ context, requireReview: issue, input: { originOrderId: input.originOrderId, expectedVersion: input.expectedVersion } });
      if (!saved?.ok) return errorOf(saved);
      draftId = saved.document?.draftId;
    }
    if (!UUID.test(draftId || '')) return fail('AV-FISCAL-CHECKOUT-LINK','O vínculo fiscal não foi confirmado. Atualize as notas.');
    const load = () => runtime.fiscalDraftRepository.get({ companyId: context.companyId, draftId });
    let draft = await load();
    if (!draft || draft.companyId !== context.companyId || draft.documentType !== 'nfe') return fail('AV-FISCAL-CHECKOUT-NOT-FOUND','Nota não localizada neste perfil empresarial.');
    let emission = draft.emission;
    const withEmission = (result, current = emission) => ({
      ...result, draftId, ...(current ? { emission: publicEmission(current) } : {}),
    });
    const failedStep = async result => {
      const current = await load().catch(() => null);
      return withEmission(errorOf(result), current?.emission ?? null);
    };
    const revisionConflict = () => expectedCorrectionRevision !== undefined && draft?.correctionRevision !== expectedCorrectionRevision
      ? withEmission(fail('AV-FISCAL-CHECKOUT-REVISION-CONFLICT', 'Outra revisão da NF-e foi gravada antes do envio. Confira a versão salva na Central Fiscal.'))
      : null;
    const initialConflict = revisionConflict();
    if (initialConflict) return initialConflict;
    if (emission?.state === 'canceled') return fail('AV-FISCAL-CHECKOUT-CANCELED','Esta NF-e foi cancelada fiscalmente e permanece somente para consulta.');
    if (!issue) return { ok: true, draftId, message: 'Rascunho salvo. Nenhuma nota foi enviada.', ...(emission ? { emission: publicEmission(emission) } : {}) };
    if (emission?.environment && emission.environment !== execution.environment && !['authorized','artifacts_stored','danfe_ready'].includes(emission.state)) return fail('AV-FISCAL-CHECKOUT-ENVIRONMENT','A nota pertence a outro ambiente fiscal.');
    if (['submitted','processing'].includes(emission?.state)) {
      await runtime.reconcileFiscalEmission?.({ companyId: context.companyId, emissionId: emission.id, manualConsultation: true });
      emission = (await load())?.emission || emission;
      // Compatibilidade com telas antigas que consultavam usando a ação de emissão.
      // O resultado da consulta encerra a solicitação, inclusive após uma rejeição corrigível.
      const result = { draftId, emission: publicEmission(emission) };
      if (result.emission.authorized) return { ok: true, ...result, message: authorizationMessage };
      if (emission.statusCode === NFE_NUMBER_CONFLICT_STATUS) return { ...fail('AV-NFE-SUBMISSION-DUPLICATE-539', NFE_NUMBER_CONFLICT_REASON), ...result };
      if (emission.state === 'rejected') return rejection(emission, draftId);
      if (emission.state === 'signed' && emission.statusCode === '217') return notReceived(emission, draftId);
      return { ...fail('AV-NFE-SUBMISSION-UNCONFIRMED', 'A consulta ainda não confirmou o resultado. A tentativa foi preservada. Você pode consultar a mesma nota novamente.'), ...result };
    }
    if (['authorized','artifacts_stored','danfe_ready'].includes(emission?.state)) return { ok: true, draftId, emission: publicEmission(emission), message: 'Nota já autorizada. Nenhum novo envio foi feito.' };
    if (emission?.statusCode === NFE_NUMBER_CONFLICT_STATUS) return {...fail('AV-NFE-SUBMISSION-DUPLICATE-539', NFE_NUMBER_CONFLICT_REASON),draftId,emission:publicEmission(emission)};
    const productionRetryAvailable = production && emission?.state === 'signed' && emission.statusCode === '217';
    if (productionRetryAvailable && !retry) return notReceived(emission, draftId);
    if (retry && (!productionRetryAvailable || emission.version !== input.expectedVersion)) {
      return {...fail('AV-NFE-RETRY-STATUS','A situação da nota mudou. Consulte a mesma NF-e antes de reenviar.'),draftId,...(emission ? {emission:publicEmission(emission)} : {})};
    }
    if (emission?.state === 'rejected' && emission.statusCode === '588') {
      const repaired = await runtime.nfeRejectionCorrectionService?.prepare({ context, emissionId: emission.id, expectedVersion: emission.version, idempotencyKey: stageKey('repair-format', input.idempotencyKey, `${draftId}:${emission.version}`), rejectedStatusCode: '588', confirmation: NFE_REJECTION_CORRECTION_CONFIRMATION });
      if (!repaired?.ok) return failedStep(repaired);
      draft = await load(); emission = draft?.emission;
    }
    if (emission?.state === 'rejected') return rejection(emission, draftId);
    if (['rejected','failed'].includes(emission?.state)) return fail('AV-FISCAL-CHECKOUT-REVIEW','Revise a rejeição ou consulte a situação da nota antes de um novo envio.');
    if (!emission) {
      const opened = await runtime.emissionBridge.createNfeDraft({ context, draftId, idempotencyKey: stageKey('checkout-open',input.idempotencyKey,draftId) });
      if (!opened?.ok) return failedStep(opened);
      draft = await load(); emission = draft?.emission;
    }
    if (emission?.state === 'draft') {
      const prepared = await runtime.nfePreparationService.prepare({ context, draftId, idempotencyKey: stageKey('checkout-validate',input.idempotencyKey,`${draftId}:${emission.version}`) });
      if (!prepared?.ok) return failedStep(prepared);
      draft = await load(); emission = draft?.emission;
    }
    const preparationConflict = revisionConflict();
    if (preparationConflict) return preparationConflict;
    if (!runtime.nfeAutomaticIssuanceService?.continue) return withEmission(fail('AV-FISCAL-CHECKOUT-SERVICE','O serviço de emissão não está disponível. Consulte Ver serviço.'));
    // Antes de reservar e também no serviço de emissão, imediatamente antes do envio.
    if (emission?.state === 'prepared') {
      const remittanceError = await runtime.remittanceStock?.checkBeforeIssue({ context, emissionId: emission.id });
      if (remittanceError) return withEmission({ ...fail('AV-FISCAL-REMITTANCE-STOCK', remittanceError), field: 'operationNature' });
    }
    if (emission?.state === 'prepared') {
      const numbered = await runtime.nfeNumberReservationService.reserve({ context, emissionId: emission.id, expectedVersion: Number(emission.version), idempotencyKey: stageKey('checkout-number',input.idempotencyKey,`${draftId}:${emission.version}`) });
      if (!numbered?.ok) return failedStep(numbered);
      draft = await load(); emission = draft?.emission;
    }
    const numberingConflict = revisionConflict();
    if (numberingConflict) return numberingConflict;
    if (!['number_reserved','signed'].includes(emission?.state)) return withEmission(fail('AV-FISCAL-CHECKOUT-STATE','A nota não chegou à etapa de envio. Abra novamente esta mesma nota para continuar.'));
    const attempt = `${draftId}:${emission.reservationId || emission.number}:${emission.statusCode === '217' ? emission.version : ''}`;
    let sent;
    try {
      sent = await runtime.nfeAutomaticIssuanceService.continue({ context, emissionId: emission.id,
        expectedVersion: Number(emission.version), idempotencyKey: stageKey('checkout-issue',input.idempotencyKey,attempt) });
    } catch {
      // A etapa pode ter falhado depois do envio. Somente o estado registrado decide se a reserva pode ser liberada.
      sent = { ok:false, errors:[fail('AV-FISCAL-CHECKOUT-UNAVAILABLE','Não foi possível confirmar a emissão. Consulte a situação da mesma nota.')] };
    }
    if (!sent?.ok) {
      const current = (await load())?.emission;
      if (current?.reservationId && current.statusCode !== NFE_NUMBER_CONFLICT_STATUS && current.reservationId === emission.reservationId
        && !sent?.pendingRecovery && !sent?.errors?.some(item => /CONFLICT|VERSION|IDEMPOTENCY/.test(item.code || ''))
        && runtime.fiscalLifecycle?.releaseUnsentNumber) {
        const released = await runtime.fiscalLifecycle.releaseUnsentNumber({ companyId: context.companyId,
          emissionId: current.id, expectedVersion: Number(current.version), actorId: context.actorId });
        if (released) {
          const updated = (await load())?.emission;
          return withEmission(errorOf(sent), updated ?? null);
        }
      }
      if (!/^AV-NFE-(?:SUBMISSION-(?:DUPLICATE-(?:204|539)|NUMBER-BACKUP)$|AUTH-RESPONSE-)/.test(sent?.errors?.[0]?.code||'') && sent?.pendingRecovery === true && current?.state === 'signed' && current.statusCode === '217') {
        return notReceived(current, draftId);
      }
      if (['authorized','artifacts_stored','danfe_ready'].includes(current?.state)) return { ok: true, draftId, emission: publicEmission(current), message: authorizationMessage };
      if (current?.statusCode === NFE_NUMBER_CONFLICT_STATUS) return {...fail('AV-NFE-SUBMISSION-DUPLICATE-539', NFE_NUMBER_CONFLICT_REASON),draftId,emission:publicEmission(current)};
      if (current?.state === 'rejected') return rejection(current, draftId);
      return withEmission(errorOf(sent), current ?? null);
    }
    const result = sent.result;
    if (result?.emissionId !== emission.id || !['authorized','processing','rejected'].includes(result.state) || !Number.isSafeInteger(result.version) || result.version < 1 || !String(result.series || '').trim() || !Number.isSafeInteger(result.number) || result.number < 1 || result.transmitted !== true || result.submitted !== true || result.signed !== true || result.persisted !== true) return fail('AV-FISCAL-CHECKOUT-UNCONFIRMED','O envio não pôde ser confirmado. Tente novamente nesta mesma nota.');
    // O retorno síncrono já foi gravado. A rota lê a situação e os documentos
    // atualizados pelo ID, sem reler o retrato completo de itens e totais.
    if (result.state === 'authorized') return withEmission({ ok: true, message: authorizationMessage }, result);
    const refreshed = (await load())?.emission;
    const final = refreshed && Number(refreshed.version) >= result.version ? refreshed : result;
    if (final.state === 'rejected') return rejection(final, draftId);
    if (!['authorized','artifacts_stored','danfe_ready'].includes(final.state)) return {...fail('AV-NFE-SUBMISSION-UNCONFIRMED','A comunicação não confirmou a autorização. A tentativa foi preservada. Tente novamente nesta mesma nota.'),draftId,emission:publicEmission(final)};
    return { ok: true, draftId, emission: publicEmission(final), message: authorizationMessage };
  } catch { return fail('AV-FISCAL-CHECKOUT-UNAVAILABLE','Não foi possível confirmar a operação. Tente novamente nesta mesma nota.'); }
}

export async function handleFiscalCheckoutRequest({ request, runtime }) {
  const reply = (status, body) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  const companyId = new URL(request.url).searchParams.get('companyId') || '';
  if (request.method !== 'POST' || !UUID.test(companyId)) return reply(400,fail('AV-FISCAL-CHECKOUT-INPUT','Selecione o perfil empresarial.'));
  if (!runtime?.configured || !runtime.accessResolver || !runtime.fiscalDraftRepository) return reply(503,fail('AV-FISCAL-CHECKOUT-UNAVAILABLE','O serviço fiscal está indisponível.'));
  if (Number(request.headers.get('content-length') || 0) > 8000) return reply(413,fail('AV-FISCAL-CHECKOUT-SIZE','A solicitação ultrapassa o limite permitido.'));
  try {
    const access = await runtime.accessResolver.resolve(request,{companyId});
    if (!access?.authenticated) return reply(401,fail('AV-FISCAL-CHECKOUT-SESSION','Confirme novamente a sessão.'));
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 8000) return reply(413,fail('AV-FISCAL-CHECKOUT-SIZE','A solicitação ultrapassa o limite permitido.'));
    let input;try { input=JSON.parse(raw); } catch { return reply(400,fail('AV-FISCAL-CHECKOUT-INPUT','Revise os dados da solicitação.')); }
    const numbering=['numbering','save-numbering'].includes(input?.action);
    const permission=numbering?(input.action==='save-numbering'||access.effectivePermissions?.['fiscal.view']!==true?'fiscal.configure':'fiscal.view'):'fiscal.prepare';
    const decision = evaluateAccessDecision({boundary:access.boundary,effectivePermissions:access.effectivePermissions,permission});
    if (!decision.allowed || !decision.session.authenticated || decision.session.companyId !== companyId || decision.session.moduleId !== 'vendas') return reply(403,fail('AV-FISCAL-CHECKOUT-PERMISSION','Acesso fiscal não autorizado neste perfil.'));
    const context={companyId,actorId:decision.session.userId,moduleId:'vendas',active:true,moduleActive:true,effectivePermissions:access.effectivePermissions};
    const result=numbering&&runtime.fiscalNumberingConfiguration?await runtime.fiscalNumberingConfiguration.run({context,input}):await runFiscalCheckout({runtime,context,input});
    if (result.emission?.emissionId && runtime.statusService) {
      try {
        const saved = await runtime.statusService.get({ boundary: access.boundary, effectivePermissions: access.effectivePermissions, emissionId: result.emission.emissionId });
        if (saved.ok && saved.emission.id === result.emission.emissionId && saved.emission.version >= result.emission.version) {
          result.status = saved.emission;
          result.emission = publicEmission(saved.emission);
        }
      } catch { /* o resultado de emissão já registrado permanece válido */ }
    }
    return reply(result.ok?200:result.code?.includes('PERMISSION')?403:result.code?.includes('NOT-FOUND')?404:409,result);
  } catch { return reply(503,fail('AV-FISCAL-CHECKOUT-UNAVAILABLE','Não foi possível confirmar a operação. Tente novamente nesta mesma nota.')); }
}
