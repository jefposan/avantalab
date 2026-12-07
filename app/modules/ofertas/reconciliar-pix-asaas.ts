import { OFFERS_COMPANY } from './catalog';
import type { AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import type { SupabaseClient } from '@supabase/supabase-js';
import { conciliarCobrancaPixAsaas, correspondeAoPedido } from './confirmar-pix-asaas';
import { dependenciasConciliacaoPixAsaas } from './pix-asaas-sandbox';
import { carregarRecebedorPagamentoAsaas } from './recebedor-pix-asaas';

type Conta = NonNullable<Awaited<ReturnType<typeof carregarRecebedorPagamentoAsaas>>>;
type Registro = {
  id: string;
  referencia: string;
  clienteId: string;
  valorCentavos: number;
  pagamento_id: string | null;
};

export async function reconciliarPedidoPixAsaas(db: SupabaseClient, conta: Conta, registro: Registro, ambiente: AmbientePagamentoOfertasAsaas = 'sandbox') {
  if (ambiente === 'producao' && registro.clienteId === 'cliente_pix_pendente') {
    const liberada = await db.rpc('ofertas_liberar_pix_sem_cliente', {
      p_empresa: OFFERS_COMPANY, p_pedido: registro.id,
    });
    if (liberada.error) return 'indisponivel';
    return liberada.data === true ? 'cancelado' : 'aguardando_vinculo';
  }

  const { asaas, chave } = conta;
  let pagamento = registro.pagamento_id;
  if (!pagamento) {
    const cobrancas = await asaas.listarPorReferencia(registro.referencia);
    if (!cobrancas.ok || !Array.isArray(cobrancas.data?.data)) return 'indisponivel';
    if (cobrancas.data.hasMore || cobrancas.data.data.length > 1) return 'divergente';
    const encontrada = cobrancas.data.data[0];
    if (!encontrada) return 'aguardando_vinculo';
    if (!/^pay_[a-z0-9_]{1,80}$/i.test(encontrada.id) ||
        !correspondeAoPedido(encontrada, registro, encontrada.id)) return 'divergente';

    const vinculo = await db.rpc('ofertas_vincular_pix_asaas', { p_pedido: registro.id, p_pagamento: encontrada.id });
    if (vinculo.error) return 'indisponivel';
    pagamento = encontrada.id;
  }

  return conciliarCobrancaPixAsaas(pagamento, {
    ...dependenciasConciliacaoPixAsaas(db, chave, ambiente),
    removerPixVencido: asaas.removerPixVencido,
  });
}

export async function reconciliarLotePixAsaas(db: SupabaseClient, ambiente: AmbientePagamentoOfertasAsaas) {
  const conta = await carregarRecebedorPagamentoAsaas(db, ambiente);
  if (!conta) throw new Error('Carteira recebedora indisponível');
  const lote = await db.rpc('ofertas_retirar_lote_pix_asaas', {
    p_empresa: OFFERS_COMPANY, p_ambiente: ambiente, p_limite: 10,
  });
  if (lote.error || !Array.isArray(lote.data)) throw new Error('Fila Pix indisponível');
  const resultados = await Promise.allSettled(lote.data.map(row => reconciliarPedidoPixAsaas(db, conta, {
    id: row.id, referencia: row.referencia, clienteId: row.cliente_id,
    valorCentavos: row.valor_centavos, pagamento_id: row.pagamento_id,
  }, ambiente)));
  const falhas = resultados.filter(r => r.status === 'rejected' ||
    r.value === 'indisponivel' || r.value === 'divergente').length;
  return { consultados: resultados.length, falhas };
}
