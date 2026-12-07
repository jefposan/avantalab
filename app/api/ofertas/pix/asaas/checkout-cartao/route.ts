import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { conectarBancoPixAsaasSandbox } from '@/app/modules/ofertas/pix-asaas-sandbox';
import { carregarRecebedorPixAsaasSandbox } from '@/app/modules/ofertas/recebedor-pix-asaas';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const headers = { 'Cache-Control': 'no-store' };

function respostaCheckout(id: string) {
  const url = new URL('https://sandbox.asaas.com/checkoutSession/show');
  url.searchParams.set('id', id);
  return Response.json({ url: url.toString(), ambiente: 'sandbox' }, { headers });
}

export async function POST(request: Request) {
  const {
    SALDAO_ASAAS_SANDBOX_CARTAO_PEDIDO: pedido, SALDAO_ASAAS_SANDBOX_PRODUTO: produto,
    SALDAO_ASAAS_SANDBOX_ESTOQUE: estoque, SALDAO_ASAAS_SANDBOX_ATOR: ator,
    SALDAO_ASAAS_SANDBOX_CHECKOUT_TOKEN: token,
  } = process.env;
  if (!token || token.length < 32 || !pedido || !produto || !estoque || !ator ||
      ![pedido, produto, estoque, ator].every(id => uuid.test(id))) return new Response(null, { status: 404, headers });
  if (!tokenWebhookAsaasValido(request.headers.get('authorization'), ['Bearer ' + token])) {
    return new Response(null, { status: 401, headers });
  }
  const db = conectarBancoPixAsaasSandbox(
    process.env.SALDAO_ASAAS_SANDBOX_DB_URL, process.env.SALDAO_ASAAS_SANDBOX_DB_KEY,
  );
  if (!db) return new Response(null, { status: 404, headers });

  try {
    const conta = await carregarRecebedorPixAsaasSandbox(db);
    if (!conta || await conta.asaas.validarContaRecebedora(conta.carteira) !== 'validada') {
      return new Response(null, { status: 503, headers });
    }
    const anterior = await db.from('ofertas_checkout_cartao_asaas').select('checkout_id').eq('pedido_id', pedido).maybeSingle();
    if (anterior.error) throw anterior.error;
    if (anterior.data) return respostaCheckout(anterior.data.checkout_id);

    const reserva = await db.rpc('ofertas_reservar_pix_sandbox', {
      p_pedido: pedido, p_empresa: OFFERS_COMPANY, p_produto: produto, p_estoque: estoque,
      p_ator: ator, p_cliente: 'checkout_cartao', p_valor: 1000,
    });
    if (reserva.error) throw reserva.error;
    if (reserva.data !== true) return Response.json({ status: 'aguardando_checkout' }, { status: 202, headers });

    const retorno = 'https://avantalab.com.br/ofertas/saldao-aline';
    const checkout = await conta.asaas.criarCheckoutCartao({
      referencia: pedido, nome: 'Saldão Aline - Cartão teste', valorCentavos: 1000,
      callback: { successUrl: retorno, cancelUrl: retorno, expiredUrl: retorno },
    });
    if (!checkout.ok || !checkout.data?.id || !uuid.test(checkout.data.id)) {
      return new Response(null, { status: 503, headers });
    }
    const vinculo = await db.from('ofertas_checkout_cartao_asaas').insert({
      pedido_id: pedido, checkout_id: checkout.data.id,
    });
    if (vinculo.error) throw vinculo.error;
    return respostaCheckout(checkout.data.id);
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
