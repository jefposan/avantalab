import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { prepareMercadoLivreListingCopy } from '@/app/modules/marketplaces/services/mercadolivre-publication';
import { getLocalProduct, productCommand } from '@/app/modules/marketplaces/services/local-products';
import { productFromPreparation } from '@/app/modules/marketplaces/services/local-product-model';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { db, empresaId, usuario } = await authorizeMarketplace(request, body.empresaId, 'manage');
    const source = await loadConnection(db, empresaId, body.sourceConnectionId);
    const target = await loadConnection(db, empresaId, body.targetConnectionId);
    const link = await db.from('marketplace_product_links').select('product_id')
      .eq('empresa_id', empresaId).eq('provider', 'mercado_livre').eq('connection_id', source.id)
      .eq('provider_listing_id', String(body.listingId || '')).maybeSingle();
    if (link.error) throw new MarketplaceError(503, 'products_database', 'Não foi possível conferir o cadastro vinculado.');
    if (!link.data) throw new MarketplaceError(409, 'product_link_required', 'Importe ou vincule o anúncio em Produtos cadastrados antes de anunciar em outras contas.');
    const local = await getLocalProduct(db, empresaId, link.data.product_id);
    const response = await prepareMercadoLivreListingCopy(db, source, target, body.listingId, {allowSameAccount:body.multiAccount===true});
    if (response.result.product) await productCommand(db, empresaId, usuario.id, 'enrich', { ...productFromPreparation(response.form, response.result.product), product_id: local.id, revision: local.revision,
      catalog_product_id: ['profile_catalog', 'marketplace_listing', 'local_product'].includes(response.result.product.source || '') ? '' : response.result.product.id }, crypto.randomUUID());
    response.result.localProductId = local.id; response.result.referencePriceCents=local.price_cents; response.form.localProductId = local.id; response.form.ean=local.ean||''; response.result.ean=local.ean||'';
    if (local.stock_quantity == null) response.result.warnings = [...(response.result.warnings || []), 'Confirme o estoque físico em Produtos e estoque antes de publicar. O saldo do anúncio original não foi somado.'];
    else response.form.stock = local.stock_quantity;
    return NextResponse.json(response, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
