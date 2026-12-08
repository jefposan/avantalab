import 'server-only';
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MarketplaceError } from './management-access';

const searches = new Map<string, Promise<unknown>>();
const queueError = () => new MarketplaceError(503, 'catalog_queue_unavailable', 'A fila de pesquisa do Mercado Livre está indisponível. Tente novamente.');

export function parseCatalogRetryAfter(header: string | null, now = Date.now()) {
  if (!header?.trim()) return undefined;
  const seconds = /^\d+$/.test(header.trim()) ? Number(header) : Math.ceil((Date.parse(header) - now) / 1000);
  return Number.isFinite(seconds) ? Math.min(86_400, Math.max(1, seconds)) : undefined;
}

export function catalogSearch(db: SupabaseClient, connectionKey: string, path: string, fetchSearch: () => Promise<unknown>) {
  const key = JSON.stringify([connectionKey, path]);
  const existing = searches.get(key);
  if (existing) return existing;
  const scope = createHash('sha256').update(process.env.MERCADOLIVRE_CLIENT_ID || 'mercado-livre').digest('hex');
  const search = (async () => {
    const queuedUntil = Date.now() + 10_250;
    while (true) {
      const {data: delay, error} = await db.rpc('marketplace_catalog_search_claim', {p_scope: scope});
      if (error || typeof delay !== 'number') throw queueError();
      if (delay === 0) break;
      if (Date.now() + delay > queuedUntil) {
        const seconds = Math.ceil(delay / 1000);
        throw new MarketplaceError(429, 'catalog_search_wait', `Aguarde ${seconds} s para consultar o catálogo do Mercado Livre.`, undefined, undefined, seconds);
      }
      await wait(delay);
    }
    let result: unknown;
    try {
      result = await fetchSearch();
    } catch (error) {
      if (!(error instanceof MarketplaceError) || error.code !== 'provider_429') throw error;
      const {data: seconds, error: failure} = await db.rpc('marketplace_catalog_search_result', {
        p_scope: scope, p_limited: true, p_retry_seconds: error.retryAfterSeconds ?? null,
      });
      if (failure || typeof seconds !== 'number') throw queueError();
      throw new MarketplaceError(429, 'catalog_search_wait', `O Mercado Livre limitou as consultas. Aguarde ${seconds} s.`, undefined, undefined, seconds);
    }
    const {error} = await db.rpc('marketplace_catalog_search_result', {p_scope: scope, p_limited: false, p_retry_seconds: null});
    if (error) throw queueError();
    return result;
  })().finally(() => searches.delete(key));
  searches.set(key, search);
  return search;
}
