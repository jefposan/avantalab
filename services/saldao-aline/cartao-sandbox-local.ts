import { readFile } from 'node:fs/promises';
import { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { confirmarFaturaCartaoAsaas } from '@/app/modules/ofertas/confirmar-fatura-cartao-asaas';
import type { calcularParcelamento } from '@/app/modules/ofertas/parcelamento-cartao';

type Plano = NonNullable<ReturnType<typeof calcularParcelamento>>;
type Fatura = { url: string; pagamentoId: string; parcelamentoId?: string; clienteId: string; plano: Plano };

async function conectar() {
  const arquivo = process.env.SALDAO_CARTAO_SANDBOX_CHAVE_ARQUIVO;
  if (process.env.NODE_ENV !== 'development' || !arquivo) return null;
  return criarConexaoPagamentoOfertasAsaas('sandbox', await readFile(arquivo, 'utf8'));
}

export async function emitirFaturaSandbox(id: string, plano: Plano): Promise<Fatura | null> {
  const asaas = await conectar();
  if (!asaas) return null;
  const clienteId = await asaas.obterClienteDoPedido(id, { name: 'Comprador Fictício Sandbox', cpfCnpj: '12345678909' });
  const existente = await asaas.listarPorReferencia(id);
  if (!existente.ok || existente.data?.data.length || existente.data?.hasMore) {
    throw new Error('Já existe uma tentativa de emissão para este pedido.');
  }
  const resposta = await asaas.criarFaturaCartao({
    customer: clienteId, totalCentavos: plano.total, parcelas: plano.quantidade, externalReference: id,
    dueDate: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now()),
  });
  const fatura = resposta.data;
  if (!resposta.ok || !fatura?.invoiceUrl || !fatura.id ||
      (plano.quantidade > 1 && !fatura.installment)) throw new Error('Fatura Sandbox indisponível.');
  const url = new URL(fatura.invoiceUrl);
  if (url.origin !== 'https://sandbox.asaas.com' || !url.pathname.startsWith('/i/')) throw new Error('Endereço Sandbox inválido.');
  return { url: url.href, pagamentoId: fatura.id, parcelamentoId: fatura.installment, clienteId, plano };
}

export async function faturaSandboxConfirmada(id: string, fatura: Fatura) {
  const asaas = await conectar();
  if (!asaas) return false;
  if (fatura.parcelamentoId) {
    const r = await asaas.listarParcelasCartao(fatura.parcelamentoId);
    if (!r.ok || !r.data || r.data.hasMore) return false;
    return confirmarFaturaCartaoAsaas({ ...fatura, id }, r.data.data, async () => {});
  }
  const r = await asaas.consultarCobranca(fatura.pagamentoId);
  return !!(r.ok && r.data && await confirmarFaturaCartaoAsaas({ ...fatura, id }, [r.data], async () => {}));
}
