import 'server-only';

import { createHmac } from 'node:crypto';
import { validarCpf } from '@/app/lib/cadastro-perfil';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { bancoCheckoutPublicoAsaas, consultarCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { conferirCheckoutPublico } from '@/app/modules/ofertas/checkout-publico-prontidao';
import { correspondeAoPedido } from '@/app/modules/ofertas/confirmar-pix-asaas';
import { cotarCheckoutOferta } from '@/app/modules/ofertas/cotacao-checkout';
import { carregarRecebedorPagamentoAsaas } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { readPublicOffers } from '@/app/modules/ofertas/server';
import { ambienteComCompradores, perfilComprador, pedidoPertenceAoComprador, usuarioComprador } from './conta-comprador-servidor';

const headers = { 'Cache-Control': 'no-store' };
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
type Comprador = { id: string; nome: string };

export async function autorizarCheckoutComprador(request: Request): Promise<Comprador | Response> {
  try {
    const db = ambienteComCompradores();
    if (!db) return new Response(null, { status: 503, headers });
    const usuario = await usuarioComprador(request, db);
    if (!usuario) return Response.json({ mensagem: 'Entre para continuar a compra.' }, { status: 401, headers });
    const perfil = await perfilComprador(db, usuario.id);
    if (!perfil) return Response.json({ mensagem: 'Confirme seu celular antes de comprar.' }, { status: 403, headers });
    return { id: usuario.id, nome: perfil.nome };
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

export async function consultarCheckoutComprador(request: Request) {
  const pedido = new URL(request.url).searchParams.get('pedido');
  if (!pedido || !uuid.test(pedido)) return new Response(null, { status: 404, headers });
  const db = ambienteComCompradores();
  if (!db) return new Response(null, { status: 503, headers });

  try {
    const vinculo = await db.from('ofertas_pedido_comprador').select('usuario_id').eq('pedido_id', pedido).maybeSingle();
    if (vinculo.error) throw vinculo.error;
    if (vinculo.data) {
      const usuario = await usuarioComprador(request, db);
      if (!usuario) return new Response(null, { status: 401, headers });
      if (usuario.id !== vinculo.data.usuario_id) return new Response(null, { status: 404, headers });
    }
    // Pedidos legados continuam acessíveis pelo mesmo link de acompanhamento.
    // Pedidos da nova compra sempre nascem vinculados ao titular na transação de reserva.
    return consultarCheckoutPublicoAsaas(request);
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

export async function iniciarPixComprador(dados: Record<string, unknown>, comprador: Comprador) {
  const { oferta, tentativa, canal, precoExibidoCentavos } = dados;
  if (typeof oferta !== 'string' || !uuid.test(oferta) || typeof tentativa !== 'string' || !uuid.test(tentativa) ||
      (canal !== 'online' && canal !== 'saldao')) return new Response(null, { status: 400, headers });

  const cpf = typeof dados.cpf === 'string' ? dados.cpf.replace(/[.\s-]/g, '') : '';
  if (!/^\d{11}$/.test(cpf) || !validarCpf(cpf)) {
    return Response.json({ mensagem: 'Informe um CPF válido para a cobrança.' }, { status: 422, headers });
  }
  const db = bancoCheckoutPublicoAsaas();
  const segredo = process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET;
  const prontidao = await conferirCheckoutPublico(db);
  if (!db || !segredo || segredo.length < 32 || !prontidao || !uuid.test(prontidao.ator)) {
    return new Response(null, { status: 503, headers });
  }

  const compradorHash = createHmac('sha256', segredo).update(cpf).digest('hex');
  const pendente = () => Response.json({ status: 'aguardando_cobranca' }, { status: 202, headers });
  type Asaas = typeof prontidao.conta.asaas;
  async function mostrarQr(asaas: Asaas, pagamentoId: string) {
    const qr = await asaas.obterQrCode(pagamentoId);
    return qr.ok && qr.data?.payload && qr.data.encodedImage
      ? Response.json({ pedido: tentativa, status: 'PENDING', ...qr.data }, { headers }) : pendente();
  }

  try {
    const anterior = await db.from('ofertas_pix_asaas')
      .select('id,carteira_id,comprador_hash,canal,metodo,pagamento_id,confirmado_em,cancelado_em,revisao_necessaria_em,reserva_id')
      .eq('id', tentativa).eq('empresa_id', OFFERS_COMPANY).eq('ambiente', 'producao').maybeSingle();
    if (anterior.error) throw anterior.error;
    if (anterior.data) {
      const pedido = anterior.data;
      if (!await pedidoPertenceAoComprador(db, tentativa, comprador.id)) return new Response(null, { status: 404, headers });
      const reserva = await db.from('marketplace_stock_reservations').select('product_id')
        .eq('empresa_id', OFFERS_COMPANY).eq('id', pedido.reserva_id).single();
      if (reserva.error) throw reserva.error;
      if (pedido.metodo !== 'PIX' || pedido.comprador_hash !== compradorHash ||
          pedido.canal !== canal || reserva.data.product_id !== oferta) return new Response(null, { status: 409, headers });
      if (pedido.revisao_necessaria_em || pedido.confirmado_em || pedido.cancelado_em) {
        return Response.json({ pedido: tentativa, status: pedido.revisao_necessaria_em
          ? 'em_conferencia' : pedido.confirmado_em ? 'confirmado' : 'cancelado' }, { headers });
      }
      if (!pedido.pagamento_id) return pendente();
      const emissora = await carregarRecebedorPagamentoAsaas(db, 'producao', pedido.carteira_id);
      return emissora ? mostrarQr(emissora.asaas, pedido.pagamento_id) : new Response(null, { status: 503, headers });
    }

    const { offers } = await readPublicOffers();
    const item = offers.find(atual => atual.id === oferta);
    const cotacao = item && await cotarCheckoutOferta(db, item, canal);
    if (!item || !cotacao) return Response.json({ mensagem: 'Oferta sem saldo disponível.' }, { status: 409, headers });
    if (precoExibidoCentavos !== undefined && precoExibidoCentavos !== cotacao.valorCentavos) {
      return Response.json({ mensagem: 'O preço mudou. Feche o pagamento e confira o valor atualizado da oferta.' }, { status: 409, headers });
    }
    if (cotacao.valorCentavos < 500) return Response.json({ mensagem: 'O valor mínimo para pagamento por Pix é R$ 5,00.' }, { status: 422, headers });

    const { asaas, carteira } = prontidao.conta;
    const reserva = await db.rpc('ofertas_reservar_pedido_comprador', {
      p_usuario: comprador.id, p_produto_nome: item.name.trim().slice(0, 250),
      p_pedido: tentativa, p_empresa: OFFERS_COMPANY, p_produto: cotacao.produtoId, p_estoque: cotacao.estoqueId,
      p_ator: prontidao.ator, p_cliente: 'cliente_pix_pendente', p_valor: cotacao.valorCentavos,
      p_metodo: 'PIX', p_carteira: carteira, p_comprador_hash: compradorHash, p_canal: canal,
    });
    if (reserva.error) throw reserva.error;
    if (reserva.data === 'limite') {
      return Response.json({ codigo: 'limite_pedidos_pendentes', mensagem: 'Você já tem pedidos aguardando pagamento.' }, { status: 429, headers });
    }
    if (reserva.data === 'conflito') return new Response(null, { status: 409, headers });
    if (reserva.data !== 'novo') return pendente();

    const cliente = await asaas.obterClienteDoPedido(tentativa, { name: comprador.nome, cpfCnpj: cpf });
    if (!/^cus_[a-z0-9_]+$/i.test(cliente)) return pendente();
    const vinculoCliente = await db.rpc('ofertas_vincular_cliente_pix_publico', { p_pedido: tentativa, p_cliente: cliente });
    if (vinculoCliente.error) throw vinculoCliente.error;
    const dueDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(Date.now());
    const cobranca = await asaas.criarCobranca({
      customer: cliente, value: cotacao.valorCentavos / 100, dueDate, externalReference: tentativa,
    });
    if (!cobranca.ok || !cobranca.data || !correspondeAoPedido(cobranca.data, {
      id: tentativa, clienteId: cliente, referencia: tentativa, valorCentavos: cotacao.valorCentavos,
    }, cobranca.data.id)) return pendente();
    const vinculo = await db.rpc('ofertas_vincular_pix_asaas', { p_pedido: tentativa, p_pagamento: cobranca.data.id });
    if (vinculo.error) throw vinculo.error;
    return mostrarQr(asaas, cobranca.data.id);
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
