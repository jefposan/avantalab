import { authorizePriceSales } from '@/app/modules/marketplaces/services/price-access';
import { managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';

export const runtime = 'nodejs';
const table = 'marketplace_price_sale_push_subscriptions';
const headers = { 'Cache-Control': 'private, no-store' };

function endpointOf(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) return '';
    if (url.hostname === 'fcm.googleapis.com' || url.hostname === 'updates.push.services.mozilla.com' || url.hostname.endsWith('.push.apple.com') || url.hostname.endsWith('.notify.windows.com')) return url.href;
  } catch { /* Invalid endpoint. */ }
  return '';
}

async function changeSubscription(request: Request, remove: boolean) {
  try {
    const input = await request.json();
    const { db, empresaId, usuario } = await authorizePriceSales(request, input.empresaId);
    const endpoint = endpointOf(input.endpoint);
    if (!endpoint) throw new MarketplaceError(400, 'push_endpoint', 'A inscrição de notificações é inválida.');
    const subscription = { empresa_id: empresaId, user_id: usuario.id, endpoint };
    if (remove) {
      const { error } = await db.from(table).delete().match(subscription);
      if (error) throw new Error('Não foi possível desativar a inscrição.');
    } else {
      if (typeof input.p256dh !== 'string' || !/^[A-Za-z0-9_-]{87}$/.test(input.p256dh) || typeof input.auth !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(input.auth)) {
        throw new MarketplaceError(400, 'push_keys', 'O navegador não informou chaves de notificação válidas.');
      }
      const { error } = await db.from(table).upsert({ ...subscription, p256dh: input.p256dh, auth: input.auth }, { onConflict: 'endpoint' });
      if (error) throw new Error('Não foi possível ativar a inscrição.');
    }
    return Response.json({ enabled: !remove }, { headers });
  } catch (error) { return managementFailure(error); }
}

export const POST = (request: Request) => changeSubscription(request, false);
export const DELETE = (request: Request) => changeSubscription(request, true);
