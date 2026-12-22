import { contaCompradorAtiva } from '../../../../conta-comprador-servidor';
import { GET as catalogoOficial } from '@/app/modules/ofertas/catalogo-publico';
import { taxasCartaoLocal, ofertaComEstoqueLocal, ofertaGaleriaLocal, pagamentoLocalAtivo } from '../../../../pagamento-local';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (pagamentoLocalAtivo(new URL(request.url))) {
    return Response.json({ updatedAt: new Date().toISOString(), offers: [ofertaComEstoqueLocal(), ofertaGaleriaLocal],
      pixAtivo: true, pagamentoOficial: true, pagamentoTeste: true, contaComprador: contaCompradorAtiva(), taxasCartaoTeste: taxasCartaoLocal() }, { headers: { 'Cache-Control': 'no-store' } });
  }
  const resposta = await catalogoOficial(request);
  if (!contaCompradorAtiva() || !resposta.ok) return resposta;
  return Response.json({ ...await resposta.json(), contaComprador: true }, { headers: resposta.headers });
}
