import { bancoCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { processarWebhookFaturaCartao } from '@/app/modules/ofertas/processar-webhook-fatura-cartao';
import { processarConfirmacaoCartaoAsaas } from '@/app/modules/ofertas/confirmar-cartao-asaas';
import { conectarBancoPixAsaasSandbox } from '@/app/modules/ofertas/pix-asaas-sandbox';
import { carregarRecebedorPagamentoAsaas } from '@/app/modules/ofertas/recebedor-pix-asaas';

export async function POST(request: Request) {
  const oficial = process.env.VERCEL_ENV === 'production' && process.env.SALDAO_ASAAS_WEBHOOKS_OFICIAIS === '1';
  const ambiente = oficial ? 'producao' as const : 'sandbox' as const;
  const token = oficial ? process.env.SALDAO_ASAAS_CARTAO_WEBHOOK_TOKEN : process.env.SALDAO_ASAAS_SANDBOX_CARTAO_WEBHOOK_TOKEN;
  if (!token || token.length < 32) return new Response(null, { status: 404 });
  if (!tokenWebhookAsaasValido(request.headers.get('asaas-access-token'), [token])) {
    return new Response(null, { status: 401 });
  }
  const db = oficial ? bancoCheckoutPublicoAsaas() : conectarBancoPixAsaasSandbox(
    process.env.SALDAO_ASAAS_SANDBOX_DB_URL, process.env.SALDAO_ASAAS_SANDBOX_DB_KEY,
  );
  if (!db) return new Response(null, { status: 404 });
  try {
    const conta = await carregarRecebedorPagamentoAsaas(db, ambiente);
    if (!conta) return new Response(null, { status: 503 });
    const evento = await request.clone().json().catch(() => null);
    if (evento?.event === 'PAYMENT_CONFIRMED' || evento?.event === 'PAYMENT_RECEIVED') {
      return await processarWebhookFaturaCartao(evento, db, conta, ambiente);
    }
    return processarConfirmacaoCartaoAsaas(request, {
      token,
      listarPagamentos: conta.asaas.listarPagamentosDoCheckout,
      async localizarPedido(checkoutId, referencia) {
        const vinculo = await db.from('ofertas_checkout_cartao_asaas').select('pedido_id')
          .eq('checkout_id', checkoutId).maybeSingle();
        if (vinculo.error) throw vinculo.error;
        if (!vinculo.data && !oficial) return null;
        const consulta = db.from('ofertas_pix_asaas').select('id,referencia,valor_centavos,carteira_id')
          .eq('empresa_id', OFFERS_COMPANY).eq('ambiente', ambiente);
        const pedido = await (vinculo.data ? consulta.eq('id', vinculo.data.pedido_id)
          : consulta.eq('referencia', referencia).eq('metodo', 'CREDIT_CARD')).maybeSingle();
        if (pedido.error) throw pedido.error;
        if (pedido.data && oficial && pedido.data.carteira_id !== conta.carteira) throw new Error('Carteira divergente');
        if (pedido.data && !vinculo.data) {
          const gravacao = await db.from('ofertas_checkout_cartao_asaas').upsert({
            pedido_id: pedido.data.id, checkout_id: checkoutId,
          }, { onConflict: 'pedido_id', ignoreDuplicates: true });
          if (gravacao.error) throw gravacao.error;
          const salvo = await db.from('ofertas_checkout_cartao_asaas').select('checkout_id')
            .eq('pedido_id', pedido.data.id).single();
          if (salvo.error || salvo.data.checkout_id !== checkoutId) throw new Error('Checkout divergente');
        }
        return pedido.data ? {
          id: pedido.data.id, checkoutId, referencia: pedido.data.referencia, valorCentavos: pedido.data.valor_centavos,
        } : null;
      },
      async cancelarUmaVez({ pedidoId, checkoutId }) {
        const { error } = await db.rpc('ofertas_cancelar_cartao_asaas', { p_pedido: pedidoId, p_checkout: checkoutId });
        if (error) throw error;
      },
      async confirmarUmaVez({ pedidoId, checkoutId, pagamentoId, valorCentavos }) {
        const { error } = await db.rpc('ofertas_confirmar_cartao_asaas', {
          p_pedido: pedidoId, p_checkout: checkoutId, p_pagamento: pagamentoId, p_valor_centavos: valorCentavos,
        });
        if (error) throw error;
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
