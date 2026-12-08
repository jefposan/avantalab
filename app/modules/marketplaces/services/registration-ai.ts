import 'server-only';
import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { validEan, safeText } from './catalog-publication';
import { MarketplaceError } from './management-access';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from './secret-vault';
import { researchQualityFacts, type QualityResearchUsage } from './quality-web-research';
import { object, type ContentAttribute } from '../listing-content';
import { loadConnection } from './mercadolivre-management';
import { registrationMarketplaceFields } from './mercadolivre-publication';
import { packageDimensionFields, packageMeasureInBaseUnit } from '../publication-shipping';
import type { QualityFact } from '../quality-ai';

const fields = Object.entries({
  NAME: 'Nome do produto', BRAND: 'Marca', MODEL: 'Modelo', COLOR: 'Cor', VOLTAGE: 'Voltagem',
  TOTAL_CAPACITY: 'Capacidade', POWER: 'Potência', FREQUENCY: 'Frequência elétrica',
  HEIGHT: 'Altura do produto sem embalagem', WIDTH: 'Largura do produto sem embalagem',
  LENGTH: 'Comprimento do produto sem embalagem', WEIGHT: 'Peso do produto sem embalagem',
  PACKAGE_DIMENSIONS: 'Medidas da embalagem individual com indicação da ordem dos eixos',
  PACKAGE_WEIGHT: 'Peso da embalagem individual', INCLUDED_ACCESSORIES: 'Acessórios incluídos',
  FUNCTIONS: 'Funções do produto', DESCRIPTION: 'Trecho descritivo da ficha técnica do produto',
});
const attribute = ([id, name]: [string, string]): ContentAttribute => ({
  id, name, type: 'string', value: '', valueId: null, editable: true, reason: '', required: false,
  maxLength: 220, options: [], units: [],
});

function packageFacts(fact: QualityFact): QualityFact[] {
  const evidence = fact.evidence || '';
  if (!/embalagem.*indiv/i.test(evidence) || /master/i.test(evidence)) return [];
  if (fact.field === 'PACKAGE_WEIGHT') {
    const kg = packageMeasureInBaseUnit(fact.value, true);
    return kg ? [{ ...fact, field: packageDimensionFields[3][1], value: `${kg} kg`, name: 'Peso da embalagem' }] : [];
  }
  const order = evidence.match(/\[([LAPC])\s*[x×]\s*([LAPC])\s*[x×]\s*([LAPC])\]/i)?.slice(1).map(axis=>axis.toUpperCase());
  const values = fact.value.match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)$/i);
  if (!order || !values || new Set(order).size !== 3 || !order.includes('A') || !order.includes('L') || !(order.includes('P') || order.includes('C'))) return [];
  const axes = [['A', 'Altura'], ['L', 'Largura'], [order.includes('P') ? 'P' : 'C', 'Comprimento']];
  return axes.flatMap(([axis, name], index) => {
    const cm = packageMeasureInBaseUnit(values[order.indexOf(axis) + 1] + values[4], false);
    return cm ? [{ ...fact, key: `${fact.key}-${axis}`, field: packageDimensionFields[index][1], value: `${cm} cm`, name: `${name} da embalagem` }] : [];
  });
}

