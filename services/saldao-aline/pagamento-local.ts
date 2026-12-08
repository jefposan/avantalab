import { taxaCartaoSimulada, type TaxaCartao } from '@/app/modules/ofertas/parcelamento-cartao';
import type { emitirFaturaSandbox } from './cartao-sandbox-local';
import type { Offer } from '@/app/modules/ofertas/catalog';

export function pagamentoLocalAtivo(url: URL) {
  return process.env.NODE_ENV === 'development' && process.env.AVANTA_PWA_PAGAMENTO_LOCAL === '1' &&
    ['localhost','127.0.0.1'].includes(url.hostname);
}

export function origemPagamentoLocal(request: Request) {
  const host = request.headers.get('host') ?? '';
  return /^(?:127\.0\.0\.1|localhost)(?::[0-9]{1,5})?$/.test(host) ? 'http://' + host : '';
}

export const ofertaLocal: Offer = {
  id: 'oferta-pagamento-teste', name: 'Air Fryer Amvox 5 L 127 V', description: 'Oferta fictícia para aprovar o visual do pagamento.',
  condition: 'Novo', details: '', voltage: '127 V', image: null, referenceCents: 39999,
  online: { quantity: 1, links: [{ url: 'https://example.invalid/oferta', marketplace: 'Mercado Livre', priceCents: 28000 }] },
  clearance: { quantity: 1, priceCents: 28000 },
};

const memoria = globalThis as typeof globalThis & {
  pagamentosPwaSaldaoLocal?: Map<string, { metodo: 'PIX' | 'CREDIT_CARD'; confirmado: boolean; parcelas?: number; total?: number; emissaoSandbox?: ReturnType<typeof emitirFaturaSandbox> }>;
};
export const pagamentosLocais = memoria.pagamentosPwaSaldaoLocal ??= new Map();
export const pedidoLocalValido = (id: unknown): id is string =>
  typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);

export function taxasCartaoLocal(): { ateSeis: TaxaCartao; ateDez: TaxaCartao } {
  const campos = process.env.SALDAO_TAXAS_CARTAO_SANDBOX?.split(',').map(Number);
  if (campos?.length === 3 && campos.every(campo => Number.isSafeInteger(campo) && campo >= 0)) {
    const [fixaCentavos, ateSeis, ateDez] = campos;
    return { ateSeis: { fixaCentavos, pontosBase: ateSeis }, ateDez: { fixaCentavos, pontosBase: ateDez } };
  }
  return { ateSeis: taxaCartaoSimulada, ateDez: taxaCartaoSimulada };
}
