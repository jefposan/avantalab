import { situacaoIeDestinatario, validarConsumidorFinalNfe, validarIsentoNoXmlNfe } from '../nfe-recipient-ie.mjs';
import {applyNoteItemFiscal,validateNoteItem} from '../fiscal-note-item.mjs';
import {officialCfop,cfopNature,cfopOperation,cfopPrefix,GIFT_REMITTANCE_NATURE,isGiftRemittanceNote,giftRemittanceCfop,validateManualNoteCfop,CFOP_SOURCE} from '../fiscal-cfop.mjs';
import { createHash } from 'node:crypto';
import { resolverFiscalProduto } from '../../../lib/fiscal-produto.mjs';
import { resolveFiscalMatrixRule, validateFiscalMatrixPublication } from '../fiscal-matrix.mjs';

export const COMMERCIAL_FISCAL_RULES_REFERENCE = '2026-09-04';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[A-Za-z0-9:_-]{8,120}$/;
const RETRYABLE = new Set(['40001', '40P01']);
const clean = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const issue = (code, field, message) => ({ code, field, message });
const coded = (code) => Object.assign(new Error(code), { code });

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
}

function digest(value) {
  return createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');
}


function accessError(context) {
  if (!context || !UUID.test(clean(context.companyId)) || !UUID.test(clean(context.actorId))) {
    return issue('AV-FISCAL-RULES-SESSION', 'session', 'Confirme novamente a sessão e a empresa ativa.');
  }
  if (context.moduleId && context.moduleId !== 'vendas') {
    return issue('AV-FISCAL-RULES-MODULE', 'module', 'O acesso não pertence ao módulo Vendas e Serviços.');
  }
  if (!context.active || !context.moduleActive || context.effectivePermissions?.['fiscal.configure'] !== true) {
    return issue('AV-FISCAL-RULES-PERMISSION', 'permission', 'Seu acesso não permite publicar regras fiscais.');
  }
  return null;
}

function readAccessError(context) {
  const denied = accessError(context);
  if (!denied || denied.code !== 'AV-FISCAL-RULES-PERMISSION') return denied;
  if (context?.active && context?.moduleActive
    && (context.effectivePermissions?.['settings.view'] === true || context.effectivePermissions?.['fiscal.view'] === true)) return null;
  return issue('AV-FISCAL-RULES-PERMISSION', 'permission', 'Seu acesso não permite consultar regras fiscais.');
}

function normalizePublication(input = {}) {
  const validation = validateFiscalMatrixPublication(input);
  const normalizedMatrix = validation.matrix;
  const responsible = clean(input.fiscalResponsible || normalizedMatrix.reviewedBy, 160);
  const reviewedAt = clean(input.reviewedAt || normalizedMatrix.reviewedAt, 40);
  const matrix = { ...normalizedMatrix, reviewedBy: responsible, reviewedAt };
  const errors = validation.issues.map(({ code, field, message }) => issue(code, field, message));
  const publication = {
    matrix: { ...matrix, reviewedBy: responsible, reviewedAt },
    documentScope: validation.documentScope,
    matrixVersion: clean(matrix.version, 40),
    fiscalResponsible: responsible,
    reviewedAt,
    taxReviewConfirmed: input.taxReviewConfirmed === true,
    taxReformReviewConfirmed: input.taxReformReviewConfirmed === true,
  };
  return { publication, contentDigest: digest(publication), errors };
}

function mapRow(row) {
  if (!row) return null;
  return {
    companyId: row.empresa_id,
    status: row.situacao,
    matrixVersion: row.matriz_versao,
    matrix: row.matriz || {},
    taxReviewConfirmed: row.revisao_tributaria_confirmada === true,
    taxReformReviewConfirmed: row.reforma_tributaria_confirmada === true,
    fiscalResponsible: row.responsavel_fiscal,
    reviewedAt: row.revisado_em ? new Date(row.revisado_em).toISOString() : '',
    publishedAt: row.publicado_em ? new Date(row.publicado_em).toISOString() : '',
    contentDigest: row.conteudo_hash,
    version: Number(row.versao || 0),
  };
}

