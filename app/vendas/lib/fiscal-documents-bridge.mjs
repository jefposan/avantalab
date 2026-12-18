export const FISCAL_DOCUMENTS_MESSAGE_TYPE = 'AVANTALAB_VENDAS_FISCAL_DOCUMENTS_V1';
export const STANDALONE_FISCAL_SAVE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_AVULSA_SAVE_V1';
export const STANDALONE_FISCAL_SAVE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_AVULSA_SAVED_V1';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DOCUMENTS = new Set(['nfe', 'nfce', 'nfse']);
const ORIGINS = new Set(['pedido', 'ordem_servico', 'avulsa']);
const DRAFT_STATES = new Set(['pendencia_cadastral', 'pronto']);
const EMISSION_STATES = new Set(['draft', 'prepared', 'number_reserved', 'signed', 'submitted', 'processing', 'authorized', 'artifacts_stored', 'danfe_ready', 'rejected', 'failed', 'canceled']);
const text = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
const object = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export function fiscalPreviewIssuer(value) {
  const source = object(value);
  return Object.freeze({
    establishmentId: text(source.establishmentId, 80),
    document: text(source.document, 20), legalName: text(source.legalName, 180), tradeName: text(source.tradeName, 180),
    state: text(source.state || source.uf, 2), city: text(source.city, 120), cityCode: text(source.cityCode, 7),
    cep: text(source.cep || source.postalCode, 12), street: text(source.street, 120), number: text(source.number, 60),
    complement: text(source.complement, 120), district: text(source.district, 120), phone: text(source.phone, 24),
    stateRegistration: text(source.stateRegistration, 25), taxRegime: text(source.taxRegime, 60),
  });
}

export function resolveFiscalPreviewIssuer(value, candidate) {
  const saved = fiscalPreviewIssuer(value);
  const current = fiscalPreviewIssuer(candidate);
  const documentKey = value => value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const savedDocument = documentKey(saved.document);
  const matches = savedDocument
    ? savedDocument === documentKey(current.document)
    : !saved.establishmentId || saved.establishmentId === current.establishmentId;
  if (!matches) return saved;
  return Object.freeze({ ...current, ...Object.fromEntries(Object.entries(saved).filter(([, field]) => field)) });
}

export function fiscalPreviewRecipient(value) {
  const source = object(value);
  const address = object(source.address);
  return Object.freeze({
    document: text(source.document, 20), legalName: text(source.legalName || source.name || source.displayName, 180),
    fiscal: text(source.stateRegistrationIndicator || source.fiscal, 40), stateRegistration: text(source.stateRegistration, 25),
    street: text(address.street || source.street, 120), number: text(address.number || source.number, 60),
    complement: text(address.complement || source.complement, 120), district: text(address.district || source.district, 120),
    cityName: text(address.city || source.cityName || source.city, 120), state: text(address.state || source.state, 2),
    cep: text(address.postalCode || source.cep, 12), phone: text(source.phone, 24),
  });
}

function item(value) {
  const source = object(value);
  return Object.freeze({
    productId: text(source.productId, 80),
    itemType: source.itemType === 'servico' ? 'servico' : 'produto',
    sku: text(source.sku, 80),
    name: text(source.name, 180),
    description: text(source.description, 500),
    unit: text(source.unit, 20),
    quantity: Math.max(0, number(source.quantity)),
    unitPrice: Math.max(0, number(source.unitPrice)),
    unitDiscount: Math.max(0, number(source.unitDiscount)),
    fiscal: Object.freeze(object(source.fiscal)),
    fiscalReady: source.fiscalReady === true,
  });
}

function document(value) {
  const source = object(value);
  const draftId = text(source.draftId, 80);
  const originId = text(source.originId, 80);
  const emissionId = text(source.emissionId, 80);
  const documentType = text(source.documentType, 20);
  const originType = text(source.originType, 40);
  const draftStatus = text(source.draftStatus, 40);
  if (!UUID.test(draftId) || !UUID.test(originId) || (emissionId && !UUID.test(emissionId))
    || !DOCUMENTS.has(documentType) || !ORIGINS.has(originType) || !DRAFT_STATES.has(draftStatus)) return null;
  const rawEmission = object(source.emission);
  const state = text(rawEmission.state, 40);
  const emission = emissionId && rawEmission.id === emissionId && EMISSION_STATES.has(state) ? Object.freeze({
    id: emissionId,
    environment: ['homologacao','producao'].includes(rawEmission.environment) ? rawEmission.environment : '',
    state,
    version: Math.max(1, Number.parseInt(String(rawEmission.version), 10) || 1),
    series: text(rawEmission.series, 3),
    number: Math.max(0, Number.parseInt(String(rawEmission.number), 10) || 0),
    accessKey: /^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(text(rawEmission.accessKey, 44)) ? text(rawEmission.accessKey, 44) : '',
    updatedAt: text(rawEmission.updatedAt, 40),
  }) : null;
  const totals = object(source.totals);
  return Object.freeze({
    draftId,
    emissionId: emission?.id || '',
    correctionRevision: Number.isSafeInteger(source.correctionRevision) && source.correctionRevision >= 0 ? source.correctionRevision : undefined,
    originId,
    originNumber: text(source.originNumber, 40),
    originType,
    documentType,
    draftStatus,
    pendingVersion: Number.isSafeInteger(source.pendingVersion)&&source.pendingVersion>0?source.pendingVersion:undefined,
    client: text(source.client, 180),
    clientDocument: text(source.clientDocument, 20),
    clientCity: text(source.clientCity, 120),
    total: Math.max(0, number(source.total)),
    paymentMethod: text(source.paymentMethod, 80),
    paymentDetails: source.paymentDetails ? {integrationType:text(source.paymentDetails.integrationType,1),institutionDocument:text(source.paymentDetails.institutionDocument,14),authorizationCode:text(source.paymentDetails.authorizationCode,128)} : undefined,
    paymentInstallments: number(source.paymentInstallments),
    paymentFirstDueDate: text(source.paymentFirstDueDate,10),
    issuer: fiscalPreviewIssuer(source.issuer),
    recipient: fiscalPreviewRecipient(source.recipient),
    items: Object.freeze((Array.isArray(source.items) ? source.items : []).slice(0, 500).map(item).filter((entry) => entry.name)),
    totals: Object.freeze({
      additionalInfo: text(totals.additionalInfo, 5000),
      operationNature: text(totals.operationNature,60),
      ...(totals.fiscalForm?{fiscalForm:Object.freeze(object(totals.fiscalForm))}:{}),
      subtotalGross: Math.max(0, number(totals.subtotalGross)), itemDiscount: Math.max(0, number(totals.itemDiscount)),
      generalDiscount: Math.max(0, number(totals.generalDiscount)), freight: Math.max(0, number(totals.freight)),
      insurance: Math.max(0, number(totals.insurance)), otherExpenses: Math.max(0, number(totals.otherExpenses)),
      total: Math.max(0, number(totals.total)),
    }),
    createdAt: text(source.createdAt, 40),
    emission,
  });
}

export function parseFiscalDocumentsMessage(data) {
  if (!data || data.type !== FISCAL_DOCUMENTS_MESSAGE_TYPE || !UUID.test(text(data.companyId, 80)) || !Array.isArray(data.documents)) return null;
  return Object.freeze({
    companyId: text(data.companyId, 80),
    documents: Object.freeze(data.documents.map(document).filter(Boolean)),
  });
}
