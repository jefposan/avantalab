import { lerCredencialIntegracao } from '@/app/lib/cofre-integracoes';
import type { SupabaseClient } from '@supabase/supabase-js';
import { OFFERS_COMPANY } from './catalog';
import { criarConexaoPagamentoOfertasAsaas, type AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from '../marketplaces/services/secret-vault';

export const integracaoRecebedorAsaas = 'asaas-saldao-aline';
export const finalidadeRecebedorAsaas = 'chave-api-pix';

export async function lerRecebedorOficialNoCofre(db: SupabaseClient) {
  return lerCredencialIntegracao(db, {
    empresaId: OFFERS_COMPANY, ambiente: 'producao',
    integracao: integracaoRecebedorAsaas, finalidade: finalidadeRecebedorAsaas,
  });
}

export async function carregarRecebedorPagamentoAsaas(db: SupabaseClient, ambiente: AmbientePagamentoOfertasAsaas) {
  if (ambiente === 'producao') {
    const registro = await lerRecebedorOficialNoCofre(db);
    if (registro?.identificadorPublico) return {
      chave: registro.valor, carteira: registro.identificadorPublico,
      asaas: criarConexaoPagamentoOfertasAsaas(ambiente, registro.valor),
    };
  }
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
