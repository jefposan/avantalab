import type { CobrancaAvulsaAsaas } from '../../lib/asaas.ts';

type Checagem = { ok: boolean; data: { data: CobrancaAvulsaAsaas[]; hasMore?: boolean } | null };
type Pedido = { id: string; checkoutId: string; referencia: string; valorCentavos: number; podeEncerrar: boolean };
type Dependencias = {
  listar: (id: string) => Promise<Checagem>;
  cancelar: (id: string) => Promise<{ ok: boolean; data: { id: string; status: string } | null }>;
  confirmarVenda: (id: string) => Promise<void>;
  liberarReserva: () => Promise<void>;
};

export function pagamentoCartaoCorresponde(pagamento: CobrancaAvulsaAsaas, pedido: Pedido) {
  return pagamento.checkoutSession === pedido.checkoutId && /^pay_[a-z0-9_]{1,80}$/i.test(pagamento.id) &&
    pagamento.billingType === 'CREDIT_CARD' && typeof pagamento.value === 'number' &&
    Math.round(pagamento.value * 100) === pedido.valorCentavos;
}

export async function reconciliarCartaoAsaas(pedido: Pedido, deps: Dependencias) {
  const consulta = await deps.listar(pedido.checkoutId);
  if (!consulta.ok || !Array.isArray(consulta.data?.data)) return 'indisponivel';
  const { data, hasMore } = consulta.data;
  if (hasMore || data.length > 1 || data.some(p => !pagamentoCartaoCorresponde(p, pedido))) return 'divergente';
  const [pagamento] = data;
  if (pagamento && !pagamento.deleted && ['CONFIRMED','RECEIVED'].includes(pagamento.status ?? '')) {
    await deps.confirmarVenda(pagamento.id);
    return 'confirmado';
  }
  if (!pedido.podeEncerrar || pagamento) return 'pendente';
  const cancelado = await deps.cancelar(pedido.checkoutId);
  if (!cancelado.ok || cancelado.data?.id !== pedido.checkoutId ||
      !['CANCELED','EXPIRED'].includes(cancelado.data.status)) return 'pendente';

  const apos = await deps.listar(pedido.checkoutId);
  if (!apos.ok || !Array.isArray(apos.data?.data)) return 'indisponivel';
  if (apos.data.hasMore || apos.data.data.length > 1 ||
      apos.data.data.some(p => !pagamentoCartaoCorresponde(p, pedido))) return 'divergente';
  const [final] = apos.data.data;
  if (final && !final.deleted && ['CONFIRMED','RECEIVED'].includes(final.status ?? '')) {
    await deps.confirmarVenda(final.id);
    return 'confirmado';
  }
  if (final) return 'pendente';
  await deps.liberarReserva();
  return 'cancelado';
}
