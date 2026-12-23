import { APP_SALDAO } from '@/app/modules/marketplaces/pedidos-vitrine';
import { buscarVendaDoPedidoVitrine, pedidosVitrinePorVenda } from '@/app/modules/marketplaces/services/pedidos-vitrine';
import { authorizePriceSales } from '@/app/modules/marketplaces/services/price-access';
import { managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { objectValue, uuidIsValid } from '@/app/modules/marketplaces/services/listing-model';
import { readStoredFinancial, sameFinancialRevision } from '@/app/modules/marketplaces/services/sales-financial';
import { publicDirectSale, directSaleAsMarketplace } from '@/app/modules/marketplaces/services/direct-sales';
import type { DirectSale } from '@/app/modules/marketplaces/direct-sales';
import { toCents } from '@/app/modules/marketplaces/sales-financial';

export const runtime = 'nodejs';
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const { db, empresaId } = await authorizePriceSales(request, params.get('empresaId'));
    const codigoPedido = params.get('pedidoVitrine');
    if (codigoPedido !== null) {
      const venda = await buscarVendaDoPedidoVitrine(db, empresaId, codigoPedido);
      if (!venda) throw new MarketplaceError(404, 'storefront_order_not_found', `Pedido do ${APP_SALDAO} não encontrado nesta empresa.`);
      return respostaVendaDireta(venda);
    }
    const saleId = params.get('id');
    if (!uuidIsValid(saleId)) throw new MarketplaceError(400, 'invalid_sale', 'Pedido inválido.');
    const { data: sale, error } = await db.from('marketplace_sales')
      .select('id,connection_id,provider,provider_order_id,status,updated_at,snapshot')
      .eq('empresa_id', empresaId).eq('id', saleId).maybeSingle();
    if (error) throw error;
    if (!sale) {
      const direct = await db.from('marketplace_direct_sales').select('*')
        .eq('empresa_id', empresaId).eq('id', saleId).maybeSingle();
      if (direct.error) throw direct.error;
      if (!direct.data) throw new MarketplaceError(404, 'sale_not_found', 'Pedido não encontrado nesta empresa.');
      const record = publicDirectSale(direct.data);
      const pedidos = await pedidosVitrinePorVenda(db, empresaId, [record.id]);
      return respostaVendaDireta({ ...record, pedidoVitrine: pedidos.get(record.id) });
    }
    const snapshot = objectValue(sale.snapshot);
    const [account, financial] = await Promise.all([
      db.from('marketplace_connections').select('seller_name').eq('empresa_id', empresaId).eq('id', sale.connection_id).maybeSingle(),
      readStoredFinancial(db, empresaId, [sale.id]),
    ]);
    if (account.error) throw account.error;
    const items = Array.isArray(snapshot.items) ? snapshot.items.slice(0, 100).map(raw => {
      const item = objectValue(raw);
      return { title: String(item.title || 'Produto').slice(0, 500), quantity: Number(item.quantity) || 0, unitPrice: toCents(item.unitPrice) };
    }) : [];
    const costs = sameFinancialRevision(financial.get(sale.id), sale.updated_at)?.value;
    return Response.json({
      orderId: sale.provider_order_id, provider: sale.provider, account: account.data?.seller_name || 'Conta indisponível',
      status: sale.status, date: snapshot.soldAt, items, gross: toCents(snapshot.total),
      fees: costs?.fees ?? null, freight: costs?.freight ?? null, net: costs?.net ?? null,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return managementFailure(error); }
}

function respostaVendaDireta(record: DirectSale) {
  const detail = directSaleAsMarketplace(record);
  return Response.json({
    orderId: detail.orderId, provider: record.pedidoVitrine ? 'app_saldao' : 'direct', account: record.warehouseName, status: detail.status,
    date: detail.soldAt, items: [{ title: record.productName, quantity: record.quantity, unitPrice: record.unitPriceCents }],
    gross: record.totalCents, fees: null, freight: null, net: null,
    ...(record.pedidoVitrine ? { pedidoVitrine: record.pedidoVitrine } : {}),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
