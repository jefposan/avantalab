import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MarketplaceError } from './management-access';
import { clearanceOfferFields, productPostConditionLabel } from '../product-post';
import { objectValue, uuidIsValid } from './listing-model';

export async function readClearancePrice(db: SupabaseClient, companyId: string, productId: string): Promise<number | null | undefined> {
  const { data, error } = await db.from('marketplace_products').select('clearance_price_cents')
    .eq('empresa_id', companyId).eq('id', productId).is('archived_at', null).maybeSingle();
  if (error && !['42703', 'PGRST204'].includes(error.code)) {
    throw new MarketplaceError(503, 'products_database', 'Não foi possível consultar o preço do Saldão.');
  }
  return data?.clearance_price_cents;
}

export async function editClearancePrice(db: SupabaseClient, companyId: string, input: unknown) {
  const { productId, revision, clearancePriceCents } = objectValue(input);
  if (!uuidIsValid(productId) || !Number.isSafeInteger(revision) || Number(revision) < 1 ||
      !Number.isSafeInteger(clearancePriceCents) || Number(clearancePriceCents) < 1 || Number(clearancePriceCents) > 999999999) {
    throw new MarketplaceError(400, 'invalid_clearance_price', 'Informe um preço válido para o Saldão.');
  }
  const { data, error } = await db.from('marketplace_products')
    .update({ clearance_price_cents: clearancePriceCents, revision: Number(revision) + 1, updated_at: new Date().toISOString() })
    .eq('empresa_id', companyId).eq('id', productId).eq('revision', revision).is('archived_at', null)
    .select('revision,clearance_price_cents').maybeSingle();
  if (error) throw new MarketplaceError(503, 'products_database', 'Não foi possível salvar o preço do Saldão.');
  if (!data) throw new MarketplaceError(409, 'product_conflict', 'O cadastro mudou. Reabra o produto antes de editar o preço.');
  return { clearancePriceCents: data.clearance_price_cents, localProductRevision: data.revision };
}

export async function readClearanceFeatured(db: SupabaseClient, companyId: string, productId: string): Promise<boolean | undefined> {
  const { data, error } = await db.from('marketplace_products').select('clearance_featured_at')
    .eq('empresa_id', companyId).eq('id', productId).is('archived_at', null).maybeSingle();
  if (error && !['42703', 'PGRST204'].includes(error.code)) {
    throw new MarketplaceError(503, 'products_database', 'Não foi possível consultar o destaque do Saldão.');
  }
  return error ? undefined : Boolean(data?.clearance_featured_at);
}

export async function editClearanceFeatured(db: SupabaseClient, companyId: string, input: unknown) {
  const { productId, revision, featured } = objectValue(input);
  if (!uuidIsValid(productId) || !Number.isSafeInteger(revision) || Number(revision) < 1 || typeof featured !== 'boolean') {
    throw new MarketplaceError(400, 'invalid_clearance_featured', 'Confira o produto antes de alterar o destaque.');
  }
  const { data, error } = await db.from('marketplace_products')
    .update({ clearance_featured_at: featured ? new Date().toISOString() : null, revision: Number(revision) + 1, updated_at: new Date().toISOString() })
    .eq('empresa_id', companyId).eq('id', productId).eq('revision', revision).is('archived_at', null)
    .select('revision,clearance_featured_at').maybeSingle();
  if (error) throw new MarketplaceError(503, 'products_database', 'Não foi possível salvar o destaque do Saldão.');
  if (!data) throw new MarketplaceError(409, 'product_conflict', 'O cadastro mudou. Reabra o produto antes de editar o destaque.');
  return { clearanceFeatured: Boolean(data.clearance_featured_at), localProductRevision: data.revision };
}

export async function readClearanceOffer(db: SupabaseClient, companyId: string, productId: string) {
  const { data, error } = await db.from('marketplace_products').select('clearance_offer')
    .eq('empresa_id', companyId).eq('id', productId).is('archived_at', null).maybeSingle();
  if (error && !['42703', 'PGRST204'].includes(error.code)) {
    throw new MarketplaceError(503, 'products_database', 'Não foi possível consultar a oferta do Saldão.');
  }
  return data?.clearance_offer ? clearanceOfferFields(data.clearance_offer) : null;
}

export async function editClearanceOffer(db: SupabaseClient, companyId: string, input: unknown) {
  const { productId, revision, offer } = objectValue(input);
  const raw = objectValue(offer);
  const value = clearanceOfferFields(raw);
  if (!uuidIsValid(productId) || !Number.isSafeInteger(revision) || Number(revision) < 1 ||
      typeof raw.condition !== 'string' || (raw.condition !== '' && !productPostConditionLabel(raw.condition)) ||
      typeof raw.description !== 'string' || raw.description.length > 180 ||
      typeof raw.details !== 'string' || raw.details.length > 160) {
    throw new MarketplaceError(400, 'invalid_clearance_offer', 'Confira a condição, a descrição e os detalhes da oferta.');
  }
  const { data, error } = await db.from('marketplace_products')
    .update({ clearance_offer: value, revision: Number(revision) + 1, updated_at: new Date().toISOString() })
    .eq('empresa_id', companyId).eq('id', productId).eq('revision', revision).is('archived_at', null)
    .select('revision,clearance_offer').maybeSingle();
  if (error) throw new MarketplaceError(503, 'products_database', 'Não foi possível salvar a oferta do Saldão.');
  if (!data) throw new MarketplaceError(409, 'product_conflict', 'O cadastro mudou. Reabra o produto antes de editar a oferta.');
  return { clearanceOffer: clearanceOfferFields(data.clearance_offer), clearanceOfferSaved: true, localProductRevision: data.revision };
}
