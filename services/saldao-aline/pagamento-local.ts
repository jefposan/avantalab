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
  clearance: { quantity: 2, priceCents: 28000 },
};

const memoria = globalThis as typeof globalThis & {
  pagamentosPwaSaldaoLocal?: Map<string, { metodo: 'PIX' | 'CREDIT_CARD'; confirmado: boolean; canal?: 'online' | 'saldao'; parcelas?: number; total?: number; emissaoSandbox?: ReturnType<typeof emitirFaturaSandbox> }>;
};
export const pagamentosLocais = memoria.pagamentosPwaSaldaoLocal ??= new Map<string, { metodo: 'PIX' | 'CREDIT_CARD'; confirmado: boolean; canal?: 'online' | 'saldao'; parcelas?: number; total?: number; emissaoSandbox?: ReturnType<typeof emitirFaturaSandbox> }>();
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

// Estoque e vendas exclusivos do processo local; não há cliente Supabase neste simulador.
const local = globalThis as typeof globalThis & { estoqueSimulacaoPwa?: { online: number; saldao: number; vendas: Array<{ pedido: string; canal: string; quantidade: number; antes: number; depois: number; confirmadoEm: string }> } };
export const estoqueSimulacao = local.estoqueSimulacaoPwa ??= { online: 1, saldao: 2, vendas: [] };
export function confirmarPagamentoLocal(id: string) {
  const pedido = pagamentosLocais.get(id);
  if (!pedido || !pedido.canal || pedido.emissaoSandbox) return false;
  if (pedido.confirmado) return true;
  const antes = estoqueSimulacao[pedido.canal];
  if (antes < 1) return false;
  estoqueSimulacao[pedido.canal] = antes - 1;
  estoqueSimulacao.vendas.push({ pedido: id, canal: pedido.canal, quantidade: 1, antes, depois: antes - 1, confirmadoEm: new Date().toISOString() });
  pedido.confirmado = true;
  return true;
}
export function ofertaComEstoqueLocal(): Offer {
  return { ...ofertaLocal, online: estoqueSimulacao.online > 0 ? { ...ofertaLocal.online!, quantity: estoqueSimulacao.online } : null,
    clearance: estoqueSimulacao.saldao > 0 ? { ...ofertaLocal.clearance!, quantity: estoqueSimulacao.saldao } : null };
}

const fotosGaleriaLocal = ["b17ba596c2850c0c0528f34278e4e6b5f0e295cea03f324fba5540b491c1b011", "27fcda051412c77b4dc134efff7af4523447a04ac8ee97f82f58e574431ab7e8", "813c77e7ed6be9958ef1fa238fa42aba2357eee5b529a8a1179a7317ae6be6b1", "07efdaae6fb5de518b4a93ae4fe972246a3b04b95bb194a756ec5bb1a6dbc54d", "739734ad8496eb00e3494a1a24949591f1c5c64701e5767b9f8c25f044dca2f4", "7cd466a03f96069fc361d38a11ea38b1f617a1beca058c5665d0f99437d647b3", "81cfd889d75d1876ae74af587507740c5cd0e183661781d4ff911abf16aa77a6", "01ba69c773b0a412ba3e4a36c3d935b2d12ec8e9837c421dc0ba82d7b12ab01d"];
export const ofertaGaleriaLocal: Offer = { ...ofertaLocal, id: 'oferta-oster-galeria-teste', name: 'Fritadeira Oven Fryer 12L Oster 3 em 1', description: 'Prévia de galeria com as oito fotos públicas do cadastro. Estoque fictício.',
 image: 'https://qzewxhdkwettnlmkjoqd.supabase.co/storage/v1/object/public/marketplace-product-photos/baa8c115-634a-41d3-9e2a-8666dce11454/de0843f2-ad36-4bd3-a4ec-68672400c5d9/' + fotosGaleriaLocal[0],
 images: fotosGaleriaLocal.map(foto => 'https://qzewxhdkwettnlmkjoqd.supabase.co/storage/v1/object/public/marketplace-product-photos/baa8c115-634a-41d3-9e2a-8666dce11454/de0843f2-ad36-4bd3-a4ec-68672400c5d9/' + foto), online: null, clearance: { quantity: 1, priceCents: null } };
