import { conectarBancoPixAsaasSandbox } from '@/app/modules/ofertas/pix-asaas-sandbox';
import { carregarRecebedorPixAsaasSandbox } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  const {
    SALDAO_ASAAS_SANDBOX_CHECKOUT_TOKEN: token,
    SALDAO_ASAAS_SANDBOX_DB_URL: url, SALDAO_ASAAS_SANDBOX_DB_KEY: dbKey,
    SALDAO_ASAAS_SANDBOX_PEDIDO: pedido, SALDAO_ASAAS_SANDBOX_EMPRESA: empresa,
    SALDAO_ASAAS_SANDBOX_PRODUTO: produto, SALDAO_ASAAS_SANDBOX_ESTOQUE: estoque,
    SALDAO_ASAAS_SANDBOX_ATOR: ator, SALDAO_ASAAS_SANDBOX_CLIENTE: cliente,
  } = process.env;

  if (!token || token.length < 32 ||
      !pedido || empresa !== OFFERS_COMPANY || !produto || !estoque || !ator ||
      ![pedido, empresa, produto, estoque, ator].every(id => uuid.test(id)) ||
      !cliente || !/^cus_[a-z0-9_]+$/i.test(cliente)) {
    return new Response(null, { status: 404, headers });
  }
  if (!tokenWebhookAsaasValido(request.headers.get('authorization'), ['Bearer ' + token])) {
    return new Response(null, { status: 401, headers });
  }

  const db = conectarBancoPixAsaasSandbox(url, dbKey);
  if (!db) return new Response(null, { status: 404, headers });
  const valorCentavos = 1000;
  try {
    const conta = await carregarRecebedorPixAsaasSandbox(db);
    if (!conta) return new Response(null, { status: 503, headers });
    const { asaas, carteira } = conta;
    if (await asaas.validarContaRecebedora(carteira) !== 'validada') throw new Error('Carteira indisponível');

    const busca = await asaas.listarPorReferencia(pedido);
    if (!busca.ok || !Array.isArray(busca.data?.data) || busca.data.hasMore || busca.data.data.length > 1) {
      throw new Error('Não foi possível identificar a cobrança');
    }
    const reserva = await db.rpc('ofertas_reservar_pix_sandbox', {
      p_pedido: pedido, p_empresa: empresa, p_produto: produto, p_estoque: estoque,
      p_ator: ator, p_cliente: cliente, p_valor: valorCentavos,
    });
    if (reserva.error) throw reserva.error;

    let cobranca = busca.data.data[0];
    if (!cobranca && reserva.data === true) {
      const dueDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now());
      const nova = await asaas.criarCobranca({ customer: cliente, value: valorCentavos / 100, dueDate, externalReference: pedido });
      if (!nova.ok || !nova.data) throw new Error('Cobrança sem confirmação');
      cobranca = nova.data;
    }
    if (!cobranca) return Response.json({ status: 'aguardando_cobranca' }, { status: 202, headers });
    if (!/^pay_[a-z0-9_]{1,80}$/i.test(cobranca.id) || cobranca.customer !== cliente ||
        cobranca.externalReference !== pedido || cobranca.billingType !== 'PIX' ||
        Math.round(Number(cobranca.value) * 100) !== valorCentavos) throw new Error('Cobrança divergente');

    const vinculo = await db.rpc('ofertas_vincular_pix_asaas', { p_pedido: pedido, p_pagamento: cobranca.id });
    if (vinculo.error) throw vinculo.error;
    // A consulta autenticada também concilia o Pix quando o webhook não chega.
    if (cobranca.status === 'RECEIVED') {
      const confirmacao = await db.rpc('ofertas_confirmar_pix_asaas', {
        p_pedido: pedido, p_pagamento: cobranca.id, p_valor_centavos: valorCentavos,
      });
      if (confirmacao.error) throw confirmacao.error;
      const estado = await db.from('ofertas_pix_asaas')
        .select('confirmado_em,revisao_necessaria_em').eq('id', pedido).single();
      if (estado.error) throw estado.error;
      const status = estado.data.revisao_necessaria_em ? 'em_conferencia' : 'confirmado';
      return Response.json({ pedido, status }, { headers });
    }
    if (cobranca.status !== 'PENDING') return Response.json({ pedido, status: cobranca.status }, { headers });

    const qr = await asaas.obterQrCode(cobranca.id);
    if (!qr.ok || !qr.data?.payload || !qr.data.encodedImage) throw new Error('QR Code indisponível');
    return Response.json({ pedido, status: 'PENDING', ...qr.data }, { headers });
  } catch {
    return Response.json({ mensagem: 'Pix de teste indisponível. Tente novamente com o mesmo pedido.' }, { status: 503, headers });
  }
}
