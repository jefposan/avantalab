import 'server-only';
import { createHmac } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { validarCpf } from '@/app/lib/cadastro-perfil';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { bancoCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { conferirCheckoutPublico } from '@/app/modules/ofertas/checkout-publico-prontidao';
import { cotarCheckoutOferta } from '@/app/modules/ofertas/cotacao-checkout';
import { cotarFaturaCartaoAsaas, urlFaturaCartaoAsaas } from '@/app/modules/ofertas/emitir-fatura-cartao-asaas';
import { parcelasCorrespondemAFatura } from '@/app/modules/ofertas/confirmar-fatura-cartao-asaas';
import { carregarRecebedorPagamentoAsaas } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { readPublicOffers } from '@/app/modules/ofertas/server';
import { pedidoPertenceAoComprador } from '@/services/saldao-aline/conta-comprador-servidor';

type Asaas = ReturnType<typeof criarConexaoPagamentoOfertasAsaas>;
type Plano = NonNullable<Awaited<ReturnType<typeof cotarFaturaCartaoAsaas>>>;
const headers = { 'Cache-Control': 'no-store' };
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function iniciarFaturaCartaoSaldao(request: Request, dados: Record<string, unknown>, compradorId?: string) {
  const origem = request.headers.get('origin');
  if (origem !== 'https://avantalab.com.br' && origem !== 'https://avanta-saldao-aline.vercel.app') {
    return new Response(null, { status: 403, headers });
  }

  const { oferta, tentativa, canal, precoExibidoCentavos } = dados;
  const parcelas = Number(dados.parcelas);
  const totalCentavos = Number(dados.totalCentavos);
  if (typeof oferta !== 'string' || !uuid.test(oferta) || typeof tentativa !== 'string' || !uuid.test(tentativa)
      || (canal !== 'online' && canal !== 'saldao') || typeof dados.parcelas !== 'number'
      || !Number.isInteger(parcelas) || parcelas < 1 || parcelas > 10
      || typeof dados.totalCentavos !== 'number' || !Number.isSafeInteger(totalCentavos) || totalCentavos <= 0) {
    return Response.json({ mensagem: 'Confira o parcelamento da oferta.' }, { status: 422, headers });
  }
  const nome = typeof dados.nome === 'string' ? dados.nome.trim().replace(/\s+/g, ' ') : '';
  const cpf = typeof dados.cpf === 'string' ? dados.cpf.replace(/[.\s-]/g, '') : '';
  if (!validarCpf(cpf) || !/^\d{11}$/.test(cpf) || nome.length < 5 || nome.length > 120 || !nome.includes(' ')) {
    return Response.json({ mensagem: 'Informe o nome completo e um CPF válido.' }, { status: 422, headers });
  }

  const db = bancoCheckoutPublicoAsaas();
  const segredo = process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET;
  const prontidao = await conferirCheckoutPublico(db);
  if (!db || !segredo || segredo.length < 32 || !prontidao || !uuid.test(prontidao.ator)) {
    return new Response(null, { status: 503, headers });
  }

  const identificacao = createHmac('sha256', segredo).update(cpf).digest('hex');
  const pendente = () => Response.json({ status: 'aguardando_cobranca' }, { status: 202, headers });
  const responder = (url: string | null) => url
    ? Response.json({ pedido: tentativa, status: 'PENDING', url }, { headers }) : pendente();
  try {
    const consulta = await db.from('ofertas_pix_asaas')
      .select('id,valor_centavos,carteira_id,comprador_hash,canal,metodo,cliente_id,parcelas_fatura,confirmado_em,cancelado_em,revisao_necessaria_em,reserva_id')
      .eq('id', tentativa).eq('empresa_id', OFFERS_COMPANY).eq('ambiente', 'producao').maybeSingle();
    if (consulta.error) throw consulta.error;
    const anterior = consulta.data;
    if (anterior) {
      if (compradorId && !await pedidoPertenceAoComprador(db, tentativa, compradorId)) {
        return new Response(null, { status: 404, headers });
      }
      const reserva = await db.from('marketplace_stock_reservations').select('product_id')
        .eq('empresa_id', OFFERS_COMPANY).eq('id', anterior.reserva_id).single();
      if (reserva.error) throw reserva.error;
      if (anterior.comprador_hash !== identificacao || anterior.metodo !== 'CREDIT_CARD'
          || anterior.canal !== canal || reserva.data.product_id !== oferta
          || anterior.parcelas_fatura !== parcelas || anterior.valor_centavos !== totalCentavos) {
        return new Response(null, { status: 409, headers });
      }
      if (anterior.revisao_necessaria_em || anterior.confirmado_em || anterior.cancelado_em) {
        return Response.json({ pedido: tentativa, status: anterior.revisao_necessaria_em
          ? 'em_conferencia' : anterior.confirmado_em ? 'confirmado' : 'cancelado' }, { headers });
      }
      const conta = await carregarRecebedorPagamentoAsaas(db, 'producao', anterior.carteira_id);
      if (!conta) return new Response(null, { status: 503, headers });
      const fatura = await db.from('ofertas_fatura_cartao_asaas').select('pagamento_id,parcelas').eq('pedido_id', tentativa).maybeSingle();
      if (fatura.error) throw fatura.error;
      if (!fatura.data) {
        const recuperada = await recuperarFaturaEmitidaAsaas(db, conta.asaas, {
          id: tentativa, clienteId: anterior.cliente_id, total: totalCentavos, parcelas,
        });
        return responder(recuperada.status === 'vinculado' ? recuperada.url : null);
      }
      if (fatura.data.parcelas !== parcelas) return new Response(null, { status: 409, headers });
      const cobranca = await conta.asaas.consultarCobranca(fatura.data.pagamento_id);
      return responder(cobranca.ok ? urlFaturaCartaoAsaas(cobranca.data?.invoiceUrl) : null);
    }

    const { asaas, carteira } = prontidao.conta;
    const { offers } = await readPublicOffers();
    const item = offers.find(offer => offer.id === oferta);
    const cotacao = item && await cotarCheckoutOferta(db, item, canal);
    if (!item || !cotacao) return Response.json({ mensagem: 'Oferta sem saldo disponível.' }, { status: 409, headers });
    if (precoExibidoCentavos !== undefined && precoExibidoCentavos !== cotacao.valorCentavos) {
      return Response.json({ mensagem: 'O preço mudou. Confira o valor atualizado da oferta.' }, { status: 409, headers });
    }
    const plano = await cotarFaturaCartaoAsaas(asaas, cotacao.valorCentavos, parcelas);
    if (!plano || plano.total !== totalCentavos) {
      return Response.json({ mensagem: 'As condições de parcelamento mudaram. Confira o valor antes de continuar.' }, { status: 409, headers });
    }
    const reserva = await db.rpc(compradorId ? 'ofertas_reservar_pedido_comprador' : 'ofertas_reservar_checkout_fatura', {
      ...(compradorId ? { p_usuario: compradorId, p_produto_nome: item.name.trim().slice(0, 250) } : {}),
      p_pedido: tentativa, p_empresa: OFFERS_COMPANY, p_produto: cotacao.produtoId, p_estoque: cotacao.estoqueId,
      p_ator: prontidao.ator, p_cliente: 'fatura_cartao_pendente', p_valor: plano.total,
      p_metodo: 'CREDIT_CARD', p_carteira: carteira, p_comprador_hash: identificacao, p_canal: canal, p_parcelas: parcelas,
    });
    if (reserva.error) throw reserva.error;
    if (reserva.data === 'limite') return Response.json({ codigo: 'limite_pedidos_pendentes', mensagem: 'Você já tem pedidos aguardando pagamento.' }, { status: 429, headers });
    if (reserva.data === 'conflito') return new Response(null, { status: 409, headers });
    if (reserva.data !== 'novo') return pendente();
    return responder(await emitirFaturaCartaoAsaas(db, asaas, { pedido: tentativa, comprador: { nome, cpf }, plano }));
  } catch {
    return Response.json({ mensagem: 'Não foi possível preparar a fatura. Consulte novamente este pedido.' }, { status: 503, headers });
  }
}

export async function emitirFaturaCartaoAsaas(db: SupabaseClient, asaas: Asaas, dados: {
  pedido: string; comprador: { nome: string; cpf: string }; plano: Plano;
}) {
  const { pedido, comprador, plano } = dados;
  const cliente = await asaas.obterClienteDoPedido(pedido, { name: comprador.nome, cpfCnpj: comprador.cpf });
  const preparo = await db.from('ofertas_pix_asaas').update({
    cliente_id: cliente,
  }).eq('id', pedido).eq('ambiente', 'producao').eq('metodo', 'CREDIT_CARD')
    .eq('cliente_id', 'fatura_cartao_pendente').eq('parcelas_fatura', plano.quantidade).is('cancelado_em', null).select('id').maybeSingle();
  if (preparo.error || !preparo.data) throw new Error('Pedido indisponível para emissão de fatura.');
  // A emissão da fatura é independente da configuração de redirecionamento.
  const cobranca = await asaas.criarFaturaCartao({
    customer: cliente, totalCentavos: plano.total, parcelas: plano.quantidade, externalReference: pedido,
    dueDate: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now()),
  });
  if (!cobranca.ok) {
    console.warn('Asaas não confirmou a emissão da fatura de cartão.', { pedidoId: pedido, status: cobranca.status });
  }
  const fatura = cobranca.data;
  const url = urlFaturaCartaoAsaas(fatura?.invoiceUrl);
  if (!cobranca.ok || !url || !fatura || fatura.customer !== cliente ||
      fatura.externalReference !== pedido || fatura.billingType !== 'CREDIT_CARD' ||
      (plano.quantidade > 1 && (!fatura.installment || fatura.installmentNumber !== 1))) return null;
  const { error } = await db.rpc('ofertas_vincular_fatura_cartao_asaas', {
    p_pedido: pedido, p_cliente: cliente, p_pagamento: fatura.id,
    p_parcelamento: fatura.installment ?? null, p_parcelas: plano.quantidade,
  });
  if (error) throw error;
  return url;
}

