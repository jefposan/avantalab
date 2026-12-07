import { criarConexaoPagamentoOfertasAsaas, type AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const bancoPiloto = 'https://srpbzccrqfakdjunxljq.supabase.co';

export function conectarBancoPixAsaasSandbox(url: string | undefined, chave: string | undefined) {
  if (process.env.VERCEL_ENV !== 'preview' || url !== bancoPiloto || !chave) return null;
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function dependenciasConciliacaoPixAsaas(db: SupabaseClient, chave: string, ambiente: AmbientePagamentoOfertasAsaas = 'sandbox') {
  const asaas = criarConexaoPagamentoOfertasAsaas(ambiente, chave);
  return {
    consultarCobranca: asaas.consultarCobranca,
    localizarPedido: async (pagamentoId: string) => {
      const { data, error } = await db.from('ofertas_pix_asaas')
        .select('id, clienteId:cliente_id, referencia, valorCentavos:valor_centavos')
        .eq('ambiente', ambiente).eq('pagamento_id', pagamentoId).maybeSingle();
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