function mapHistoryRow(row) {
  if (!row) return null;
  return {
    companyId: row.empresa_id,
    status: 'publicada',
    matrixVersion: row.matriz_versao,
    matrix: row.matriz || {},
    taxReviewConfirmed: row.revisao_tributaria_confirmada === true,
    taxReformReviewConfirmed: row.reforma_tributaria_confirmada === true,
    fiscalResponsible: row.responsavel_fiscal,
    reviewedAt: row.revisado_em ? new Date(row.revisado_em).toISOString() : '',
    publishedAt: row.publicado_em ? new Date(row.publicado_em).toISOString() : '',
    contentDigest: row.conteudo_hash,
    version: Number(row.versao || 0),
  };
}

async function transaction(pool, work) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query('set transaction isolation level serializable');
      const result = await work(client);
      await client.query('commit');
      return result;
    } catch (error) {
      try { await client.query('rollback'); } catch {}
      if (!RETRYABLE.has(error?.code) || attempt === 2) throw error;
    } finally {
      client.release();
    }
  }
}

export function createPostgresCommercialFiscalRulesRepository({ pool } = {}) {
  if (!pool?.connect || !pool?.query) throw new TypeError('Informe o pool PostgreSQL server-side.');
  return Object.freeze({
    async getPublished({ companyId }) {
      const result = await pool.query(`
        select * from public.vendas_fiscal_configuracoes
        where empresa_id=$1 and situacao='publicada' limit 1
      `, [companyId]);
      return mapRow(result.rows[0]);
    },
    async publish({ companyId, actorId, expectedVersion, idempotencyKey, publication, contentDigest }) {
      return transaction(pool, async (client) => {
        const repeated = await client.query(`
          select recurso_id,evento,metadados from public.vendas_eventos
          where empresa_id=$1 and chave_idempotencia=$2
        `, [companyId, idempotencyKey]);
        if (repeated.rows[0]) {
          if (repeated.rows[0].recurso_id !== companyId || repeated.rows[0].evento !== 'configuracao_fiscal_publicada'
            || repeated.rows[0].metadados?.conteudoHash !== contentDigest) throw coded('AV-FISCAL-RULES-IDEMPOTENCY');
          const historical = await client.query(`
            select * from public.vendas_fiscal_configuracoes_revisoes
            where empresa_id=$1 and chave_idempotencia=$2 limit 1
          `, [companyId, idempotencyKey]);
          if (historical.rows[0]) return { reused: true, configuration: mapHistoryRow(historical.rows[0]) };
          const existing = await client.query('select * from public.vendas_fiscal_configuracoes where empresa_id=$1', [companyId]);
          if (existing.rows[0]?.conteudo_hash === contentDigest) return { reused: true, configuration: mapRow(existing.rows[0]) };
          throw coded('AV-FISCAL-RULES-IDEMPOTENCY');
        }
        const current = await client.query('select * from public.vendas_fiscal_configuracoes where empresa_id=$1 for update', [companyId]);
        const currentVersion = Number(current.rows[0]?.versao || 0);
        if (currentVersion !== expectedVersion) throw coded('AV-FISCAL-RULES-CONFLICT');
        const values = [companyId, publication.matrixVersion, JSON.stringify(publication.matrix), publication.taxReviewConfirmed,
          publication.taxReformReviewConfirmed, publication.fiscalResponsible, publication.reviewedAt,
          actorId, contentDigest, idempotencyKey];
        const saved = current.rows[0]
          ? await client.query(`
              update public.vendas_fiscal_configuracoes set situacao='publicada',matriz_versao=$2,
                matriz=$3::jsonb,revisao_tributaria_confirmada=$4,reforma_tributaria_confirmada=$5,
                responsavel_fiscal=$6,revisado_em=$7,publicado_por=$8,publicado_em=now(),
                conteudo_hash=$9,chave_idempotencia=$10,atualizado_por=$8
              where empresa_id=$1 returning *
            `, values)
          : await client.query(`
              insert into public.vendas_fiscal_configuracoes(
                empresa_id,situacao,matriz_versao,matriz,revisao_tributaria_confirmada,
                reforma_tributaria_confirmada,responsavel_fiscal,revisado_em,publicado_por,
                publicado_em,conteudo_hash,chave_idempotencia,atualizado_por
              ) values ($1,'publicada',$2,$3::jsonb,$4,$5,$6,$7,$8,now(),$9,$10,$8) returning *
            `, values);
        const configuration = mapRow(saved.rows[0]);
        await client.query(`
          insert into public.vendas_fiscal_configuracoes_revisoes(
            empresa_id,versao,matriz_versao,matriz,revisao_tributaria_confirmada,
            reforma_tributaria_confirmada,responsavel_fiscal,revisado_em,
            publicado_por,publicado_em,conteudo_hash,chave_idempotencia
          ) values ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11,$12)
        `, [companyId, configuration.version, publication.matrixVersion,
          JSON.stringify(publication.matrix), publication.taxReviewConfirmed,
          publication.taxReformReviewConfirmed, publication.fiscalResponsible,
          publication.reviewedAt, actorId, configuration.publishedAt,
          contentDigest, idempotencyKey]);
        await client.query(`
          insert into public.vendas_eventos(
            empresa_id,recurso_tipo,recurso_id,evento,resumo,metadados,chave_idempotencia,criado_por
          ) values ($1,'configuracao_fiscal',$1,'configuracao_fiscal_publicada',
            'Matriz fiscal revisada publicada para preparação de NF-e.',$2::jsonb,$3,$4)
        `, [companyId, JSON.stringify({ versao: configuration.version, matrizVersao: publication.matrixVersion, conteudoHash: contentDigest, regrasNfe: publication.matrix.rules.filter((rule) => rule.documentType === 'nfe' && rule.active).length }), idempotencyKey, actorId]);
        return { reused: false, configuration };
      });
    },
  });
}

