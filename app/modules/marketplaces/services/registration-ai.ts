import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { validEan, safeText } from './catalog-publication';
import { MarketplaceError } from './management-access';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from './secret-vault';
import { researchQualityFacts, type QualityResearchUsage } from './quality-web-research';
import { object, type ContentAttribute } from '../listing-content';

const fields = Object.entries({ NAME: 'Nome do produto', BRAND: 'Marca', MODEL: 'Modelo', VOLTAGE: 'Voltagem', TOTAL_CAPACITY: 'Capacidade', POWER: 'Potência' });
const wanted: ContentAttribute[] = fields.map(([id, name]) => ({
  id, name, type: 'string', value: '', valueId: null, editable: true, reason: '', required: false,
  maxLength: 220, options: [], units: [],
}));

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
  const { data, error } = await db.rpc('marketplace_registration_ai_claim', { p_company: company, p_ean: ean });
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
  const facts = fields.flatMap(([id, name]) => {
    const candidates = discovered.filter(fact => fact.field === id);
    if (new Set(candidates.map(fact => fact.value.trim().toLocaleLowerCase('pt-BR'))).size !== 1) return [];
    return [{ ...candidates[0], value: safeText(candidates[0].value, 220), name }];
  });
  const result = { ean, facts, usage, cached: false };
  if (facts.length) {
    const { error: saveError } = await db.from('marketplace_registration_ai').update({ result }).eq('empresa_id', company).eq('ean', ean).eq('job_id', claim.jobId);
    if (saveError) throw new MarketplaceError(503, 'ai_cache', 'Não foi possível confirmar a pesquisa concluída.');
  }
  return result;
}
