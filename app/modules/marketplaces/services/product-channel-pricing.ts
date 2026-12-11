import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { suggestedPriceCents } from '../price-settings.ts';
import { readPriceSettings } from './price-settings';
import { MarketplaceError } from './management-access';

export type CatalogOnlinePrice = { listing_id: string; account: string; price: number; changed_at: string | null; fee: number | null; freight: number | null };
export type ProductChannelPricing = { onlinePrices: CatalogOnlinePrice[]; clearance_price_cents: number | null; clearance_price_changed_at?: string | null };
type Product = { id: string; price_cents: number | null; clearance_price_cents?: number | null; clearance_price_changed_at?: string | null };

export async function readProductChannelPricing(db: SupabaseClient, companyId: string, products: Product[], deadline: AbortSignal) {
  const onlinePrices = new Map<string, CatalogOnlinePrice[]>();
  if (products.length) {
    const { data: prices, error: priceError } = await db.rpc('marketplace_catalog_online_prices', {
      p_empresa_id: companyId, p_products: products.map(product => product.id),
    }).abortSignal(deadline);
    if (priceError) throw new MarketplaceError(503, 'catalog_prices_unavailable', 'Não foi possível conferir os preços anunciados.');
    for (const price of prices ?? []) {
      if (Number(price.price) <= 0) continue;
      const entries = onlinePrices.get(price.product_id) ?? [];
      entries.push(price);
      onlinePrices.set(price.product_id, entries);
    }
  }
  const fallbackPrices = new Map<string, number>();
  const withoutClearancePrice = products.filter(product => !product.clearance_price_cents);
  if (withoutClearancePrice.length) {
    const [postPrices, settings] = await Promise.all([
      db.rpc('marketplace_catalog_clearance_post_prices', {
        p_empresa_id: companyId, p_products: withoutClearancePrice.map(product => product.id),
      }).abortSignal(deadline),
      readPriceSettings(db, companyId),
    ]);
    if (postPrices.error) throw new MarketplaceError(503, 'catalog_prices_unavailable', 'Não foi possível conferir os preços do Saldão.');
    for (const post of postPrices.data ?? []) fallbackPrices.set(post.product_id, Number(post.price_cents));
    for (const product of withoutClearancePrice) {
      const suggested = suggestedPriceCents(product.price_cents, settings.percentages)?.medium;
      if (!fallbackPrices.has(product.id) && suggested) fallbackPrices.set(product.id, suggested);
    }
  }
  return new Map<string, ProductChannelPricing>(products.map(product => [product.id, {
    onlinePrices: onlinePrices.get(product.id) ?? [],
    clearance_price_cents: product.clearance_price_cents ?? fallbackPrices.get(product.id) ?? null,
    clearance_price_changed_at: product.clearance_price_changed_at,
  }]));
}

export async function readRegisteredProductChannelPricing(db: SupabaseClient, companyId: string, ids: string[], deadline: AbortSignal) {
  if (!ids.length) return new Map<string, ProductChannelPricing>();
  const { data, error } = await db.from('marketplace_products')
    .select('id,price_cents,clearance_price_cents,clearance_price_changed_at')
    .eq('empresa_id',companyId).is('archived_at',null).in('id',ids).abortSignal(deadline);
  if (error) throw new MarketplaceError(503,'catalog_prices_unavailable','Não foi possível consultar os preços por canal.');
  return readProductChannelPricing(db,companyId,data ?? [],deadline);
}
