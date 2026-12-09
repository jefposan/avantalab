import { criarConexaoPagamentoOfertasAsaas, type AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { carregarRecebedorPagamentoAsaas } from './recebedor-pix-asaas';
import { OFFERS_COMPANY } from './catalog';

const bancoPiloto = 'https://srpbzccrqfakdjunxljq.supabase.co';

export function conectarBancoPixAsaasSandbox(url: string | undefined, chave: string | undefined) {
  if (process.env.VERCEL_ENV !== 'preview' || url !== bancoPiloto || !chave) return null;
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function dependenciasConciliacaoPixAsaas(db: SupabaseClient, chave: string, ambiente: AmbientePagamentoOfertasAsaas = 'sandbox') {
  const asaas = criarConexaoPagamentoOfertasAsaas(ambiente, chave);
  return {
    consultarCobranca: async (pagamentoId: string) => {
      if (ambiente !== 'producao') return asaas.consultarCobranca(pagamentoId);
      const pedido = await db.from('ofertas_pix_asaas').select('carteira_id')
        .eq('empresa_id', OFFERS_COMPANY).eq('ambiente', ambiente).eq('metodo', 'PIX').eq('pagamento_id', pagamentoId).maybeSingle();
      if (pedido.error || !pedido.data) return { ok: false, data: null };
      const conta = await carregarRecebedorPagamentoAsaas(db, ambiente, pedido.data.carteira_id);
      return conta ? conta.asaas.consultarCobranca(pagamentoId) : { ok: false, data: null };
    },
    localizarPedido: async (pagamentoId: string) => {
      const consulta = db.from('ofertas_pix_asaas')
        .select('id, clienteId:cliente_id, referencia, valorCentavos:valor_centavos')
        .eq('ambiente', ambiente).eq('pagamento_id', pagamentoId);
      if (ambiente === 'producao') consulta.eq('empresa_id', OFFERS_COMPANY).eq('metodo', 'PIX');
      const { data, error } = await consulta.maybeSingle();
      if (error) throw error;
      return data;
    },
    cancelarUmaVez: async ({ pedidoId, pagamentoId, valorCentavos }: { pedidoId: string; pagamentoId: string; valorCentavos: number }) => {
      const { error } = await db.rpc('ofertas_cancelar_pix_asaas', {
        p_pedido: pedidoId, p_pagamento: pagamentoId, p_valor_centavos: valorCentavos,
      });
      if (error) throw error;
    },
    confirmarUmaVez: async ({ pedidoId, pagamentoId, valorCentavos }: { pedidoId: string; pagamentoId: string; valorCentavos: number }) => {
      const { error } = await db.rpc('ofertas_confirmar_pix_asaas', {
        p_pedido: pedidoId, p_pagamento: pagamentoId, p_valor_centavos: valorCentavos,
      });
      if (error) throw error;
    },
  };
}
