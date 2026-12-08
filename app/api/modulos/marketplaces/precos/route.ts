import { NextResponse } from 'next/server';
import {randomUUID} from 'node:crypto';
import { managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { authorizePriceConsultation, canManagePriceProductCost } from '@/app/modules/marketplaces/services/price-access';
import { readPriceSettings } from '@/app/modules/marketplaces/services/price-settings';
import { registerConsultedProduct } from '@/app/modules/marketplaces/services/price-product-stock';
import { assertSavedPrices } from '@/app/modules/marketplaces/services/price-persistence';
import { confirmConsultationReference } from '@/app/modules/marketplaces/services/confirmed-price-consultation';
import { consultLocalPrice } from '@/app/modules/marketplaces/services/local-price-consultation';
import {researchLocalProductPrice} from '@/app/modules/marketplaces/services/local-product-price-research';
import { resolveMercadoLivreConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { calculatePriceSuggestions, consultMercadoLivrePrice, type PriceConsultationResult } from '@/app/modules/marketplaces/services/mercadolivre-price-consultation';
import type {WebPriceOffer} from '@/app/modules/marketplaces/services/openai-web-price-search';
import type {MarketPriceResearch} from '@/app/modules/marketplaces/market-price-research';
import {priceStockProduct} from '@/app/modules/marketplaces/services/price-product-stock';
import { openMarketplaceSecret, sealMarketplaceSecret, type SealedMarketplaceSecret } from '@/app/modules/marketplaces/services/secret-vault';

export const runtime = 'nodejs';
export const maxDuration = 120;

function cents(value: number) {
  return Math.round(value * 100);
}

type PendingPriceContinuation = {
  version: 1;
  expiresAt: number;
  empresaId: string;
  connectionId?: string;
  historyId?: string;
  ean?: string;
  query?: string;
  productId?: string;
  taskId: string;
};

function readPendingContinuation(value: unknown): PendingPriceContinuation | null {
  if (!value || typeof value !== 'object') return null;
  try {
    const parsed = JSON.parse(openMarketplaceSecret(value as SealedMarketplaceSecret)) as PendingPriceContinuation;
    if (parsed.version !== 1 || !Number.isFinite(parsed.expiresAt) || parsed.expiresAt <= Date.now()
      || typeof parsed.empresaId !== 'string' || (!parsed.connectionId && !parsed.historyId)
      || (parsed.connectionId !== undefined && typeof parsed.connectionId !== 'string')
      || (parsed.historyId !== undefined && typeof parsed.historyId !== 'string')
      || typeof parsed.taskId !== 'string'
      // A continuação protegida pode representar a etapa de produtos legada
      // (UUID puro), a etapa anterior `fase:UUID` ou o envelope atual, que
      // também preserva uma amostra de preços enquanto a ficha é processada.
      || !(/^(?:(?:products|product_info):)?[0-9a-f-]{20,}$/i.test(parsed.taskId)
        || /^v2\.[a-z0-9_-]{20,1200}$/i.test(parsed.taskId))) return null;
    return parsed;
  } catch {
    return null;
  }
}

type HistoryRecord = {
  local_product_id?: string | null;
  id: string;
  ean: string | null;
  input_type: 'ean' | 'text';
  input_value: string;
  provider_product_id: string;
  product_name: string;
  product_description: string | null;
  image_url: string | null;
  market_price_cents: number;
  minimum_price_cents: number;
  medium_price_cents: number;
  ideal_price_cents: number;
  sample_count: number;
  sample_min_cents: number;
  sample_max_cents: number;
  sample_source: NonNullable<PriceConsultationResult['sample']>['source'];
  market_evidence?: MarketPriceResearch | null;
  source_offers: WebPriceOffer[] | null;
  created_at: string;
  last_researched_at: string;
};

function historyToResult(row: HistoryRecord, notice?: string): PriceConsultationResult {
  return {
    status: 'found',
    ean: row.ean,
    query: row.input_type === 'text' ? row.input_value : null,
    product: { id: row.provider_product_id, name: row.product_name, description: row.product_description || '', image: row.image_url, attributes: [] },
    prices: { market: row.market_price_cents / 100, minimum: row.minimum_price_cents / 100, medium: row.medium_price_cents / 100, ideal: row.ideal_price_cents / 100 },
    sample: { count: row.sample_count, minimum: row.sample_min_cents / 100, maximum: row.sample_max_cents / 100, source: row.sample_source, ...(Array.isArray(row.source_offers) && row.source_offers.length ? { offers: row.source_offers } : {}) },
    historyId: row.id,
    localProductId: row.local_product_id || undefined,
    ...(row.market_evidence?{marketResearch:row.market_evidence}:{}),
    consultedAt: row.last_researched_at || row.created_at,
    ...(notice ? { notice } : {}),
  };
}

async function refreshHistoryPrice(db: Awaited<ReturnType<typeof authorizePriceConsultation>>['db'], empresaId: string, historyId: string, actor: string, signal?: AbortSignal, refreshPrice = false) {
  const { data: row, error } = await db.from('marketplace_price_consultations')
    .select('id,local_product_id,ean,input_type,input_value,provider_product_id,product_name,product_description,image_url,market_price_cents,minimum_price_cents,medium_price_cents,ideal_price_cents,sample_count,sample_min_cents,sample_max_cents,sample_source,source_offers,market_evidence,created_at,last_researched_at')
    .eq('id', historyId).eq('empresa_id', empresaId).maybeSingle();
  if (error) throw new MarketplaceError(503, 'history_unavailable', 'Não foi possível consultar o histórico agora.');
  if (!row) throw new MarketplaceError(404, 'history_not_found', 'Esta consulta não está disponível para esta empresa.');
  const stored = row as HistoryRecord;
  // Abrir uma consulta nunca autoriza pesquisa externa, mesmo com cache disponível.
  if (!refreshPrice) return { result: historyToResult(stored), historyId };
  const product=await priceStockProduct(db,empresaId,{historyId});
  const research=await researchLocalProductPrice(db,empresaId,actor,{productId:product.id,revision:product.revision,requestKey:randomUUID()},signal);
  const result=await consultLocalPrice(db,empresaId,actor,{productId:product.id});
  if(!result)throw new MarketplaceError(409,'price_product_changed','O cadastro mudou durante a consulta. Reabra o produto.');
  return {result:{...result,notice:research.message},historyId:result.historyId||historyId};
}

function sealPendingContinuation(value: Omit<PendingPriceContinuation, 'version' | 'expiresAt'>) {
  return sealMarketplaceSecret(JSON.stringify({ ...value, version: 1, expiresAt: Date.now() + 60 * 60_000 } satisfies PendingPriceContinuation));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resumed = readPendingContinuation(body.continuation);
    if (body.continuation && !resumed) throw new MarketplaceError(400, 'invalid_price_continuation', 'A consulta pendente expirou. Faça uma nova consulta.');
    const input = resumed || body;
    const { db, empresaId, usuario, perfil, pricePermission } = await authorizePriceConsultation(request, input.empresaId);
    const canEditPrices = canManagePriceProductCost(perfil, pricePermission);
    if ((body.refreshPrice === true || body.manualPrice != null || (resumed && input.historyId)) && !canEditPrices) {
      throw new MarketplaceError(403, 'forbidden', 'Seu perfil não permite editar preços.');
    }
    if (!resumed && !input.historyId && !input.productId && input.ean) {
      const local = await consultLocalPrice(db, empresaId, usuario.id, { ean: input.ean });
      if(local){
        if(local.prices)return NextResponse.json({result:local},{headers:{'Cache-Control':'no-store'}});
        // O gesto de consultar o EAN também pesquisa quando falta referência.
        // Reusa o cadastro e os limites/revisões da atualização explícita.
        const research=await researchLocalProductPrice(db,empresaId,usuario.id,{productId:local.localProductId,revision:local.localProductRevision,requestKey:randomUUID()},request.signal);
        const current=await consultLocalPrice(db,empresaId,usuario.id,{productId:local.localProductId});
        if(!current)throw new MarketplaceError(409,'price_product_changed','O cadastro mudou durante a pesquisa. Consulte novamente o produto.');
        return NextResponse.json({result:{...current,notice:research.message}},{headers:{'Cache-Control':'no-store'}});
      }
    }
    if (input.historyId) {
      const refreshed = await refreshHistoryPrice(db, empresaId, input.historyId, usuario.id, request.signal, body.refreshPrice === true);
      if (refreshed.result.pendingPriceTaskId) {
        const { pendingPriceTaskId, ...pendingResult } = refreshed.result;
        return NextResponse.json({
          result: pendingResult,
          continuation: sealPendingContinuation({ empresaId, historyId: refreshed.historyId, taskId: pendingPriceTaskId }),
        }, { status: 202, headers: { 'Cache-Control': 'no-store' } });
      }
      return NextResponse.json({ result: refreshed.result }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const rotatePriceAccount = Boolean(input.ean && !input.productId && !resumed);
    const connection = await resolveMercadoLivreConnection(db, empresaId, input.connectionId, rotatePriceAccount);
    let result = await consultMercadoLivrePrice(db, connection, {
      ean: input.ean,
      query: input.query,
      productId: input.productId,
      manualPrice: body.manualPrice,
      pendingPriceTaskId: resumed?.taskId,
    }, (await readPriceSettings(db, empresaId)).percentages, { db, companyId: empresaId, actorId: usuario.id, signal: request.signal });

    // Produto identificado entra no cadastro mesmo enquanto a pesquisa de preços
    // está pendente/sem ofertas. Identificação ambígua não cria produto por suposição.
    if (result.status === 'found' && result.product) result.localProductId = await registerConsultedProduct(db, empresaId, usuario.id, result.product, result.ean, result.prices?.market);
    if (!result.pendingPriceTaskId) result = await confirmConsultationReference(db, empresaId, result, (await readPriceSettings(db, empresaId)).percentages);

    if (result.pendingPriceTaskId) {
      const { pendingPriceTaskId, ...pendingResult } = result;
      return NextResponse.json({
        result: pendingResult,
        continuation: sealPendingContinuation({
          empresaId,
          connectionId: connection.id,
          taskId: pendingPriceTaskId,
          ...(result.ean ? { ean: result.ean } : {}),
          ...(result.query ? { query: result.query } : {}),
          ...(result.product?.id ? { productId: result.product.id } : {}),
        }),
      }, { status: 202, headers: { 'Cache-Control': 'no-store' } });
    }

    if (result.status === 'found' && result.product && result.prices && result.sample) {
      const { data: saved, error } = await db.from('marketplace_price_consultations').insert({
        empresa_id: empresaId,
        connection_id: connection.id,
        created_by: usuario.id,
        input_type: result.ean ? 'ean' : 'text',
        input_value: result.ean || result.query || result.product.name,
        ean: result.ean,
        provider_product_id: result.product.id,
        product_name: result.product.name,
        product_description: result.product.description || null,
        image_url: result.product.image,
        currency: 'BRL',
        market_price_cents: cents(result.prices.market),
        minimum_price_cents: cents(result.prices.minimum),
        medium_price_cents: cents(result.prices.medium),
        ideal_price_cents: cents(result.prices.ideal),
        sample_count: result.sample.count,
        sample_min_cents: cents(result.sample.minimum),
        sample_max_cents: cents(result.sample.maximum),
        sample_source: result.sample.source,
        source_offers: result.sample.offers || [],
        market_evidence: result.marketResearch || null,
        updated_at: new Date().toISOString(),
        last_researched_at: result.consultedAt || new Date().toISOString(),
      }).select('id,created_at,last_researched_at,market_price_cents,minimum_price_cents,medium_price_cents,ideal_price_cents').single();
      if (error || !saved) throw new MarketplaceError(503, 'history_unavailable', 'A consulta foi concluída, mas não foi possível salvar o histórico. Tente novamente.');
      assertSavedPrices(saved, result.prices);
      return NextResponse.json({ result: { ...result, historyId: saved.id, consultedAt: saved.last_researched_at || saved.created_at } }, { headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json({ result, ...(result.status === 'choose' ? { selectionConnectionId: connection.id } : {}) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return managementFailure(error);
  }
}
