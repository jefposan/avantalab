import type { SupabaseClient } from '@supabase/supabase-js';
import { OFFERS_COMPANY } from './catalog';
import { criarConexaoPagamentoOfertasAsaas, type AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from '../marketplaces/services/secret-vault';

export async function carregarRecebedorPagamentoAsaas(db: SupabaseClient, ambiente: AmbientePagamentoOfertasAsaas) {
  const { data: conta, error } = await db.from('ofertas_pix_asaas_contas')
    .select('carteira_id,credencial')
    .eq('empresa_id', OFFERS_COMPANY).eq('ambiente', ambiente).maybeSingle();
  if (error) throw error;
  if (!conta) return null;
  const chave = openMarketplaceSecret(conta.credencial as SealedMarketplaceSecret);
  return { chave, carteira: String(conta.carteira_id), asaas: criarConexaoPagamentoOfertasAsaas(ambiente, chave) };
}

export function carregarRecebedorPixAsaasSandbox(db: SupabaseClient) {
  return carregarRecebedorPagamentoAsaas(db, 'sandbox');
}
