import { managementFailure, MarketplaceError } from './management-access';
import { uuidIsValid } from './listing-model';
import type { SupabaseClient } from '@supabase/supabase-js';

type Authorize = (request: Request, companyId: unknown) => Promise<{
  db: SupabaseClient; empresaId: string; usuario: { id: string };
}>;

export function listingInactivityHandlers(authorize: Authorize) {
  return {
    GET: async (request: Request) => {
      try {
        const { db, empresaId, usuario } = await authorize(request, new URL(request.url).searchParams.get('empresaId'));
        const { data, error } = await db.rpc('marketplace_listing_inactivity', { p_empresa: empresaId, p_user: usuario.id })
          .abortSignal(AbortSignal.any([request.signal, AbortSignal.timeout(10000)]));
        if (error) throw new MarketplaceError(503, 'inactivity_unavailable', 'Não foi possível consultar os avisos de anúncios sem vendas.');
        return Response.json({ notices: data ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
      } catch (error) { return managementFailure(error); }
    },
    POST: async (request: Request) => {
      try {
        const { empresaId: companyId, listingId } = await request.json();
        const { db, empresaId, usuario } = await authorize(request, companyId);
        if (!uuidIsValid(listingId)) throw new MarketplaceError(400, 'invalid_listing', 'Confira o anúncio antes de adiar o aviso.');
        const { error } = await db.rpc('marketplace_snooze_listing_inactivity', { p_empresa: empresaId, p_user: usuario.id, p_listing: listingId });
        if (error) throw new MarketplaceError(503, 'inactivity_unavailable', 'Não foi possível adiar o aviso.');
        return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
      } catch (error) { return managementFailure(error); }
    },
  };
}
