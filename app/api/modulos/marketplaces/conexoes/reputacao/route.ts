import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { objectValue } from '@/app/modules/marketplaces/services/listing-model';
import { loadConnection, mlRequest } from '@/app/modules/marketplaces/services/mercadolivre-management';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const { db, empresaId } = await authorizeMarketplace(request, new URL(request.url).searchParams.get('empresaId'));
    const { data, error } = await db.from('marketplace_connections').select('id')
      .eq('empresa_id', empresaId).eq('provider', 'mercado_livre').eq('status', 'connected');
    if (error) throw new MarketplaceError(503, 'database', 'Não foi possível consultar a reputação das contas.');

    const results = await Promise.allSettled((data || []).map(async ({ id }) => {
      const connection = await loadConnection(db, empresaId, id);
      if (!/^\d+$/.test(connection.seller_reference)) throw new Error('Identificação de vendedor inválida.');
      const response = objectValue(await mlRequest(db, connection, `/users/${connection.seller_reference}?attributes=seller_reputation`));
      const reputation = objectValue(response.seller_reputation);
      if (reputation.level_id !== null && typeof reputation.level_id !== 'string') throw new Error('Reputação indisponível.');
      return [id, reputation.level_id] as const;
    }));
    return NextResponse.json({ levels: Object.fromEntries(results.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])) },
      { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return managementFailure(error);
  }
}
