import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { uuidIsValid } from '@/app/modules/marketplaces/services/listing-model';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { publishMercadoLivreCatalog, revalidateMercadoLivreOffer } from '@/app/modules/marketplaces/services/mercadolivre-publication';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { db, empresaId, usuario } = await authorizeMarketplace(request, body.empresaId, 'manage');
    if (!uuidIsValid(body.form?.localProductId)) {
      throw new MarketplaceError(400, 'local_product_required', 'Selecione um produto em Produtos cadastrados antes de publicar.');
    }
    const connection = await loadConnection(db, empresaId, body.connectionId);
    const result = body.validationOnly === true
      ? await revalidateMercadoLivreOffer(db, connection, body.form)
      : await publishMercadoLivreCatalog(db, connection, usuario.id, body.requestKey, body.form);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