/** Recupera uma emissão anterior por referência, sem criar outra cobrança. */
export async function recuperarFaturaEmitidaAsaas(db: SupabaseClient, asaas: Asaas, pedido: {
  id: string; clienteId: string; parcelas: number; total: number;
}) {
  if (!/^cus_[a-z0-9_]+$/i.test(pedido.clienteId)) return { status: 'aguardando_vinculo' } as const;
  const consulta = await asaas.listarPorReferencia(pedido.id, 11);
  if (!consulta.ok || !Array.isArray(consulta.data?.data)) return { status: 'indisponivel' } as const;
  const pagamentos = consulta.data.data;
  if (consulta.data.hasMore) return { status: 'divergente' } as const;
  if (!pagamentos.length) return { status: 'aguardando_vinculo' } as const;
  const primeira = pagamentos.find(p => (p.installmentNumber ?? 1) === 1);
  if (!primeira) return { status: 'divergente' } as const;
  const parcela = Math.floor(pedido.total / pedido.parcelas);
  const parcelamentoId = primeira.installment ?? undefined;
  const plano = { quantidade: pedido.parcelas, total: pedido.total, parcela,
    ultima: pedido.total - parcela * (pedido.parcelas - 1), acrescimo: 0 };
  if (!parcelasCorrespondemAFatura({ ...pedido, pagamentoId: primeira.id, parcelamentoId, plano }, pagamentos)) {
    return { status: 'divergente' } as const;
  }
  const { error } = await db.rpc('ofertas_vincular_fatura_cartao_asaas', {
    p_pedido: pedido.id, p_cliente: pedido.clienteId, p_pagamento: primeira.id,
    p_parcelamento: parcelamentoId ?? null, p_parcelas: pedido.parcelas,
  });
  if (error) throw error;
  return { status: 'vinculado', url: urlFaturaCartaoAsaas(primeira.invoiceUrl) } as const;
}
