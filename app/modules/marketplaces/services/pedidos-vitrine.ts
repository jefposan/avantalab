import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { DirectSale } from '../direct-sales';
import { publicDirectSale } from './direct-sales';
import { MarketplaceError } from './management-access';
import { APP_SALDAO, codigoPedidoVitrine, type PedidoVitrine } from '../pedidos-vitrine';

/** Looks up the buyer-facing reference without loading payer or payment credentials. */
export async function pedidosVitrinePorVenda(db: SupabaseClient, empresaId: string, vendaIds: string[], deadline = Date.now() + 18_000) {
  const pedidos = new Map<string, PedidoVitrine>();
  const ids = [...new Set(vendaIds)];
  for (let offset = 0; offset < ids.length; offset += 100) {
    if (Date.now() >= deadline) throw new MarketplaceError(503, 'sale_origin_timeout', 'A consulta da origem das vendas demorou. Tente novamente.');
    const { data, error } = await db.from('ofertas_pix_asaas').select('id,venda_id,metodo')
      .eq('empresa_id', empresaId).eq('ambiente', 'producao').in('venda_id', ids.slice(offset, offset + 100))
      .order('id').abortSignal(AbortSignal.timeout(Math.max(1, deadline - Date.now())));
    if (error) throw new MarketplaceError(503, 'sale_origin_unavailable', 'Não foi possível conferir a origem das vendas. Tente novamente.');
    for (const row of data ?? []) {
      if (row.metodo !== 'PIX' && row.metodo !== 'CREDIT_CARD') continue;
      if (!pedidos.has(row.venda_id)) pedidos.set(row.venda_id, { codigo: row.id, metodo: row.metodo });
    }
  }
  return pedidos;
}

export async function vendasComPedidoVitrine(db: SupabaseClient, empresaId: string, vendas: DirectSale[]) {
  const pedidos = await pedidosVitrinePorVenda(db, empresaId, vendas.map(venda => venda.id));
  return vendas.map(venda => ({ ...venda, pedidoVitrine: pedidos.get(venda.id) }));
}

export async function buscarVendaDoPedidoVitrine(db: SupabaseClient, empresaId: string, codigo: string) {
  const codigoNormalizado = codigoPedidoVitrine(codigo);
  if (!codigoNormalizado || codigoNormalizado !== codigo.toLowerCase()) {
    throw new MarketplaceError(400, 'invalid_storefront_order', `Informe o número completo do pedido do ${APP_SALDAO}.`);
  }
  const pedido = await db.from('ofertas_pix_asaas').select('venda_id,metodo,revisao_necessaria_em,cancelado_em')
    .eq('empresa_id', empresaId).eq('ambiente', 'producao').eq('id', codigoNormalizado).maybeSingle();
  if (pedido.error) throw pedido.error;
  if (!pedido.data) return null;
  const metodo = pedido.data.metodo;
  if (metodo !== 'PIX' && metodo !== 'CREDIT_CARD') {
    throw new MarketplaceError(503, 'storefront_order_unavailable', 'Não foi possível conferir o pagamento deste pedido.');
  }
  if (!pedido.data.venda_id) {
    const mensagem = pedido.data.revisao_necessaria_em ? 'O pagamento deste pedido está em conferência.'
      : pedido.data.cancelado_em ? 'O pagamento deste pedido foi encerrado.'
      : 'Este pedido ainda aguarda a confirmação do pagamento.';
    throw new MarketplaceError(409, 'storefront_order_without_sale', mensagem);
  }

  const venda = await db.from('marketplace_direct_sales').select('*')
    .eq('empresa_id', empresaId).eq('id', pedido.data.venda_id).maybeSingle();
  if (venda.error) throw venda.error;
  if (!venda.data) throw new MarketplaceError(404, 'sale_not_found', 'A venda vinculada a este pedido não foi encontrada.');
  return { ...publicDirectSale(venda.data), pedidoVitrine: { codigo: codigoNormalizado, metodo } };
}
