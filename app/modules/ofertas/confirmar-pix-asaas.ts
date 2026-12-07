import type { CobrancaAvulsaAsaas } from '../../lib/asaas.ts';
import { tokenWebhookAsaasValido } from '../../lib/asaas-webhook-auth.ts';

type PedidoPixAsaas = {
  id: string;
  clienteId: string;
  referencia: string;
  valorCentavos: number;
};

type DadosConciliacao = { pedidoId: string; pagamentoId: string; valorCentavos: number };

type Dependencias = {
  localizarPedido: (pagamentoId: string) => Promise<PedidoPixAsaas | null>;
  consultarCobranca: (pagamentoId: string) => Promise<{ ok: boolean; data: CobrancaAvulsaAsaas | null }>;
  confirmarUmaVez: (dados: DadosConciliacao) => Promise<void>;
  removerPixVencido?: (pagamentoId: string) => Promise<unknown>;
  cancelarUmaVez: (dados: DadosConciliacao) => Promise<void>;
};

export async function processarWebhookPixAsaas(request: Request, dependencias: Dependencias & { token: string }) {
  if (!tokenWebhookAsaasValido(request.headers.get('asaas-access-token'), [dependencias.token])) {
    return new Response(null, { status: 401 });
  }

  const evento = await request.json().catch(() => null);
  if (!evento || typeof evento.event !== 'string') return new Response(null, { status: 400 });
  if (evento.event !== 'PAYMENT_RECEIVED' && evento.event !== 'PAYMENT_DELETED') return new Response(null, { status: 200 });

  const pagamentoId = evento.payment?.id;
  if (typeof pagamentoId !== 'string' || !/^pay_[a-z0-9_]{1,80}$/i.test(pagamentoId)) {
    return new Response(null, { status: 400 });
  }

  const resultado = await conciliarCobrancaPixAsaas(pagamentoId, dependencias);
  if (resultado === 'divergente') return new Response(null, { status: 422 });
  if (resultado === 'aguardando' || resultado === 'indisponivel') return new Response(null, { status: 503 });
  return new Response(null, { status: 200 });
}

export function correspondeAoPedido(cobranca: CobrancaAvulsaAsaas, pedido: PedidoPixAsaas, pagamentoId: string) {
  return cobranca.id === pagamentoId && cobranca.customer === pedido.clienteId &&
    cobranca.externalReference === pedido.referencia && cobranca.billingType === 'PIX' &&
    Number.isFinite(cobranca.value) && Math.round(Number(cobranca.value) * 100) === pedido.valorCentavos;
}

export async function conciliarCobrancaPixAsaas(pagamentoId: string, dependencias: Dependencias) {
  try {
    const pedido = await dependencias.localizarPedido(pagamentoId);
    if (!pedido) return 'ignorado';

    const consulta = await dependencias.consultarCobranca(pagamentoId);
    if (!consulta.ok || !consulta.data) return 'indisponivel';
    if (!correspondeAoPedido(consulta.data, pedido, pagamentoId)) return 'divergente';

    let cobranca = consulta.data;
    if (cobranca.status === 'OVERDUE' && !cobranca.deleted && dependencias.removerPixVencido) {
      await dependencias.removerPixVencido(pagamentoId);
      // Uma confirmação concorrente pode vencer a remoção. Releia o estado.
      const atualizada = await dependencias.consultarCobranca(pagamentoId);
      if (!atualizada.ok || !atualizada.data) return 'indisponivel';
      if (!correspondeAoPedido(atualizada.data, pedido, pagamentoId)) return 'divergente';
      cobranca = atualizada.data;
    }

    const dados = { pedidoId: pedido.id, pagamentoId, valorCentavos: pedido.valorCentavos };
    if (cobranca.status === 'RECEIVED') {
      await dependencias.confirmarUmaVez(dados);
      return 'recebido';
    }
    if (cobranca.deleted === true && (cobranca.status === 'PENDING' || cobranca.status === 'OVERDUE')) {
      await dependencias.cancelarUmaVez(dados);
      return 'removido';
    }
    return 'aguardando';
  } catch {
    return 'indisponivel';
  }
}