function publicConfiguration(configuration, reused) {
  return Object.freeze({
    status: configuration.status,
    matrixVersion: configuration.matrixVersion,
    matrix: configuration.matrix || {},
    version: configuration.version,
    fiscalResponsible: configuration.fiscalResponsible,
    reviewedAt: configuration.reviewedAt,
    publishedAt: configuration.publishedAt,
    taxReviewConfirmed: configuration.taxReviewConfirmed === true,
    taxReformReviewConfirmed: configuration.taxReformReviewConfirmed === true,
    reused: reused === true,
  });
}

export function createCommercialFiscalRulesQueryService({ repository } = {}) {
  if (!repository?.getPublished) throw new TypeError('Informe o repositório server-side de regras fiscais.');
  return Object.freeze({
    async getPublished({ context } = {}) {
      const denied = readAccessError(context);
      if (denied) return { ok: false, errors: [denied] };
      try {
        const configuration = await repository.getPublished({ companyId: context.companyId });
        return {
          ok: true,
          configuration: configuration ? publicConfiguration(configuration, false) : null,
          canPublish: context.effectivePermissions?.['fiscal.configure'] === true,
          errors: [],
        };
      } catch {
        return { ok: false, errors: [issue('AV-FISCAL-RULES-STORAGE', 'storage', 'Não foi possível consultar as regras fiscais. Tente novamente.')] };
      }
    },
  });
}

export function createCommercialFiscalRulesPublicationService({ repository } = {}) {
  if (!repository?.publish) throw new TypeError('Informe o repositório server-side de regras fiscais.');
  return Object.freeze({
    async publish({ context, input, expectedVersion, idempotencyKey } = {}) {
      const denied = accessError(context);
      if (denied) return { ok: false, errors: [denied] };
      if (!Number.isInteger(expectedVersion) || expectedVersion < 0 || !KEY.test(clean(idempotencyKey))) {
        return { ok: false, errors: [issue('AV-FISCAL-RULES-INPUT', 'configuration', 'Atualize as regras fiscais e tente novamente.')] };
      }
      const normalized = normalizePublication(input);
      if (normalized.errors.length) return { ok: false, errors: normalized.errors };
      try {
        const result = await repository.publish({
          companyId: context.companyId, actorId: context.actorId, expectedVersion,
          idempotencyKey: clean(idempotencyKey), publication: normalized.publication,
          contentDigest: normalized.contentDigest,
        });
        return { ok: true, configuration: publicConfiguration(result.configuration, result.reused), errors: [] };
      } catch (error) {
        const known = error?.code === 'AV-FISCAL-RULES-CONFLICT'
          ? issue(error.code, 'version', 'As regras fiscais foram alteradas por outra pessoa. Atualize antes de publicar.')
          : error?.code === 'AV-FISCAL-RULES-IDEMPOTENCY'
            ? issue(error.code, 'idempotencyKey', 'Esta solicitação já foi usada para outra publicação fiscal.')
            : issue('AV-FISCAL-RULES-STORAGE', 'storage', 'Não foi possível publicar as regras fiscais. Tente novamente.');
        return { ok: false, errors: [known] };
      }
    },
  });
}

