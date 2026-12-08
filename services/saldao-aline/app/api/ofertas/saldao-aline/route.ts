import { GET as catalogoOficial } from '@/app/api/ofertas/saldao-aline/route';
import { checkoutPublicoAsaasAtivo } from '@/app/modules/ofertas/checkout-publico-asaas';
import { taxasCartaoLocal, ofertaLocal, pagamentoLocalAtivo } from '../../../../pagamento-local';
import { responderSaldao } from '../../../../handler.mjs';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  if (pagamentoLocalAtivo(new URL(request.url))) {
    return Response.json({ updatedAt: new Date().toISOString(), offers: [ofertaLocal],
      pixAtivo: true, pagamentoOficial: true, pagamentoTeste: true, taxasCartaoTeste: taxasCartaoLocal() }, { headers: { 'Cache-Control': 'no-store' } });
  }
  return checkoutPublicoAsaasAtivo() ? catalogoOficial(request) : responderSaldao(request);
}
