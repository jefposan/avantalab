import { fiscalPreviewIssuer, fiscalPreviewRecipient } from '../fiscal-documents-bridge.mjs';
import { NOTE_ITEM_KEYS } from '../fiscal-note-item.mjs';
import { evaluateAccessDecision } from '../access-control.mjs';

export const COMMERCIAL_FISCAL_CENTER_REFERENCE = '2026-09-04';

const MAX_RESULTS = 100;
const text = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
const timestamp = (value) => value instanceof Date ? value.toISOString() : text(value, 40);

function mapFiscalItem(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const fiscal = source.fiscal && typeof source.fiscal === 'object' && !Array.isArray(source.fiscal) ? source.fiscal : {};
  const overrides = fiscal.noteItemOverrides && typeof fiscal.noteItemOverrides === 'object'
    ? Object.fromEntries(NOTE_ITEM_KEYS.filter(key => typeof fiscal.noteItemOverrides[key] === 'string')
      .map(key => [key, text(fiscal.noteItemOverrides[key], key === 'name' ? 120 : 20)]))
    : undefined;
  return Object.freeze({
    productId: text(source.productId, 80), itemType: source.itemType === 'servico' ? 'servico' : 'produto',
    sku: text(source.sku, 80), name: text(source.name, 180), description: text(source.description, 500),
    unit: text(source.unit, 20), quantity: Math.max(0, number(source.quantity)),
    unitPrice: Math.max(0, number(source.unitPrice)), unitDiscount: Math.max(0, number(source.unitDiscount)),
    fiscalReady: source.fiscalReady === true,
    fiscal: Object.freeze({
      ...(typeof fiscal.useCompanyFiscal === 'boolean' ? { useCompanyFiscal: fiscal.useCompanyFiscal } : {}),
      noteItemOverrides: overrides, noteCfopOverride: text(fiscal.noteCfopOverride, 4), gtin: text(fiscal.gtin, 14),
      ncm: text(fiscal.ncm, 8), cest: text(fiscal.cest, 7), taxableUnit: text(fiscal.taxableUnit || fiscal.unidadeTributavel, 20),
      municipalServiceCode: text(fiscal.municipalServiceCode || fiscal.codigoTributacaoMunicipal, 40),
      nationalServiceCode: text(fiscal.nationalServiceCode || fiscal.codigoTributacaoNacional, 40),
      nbs: text(fiscal.nbs, 20), issRate: Math.max(0, number(fiscal.issRate || fiscal.aliquotaIss)),
      serviceIncidenceMode: text(fiscal.serviceIncidenceMode || fiscal.municipioPrestacao, 80),
      fiscalOriginCode: text(fiscal.fiscalOriginCode || fiscal.originCode || fiscal.origemMercadoria, 10),
      cfopInternal: text(fiscal.cfopInternal || fiscal.cfop || fiscal.cfopPadrao, 10),
      cfopInterstate: text(fiscal.cfopInterstate, 10), icmsCode: text(fiscal.icmsCode || fiscal.csosn || fiscal.cst, 10),
      pisCst: text(fiscal.pisCst || fiscal.cstPis, 10), cofinsCst: text(fiscal.cofinsCst || fiscal.cstCofins, 10),
      ipiCst: text(fiscal.ipiCst || fiscal.cstIpi, 10), ipiLegalCode: text(fiscal.ipiLegalCode || fiscal.enquadramentoIpi, 3), ibsCbsCst: text(fiscal.ibsCbsCst || fiscal.cstIbsCbs, 10),
      ibsCbsClassification: text(fiscal.ibsCbsClassification || fiscal.classificacaoIbsCbs, 40),
    }),
  });
}

function withClient(pool, work) {
  if (typeof pool.connect !== 'function') return work(pool);
  return pool.connect().then(async (client) => {
    try { return await work(client); } finally { client.release(); }
  });
}

function mapDocument(row) {
  const customer = row.destinatario_retrato && typeof row.destinatario_retrato === 'object'
    ? row.destinatario_retrato : {};
  const issuer = row.emitente_retrato && typeof row.emitente_retrato === 'object'
    ? row.emitente_retrato : {};
  const payment = row.pagamento_retrato && typeof row.pagamento_retrato === 'object'
    ? row.pagamento_retrato : {};
  const totals = row.totais_retrato && typeof row.totais_retrato === 'object'
    ? row.totais_retrato : {};
  return Object.freeze({
    draftId: text(row.rascunho_id, 80),
    emissionId: text(row.emissao_id, 80),
    correctionRevision: Number(row.correction_revision || 0),
    originId: text(row.origem_tipo === 'avulsa' ? row.rascunho_id : row.operacao_id, 80),
    originNumber: row.operacao_numero && row.operacao_ano
      ? `${Number(row.operacao_ano)}-${Number(row.operacao_numero)}` : '',
    originType: text(row.origem_tipo, 40),
    documentType: text(row.documento_tipo, 20),
    draftStatus: row.rascunho_cancelado_em ? 'cancelado' : text(row.rascunho_situacao, 40),
    client: text(customer.legalName, 180) || text(customer.name, 180) || text(customer.displayName, 180),
    clientDocument: text(customer.document, 20),
    clientCity: text(customer.address?.city || customer.city, 120),
    total: number(totals.total),
    paymentMethod: text(payment.method, 80),
    paymentDetails: payment.details ? {integrationType:text(payment.details.integrationType,1),institutionDocument:text(payment.details.institutionDocument,14),authorizationCode:text(payment.details.authorizationCode,128)} : undefined,
    paymentInstallments: number(payment.installments),
    paymentFirstDueDate: text(payment.firstDueDate,10),
    issuer: fiscalPreviewIssuer(issuer),
    recipient: fiscalPreviewRecipient(customer),
    items: Object.freeze((Array.isArray(row.itens_retrato) ? row.itens_retrato : []).slice(0, 500).map(mapFiscalItem)),
    totals: Object.freeze({
      additionalInfo: text(totals.additionalInfo, 5000),
      operationNature: text(totals.operationNature,60),
      ...(totals.fiscalForm?{fiscalForm:totals.fiscalForm}:{}),
      subtotalGross: Math.max(0, number(totals.subtotalGross)), itemDiscount: Math.max(0, number(totals.itemDiscount)),
      generalDiscount: Math.max(0, number(totals.generalDiscount)), freight: Math.max(0, number(totals.freight)),
      insurance: Math.max(0, number(totals.insurance)), otherExpenses: Math.max(0, number(totals.otherExpenses)),
      total: Math.max(0, number(totals.total)),
    }),
    createdAt: timestamp(row.rascunho_criado_em),
    emission: row.emissao_id ? Object.freeze({
      id: text(row.emissao_id, 80),
      environment: text(row.emissao_ambiente, 30),
      state: text(row.emissao_situacao, 40),
      version: Number(row.emissao_versao || 1),
      series: text(row.emissao_serie, 3),
      number: Number(row.emissao_numero || 0),
      accessKey: text(row.emissao_chave, 44),
      updatedAt: timestamp(row.emissao_atualizada_em),
    }) : null,
  });
}