function recipientProfile(customer = {}) {
  const indicador = situacaoIeDestinatario(customer.stateRegistrationIndicator, customer.stateRegistration);
  return indicador === '1' ? 'Contribuinte ICMS' : indicador === '2' ? 'Contribuinte isento' : 'Não contribuinte';
}

function consumerFinal(customer = {}) {
  if (customer.consumerFinal === true || customer.finalConsumer === true) return 'Sim';
  if (customer.consumerFinal === false || customer.finalConsumer === false) return 'Não';
  return ['isento', 'contribuinte_isento'].includes(clean(customer.stateRegistrationIndicator).toLowerCase()) ? 'Sim' : 'Não';
}

function itemRule(item, rule, issuer, destination, direction='1',date) {
  const fiscal = item?.fiscal && typeof item.fiscal === 'object' ? item.fiscal : {};
  const companyCfop=destination==='Dentro da UF'?issuer.fiscalConfiguration?.cfopInternal:destination==='Fora da UF'?issuer.fiscalConfiguration?.cfopInterstate:'';
  const baseline=['nfe-venda-interna-contribuinte','nfe-venda-interestadual-contribuinte','nfe-venda-consumidor-final'].includes(rule.id);
  const cfop=!rule.noteCfopSelected&&baseline&&companyCfop?.startsWith(cfopPrefix(destination,direction))?companyCfop:rule.cfopOverride;
  const resolved = resolverFiscalProduto({ ...fiscal, unit: item.unit }, issuer, { destination, cfop });
  const applied = applyNoteItemFiscal(Object.fromEntries(Object.entries(resolved).filter(([key]) => key !== 'useCompanyFiscal')),fiscal.noteItemOverrides);
  // Revisão explícita da nota não altera a herança fiscal do produto nem da empresa.
  if (rule.fixedNoteCfop) applied.cfop = rule.cfopOverride;
  else if (typeof fiscal.noteCfopOverride === 'string' && /^\d{4}$/.test(fiscal.noteCfopOverride)) applied.cfop = fiscal.noteCfopOverride;
  const missing = [];
  if(validateNoteItem(fiscal.noteItemOverrides))missing.push('ajustes válidos do item nesta nota');
  if (!rule.fixedNoteCfop && fiscal.noteCfopOverride && !officialCfop(fiscal.noteCfopOverride,date)) missing.push('CFOP vigente');
  if (!/^\d{8}$/.test(applied.ncm)) missing.push('NCM');
  const expectedPrefix = destination === 'Dentro da UF' ? (direction==='0'?'1':'5') : destination === 'Fora da UF' ? (direction==='0'?'2':'6') : (direction==='0'?'3':'7');
  if (!/^\d{4}$/.test(applied.cfop) || !expectedPrefix || !applied.cfop.startsWith(expectedPrefix)) missing.push('CFOP compatível com a UF de destino');
  if (!/^\d$/.test(applied.originCode)) missing.push('origem da mercadoria');
  if (!/^\d{2,3}$/.test(applied.icmsCode)) missing.push('CST/CSOSN');
  if (!/^\d{2}$/.test(applied.pisCst)) missing.push('CST do PIS');
  if (!/^\d{2}$/.test(applied.cofinsCst)) missing.push('CST da COFINS');
  if (!applied.taxableUnit) missing.push('unidade tributável');
  return { applied, missing };
}

