import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { calcularParcelamento, type TaxaCartao } from './parcelamento-cartao';

type Asaas = ReturnType<typeof criarConexaoPagamentoOfertasAsaas>;
type Plano = NonNullable<ReturnType<typeof calcularParcelamento>>;

export function urlFaturaCartaoAsaas(endereco: unknown) {
  if (typeof endereco !== 'string') return null;
  try {
    const url = new URL(endereco);
    return ['https://asaas.com', 'https://www.asaas.com'].includes(url.origin) &&
      /^\/i\/[a-z0-9_-]+$/i.test(url.pathname) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export async function lerTaxasFaturaCartaoAsaas(asaas: Asaas) {
  const resultado = await asaas.consultarTaxasCartao();
  const f = resultado.data?.payment?.creditCard;
  if (!resultado.ok || !f || typeof f.operationValue !== 'number' ||
      typeof f.hasValidDiscount !== 'boolean') return null;
  const ateSeis = f.hasValidDiscount ? f.discountUpToSixInstallmentsPercentage : f.upToSixInstallmentsPercentage;
  const ateDez = f.hasValidDiscount ? f.discountUpToTwelveInstallmentsPercentage : f.upToTwelveInstallmentsPercentage;
  const fixaCentavos = Math.round(f.operationValue * 100);
  if (typeof ateSeis !== 'number' || typeof ateDez !== 'number') return null;
  const taxa = (percentual: number): TaxaCartao => ({ pontosBase: Math.round(percentual * 100), fixaCentavos });
  return { ateSeis: taxa(ateSeis), ateDez: taxa(ateDez) };
}

export async function cotarFaturaCartaoAsaas(asaas: Asaas, valor: number, parcelas: number) {
  if (parcelas <= 3) return calcularParcelamento(valor, parcelas);
  const taxas = await lerTaxasFaturaCartaoAsaas(asaas);
  return calcularParcelamento(valor, parcelas, parcelas <= 6 ? taxas?.ateSeis : taxas?.ateDez);
}

export async function emitirFaturaCartaoAsaas(db: SupabaseClient, asaas: Asaas, dados: {
  pedido: string; comprador: { nome: string; cpf: string }; plano: Plano; retorno?: string;
}) {
  const { pedido, comprador, plano } = dados;
  const cliente = await asaas.obterClienteDoPedido(pedido, { name: comprador.nome, cpfCnpj: comprador.cpf });
  const preparo = await db.from('ofertas_pix_asaas').update({
    cliente_id: cliente,
  }).eq('id', pedido).eq('ambiente', 'producao').eq('metodo', 'CREDIT_CARD')
    .eq('cliente_id', 'fatura_cartao_pendente').eq('parcelas_fatura', plano.quantidade).is('cancelado_em', null).select('id').maybeSingle();
  if (preparo.error || !preparo.data) throw new Error('Pedido indisponível para emissão de fatura.');
  const cobranca = await asaas.criarFaturaCartao({
    ...(dados.retorno ? { callback: { successUrl: dados.retorno, autoRedirect: true } } : {}),
    customer: cliente, totalCentavos: plano.total, parcelas: plano.quantidade, externalReference: pedido,
    dueDate: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now()),
  });
  const fatura = cobranca.data;
  const url = urlFaturaCartaoAsaas(fatura?.invoiceUrl);
  if (!cobranca.ok || !url || !fatura || fatura.customer !== cliente ||
      fatura.externalReference !== pedido || fatura.billingType !== 'CREDIT_CARD' ||
      (plano.quantidade > 1 && (!fatura.installment || fatura.installmentNumber !== 1))) return null;
  const { error } = await db.rpc('ofertas_vincular_fatura_cartao_asaas', {
    p_pedido: pedido, p_cliente: cliente, p_pagamento: fatura.id,
    p_parcelamento: fatura.installment ?? null, p_parcelas: plano.quantidade,
  });
  if (error) throw error;
  return url;
}
