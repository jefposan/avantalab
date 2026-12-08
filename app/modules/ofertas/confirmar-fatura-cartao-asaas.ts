import type { CobrancaAvulsaAsaas } from '../../lib/asaas.ts';
import type { calcularParcelamento } from './parcelamento-cartao.ts';

type Plano = NonNullable<ReturnType<typeof calcularParcelamento>>;
type Pedido = {
  id: string;
  pagamentoId: string;
  parcelamentoId?: string;
  clienteId: string;
  plano: Plano;
};

export function parcelasCorrespondemAFatura(
  pedido: Pedido,
  pagamentos: CobrancaAvulsaAsaas[],
) {
  const { plano } = pedido;
  if (pagamentos.length !== plano.quantidade || (plano.quantidade > 1 && !pedido.parcelamentoId)) return false;
  const porParcela = [...pagamentos].sort((a, b) => (a.installmentNumber ?? 1) - (b.installmentNumber ?? 1));
  if (porParcela[0].id !== pedido.pagamentoId || new Set(porParcela.map(p => p.id)).size !== plano.quantidade) return false;
  return porParcela.every((pagamento, indice) => {
    const valor = indice + 1 === plano.quantidade ? plano.ultima : plano.parcela;
    return /^pay_[a-z0-9_]{1,80}$/i.test(pagamento.id) &&
      pagamento.externalReference === pedido.id && pagamento.customer === pedido.clienteId &&
      (pagamento.installment ?? undefined) === pedido.parcelamentoId && (pagamento.installmentNumber ?? 1) === indice + 1 &&
      pagamento.billingType === 'CREDIT_CARD' && !pagamento.deleted &&
      typeof pagamento.value === 'number' && Math.round(pagamento.value * 100) === valor;
  });
}

export async function confirmarFaturaCartaoAsaas(
  pedido: Pedido,
  pagamentos: CobrancaAvulsaAsaas[],
  confirmarUmaVez: (pedidoId: string, pagamentoId: string, totalCentavos: number) => Promise<void>,
) {
  if (!parcelasCorrespondemAFatura(pedido, pagamentos) ||
      pagamentos.some(p => !['CONFIRMED','RECEIVED'].includes(p.status ?? ''))) return false;
  await confirmarUmaVez(pedido.id, pedido.pagamentoId, pedido.plano.total);
  return true;
}
