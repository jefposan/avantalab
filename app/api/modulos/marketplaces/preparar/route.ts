import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { prepareMercadoLivrePublication, searchPublicationCategories, registrationMarketplaceFields } from '@/app/modules/marketplaces/services/mercadolivre-publication';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { db, empresaId } = await authorizeMarketplace(request, body.empresaId, 'manage');
    const connection = await loadConnection(db, empresaId, body.connectionId);
    if (body.categorySearch !== undefined) {
      const categories = await searchPublicationCategories(db, connection, body.categorySearch);
      return NextResponse.json({ categories }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.registrationCategory !== undefined) {
      const result = await registrationMarketplaceFields(db, connection, body.registrationCategory, body.ean);
      return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const result = await prepareMercadoLivrePublication(db, connection, { ean: body.ean, query: body.query, eanSearchQuery: body.eanSearchQuery, productId: body.productId, categoryId: body.categoryId, copySource: body.copySource, localProductId: body.localProductId });
    return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
