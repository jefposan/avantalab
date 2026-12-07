import type { CobrancaAvulsaAsaas } from '../../lib/asaas.ts';
import { tokenWebhookAsaasValido } from '../../lib/asaas-webhook-auth.ts';

type Pedido = { id: string; checkoutId: string; referencia: string; valorCentavos: number };
type Dependencias = {
  token: string;
  localizarPedido: (checkoutId: string, referencia: string) => Promise<Pedido | null>;
  listarPagamentos: (checkoutId: string) => Promise<{
    ok: boolean;
    data: { data: CobrancaAvulsaAsaas[]; hasMore?: boolean } | null;
  }>;
  cancelarUmaVez?: (dados: { pedidoId: string; checkoutId: string }) => Promise<void>;
  confirmarUmaVez: (dados: { pedidoId: string; checkoutId: string; pagamentoId: string; valorCentavos: number }) => Promise<void>;
};

const idCheckout = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function processarConfirmacaoCartaoAsaas(request: Request, dependencias: Dependencias) {
  if (!tokenWebhookAsaasValido(request.headers.get('asaas-access-token'), [dependencias.token])) {
    return new Response(null, { status: 401 });
  }
  const evento = await request.json().catch(() => null);
  if (!evento || typeof evento.event !== 'string') return new Response(null, { status: 400 });
  const encerrado = evento.event === 'CHECKOUT_CANCELED' || evento.event === 'CHECKOUT_EXPIRED';
  const criado = evento.event === 'CHECKOUT_CREATED';
  if (evento.event !== 'CHECKOUT_PAID' && !encerrado && !criado) return new Response(null, { status: 200 });
  const checkout = evento.checkout;
  if (typeof checkout?.id !== 'string' || !idCheckout.test(checkout.id) ||
      typeof checkout.externalReference !== 'string') return new Response(null, { status: 400 });

  try {
    const pedido = await dependencias.localizarPedido(checkout.id, checkout.externalReference);
    if (!pedido) return new Response(null, { status: 200 });
    if (pedido.checkoutId !== checkout.id || pedido.referencia !== checkout.externalReference) {
      return new Response(null, { status: 422 });
    }
    if (criado) return new Response(null, { status: 200 });
    const { ok, data } = await dependencias.listarPagamentos(checkout.id);
    if (!ok || !Array.isArray(data?.data)) return new Response(null, { status: 503 });
    if (encerrado) {
      const esperado = evento.event === 'CHECKOUT_CANCELED' ? 'CANCELED' : 'EXPIRED';
      if (!dependencias.cancelarUmaVez || checkout.status !== esperado ||
          data.hasMore || data.data.some(pagamento => pagamento.deleted !== true ||
            !['PENDING', 'OVERDUE'].includes(pagamento.status ?? ''))) return new Response(null, { status: 503 });
      await dependencias.cancelarUmaVez({ pedidoId: pedido.id, checkoutId: checkout.id });
      return new Response(null, { status: 200 });
    }
    if (!data.data.length) return new Response(null, { status: 503 });
    if (data.hasMore || data.data.length !== 1) return new Response(null, { status: 422 });
    const pagamento = data.data[0];
    if (pagamento.checkoutSession !== checkout.id || !/^pay_[a-z0-9_]{1,80}$/i.test(pagamento.id) ||
        pagamento.billingType !== 'CREDIT_CARD' || typeof pagamento.value !== 'number' ||
        Math.round(pagamento.value * 100) !== pedido.valorCentavos) {
      return new Response(null, { status: 422 });
    }
    if (pagamento.deleted || !['CONFIRMED', 'RECEIVED'].includes(pagamento.status ?? '')) {
      return new Response(null, { status: 503 });
    }
    await dependencias.confirmarUmaVez({
      pedidoId: pedido.id, pagamentoId: pagamento.id, checkoutId: checkout.id, valorCentavos: pedido.valorCentavos,
    });
    return new Response(null, { status: 200 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
