import { editClearanceFeatured, editClearanceOffer, editClearancePrice } from '@/app/modules/marketplaces/services/clearance-price';
import { NextResponse } from 'next/server';
import { editLocalProductCost, editLocalProductDescription } from '@/app/modules/marketplaces/services/local-products';
import { authorizePriceConsultation, canManagePriceProductCost } from '@/app/modules/marketplaces/services/price-access';
import { managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { consultLocalPrice, editLocalReference } from '@/app/modules/marketplaces/services/local-price-consultation';
import { researchLocalProductPrice } from '@/app/modules/marketplaces/services/local-product-price-research';
import { readPriceCatalog } from '@/app/modules/marketplaces/services/price-catalog';
export const runtime = 'nodejs';
export const maxDuration = 120;
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const { db, empresaId, perfil, pricePermission } = await authorizePriceConsultation(request, url.searchParams.get('empresaId'));
    const result = await readPriceCatalog(db, empresaId, url.searchParams.get('q') || '', Number(url.searchParams.get('page') || 1), url.searchParams.get('sort') || 'alpha', request.signal, url.searchParams.get('warehouseId') || '', url.searchParams.get('availability') ?? undefined, canManagePriceProductCost(perfil, pricePermission));
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
export async function POST(request: Request) {
  try {
    const body = await request.json(), { db, empresaId, usuario, perfil, pricePermission } = await authorizePriceConsultation(request, body.empresaId);
    const result = await consultLocalPrice(db, empresaId, usuario.id, body, canManagePriceProductCost(perfil, pricePermission));
    return NextResponse.json({ result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
export async function PATCH(request: Request) {
  try {
    const body = await request.json(), { db, empresaId, usuario, perfil, pricePermission } = await authorizePriceConsultation(request, body.empresaId);
    const canManageCost = canManagePriceProductCost(perfil, pricePermission);
    if (body.action === 'edit_description') {
      if (!canManagePriceProductCost(perfil)) throw new MarketplaceError(403, 'forbidden', 'Seu perfil não permite editar a descrição do cadastro.');
      const description = await editLocalProductDescription(db, empresaId, body);
      return NextResponse.json({ description }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (!canManageCost) throw new MarketplaceError(403, 'forbidden', 'Seu perfil não permite editar preços.');
    if (body.action === 'edit_clearance_offer') {
      const offer = await editClearanceOffer(db, empresaId, body);
      return NextResponse.json({ offer }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.action === 'edit_clearance_featured') {
      const featured = await editClearanceFeatured(db, empresaId, body);
      return NextResponse.json({ featured }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.action === 'edit_clearance_price') {
      const price = await editClearancePrice(db, empresaId, body);
      return NextResponse.json({ price }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.action === 'edit_cost') {
      const cost = await editLocalProductCost(db, empresaId, body);
      return NextResponse.json({ cost }, { headers: { 'Cache-Control': 'no-store' } });
    }
    let research: {status:string;message:string}|undefined;
    if (body.action === 'research') { research = await researchLocalProductPrice(db, empresaId, usuario.id, body, request.signal); }
    else if (body.action === 'edit') { await editLocalReference(db, empresaId, usuario.id, body); }
    else throw new MarketplaceError(400, 'invalid_action', 'Selecione a atualização do preço.');
    const result = await consultLocalPrice(db, empresaId, usuario.id, { productId: body.productId }, canManageCost);
    return NextResponse.json({ result: result && research ? { ...result, notice: research.message } : result, ...(research ? {research} : {}) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}