export function createCommercialFiscalRuleResolver({ repository, issuerResolver } = {}) {
  if (!repository?.getPublished) throw new TypeError('Informe a fonte server-side da matriz fiscal publicada.');
  return async ({ companyId, documentType, issuer, customer, items, operationNature, fiscalForm } = {}) => {
    if (!UUID.test(clean(companyId)) || documentType !== 'nfe') {
      return { valid: false, errors: [issue('AV-FISCAL-RULES-RESOLVE-INPUT', 'fiscal', 'A configuração fiscal solicitada é inválida.')] };
    }
    const manual = fiscalForm?.cfopMode === 'manual';
    let configuration;
    if (!manual) {
      try { configuration = await repository.getPublished({ companyId }); }
      catch { return { valid: false, errors: [issue('AV-FISCAL-RULES-UNAVAILABLE', 'fiscal', 'Não foi possível consultar as regras fiscais publicadas.')] }; }
      if (!configuration || configuration.status !== 'publicada'
        || !configuration.taxReviewConfirmed || !configuration.taxReformReviewConfirmed) {
        return { valid: false, errors: [issue('AV-FISCAL-RULES-PENDING', 'fiscal', 'Publique as regras fiscais revisadas da empresa antes de validar a NF-e pela matriz.')] };
      }
    }
    if (typeof issuerResolver === 'function') {
      try {
        const currentIssuer = await issuerResolver({ companyId });
        if (currentIssuer?.establishmentId !== companyId) throw new Error('Issuer scope');
        // Current defaults come from the authenticated company, never the browser or another profile.
        issuer = { ...issuer, taxRegime: currentIssuer.taxRegime, fiscalConfiguration: currentIssuer.fiscalConfiguration };
      } catch { return { valid: false, errors: [issue('AV-FISCAL-RULES-ISSUER', 'issuer', 'Não foi possível consultar os padrões fiscais desta empresa.')] }; }
    }
    const issuerState = clean(issuer?.state, 2).toUpperCase();
    const customerState = clean(customer?.address?.state || customer?.state, 2).toUpperCase();
    const giftRemittance = isGiftRemittanceNote(operationNature,fiscalForm);
    const context = {
      operation: 'Venda',
      destination: (giftRemittance || manual) && customerState === 'EX' ? 'Exterior'
        : issuerState && customerState ? issuerState === customerState ? 'Dentro da UF' : 'Fora da UF' : 'Qualquer',
      recipientProfile: recipientProfile(customer),
      consumerFinal: consumerFinal(customer),
      presence: 'Não presencial',
      issuePurpose: 'Normal',
    };
    const date = fiscalForm?.issueDate || undefined;
    const manualSelection = manual ? validateManualNoteCfop({
      code:fiscalForm.manualCfop, nature:operationNature, destination:context.destination,
      direction:fiscalForm.direction, purpose:fiscalForm.purpose, date,
    }) : null;
    if (manualSelection?.issue) return { valid:false, errors:[issue(
      'AV-FISCAL-MANUAL-CFOP', manualSelection.issue.field, manualSelection.issue.message,
    )] };
    let matrix=configuration?.matrix;
    const selectedCfop = manualSelection?.entry ?? (giftRemittance
      ? giftRemittanceCfop(context.destination, fiscalForm?.direction, date)
      : fiscalForm ? officialCfop(operationNature, date) : null);
    if (giftRemittance && (!selectedCfop || fiscalForm?.purpose !== '1')) {
      return { valid: false, errors: [issue('AV-FISCAL-RULES-CFOP-DESTINATION', 'operationNature',
        'A remessa em bonificação, doação ou brinde exige NF-e normal de saída com destino no Brasil. Confira o endereço e a finalidade.')] };
    }
    if(fiscalForm){
      context.issuePurpose=({'1':'Normal','2':'Complementar','3':'Ajuste','4':'Devolução'})[fiscalForm.purpose]||'Normal';
      context.presence=fiscalForm.presence==='1'||fiscalForm.presence==='5'?'Presencial':fiscalForm.presence==='2'?'Internet':fiscalForm.presence==='0'?'Não aplicável':'Não presencial';
      if (!manual) {
        const wanted=clean(operationNature,60);const named=matrix.rules.filter(rule=>rule.active&&rule.documentType==='nfe'&&clean(rule.operationNature,60)===wanted);
        if(!wanted||(!selectedCfop&&!named.length))return{valid:false,errors:[issue('AV-FISCAL-RULES-NATURE','operationNature','Selecione uma natureza com regra fiscal ativa e publicada neste perfil.')]};
        const operations=[...new Set(named.filter(rule=>rule.operation!=='Qualquer').map(rule=>rule.operation))];
        if(!giftRemittance&&operations.length>1)return{valid:false,errors:[issue('AV-FISCAL-RULES-NATURE','operationNature','Diferencie o nome das naturezas que possuem operações fiscais diferentes.')]};
        context.operation=selectedCfop?cfopOperation(selectedCfop):operations[0]||context.operation;
        matrix = { ...matrix, rules: giftRemittance
          ? matrix.rules.filter(rule => rule.operation === 'Remessa' && rule.reviewed && rule.cfopOverride === selectedCfop.code)
          : selectedCfop ? matrix.rules : named };
      }
      const destinationCode=context.destination==='Dentro da UF'?'1':context.destination==='Fora da UF'?'2':'3';
      if(fiscalForm.destination!=='auto'&&fiscalForm.destination!==destinationCode)return{valid:false,errors:[issue('AV-FISCAL-RULES-DESTINATION','destination','O destino selecionado não corresponde ao endereço do destinatário.')]};
    }
    if(selectedCfop&&(!cfopPrefix(context.destination,fiscalForm.direction)||!selectedCfop.code.startsWith(cfopPrefix(context.destination,fiscalForm.direction))))return{valid:false,errors:[issue('AV-FISCAL-RULES-CFOP-DESTINATION','operationNature','O CFOP selecionado na Natureza da operação não corresponde ao destino ou ao tipo de operação. Selecione um código compatível.')]};
    if (fiscalForm) {
      const indicador = situacaoIeDestinatario(customer?.stateRegistrationIndicator, customer?.stateRegistration);
      const destino = context.destination === 'Dentro da UF' ? '1' : context.destination === 'Fora da UF' ? '2' : '3';
      const consumidorInvalido = validarConsumidorFinalNfe({
        indicador, consumidorFinal: context.consumerFinal === 'Sim', destino, direcao: fiscalForm.direction || '1',
      });
      if (consumidorInvalido) return { valid: false, errors: [consumidorInvalido] };
      // ICMS vem dos dados/ajustes dos itens, não do CFOP da regra concorrente.
      // A partir desta data o cronograma da 805 coincide nos dois ambientes.
      if (indicador === '2' && fiscalForm.issueDate >= '2025-11-03' && Array.isArray(items)) {
        const itens = items.map(item => itemRule(item, {}, issuer, context.destination, fiscalForm.direction, fiscalForm.issueDate).applied);
        const isentoInvalido = validarIsentoNoXmlNfe({
          indicador, uf: customerState, destino, dataEmissao: fiscalForm.issueDate, ambiente: 'producao',
          itens, simplesNacional: /simples/i.test(issuer?.taxRegime || ''),
        });
        if (isentoInvalido) return { valid: false, errors: [isentoInvalido] };
      }
    }
    const resolution = manual ? null : resolveFiscalMatrixRule({ matrix, documentType: 'nfe', ...context });
    if (!manual && (!resolution?.matched || !resolution.reviewed || !resolution.rule)) {
      if (giftRemittance) {
        return { valid: false, errors: [issue('AV-FISCAL-RULES-NO-MATCH', 'operationNature',
          'Falta uma regra fiscal revisada para remessa ' + (context.destination === 'Dentro da UF' ? 'interna' : 'interestadual')
          + ' com CFOP ' + selectedCfop.code + ' e perfil fiscal ' + context.recipientProfile
          + '. Confira Configurações → Empresa e notas → Regras fiscais avançadas.')] };
      }
      const dimensions=[['presence','presence','Atendimento'],['issuePurpose','purpose','Finalidade'],['destination','destination','Destino'],['recipientProfile','customerId','Perfil fiscal do destinatário'],['consumerFinal','customerId','Consumidor final'],['operation','operationNature','Operação']];
      const candidates=matrix.rules.filter(rule=>rule.active&&rule.reviewed&&rule.documentType==='nfe').map(rule=>({rule,differences:dimensions.filter(([key])=>rule[key]&&rule[key]!=='Qualquer'&&rule[key]!==context[key])})).sort((a,b)=>a.differences.length-b.differences.length ||
        Number(b.rule.destination === context.destination) - Number(a.rule.destination === context.destination));
      const closest=candidates[0];const difference=closest?.differences[0];
      const natureDestinationMismatch=Boolean(fiscalForm && !selectedCfop && difference?.[0]==='destination');
      if (difference?.[0] === 'recipientProfile' || difference?.[0] === 'consumerFinal') {
        return { valid: false, errors: [issue(
          'AV-FISCAL-RULES-NO-MATCH', 'operationNature',
          `A matriz fiscal publicada da empresa não tem regra revisada para ${context.destination}, destinatário ${context.recipientProfile} e Consumidor final = ${context.consumerFinal}. Confira Natureza da operação. Para revisar a regra, abra Configurações → Empresa e notas → Regras fiscais avançadas.`,
        )] };
      }
      const message=natureDestinationMismatch?`A natureza da operação selecionada está vinculada à regra ${closest.rule.name||closest.rule.operationNature}, que exige ${closest.rule.destination}. Para o destino ${context.destination}, selecione uma natureza compatível no campo Natureza da operação.`:difference?`${difference[2]} informado: ${context[difference[0]]}. A regra ${closest.rule.name||closest.rule.operationNature} exige ${closest.rule[difference[0]]}. Corrija esse campo ou selecione uma natureza compatível.`:'A natureza selecionada não possui regra fiscal revisada. Revise e publique a regra nos ajustes fiscais antes de emitir.';
      return { valid:false,errors:[issue('AV-FISCAL-RULES-NO-MATCH',natureDestinationMismatch?'operationNature':difference?.[1]||'operationNature',message)] };
    }
    if (resolution?.rule?.requiresStateRegistration && context.recipientProfile === 'Contribuinte isento') {
      return { valid: false, errors: [issue('AV-FISCAL-RULES-STATE-REGISTRATION', 'operationNature',
        'A regra fiscal publicada exige número de inscrição estadual para um destinatário isento. Escolha uma natureza compatível ou ajuste a regra fiscal da empresa.')] };
    }
    const customerStateRegistration = clean(customer.stateRegistration, 40);
    if (resolution?.rule?.requiresStateRegistration && (!customerStateRegistration || customerStateRegistration.toLocaleLowerCase('pt-BR') === 'isento')) {
      return { valid: false, errors: [issue('AV-FISCAL-RULES-STATE-REGISTRATION', 'customer', 'A regra fiscal publicada selecionada exige inscrição estadual. Confira a IE se o destinatário for contribuinte ou use uma regra compatível com o perfil fiscal dele.')] };
    }
    const itemEntries = [];
    const errors = [];
    const applyRule = selectedCfop
      ? {...resolution?.rule,cfopOverride:selectedCfop.code,noteCfopSelected:true,fixedNoteCfop:giftRemittance||manual}
      : resolution.rule;
    for (const item of Array.isArray(items) ? items : []) {
      const { applied, missing } = itemRule(item, applyRule, issuer, context.destination, fiscalForm?.direction, date);
      if (missing.length) errors.push(issue('AV-FISCAL-RULES-ITEM', 'items', `${clean(item.name, 100) || 'Item'}: revise ${missing.join(', ')} antes da emissão. NCM e unidade tributável ficam no produto; CFOP e tributos seguem os padrões da empresa e as exceções salvas no produto.`));
      const key = UUID.test(clean(item.productId)) ? clean(item.productId) : clean(item.sku, 80);
      if (key) itemEntries.push([key, applied]);
    }
    if (!itemEntries.length) errors.push(issue('AV-FISCAL-RULES-ITEMS', 'items', 'A NF-e precisa possuir ao menos um produto fiscalmente classificado.'));
    if (errors.length) return { valid: false, errors };
    return {
      valid: true,
      ruleId: manual ? 'nfe-cfop-manual' : clean(resolution.rule.id, 100),
      ruleVersion: manual
        ? `manual:${digest({cfop:selectedCfop.code, table:CFOP_SOURCE.sha256}).slice(0,24)}`
        : `${configuration.version}:${clean(configuration.matrixVersion, 30)}:${clean(configuration.contentDigest, 12)}`,
      operationNature: manual ? clean(operationNature, 60) : giftRemittance ? GIFT_REMITTANCE_NATURE : selectedCfop?cfopNature(selectedCfop):clean(resolution.rule.operationNature, 60),
      presence: context.presence,
      matrixReviewConfirmed: !manual,
      ...(manual ? {manualCfopValidated:true} : {}),
      taxReviewConfirmed: configuration?.taxReviewConfirmed === true,
      taxReformReviewConfirmed: configuration?.taxReformReviewConfirmed === true,
      items: Object.fromEntries(itemEntries),
    };
  };
}