export function createPostgresCommercialFiscalCenterRepository({ pool, pendingRepository } = {}) {
  if (!pool || (typeof pool.query !== 'function' && typeof pool.connect !== 'function')) {
    throw new TypeError('Informe o pool PostgreSQL server-side da Central Fiscal.');
  }
  return Object.freeze({
    configured: true,
    async listDocuments({ companyId, limit = MAX_RESULTS, offset = 0 } = {}) {
      const safeLimit = Math.min(MAX_RESULTS, Math.max(1, Number.parseInt(String(limit), 10) || MAX_RESULTS));
      const safeOffset=Math.max(0,Number.isSafeInteger(Number(offset))?Number(offset):0);
      return withClient(pool, async (client) => {
        const result = await client.query(`
          select
            r.id as rascunho_id,r.operacao_id,r.origem_tipo,r.documento_tipo,
            r.situacao as rascunho_situacao,c.criado_em as rascunho_cancelado_em,coalesce(rev.issuer_snapshot,r.emitente_retrato) as emitente_retrato,coalesce(rev.recipient_snapshot,r.destinatario_retrato) as destinatario_retrato,
            coalesce(rev.items_snapshot,r.itens_retrato) as itens_retrato,coalesce(rev.totals_snapshot,r.totais_retrato) as totais_retrato,coalesce(rev.payment_snapshot,r.pagamento_retrato) as pagamento_retrato,r.criado_em as rascunho_criado_em,
            o.ano as operacao_ano,o.numero as operacao_numero,
            e.id as emissao_id,e.environment as emissao_ambiente,e.state as emissao_situacao,
            e.version as emissao_versao,e.series as emissao_serie,e.number as emissao_numero,rev.revision as correction_revision,
            e.access_key as emissao_chave,e.updated_at as emissao_atualizada_em
          from public.vendas_fiscal_rascunhos r
          left join public.vendas_operacoes o
            on o.empresa_id=r.empresa_id and o.id=r.operacao_id
          left join fiscal_private.emissions e
            on e.company_id=r.empresa_id and e.draft_id=r.id::text
              and e.origin_id=coalesce(r.operacao_id,r.id)::text
          left join lateral (select x.* from fiscal_private.emission_corrections x where x.company_id=r.empresa_id and x.emission_id=e.id order by x.revision desc limit 1) rev on true
          left join public.vendas_fiscal_rascunho_cancelamentos c
            on c.empresa_id=r.empresa_id and c.rascunho_id=r.id
          where r.empresa_id=$1 and not exists(select 1 from fiscal_private.draft_deletions deleted where deleted.company_id=r.empresa_id and deleted.draft_id=r.id)
          order by r.criado_em desc,r.id desc
          limit $2
        `, [text(companyId, 80), safeLimit+safeOffset]);
        const pending=pendingRepository?await pendingRepository.list({companyId,limit:safeLimit+safeOffset}):[];
        return Object.freeze([...pending,...(result.rows || []).map(mapDocument)].sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))||String(b.draftId).localeCompare(String(a.draftId))).slice(safeOffset,safeOffset+safeLimit));
      });
    },
  });
}

export function createCommercialFiscalCenterService({ repository } = {}) {
  return Object.freeze({
    id: 'avantalab-commercial-fiscal-center-v1',
    async list({ boundary, effectivePermissions, limit = MAX_RESULTS, offset = 0 } = {}) {
      const access = evaluateAccessDecision({ boundary, effectivePermissions, permission: 'fiscal.view' });
      if (!access.allowed) return { ok: false, reason: access.reason, documents: [] };
      if (repository?.configured !== true || typeof repository.listDocuments !== 'function') {
        return { ok: false, reason: 'repository_unavailable', documents: [] };
      }
      const documents = await repository.listDocuments({ companyId: access.session.companyId, limit, offset });
      return { ok: true, reason: 'allowed', documents };
    },
  });
}
