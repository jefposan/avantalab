import { GET as catalogoOficial } from '@/app/modules/ofertas/catalogo-publico';
import { taxasCartaoLocal, ofertaComEstoqueLocal, ofertaGaleriaLocal, pagamentoLocalAtivo } from '../../../../pagamento-local';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  if (pagamentoLocalAtivo(new URL(request.url))) {
    return Response.json({ updatedAt: new Date().toISOString(), offers: [ofertaComEstoqueLocal(), ofertaGaleriaLocal],
      pixAtivo: true, pagamentoOficial: true, pagamentoTeste: true, taxasCartaoTeste: taxasCartaoLocal() }, { headers: { 'Cache-Control': 'no-store' } });
  }
  return catalogoOficial(request);
}
