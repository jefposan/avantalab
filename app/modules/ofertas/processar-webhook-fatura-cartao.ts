import type { SupabaseClient } from '@supabase/supabase-js';
import type { AmbientePagamentoOfertasAsaas, criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { OFFERS_COMPANY } from './catalog';
import { confirmarFaturaCartaoAsaas } from './confirmar-fatura-cartao-asaas';

type Asaas = ReturnType<typeof criarConexaoPagamentoOfertasAsaas>;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function processarWebhookFaturaCartao(
  evento: { event?: unknown; payment?: { billingType?: unknown; externalReference?: unknown; id?: unknown } },
  db: SupabaseClient,
  conta: { asaas: Asaas; carteira: string },
  ambiente: AmbientePagamentoOfertasAsaas,
) {
  const pagamento = evento.payment;
  if ((evento.event !== 'PAYMENT_CONFIRMED' && evento.event !== 'PAYMENT_RECEIVED') ||
      pagamento?.billingType !== 'CREDIT_CARD' || typeof pagamento.externalReference !== 'string' ||
      !uuid.test(pagamento.externalReference) || typeof pagamento.id !== 'string') return new Response(null, { status: 200 });

  const pedido = await db.from('ofertas_pix_asaas').select('id,valor_centavos,carteira_id,cliente_id,confirmado_em')
    .eq('id', pagamento.externalReference).eq('empresa_id', OFFERS_COMPANY)
    .eq('ambiente', ambiente).eq('metodo', 'CREDIT_CARD').maybeSingle();
  if (pedido.error) throw pedido.error;
  if (!pedido.data || pedido.data.confirmado_em) return new Response(null, { status: 200 });
  const { id, valor_centavos: total, carteira_id: carteira, cliente_id: clienteId } = pedido.data;
  if (carteira !== conta.carteira) return new Response(null, { status: 422 });

  const fatura = await db.from('ofertas_fatura_cartao_asaas')
    .select('pagamento_id,parcelamento_id,cliente_id,parcelas').eq('pedido_id', id).maybeSingle();
  if (fatura.error) throw fatura.error;
  if (!fatura.data) return new Response(null, { status: 200 });
  if (fatura.data.cliente_id !== clienteId) return new Response(null, { status: 422 });
  const { parcelas: quantidade, pagamento_id: pagamentoId, parcelamento_id } = fatura.data;
  const parcelamentoId = parcelamento_id ?? undefined;
  const parcela = Math.floor(total / quantidade);
  const plano = { total, quantidade, parcela, ultima: total - parcela * (quantidade - 1), acrescimo: 0 };
  const { asaas } = conta;
  const registros = parcelamentoId ? await asaas.listarParcelasCartao(parcelamentoId) : null;
  const avulsa = parcelamentoId ? null : await asaas.consultarCobranca(pagamentoId);
  const cobrancas = registros?.ok && !registros.data?.hasMore ? registros.data?.data
    : avulsa?.ok && avulsa.data ? [avulsa.data] : null;
  if (!Array.isArray(cobrancas)) return new Response(null, { status: 503 });
  if (!cobrancas.some(cobranca => cobranca.id === pagamento.id)) return new Response(null, { status: 422 });

  const confirmado = await confirmarFaturaCartaoAsaas(
    { id, clienteId, pagamentoId, parcelamentoId, plano }, cobrancas,
    async (pedidoId, primeiraParcela, totalCentavos) => {
      const { error } = await db.rpc('ofertas_confirmar_fatura_cartao_asaas', {
        p_pedido: pedidoId, p_empresa: OFFERS_COMPANY, p_ambiente: ambiente,
        p_carteira: carteira, p_pagamento: primeiraParcela, p_valor: totalCentavos,
      });
      if (error) throw error;
    },
  );
  return new Response(null, { status: confirmado ? 200 : 503 });
}
