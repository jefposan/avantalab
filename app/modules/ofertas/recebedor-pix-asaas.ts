import { lerCredencialIntegracao } from '@/app/lib/cofre-integracoes';
import type { SupabaseClient } from '@supabase/supabase-js';
import { OFFERS_COMPANY } from './catalog';
import { criarConexaoPagamentoOfertasAsaas, type AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import { openMarketplaceSecret, type SealedMarketplaceSecret } from '../marketplaces/services/secret-vault';

export const integracaoRecebedorAsaas = 'asaas-saldao-aline';
export const finalidadeRecebedorAsaas = 'chave-api-emissora';
export const finalidadeRecebedorLegadoAsaas = 'chave-api-pix';

export async function lerRecebedorOficialNoCofre(db: SupabaseClient) {
  const atual = await lerCredencialIntegracao(db, {
    empresaId: OFFERS_COMPANY, ambiente: 'producao',
    integracao: integracaoRecebedorAsaas, finalidade: finalidadeRecebedorAsaas,
  });
  return atual ?? lerCredencialIntegracao(db, { empresaId: OFFERS_COMPANY, ambiente: 'producao',
    integracao: integracaoRecebedorAsaas, finalidade: finalidadeRecebedorLegadoAsaas });
}

export async function carregarRecebedorPagamentoAsaas(db: SupabaseClient, ambiente: AmbientePagamentoOfertasAsaas, carteiraEsperada?: string) {
  if (ambiente === 'producao') {
    const registro = await lerRecebedorOficialNoCofre(db);
    if (registro?.identificadorPublico && (!carteiraEsperada || registro.identificadorPublico === carteiraEsperada)) return {
      chave: registro.valor, carteira: registro.identificadorPublico,
      asaas: criarConexaoPagamentoOfertasAsaas(ambiente, registro.valor),
    };
    if (carteiraEsperada && /^[a-f0-9-]{36}$/i.test(carteiraEsperada)) {
      const anterior = await lerCredencialIntegracao(db, { empresaId: OFFERS_COMPANY, ambiente,
        integracao: integracaoRecebedorAsaas, finalidade: 'carteira-' + carteiraEsperada.toLowerCase() });
      const legado = anterior ?? await lerCredencialIntegracao(db, { empresaId: OFFERS_COMPANY, ambiente,
        integracao: integracaoRecebedorAsaas, finalidade: finalidadeRecebedorLegadoAsaas });
      if (legado?.identificadorPublico === carteiraEsperada) return { chave: legado.valor, carteira: carteiraEsperada,
        asaas: criarConexaoPagamentoOfertasAsaas(ambiente, legado.valor) };
    }
  }
  const { data: conta, error } = await db.from('ofertas_pix_asaas_contas')
    .select('carteira_id,credencial')
    .eq('empresa_id', OFFERS_COMPANY).eq('ambiente', ambiente).maybeSingle();
  if (error) throw error;
  if (!conta || (carteiraEsperada && conta.carteira_id !== carteiraEsperada)) return null;
  const chave = openMarketplaceSecret(conta.credencial as SealedMarketplaceSecret);
  return { chave, carteira: String(conta.carteira_id), asaas: criarConexaoPagamentoOfertasAsaas(ambiente, chave) };
}

export function carregarRecebedorPixAsaasSandbox(db: SupabaseClient) {
  return carregarRecebedorPagamentoAsaas(db, 'sandbox');
}
