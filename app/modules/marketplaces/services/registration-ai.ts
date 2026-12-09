import 'server-only';
import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { validEan, safeText, type CatalogPreparation } from './catalog-publication';
import { MarketplaceError } from './management-access';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from './secret-vault';
import { researchQualityFacts, type QualityResearchUsage } from './quality-web-research';
import { object, type ContentAttribute } from '../listing-content';
import { loadConnection, type SellerConnection } from './mercadolivre-management';
import { registrationMarketplaceFields, searchPublicationCategories } from './mercadolivre-publication';
import { packageDimensionFields, packageMeasureInBaseUnit } from '../publication-shipping';
import type { QualityFact } from '../quality-ai';

const fields = Object.entries({
  NAME: 'Nome do produto', PICTURES: 'Fotos da ficha do produto', BRAND: 'Marca', MODEL: 'Modelo', COLOR: 'Cor', VOLTAGE: 'Voltagem',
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

const schemaUnavailable = (schema: CatalogPreparation) => schema.blockingIssues?.some(issue =>
  ['category_unavailable','attributes_unavailable','category_not_allowed'].includes(issue.code));

async function registrationCategory(db: SupabaseClient, connection: SellerConnection, categoryId: string, name: string, ean: string) {
  const options = !categoryId && name ? await searchPublicationCategories(db, connection, name, true) : [];
  const proposal = !categoryId ? options[0] : undefined;
  const selected = categoryId || proposal?.id;
  if (!selected) return { options };
  const schema = await registrationMarketplaceFields(db, connection, selected, ean);
  if (schemaUnavailable(schema) || schema.categoryId !== selected) return { options };
  return { options, proposal, schema };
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
  const name = safeText(body.name, 220);
  const filled = new Set((Array.isArray(body.filledFieldIds) ? body.filledFieldIds : [])
    .filter((id): id is string => typeof id === 'string' && /^[A-Z0-9_]{1,100}$/.test(id)));
  if (name) filled.add('NAME');
  if (packageDimensionFields.slice(0, 3).every(([, id]) => filled.has(id))) filled.add('PACKAGE_DIMENSIONS');
  if (filled.has(packageDimensionFields[3][1])) filled.add('PACKAGE_WEIGHT');
  const fingerprint = createHash('sha256').update(JSON.stringify([name, [...filled].sort()])).digest('hex');
  const profile = `ficha-tecnica-5:${categoryId}:${fingerprint}`;
  const { data, error } = await db.rpc('marketplace_registration_ai_claim', { p_company: company, p_ean: ean, p_profile: profile });
  const claim = object(data);
  if (error) throw new MarketplaceError(503, 'ai_budget', 'Não foi possível confirmar a cota da pesquisa.');
  if (claim.status === 'cached') return { ...object(claim.result), cached: true };
  if (claim.status === 'limited') throw new MarketplaceError(429, 'ai_budget', 'O limite diário de consultas com IA foi atingido.');
  if (claim.status !== 'claimed') throw new MarketplaceError(409, 'ai_busy', 'Aguarde antes de repetir a pesquisa deste EAN.');

  const usage = { inputTokens: 0, outputTokens: 0, webCalls: 0 };
  const recordUsage = (metering: QualityResearchUsage | null) => {
    if (!metering) return;
    usage.inputTokens += metering.inputTokens;
    usage.outputTokens += metering.outputTokens;
    usage.webCalls += metering.webCalls;
  };
  let identified: QualityFact[] = [];
  const needsIdentification = !categoryId && !name && Boolean(body.connectionId);
  if (needsIdentification) {
    try {
      identified = await researchQualityFacts(apiKey, { ean, name: '', requireExactEan: true },
        [attribute(['NAME','Nome do produto'])], recordUsage, { webCalls: 1, timeoutMs: 18000 });
    } catch { /* Continua a ficha técnica pelo EAN quando a identificação inicial não retorna. */ }
  }
  const identityFact = identified.find(fact => fact.field === 'NAME' && safeText(fact.value, 220));
  const productName = name || safeText(identityFact?.value, 220);
  let category: Awaited<ReturnType<typeof registrationCategory>> | undefined;
  if (body.connectionId && (categoryId || productName)) {
    try {
      const connection = await loadConnection(db, company, body.connectionId);
      category = await registrationCategory(db, connection, categoryId, productName, ean);
    } catch { /* Pesquisa os dados gerais se o catálogo de categorias não responder. */ }
  }

  const baseFields = fields.map(attribute);
  const schema = category?.schema;
  const categoryFields = [...(schema?.requiredAttributes || []), ...(schema?.optionalAttributes || [])];
  const required = new Set(schema?.requiredAttributes?.map(field => field.id));
  const fixedFields = new Set([...baseFields.map(field => field.id), ...packageDimensionFields.map(([, id]) => id)]);
  const excluded = /(?:^GTIN|^EAN|PACKAGE|WARRANTY|SHIPPING|ITEM_CONDITION|EMPTY_GTIN_REASON|GRADING|PRICE|STOCK|CERTIF|SELLER_SKU)/i;
  const additional = categoryFields.filter(field => !fixedFields.has(field.id) && !excluded.test(field.id));
  const options = new Map(categoryFields.map(field => [field.id, field]));
  const wanted = [...baseFields, ...new Map(additional.map(field => [field.id, attribute([field.id, field.name])])).values()]
    .filter(field => !filled.has(field.id))
    .map(field => {
      const categoryField = options.get(field.id);
      return { ...field, required: required.has(field.id), options: categoryField?.values || [],
        units: categoryField && 'units' in categoryField && Array.isArray(categoryField.units) ? categoryField.units : [] };
    }).sort((first, second) => Number(second.required) - Number(first.required));

  let discovered: QualityFact[] = [];
  try {
    discovered = await researchQualityFacts(apiKey, { ean, name: productName, requireExactEan: true }, wanted, recordUsage,
      needsIdentification ? { webCalls: 3, timeoutMs: 35000 } : undefined);
  } catch {
    if (!category?.proposal && !identified.length) throw new MarketplaceError(503, 'ai_unavailable', 'Não foi possível validar as fontes da pesquisa. Os campos continuam disponíveis para edição.');
  }
  const verifiedFirst = new Set(identified.map(fact => fact.field));
  discovered = [...identified, ...discovered.filter(fact => !verifiedFirst.has(fact.field))];
  if (identityFact) discovered = [identityFact, ...discovered.filter(fact => fact.field !== 'NAME')];
  const normalize = (value: string) => value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, '').replace(/(\d),(?=\d)/g, '$1.');
  const facts = wanted.flatMap(({ id, name, options }) => {
    const candidates = discovered.filter(fact => fact.field === id);
    if (id === 'PICTURES') {
      const gallery = candidates.find(fact => fact.sourceUrl === identityFact?.sourceUrl) || candidates[0];
      return gallery ? [{ ...gallery, name }] : [];
    }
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
  const result = { ean, profile, facts: facts.filter(fact => !filled.has(fact.field)), pendingFields, usage,
    categorySuggestion: category?.proposal, categoryOptions: category?.options, categorySchema: schema,
    categoryFieldIds: additional.map(field => field.id), cached: false };
  if (facts.length || category?.proposal) {
    const { error: saveError } = await db.from('marketplace_registration_ai').update({ result }).eq('empresa_id', company).eq('ean', ean).eq('job_id', claim.jobId);
    if (saveError) throw new MarketplaceError(503, 'ai_cache', 'Não foi possível confirmar a pesquisa concluída.');
  }
  return result;
}
