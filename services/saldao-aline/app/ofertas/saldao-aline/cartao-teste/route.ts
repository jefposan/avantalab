import { offerMoney } from '@/app/modules/ofertas/catalog';
import { origemPagamentoLocal, pagamentoLocalAtivo, pagamentosLocais, pedidoLocalValido, ofertaLocal, confirmarPagamentoLocal } from '../../../../pagamento-local';

const headers = { 'Cache-Control': 'no-store' };
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('pedido');
  if (!pagamentoLocalAtivo(url) || !pedidoLocalValido(id) || pagamentosLocais.get(id)?.metodo !== 'CREDIT_CARD') {
    return new Response(null, { status: 404, headers });
  }
  const pedido = pagamentosLocais.get(id);
  if (pedido?.emissaoSandbox) {
    try {
      const fatura = await pedido.emissaoSandbox;
      if (fatura) return new Response(null, {status: 303, headers: {...headers, Location: fatura.url}});
    } catch {
      return new Response(null, {status: 503, headers});
    }
  }
  const resumo = `${pedido?.parcelas ?? 1}x · Total ${offerMoney(pedido?.total ?? 28000)}`;
  const body = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cartão · Simulação</title><main><h1>Cartão · Simulação</h1><p>' + resumo + '</p><p>No checkout real, os dados do cartão são preenchidos no Asaas. Nenhum cartão é solicitado nesta prévia.</p><form method="post"><button>Simular pagamento aprovado</button></form></main></html>';
  return new Response(body, { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
}

export function POST(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('pedido');
  if (!pagamentoLocalAtivo(url) || request.headers.get('origin') !== origemPagamentoLocal(request) || !pedidoLocalValido(id)) {
    return new Response(null, { status: 404, headers });
  }
  const pedido = pagamentosLocais.get(id);
  if (!pedido || pedido.metodo !== 'CREDIT_CARD') return new Response(null, { status: 404, headers });
  if (pedido.emissaoSandbox) return new Response(null, { status: 405, headers });
  if (!confirmarPagamentoLocal(id)) return new Response('Estoque de teste indisponível.', { status: 409, headers });
  const retorno = new URL('/ofertas/saldao-aline', origemPagamentoLocal(request));
  retorno.searchParams.set('oferta', ofertaLocal.id);
  retorno.searchParams.set('pagamento', id);
  return new Response(null, { status: 303, headers: { ...headers, Location: retorno.href } });
}
