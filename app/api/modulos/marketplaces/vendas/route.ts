import { buscarVendaDoPedidoVitrine, vendasComPedidoVitrine } from '@/app/modules/marketplaces/services/pedidos-vitrine';
import { NextResponse } from 'next/server';
import { authorizeMarketplace, managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { listSales, markSalesSeen, processSaleNotifications } from '@/app/modules/marketplaces/services/mercadolivre-sales';
import { loadSalesProvider } from '@/app/modules/marketplaces/services/sales-provider';
import { syncMagaluSales } from '@/app/modules/marketplaces/services/magalu-sales';
import { salesAccountAvailable } from '@/app/modules/marketplaces/magalu-sales-model';
import {listDirectSales,directSaleAsMarketplace} from '@/app/modules/marketplaces/services/direct-sales';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const { db, empresaId } = await authorizeMarketplace(request, params.get('empresaId'));
    const codigoPedido = params.get('pedidoVitrine');
    if (codigoPedido !== null) {
      const venda = await buscarVendaDoPedidoVitrine(db, empresaId, codigoPedido);
      return NextResponse.json({ sale: venda ? directSaleAsMarketplace(venda) : null }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    const allAccounts = params.get('scope') === 'all';
    const localOnly = params.get('localOnly') === '1';
    const resumoInicial = localOnly && params.get('hero') === '1';
    const vendasDiretasEmCurso = allAccounts
      ? listDirectSales(db, empresaId).then(async data => {
          const sales = await vendasComPedidoVitrine(db, empresaId, data);
          return { sales: sales.map(directSaleAsMarketplace), failure: null };
        }).catch(error => ({ sales: [], failure: { error } }))
      : Promise.resolve({ sales: [] as Awaited<ReturnType<typeof listSales>>, failure: null });
    const vendasDiretas = async (warnings: string[]) => {
      const result = await vendasDiretasEmCurso;
      if (!result.failure) return result.sales;
      const { error } = result.failure;
      if (!(error instanceof MarketplaceError) || error.code !== 'direct_sales_migration') throw error;
      warnings.push('Vendas diretas indisponíveis até atualizar o banco. As vendas online foram mantidas.');
      return result.sales;
    };
    const ids: string[] = [];
    const magaluIds: string[] = [];
    const warnings: string[] = [];
    let magaluPending = 0;
    if (allAccounts) {
      const { data, error } = await db.from('marketplace_connections').select('id,provider,status,last_error_code').eq('empresa_id', empresaId).in('provider', ['mercado_livre', 'magalu']).in('status', ['connected', 'attention']);
      if (error) throw new MarketplaceError(503, 'database', 'Não foi possível consultar as contas de vendas.');
      for (const row of data || []) if (salesAccountAvailable(row)) { ids.push(row.id); if (row.provider === 'magalu') magaluIds.push(row.id); }
    } else {
      const selected = await loadSalesProvider(db, empresaId, params.get('connectionId'));
      ids.push(selected.connection.id); if (selected.provider === 'magalu') magaluIds.push(selected.connection.id);
    }
    if (!ids.length) return NextResponse.json({ sales: await vendasDiretas(warnings), awaitingUpdates: 0, warnings }, { headers: { 'Cache-Control': 'no-store' } });
    // Abertura rápida: dados já salvos, sem aguardar rede dos marketplaces.
    if (localOnly) {
      const [sales, pending, directSales] = await Promise.all([
        listSales(db, empresaId, ids, { resumoInicial }),
        db.from('marketplace_sale_notifications').select('id', { count: 'exact', head: true })
          .eq('empresa_id', empresaId).in('connection_id', ids).is('processed_at', null),
        vendasDiretas(warnings),
      ]);
      if (pending.error || pending.count == null) throw new MarketplaceError(503, 'database', 'Não foi possível conferir as atualizações pendentes.');
      return NextResponse.json({ sales: [...sales, ...directSales], awaitingUpdates: pending.count, warnings }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const directSales = await vendasDiretas(warnings);
    // Só relê contas que possuem eventos prontos. O total conta pedidos, nunca a fila.
    const { data: queued, error: queueError } = await db.from('marketplace_sale_notifications').select('connection_id').eq('empresa_id', empresaId).is('processed_at', null).lte('next_attempt_at', new Date().toISOString());
    if (queueError) throw new MarketplaceError(503, 'database', 'Não foi possível atualizar os avisos de vendas.');
    const pending = new Set((queued || []).map((row) => row.connection_id));
    const deadline = Date.now() + 45_000;
    await Promise.all(ids.filter((id) => pending.has(id) && !magaluIds.includes(id)).map(async (id) => {
      await processSaleNotifications(db, await loadConnection(db, empresaId, id), 12, deadline);
    }));
    await Promise.all(magaluIds.map(async id => {
      try {
        if (Date.now() > deadline - 30_000) { magaluPending++; warnings.push('As vendas Magalu continuarão na próxima atualização. Os registros salvos foram mantidos.'); return; }
        const account = await loadSalesProvider(db, empresaId, id);
        if (account.provider === 'magalu') magaluPending += (await syncMagaluSales(db, account.connection, deadline)).pending;
      } catch (error) { warnings.push(error instanceof MarketplaceError ? error.message : 'Não foi possível atualizar as vendas Magalu. Os registros salvos foram mantidos.'); }
    }));
    const sales = await listSales(db, empresaId, ids);
    const { count: awaitingUpdates, error: countError } = await db.from('marketplace_sale_notifications').select('id', { count: 'exact', head: true }).eq('empresa_id', empresaId).in('connection_id', ids).is('processed_at', null);
    if (countError) throw new MarketplaceError(503, 'database', 'Não foi possível conferir as atualizações pendentes.');
    return NextResponse.json({ sales: [...sales,...directSales], awaitingUpdates: (awaitingUpdates || 0) + magaluPending, warnings: [...new Set(warnings)] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return managementFailure(error); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { db, empresaId } = await authorizeMarketplace(request, body.empresaId);
    const { connection } = await loadSalesProvider(db, empresaId, body.connectionId);
    if (body.action !== 'mark_seen') throw new MarketplaceError(400, 'invalid_action', 'Ação de venda inválida.');
    await markSalesSeen(db, empresaId, connection.id);
    return NextResponse.json({ ok: true });
  } catch (error) { return managementFailure(error); }
}
