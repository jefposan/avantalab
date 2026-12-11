import { canResumeFiscalDraft } from './fiscal-checkout.mjs';

/** Resultado usa somente estados confirmados e documentos devolvidos pelo servidor. */
export function fiscalNoteResult(status, fallbackState = '') {
  const state = status?.state || fallbackState;
  const authorized = ['authorized', 'artifacts_stored', 'danfe_ready'].includes(state) && Boolean(status?.protocolNumber);
  const canceled = state === 'canceled';
  const rejected = ['rejected', 'failed'].includes(state);
  const retryAvailable = state === 'signed' && status?.statusCode === '217' && !status?.protocolNumber && !status?.authorizedAt;
  const pending = ['submitted', 'processing'].includes(state);
  const artifacts = authorized || canceled ? status?.artifacts || [] : [];
  return {
    authorized, canceled, rejected, pending, retryAvailable,
    tone: canceled || rejected ? 'danger' : authorized ? 'success' : 'info',
    title: retryAvailable ? 'Envio não recebido pela SEFAZ' : canceled ? 'Nota fiscal cancelada' : authorized ? 'Nota fiscal autorizada com sucesso' : rejected ? 'A nota não foi autorizada' : pending ? 'Envio sem confirmação de autorização' : 'Situação da nota fiscal',
    description: retryAvailable ? 'A SEFAZ não localizou esta nota. A série, o número e o XML foram preservados. Confira os dados para tentar o envio novamente.' : canceled ? 'O evento e a autorização original permanecem no histórico.' : authorized ? status.environment === 'homologacao' ? 'Homologação · sem valor fiscal.' : 'Autorização confirmada pela SEFAZ.' : rejected ? status?.statusReason || 'Revise o retorno fiscal antes de continuar.' : pending ? `A comunicação não confirmou o resultado. Consulte esta mesma nota antes de reenviar.${status?.consultationErrorCode ? ` Referência: ${status.consultationErrorCode}.` : ''}` : 'Consulte o estado atualizado para continuar.',
    xml: artifacts.find(artifact => artifact.available && artifact.artifactType === 'processed_xml'),
    danfe: artifacts.find(artifact => artifact.available && artifact.artifactType === 'danfe_pdf'),
  };
}

/** Fluxo ordinário paulista do piloto; procedimentos extemporâneos são separados. */
export function nfeStandardCancellationAvailability(status, now = Date.now()) {
  if (!['authorized', 'artifacts_stored', 'danfe_ready'].includes(status?.state)) return { allowed: false, reason: 'A nota precisa estar autorizada e sem cancelamento.' };
  if (!String(status?.accessKey || '').startsWith('35')) return { allowed: false, reason: 'O cancelamento deste autorizador não está disponível neste fluxo.' };
  const authorizedAt = Date.parse(status?.authorizedAt || '');
  const elapsed = Number(now) - authorizedAt;
  if (!Number.isFinite(elapsed) || elapsed < 0) return { allowed: false, reason: 'Consulte a autorização antes de solicitar o cancelamento.' };
  if (elapsed > 24 * 60 * 60 * 1000) return { allowed: false, reason: 'Prazo ordinário de 24 horas encerrado. O cancelamento fora do prazo exige o procedimento fiscal aplicável.' };
  return { allowed: true, reason: '' };
}

/** Página pública conferida no menu Serviços do Portal Nacional, em ambos os ambientes. */
export function nfePublicConsultationUrl(environment) {
  const host = environment === 'homologacao' ? 'hom.nfe.fazenda.gov.br' : environment === 'producao' ? 'www.nfe.fazenda.gov.br' : '';
  return host ? `https://${host}/portal/consultaRecaptcha.aspx?tipoConsulta=resumo&tipoConteudo=7PhJ%2BgAVw2g%3D` : '';
}

export function nfeOpeningAction(draft, { status, canEdit = true } = {}) {
  const state = status?.state || draft?.remoteState || '';
  if (state === 'canceled' || (draft?.status === 'Cancelado' && !canResumeFiscalDraft(draft, status))) {
    return { label: 'Ver NF cancelada', description: 'Consulta os dados e o histórico do cancelamento.' };
  }
  if (status?.authorized || ['authorized', 'artifacts_stored', 'danfe_ready'].includes(state)) {
    return { label: 'Ver NF autorizada', description: 'Consulta o protocolo, o XML e o DANFE.' };
  }
  if (state === 'failed') {
    return { label: 'Ver motivo da falha da NF', description: 'Consulta a falha registrada na emissão.' };
  }
  if (canEdit && state === 'signed' && (status?.statusCode ?? draft?.remoteStatusCode) === '217'
    && (status?.environment === 'producao' || draft?.environment === 'Produção')) {
    return { label: 'Retomar envio da NF', description: 'Abra a nota para reenviar o XML assinado com a mesma chave e numeração.' };
  }
  const submissionPending = ['submitted', 'processing'].includes(state)
    || (state === 'signed' && (status?.statusCode ?? draft?.remoteStatusCode) !== '217');
  if (submissionPending) {
    return { label: 'Acompanhar envio da NF', description: 'Consulta a situação da tentativa de emissão.' };
  }
  if (!canEdit) {
    return { label: 'Consultar NF', description: 'Abre os dados e a situação da nota.' };
  }
  if (state === 'rejected') {
    return { label: 'Corrigir NF', description: 'Abre o formulário completo com o motivo da rejeição.' };
  }
  if (state || draft?.emissionId || draft?.pendingVersion) {
    return { label: 'Editar rascunho da NF', description: 'Abre o formulário completo da nota já preparada.' };
  }
  return { label: 'Preparar NF', description: 'Abre o formulário completo para revisar antes de emitir.' };
}
