import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { listingIdIsValid, objectValue } from './listing-model';
import { MarketplaceError } from './management-access';
import { loadConnection, mlRequest } from './mercadolivre-management';

export async function readMercadoLivreModeration(db: SupabaseClient, companyId: string, connectionId: unknown, id: string) {
  if (!listingIdIsValid(id)) throw new MarketplaceError(400, 'invalid_item', 'Identificador de anúncio inválido.');
  if (!process.env.MARKETPLACE_SECRETS_KEY) {
    throw new MarketplaceError(503, 'local_integration_not_configured', 'A consulta ao Mercado Livre não está configurada neste ambiente.');
  }
  const connection = await loadConnection(db, companyId, connectionId);
  const item = objectValue(await mlRequest(db, connection, `/items/${id}`));
  if (item.id !== id || String(item.seller_id) !== connection.seller_reference) {
    throw new MarketplaceError(403, 'seller_mismatch', 'Não foi possível confirmar o anúncio nesta conta.');
  }

  const status = typeof item.status === 'string' ? item.status : '';
  const forbidden = Array.isArray(item.sub_status) && item.sub_status.includes('forbidden');
  if (!['under_review', 'inactive'].includes(status)) return { status, forbidden, reason: '', remedy: '' };

  const query = new URLSearchParams({ related_item_id: id, element_type: 'ITM', language: 'PT', sort: 'date_created_desc', limit: '10' });
  const result = objectValue(await mlRequest(db, connection, `/moderations/infractions/${encodeURIComponent(connection.seller_reference)}?${query}`));
  if (result.infractions !== null && !Array.isArray(result.infractions)) throw new MarketplaceError(503, 'invalid_moderation_response', 'O Mercado Livre não confirmou os dados da análise. Tente novamente.');
  const infraction = (result.infractions ?? []).map(objectValue).find(row => row.element_id === id && row.element_type === 'ITM');
  const message = (value: unknown) => typeof value === 'string' ? value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1600) : '';
  return { status, forbidden, reason: message(infraction?.reason), remedy: message(infraction?.remedy) };
}
