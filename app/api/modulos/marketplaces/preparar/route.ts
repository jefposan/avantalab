import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { prepareMercadoLivreCatalog, prepareMercadoLivrePublication, searchPublicationCategories, registrationMarketplaceFields, browsePublicationCategories } from '@/app/modules/marketplaces/services/mercadolivre-publication';

import { readPreviousRegistrationDraft } from '@/app/modules/marketplaces/services/registration-ean-draft';

import { validEan } from '@/app/modules/marketplaces/services/catalog-publication';
import { sealMarketplaceSecret } from '@/app/modules/marketplaces/services/secret-vault';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { db, empresaId, usuario } = await authorizeMarketplace(request, body.empresaId, 'manage');
    const connection = await loadConnection(db, empresaId, body.connectionId);
    if (body.categoryParent !== undefined) {
      const level = await browsePublicationCategories(db, connection, body.categoryParent);
      return NextResponse.json({ level }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.categorySearch !== undefined) {
      const categories = await searchPublicationCategories(db, connection, body.categorySearch);
      return NextResponse.json({ categories }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.registrationCategory !== undefined) {
      const result = await registrationMarketplaceFields(db, connection, body.registrationCategory, body.ean);
      return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.registrationLookup === true) {
      if (body.registrationName !== undefined) {
        if (typeof body.registrationName !== 'string' || body.registrationName.trim().length < 3) {
          return NextResponse.json({ error: 'Informe pelo menos três caracteres do nome.' }, { status: 400 });
        }
        const result = await prepareMercadoLivreCatalog(db, connection, { query: body.registrationName, productId: body.productId });
        return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
      }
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
      const ean = validEan(body.ean);
      const registrationTicket = ean && result.status === 'not_found' && !result.candidates?.length
        ? sealMarketplaceSecret(JSON.stringify({ purpose: 'registration-ai', ean, company: empresaId, actor: usuario.id, expiresAt: Date.now() + 30 * 60_000 }))
        : undefined;
      return NextResponse.json({ result, registrationDraft, registrationTicket }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const result = await prepareMercadoLivrePublication(db, connection, { ean: body.ean, query: body.query, eanSearchQuery: body.eanSearchQuery, productId: body.productId, categoryId: body.categoryId, copySource: body.copySource, localProductId: body.localProductId });
    return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