export async function researchRegistrationDraft(db: SupabaseClient, company: string, actor: string, body: Record<string, unknown>) {
  const ean = validEan(body.ean);
  let ticket: Record<string, unknown> = {};
  try { ticket = object(JSON.parse(openMarketplaceSecret(body.registrationTicket as SealedMarketplaceSecret))); } catch {}
  if (!ean || ticket.purpose !== 'registration-ai' || ticket.ean !== ean || ticket.company !== company || ticket.actor !== actor ||
      typeof ticket.expiresAt !== 'number' || ticket.expiresAt <= Date.now()) {
    throw new MarketplaceError(409, 'registration_search_required', 'Consulte o EAN novamente antes de preencher com IA.');
  }

  const apiKey = process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_AVA;
  if (!apiKey) throw new MarketplaceError(503, 'ai_configuration', 'A pesquisa com IA ainda não está configurada.');
  const categoryId = safeText(body.categoryId, 30);
  const baseFields = fields.map(attribute);
  const fixedFields = new Set([...baseFields.map(field => field.id), ...packageDimensionFields.map(([, id]) => id)]);
  const excluded = /(?:^GTIN|^EAN|PACKAGE|WARRANTY|SHIPPING|ITEM_CONDITION|PRICE|STOCK|CERTIF|SELLER_SKU)/i;
  let wanted = baseFields;
  let cacheable = !categoryId;
  if (/^MLB[0-9]{1,20}$/.test(categoryId) && body.connectionId) {
    try {
      const connection = await loadConnection(db, company, body.connectionId);
      const schema = await registrationMarketplaceFields(db, connection, categoryId, ean);
      const categoryFields = [...(schema.requiredAttributes || []), ...(schema.optionalAttributes || [])];
      const additional = categoryFields.filter(field => !fixedFields.has(field.id) && !excluded.test(field.id));
      cacheable = !schema.blockingIssues?.some(issue => ['category_unavailable','attributes_unavailable','category_not_allowed'].includes(issue.code));
      const required = new Set(schema.requiredAttributes?.map(field => field.id));
      const fittedFields = baseFields.map(field => {
        const categoryField = categoryFields.find(item => item.id === field.id);
        return { ...field, required: required.has(field.id), options: categoryField?.values || [], units: categoryField && 'units' in categoryField && Array.isArray(categoryField.units) ? categoryField.units : [] };
      });
      wanted = [...fittedFields, ...new Map(additional.map(field => [field.id, {
        ...attribute([field.id, field.name]), required: required.has(field.id), options: field.values, units: 'units' in field && Array.isArray(field.units) ? field.units : [],
      }])).values()];

    } catch { /* A ficha básica ainda pode ser pesquisada se a categoria estiver indisponível. */ }
  }
  const filled = new Set((Array.isArray(body.filledFieldIds) ? body.filledFieldIds : [])
    .filter((id): id is string => typeof id === 'string' && /^[A-Z0-9_]{1,100}$/.test(id)));
  if (safeText(body.name, 220)) filled.add('NAME');
  if (packageDimensionFields.slice(0, 3).every(([, id]) => filled.has(id))) filled.add('PACKAGE_DIMENSIONS');
  if (filled.has(packageDimensionFields[3][1])) filled.add('PACKAGE_WEIGHT');
  wanted = wanted.filter(field => !filled.has(field.id)).sort((first, second) => Number(second.required) - Number(first.required));
  if (!wanted.length) return { ean, facts: [], pendingFields: [], usage: null, cached: false };
  const fingerprint = createHash('sha256').update(JSON.stringify(wanted.map(({id, name, required, options, units}) => ({id, name, required, options, units})))).digest('hex');
  const profile = `ficha-tecnica-3:${categoryId}:${fingerprint}`;
  const { data, error } = await db.rpc('marketplace_registration_ai_claim', { p_company: company, p_ean: ean, p_profile: profile });
  const claim = object(data);
  if (error) throw new MarketplaceError(503, 'ai_budget', 'Não foi possível confirmar a cota da pesquisa.');
  if (claim.status === 'cached') return { ...object(claim.result), cached: true };
  if (claim.status === 'limited') throw new MarketplaceError(429, 'ai_budget', 'O limite diário de consultas com IA foi atingido.');
  if (claim.status !== 'claimed') throw new MarketplaceError(409, 'ai_busy', 'Aguarde antes de repetir a pesquisa deste EAN.');

  let usage: QualityResearchUsage | null = null;
  let discovered;
  try {
    discovered = await researchQualityFacts(apiKey, { ean, name: safeText(body.name, 220), requireExactEan: true }, wanted, metering => { usage = metering; });
  } catch {
    throw new MarketplaceError(503, 'ai_unavailable', 'Não foi possível validar as fontes da pesquisa. Os campos continuam disponíveis para edição.');
  }
  const normalize = (value: string) => value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, '').replace(/(\d),(?=\d)/g, '$1.');
  const facts = wanted.flatMap(({ id, name, options }) => {
    const candidates = discovered.filter(fact => fact.field === id);
    if (new Set(candidates.map(fact => normalize(fact.value))).size !== 1) return [];
    const candidate = candidates[0];
    if (id === 'PACKAGE_DIMENSIONS' || id === 'PACKAGE_WEIGHT') return packageFacts(candidate);
    const option = options.find(item => normalize(item.name) === normalize(candidate.value));
    if (options.length && !option) return [];
    return [{ ...candidate, value: option?.name || safeText(candidate.value, id === 'DESCRIPTION' ? 600 : 220), valueId: option?.id, name }];
  });
  const available = new Set(facts.map(fact => fact.field));
  if (packageDimensionFields.slice(0, 3).every(([, id]) => available.has(id))) available.add('PACKAGE_DIMENSIONS');
  if (available.has(packageDimensionFields[3][1])) available.add('PACKAGE_WEIGHT');
  const pendingFields = wanted.filter(field => !available.has(field.id)).map(field => ({ id: field.id, name: field.name, required: field.required }));
  const result = { ean, profile, facts: facts.filter(fact => !filled.has(fact.field)), pendingFields, usage, cached: false };
  if (facts.length && cacheable) {
    const { error: saveError } = await db.from('marketplace_registration_ai').update({ result }).eq('empresa_id', company).eq('ean', ean).eq('job_id', claim.jobId);
    if (saveError) throw new MarketplaceError(503, 'ai_cache', 'Não foi possível confirmar a pesquisa concluída.');
  }
  return result;
}
