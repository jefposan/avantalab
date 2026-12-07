import type { SupabaseClient } from '@supabase/supabase-js';
import { OFFERS_COMPANY, positiveCents, type Offer } from './catalog';

export type CanalCheckoutOferta = 'online' | 'saldao';

export function valorOfertaParaCheckout(oferta: Offer, canal: CanalCheckoutOferta) {
  if (canal === 'saldao') {
    return oferta.clearance && oferta.clearance.quantity > 0 ? positiveCents(oferta.clearance.priceCents) : null;
  }
  if (!oferta.online || oferta.online.quantity < 1) return null;
  const valores = oferta.online.links.map(l => positiveCents(l.priceCents)).filter((v): v is number => v !== null);
  return valores.length ? Math.min(...valores) : null;
}

/** Confere o estoque por depósito. A escrita da reserva confere novamente sob trava. */
export async function cotarCheckoutOferta(db: SupabaseClient, oferta: Offer, canal: CanalCheckoutOferta) {
  const valorCentavos = valorOfertaParaCheckout(oferta, canal);
  if (valorCentavos === null) return null;
  const estoques = await db.from('marketplace_warehouses').select('id')
    .eq('empresa_id', OFFERS_COMPANY).eq('is_online', canal === 'online').is('archived_at', null).order('id');
  if (estoques.error) throw estoques.error;
  const ids = estoques.data.map(estoque => estoque.id);
  if (!ids.length) return null;
  const saldo = await db.from('marketplace_warehouse_balances').select('warehouse_id')
    .eq('empresa_id', OFFERS_COMPANY).eq('product_id', oferta.id).in('warehouse_id', ids)
    .gt('quantity', 0).order('warehouse_id').limit(1).maybeSingle();
  if (saldo.error) throw saldo.error;
  return saldo.data ? { produtoId: oferta.id, estoqueId: String(saldo.data.warehouse_id), valorCentavos } : null;
}
