import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { prepareMercadoLivreCatalog, prepareMercadoLivrePublication, searchPublicationCategories, registrationMarketplaceFields } from '@/app/modules/marketplaces/services/mercadolivre-publication';

import { readPreviousRegistrationDraft } from '@/app/modules/marketplaces/services/registration-ean-draft';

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
    if (body.registrationLookup === true) {
      const result = await prepareMercadoLivreCatalog(db, connection, { ean: body.ean, eanSearchQuery: body.eanSearchQuery, productId: body.productId, includeInactiveForRegistration: true }).catch(async error => {
        if (!['catalog_search_wait', 'provider_403', 'provider_429'].includes(error?.code)) throw error;
        const registrationDraft = await readPreviousRegistrationDraft(db, empresaId, body.ean);
        if (!registrationDraft) throw error;
        return { status: 'not_found' as const, notice: error.message, registrationDraft };
      });
      if ('registrationDraft' in result) return NextResponse.json({ result: { status: result.status, notice: result.notice }, registrationDraft: result.registrationDraft }, { headers: { 'Cache-Control': 'no-store' } });
      const registrationDraft = !result.product && !result.candidates?.length
        ? await readPreviousRegistrationDraft(db, empresaId, body.ean)
        : null;
      return NextResponse.json({ result, registrationDraft }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const result = await prepareMercadoLivrePublication(db, connection, { ean: body.ean, query: body.query, eanSearchQuery: body.eanSearchQuery, productId: body.productId, categoryId: body.categoryId, copySource: body.copySource, localProductId: body.localProductId });
    return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
