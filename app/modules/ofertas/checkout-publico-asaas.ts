import 'server-only';
import { createHmac } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { OFFERS_COMPANY } from './catalog';
import { cotarCheckoutOferta } from './cotacao-checkout';
import { readPublicOffers } from './server';
import { carregarRecebedorPagamentoAsaas } from './recebedor-pix-asaas';
import { cotarFaturaCartaoAsaas, emitirFaturaCartaoAsaas, urlFaturaCartaoAsaas } from './emitir-fatura-cartao-asaas';
import { conferirCheckoutPublico, configuracaoCheckoutPublicoValida } from './checkout-publico-prontidao';
import { correspondeAoPedido } from './confirmar-pix-asaas';

const origem = 'https://avantalab.com.br';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const headers = { 'Cache-Control': 'no-store' };

export function bancoCheckoutPublicoAsaas() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.VERCEL_ENV !== 'production' || !url || !chave ||
      url === 'https://srpbzccrqfakdjunxljq.supabase.co') return null;
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

function documentoValido(doc: string) {
  if (!/^\d{11}$/.test(doc) || /^(\d)\1{10}$/.test(doc)) return false;
  const digito = (comprimento: number) => {
    const soma = Array.from(doc.slice(0, comprimento)).reduce((total, d, i) => total + Number(d) * (comprimento + 1 - i), 0);
    const resto = soma * 10 % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(9) === Number(doc[9]) && digito(10) === Number(doc[10]);
}

function dadosComprador(dados: { nome?: unknown; cpf?: unknown }) {
  const nome = typeof dados.nome === 'string' ? dados.nome.trim().replace(/\s+/g, ' ') : '';
  const cpf = typeof dados.cpf === 'string' ? dados.cpf.replace(/[.\s-]/g, '') : '';
  return nome.length >= 5 && nome.length <= 120 && nome.includes(' ') && documentoValido(cpf) ? { nome, cpf } : null;
}

export function checkoutPublicoAsaasAtivo() {
  return configuracaoCheckoutPublicoValida();
}

export async function iniciarCheckoutPublicoAsaas(request: Request, origemCheckout = origem, testePrivado?: { ator: string }) {
  if (!testePrivado && !checkoutPublicoAsaasAtivo()) return new Response(null, { status: 404, headers });
  if (request.headers.get('origin') !== origemCheckout) return new Response(null, { status: 403, headers });
  const db = bancoCheckoutPublicoAsaas();
  const segredo = process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET;
  const prontidao = testePrivado ? null : await conferirCheckoutPublico(db);
  const ator = testePrivado?.ator ?? prontidao?.ator;
  if (!db || !segredo || segredo.length < 32 || !ator || !uuid.test(ator)) return new Response(null, { status: 503, headers });
  const corpo = await request.text();
  if (corpo.length > 4096) return new Response(null, { status: 413, headers });
  let dados;
  try { dados = JSON.parse(corpo); } catch { return new Response(null, { status: 400, headers }); }
  if (!dados || ![dados.oferta, dados.tentativa].every(id => typeof id === 'string' && uuid.test(id)) ||
      !['online', 'saldao'].includes(dados.canal) || !['PIX','CREDIT_CARD'].includes(dados.metodo)) {
    return new Response(null, { status: 400, headers });
  }
  if (!testePrivado && dados.metodo === 'CREDIT_CARD' && process.env.SALDAO_ASAAS_FATURA_CARTAO === '1' && dados.parcelas === undefined) {
    return Response.json({ mensagem: 'Escolha as parcelas antes de continuar.' }, { status: 422, headers });
  }
  const usaFatura = dados.metodo === 'CREDIT_CARD' && dados.parcelas !== undefined;
  if (usaFatura && (process.env.SALDAO_ASAAS_FATURA_CARTAO !== '1' ||
      !Number.isInteger(dados.parcelas) || dados.parcelas < 1 || dados.parcelas > 10 ||
      !Number.isSafeInteger(dados.totalCentavos))) return new Response(null, { status: 422, headers });
  const comprador = dadosComprador(dados);
  if (!comprador) return Response.json({ mensagem: 'Informe o nome completo e um CPF válido.' }, { status: 422, headers });
  const identificacao = createHmac('sha256', segredo).update(comprador.cpf).digest('hex');
  const pendente = Response.json({ status: 'aguardando_cobranca' }, { status: 202, headers });

  try {
    let conta = prontidao?.conta ?? await carregarRecebedorPagamentoAsaas(db, 'producao');
    if (!conta) return new Response(null, { status: 503, headers });
    let { carteira, asaas } = conta;
    const consulta = await db.from('ofertas_pix_asaas')
      .select('id,valor_centavos,carteira_id,comprador_hash,canal,metodo,pagamento_id,cliente_id,confirmado_em,cancelado_em,revisao_necessaria_em,reserva_id')
      .eq('id', dados.tentativa).eq('empresa_id', OFFERS_COMPANY).eq('ambiente', 'producao').maybeSingle();
    if (consulta.error) throw consulta.error;
    const anterior = consulta.data;
    if (anterior) {
      conta = await carregarRecebedorPagamentoAsaas(db, 'producao', anterior.carteira_id);
      if (!conta) return new Response(null, { status: 503, headers });
      ({ carteira, asaas } = conta);
      const reserva = await db.from('marketplace_stock_reservations').select('product_id')
        .eq('empresa_id', OFFERS_COMPANY).eq('id', anterior.reserva_id).single();
      if (reserva.error) throw reserva.error;
      if (anterior.carteira_id !== carteira || anterior.comprador_hash !== identificacao ||
          anterior.metodo !== dados.metodo || anterior.canal !== dados.canal || reserva.data.product_id !== dados.oferta) {
        return new Response(null, { status: 409, headers });
      }
      if (anterior.revisao_necessaria_em || anterior.confirmado_em || anterior.cancelado_em) {
        return Response.json({ pedido: anterior.id, status: anterior.revisao_necessaria_em
          ? 'em_conferencia' : anterior.confirmado_em ? 'confirmado' : 'cancelado' }, { headers });
      }
      if (anterior.metodo === 'PIX') {
        if (!anterior.pagamento_id) return pendente;
        const qr = await asaas.obterQrCode(anterior.pagamento_id);
        if (!qr.ok || !qr.data?.payload || !qr.data.encodedImage) return pendente;
        return Response.json({ pedido: anterior.id, status: 'PENDING', ...qr.data }, { headers });
      }
      if (usaFatura) {
        const fatura = await db.from('ofertas_fatura_cartao_asaas').select('pagamento_id,parcelas').eq('pedido_id', anterior.id).maybeSingle();
        if (fatura.error) throw fatura.error;
        if (!fatura.data) return pendente;
        if (fatura.data.parcelas !== dados.parcelas || anterior.valor_centavos !== dados.totalCentavos) return new Response(null, { status: 409, headers });
        const cobranca = await asaas.consultarCobranca(fatura.data.pagamento_id);
        const url = cobranca.ok && urlFaturaCartaoAsaas(cobranca.data?.invoiceUrl);
        return url ? Response.json({ pedido: anterior.id, status: 'PENDING', url }, { headers }) : pendente;
      }
      const anteriorCartao = await db.from('ofertas_checkout_cartao_asaas').select('checkout_id').eq('pedido_id', anterior.id).maybeSingle();
      if (anteriorCartao.error) throw anteriorCartao.error;
      return anteriorCartao.data ? respostaCartao(anterior.id, anteriorCartao.data.checkout_id) : pendente;
    }

    const { offers } = await readPublicOffers();
    const oferta = offers.find(item => item.id === dados.oferta);
    const cotacao = oferta && await cotarCheckoutOferta(db, oferta, dados.canal);
    if (!oferta || !cotacao) return Response.json({ mensagem: 'Oferta sem saldo disponível.' }, { status: 409, headers });
    if (dados.precoExibidoCentavos !== undefined && dados.precoExibidoCentavos !== cotacao.valorCentavos) {
      return Response.json({ mensagem: 'O preço mudou. Feche o pagamento e confira o valor atualizado da oferta.' }, { status: 409, headers });
    }
    if (dados.metodo === 'PIX' && cotacao.valorCentavos < 500) {
      return Response.json({ mensagem: 'O valor mínimo para pagamento por Pix é R$ 5,00.' }, { status: 422, headers });
    }
    const plano = usaFatura ? await cotarFaturaCartaoAsaas(asaas, cotacao.valorCentavos, dados.parcelas) : null;
    if (usaFatura && (!plano || plano.total !== dados.totalCentavos)) {
      return Response.json({ mensagem: 'As condições de parcelamento mudaram. Confira o valor antes de continuar.' }, { status: 409, headers });
    }
    const reserva = await db.rpc(plano ? 'ofertas_reservar_checkout_fatura' : 'ofertas_reservar_checkout_publico', {
      p_pedido: dados.tentativa, p_empresa: OFFERS_COMPANY, p_produto: cotacao.produtoId, p_estoque: cotacao.estoqueId,
      p_ator: ator, p_cliente: dados.metodo === 'PIX' ? 'cliente_pix_pendente' : plano ? 'fatura_cartao_pendente' : 'checkout_cartao',
      p_valor: plano?.total ?? cotacao.valorCentavos, p_metodo: dados.metodo, p_carteira: carteira,
      p_comprador_hash: identificacao, p_canal: dados.canal,
      ...(plano ? { p_parcelas: plano.quantidade } : {}),
    });
    if (reserva.error) throw reserva.error;
    if (reserva.data === 'limite') return Response.json({ mensagem: 'Você já tem pedidos aguardando pagamento.' }, { status: 429, headers });
    if (reserva.data === 'conflito') return new Response(null, { status: 409, headers });
    if (reserva.data !== 'novo') return pendente;

    if (plano) {
      const retorno = new URL('/ofertas/saldao-aline', origemCheckout);
      retorno.searchParams.set('oferta', oferta.id);
      retorno.searchParams.set('pagamento', dados.tentativa);
      const url = await emitirFaturaCartaoAsaas(db, asaas, { pedido: dados.tentativa, comprador, plano, retorno: retorno.href });
      return url ? Response.json({ pedido: dados.tentativa, status: 'PENDING', url }, { headers }) : pendente;
    }
    if (dados.metodo === 'CREDIT_CARD') {
      const retorno = new URL('/ofertas/saldao-aline', origemCheckout);
      retorno.searchParams.set('oferta', oferta.id);
      retorno.searchParams.set('pagamento', dados.tentativa);
      const checkout = await asaas.criarCheckoutCartao({
        referencia: dados.tentativa, nome: oferta.name, valorCentavos: cotacao.valorCentavos,
        callback: { successUrl: retorno.href, cancelUrl: retorno.href, expiredUrl: retorno.href },
      });
      if (!checkout.ok || !checkout.data?.id || !uuid.test(checkout.data.id)) return pendente;
      const vinculo = await db.from('ofertas_checkout_cartao_asaas').upsert({
        pedido_id: dados.tentativa, checkout_id: checkout.data.id,
      }, { onConflict: 'pedido_id', ignoreDuplicates: true });
      if (vinculo.error) throw vinculo.error;
      const salvo = await db.from('ofertas_checkout_cartao_asaas')
        .select('checkout_id').eq('pedido_id', dados.tentativa).single();
      if (salvo.error || salvo.data?.checkout_id !== checkout.data.id) return pendente;
      return respostaCartao(dados.tentativa, checkout.data.id);
    }
    const cliente = await asaas.obterClienteDoPedido(dados.tentativa, { name: comprador.nome, cpfCnpj: comprador.cpf });
    if (!/^cus_[a-z0-9_]+$/i.test(cliente)) return pendente;
    const atualizar = await db.rpc('ofertas_vincular_cliente_pix_publico', { p_pedido: dados.tentativa, p_cliente: cliente });
    if (atualizar.error) throw atualizar.error;
    const dueDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now());
    const cobranca = await asaas.criarCobranca({
      customer: cliente, value: cotacao.valorCentavos / 100, dueDate, externalReference: dados.tentativa,
    });
    if (!cobranca.ok || !cobranca.data || !correspondeAoPedido(cobranca.data, {
      id: dados.tentativa, clienteId: cliente, referencia: dados.tentativa, valorCentavos: cotacao.valorCentavos,
    }, cobranca.data.id)) return pendente;
    const vinculo = await db.rpc('ofertas_vincular_pix_asaas', { p_pedido: dados.tentativa, p_pagamento: cobranca.data.id });
    if (vinculo.error) throw vinculo.error;
    const qr = await asaas.obterQrCode(cobranca.data.id);
    if (!qr.ok || !qr.data?.payload || !qr.data.encodedImage) return pendente;
    return Response.json({ pedido: dados.tentativa, status: 'PENDING', ...qr.data }, { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

function respostaCartao(pedido: string, checkoutId: string) {
  const url = new URL('https://asaas.com/checkoutSession/show');
  url.searchParams.set('id', checkoutId);
  return Response.json({ pedido, status: 'PENDING', url: url.href }, { headers });
}

export async function consultarCheckoutPublicoAsaas(request: Request) {
  if (!checkoutPublicoAsaasAtivo()) return new Response(null, { status: 404, headers });
  const db = bancoCheckoutPublicoAsaas();
  const pedido = new URL(request.url).searchParams.get('pedido');
  if (!db || !pedido || !uuid.test(pedido)) return new Response(null, { status: 404, headers });
  const { data, error } = await db.from('ofertas_pix_asaas').select('confirmado_em,cancelado_em,revisao_necessaria_em')
    .eq('id', pedido).eq('empresa_id', OFFERS_COMPANY).eq('ambiente', 'producao').maybeSingle();
  if (error) return new Response(null, { status: 503, headers });
  if (!data) return new Response(null, { status: 404, headers });
  const status = data.revisao_necessaria_em ? 'em_conferencia' : data.confirmado_em ? 'confirmado' : data.cancelado_em ? 'cancelado' : 'PENDING';
  return Response.json({ status }, { headers });
}
