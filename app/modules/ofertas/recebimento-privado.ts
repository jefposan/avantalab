import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { lerCredencialIntegracao, guardarCredencialIntegracao } from '@/app/lib/cofre-integracoes';
import { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { finalidadeRecebedorAsaas, integracaoRecebedorAsaas, lerRecebedorOficialNoCofre, carregarRecebedorPagamentoAsaas } from './recebedor-pix-asaas';
import { MarketplaceError } from '../marketplaces/services/management-access';
import { readPublicOffers } from './server';
import { valorOfertaParaCheckout } from './cotacao-checkout';
import { iniciarCheckoutPublicoAsaas } from './checkout-publico-asaas';
import { configuracaoValidacaoPrivadaAsaas } from './validacao-privada-asaas';
import { reconciliarPedidoPixAsaas } from './reconciliar-pix-asaas';

const headers = { 'Cache-Control': 'no-store' };
const origem = 'https://avanta-saldao-aline.vercel.app';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
type Acesso = { db: SupabaseClient; empresaId: string; usuario: { id: string; email?: string }; ambiente: 'producao' | 'sandbox' };
const falha = (codigo: string, mensagem: string) => new MarketplaceError(409, codigo, mensagem);

export async function operarRecebimentoPrivado(acesso: Acesso, dados: Record<string, unknown>) {
  // Não existe ação para abrir o checkout. A validação privada exige a flag pública desligada.
  if (process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO === '1') throw falha('public_checkout_open', 'Feche o checkout público antes de executar a validação privada.');
  const { db, empresaId, usuario } = acesso;
  const privado = configuracaoValidacaoPrivadaAsaas();
  if (!privado) throw falha('private_flow_unavailable', 'A validação privada ainda não foi configurada.');
  const escopo = { empresaId, ambiente: 'producao' as const, integracao: integracaoRecebedorAsaas };
  if (dados.acao === 'ativar') {
    if (dados.carteira !== privado.carteira || (process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET?.length ?? 0) < 32) {
      throw falha('private_flow_unavailable', 'Confira a carteira e a identificação do teste privado antes de ativar.');
    }
    if (typeof dados.carteira !== 'string' || !uuid.test(dados.carteira)) throw falha('wallet_required', 'Confira a carteira a ativar.');
    const preparada = await lerCredencialIntegracao(db, { ...escopo, finalidade: 'chave-api-em-preparacao' });
    if (!preparada || preparada.identificadorPublico !== dados.carteira) throw falha('wallet_changed', 'A conta preparada mudou. Reabra as configurações.');
    const asaas = criarConexaoPagamentoOfertasAsaas('producao', preparada.valor);
    if ((await asaas.identificarContaRecebedora(dados.carteira)).estado !== 'validada') throw falha('account_pending', 'A conta não está aprovada no Asaas.');
    const webhooks = await asaas.consultarWebhooks();
    const caminhos = ['/api/ofertas/pix/asaas/webhook', '/api/ofertas/pix/asaas/webhook-cartao'];
    const avisos = caminhos.map(caminho => webhooks.data?.data.filter(w => w.url === origem + caminho));
    if (!webhooks.ok || webhooks.data?.hasMore || !avisos.every(lista => lista?.length === 1 && lista[0].id && lista[0].enabled === true && lista[0].sendType === 'SEQUENTIALLY')) {
      throw falha('webhooks_missing', 'Confira os dois avisos de pagamento antes de ativar.');
    }
    const anterior = await lerRecebedorOficialNoCofre(db);
    if (anterior?.identificadorPublico) await guardarCredencialIntegracao(db, { ...escopo,
      finalidade: 'carteira-' + anterior.identificadorPublico.toLowerCase(), valor: anterior.valor,
      usuarioId: usuario.id, identificadorPublico: anterior.identificadorPublico });
    // A finalidade legada não é sobrescrita: callbacks antigos continuam na carteira original.
    const atual = await db.from('cofre_integracoes').select('identificador_publico,atualizado_em')
      .eq('empresa_id', empresaId).eq('ambiente', 'producao').eq('integracao', integracaoRecebedorAsaas)
      .eq('finalidade', finalidadeRecebedorAsaas).maybeSingle();
    if (atual.error) throw atual.error;
    if (atual.data && atual.data.identificador_publico !== dados.carteira) throw falha('issuer_changed', 'Já existe outra emissora ativa. Revise a troca antes de continuar.');
    if (!atual.data) {
      const original = await db.from('cofre_integracoes').select('credencial,atualizado_em').eq('empresa_id', empresaId)
        .eq('ambiente', 'producao').eq('integracao', integracaoRecebedorAsaas).eq('finalidade', 'chave-api-em-preparacao').single();
      if (original.error || original.data.atualizado_em !== preparada.atualizadoEm) throw falha('wallet_changed', 'A conta preparada mudou. Tente novamente.');
      const gravacao = await db.from('cofre_integracoes').insert({ ...{ empresa_id: empresaId, ambiente: 'producao', integracao: integracaoRecebedorAsaas },
        finalidade: finalidadeRecebedorAsaas, credencial: original.data.credencial, identificador_publico: dados.carteira,
        atualizado_em: new Date().toISOString(), atualizado_por: usuario.id });
      if (gravacao.error) throw falha('activation_conflict', 'A ativação não foi confirmada. Reabra as configurações.');
    }
    const conferida = await lerRecebedorOficialNoCofre(db);
    if (conferida?.identificadorPublico !== dados.carteira || conferida.valor !== preparada.valor) throw falha('activation_unconfirmed', 'Não foi possível confirmar a emissora.');
    for (const lista of avisos) {
      if (lista![0].interrupted !== false) await asaas.ativarWebhookDePagamento(lista![0].id!);
    }
    const verificados = await asaas.consultarWebhooks();
    const ativos = verificados.ok && !verificados.data?.hasMore && caminhos.every(caminho => {
      const encontrados = verificados.data?.data.filter(w => w.url === origem + caminho);
      return encontrados?.length === 1 && encontrados[0].enabled === true && encontrados[0].interrupted === false;
    });
    return Response.json({ conta: { carteira_id: dados.carteira }, checkoutPublico: false,
      estadoWebhooks: ativos ? 'configurados' : 'fila_pausada', mensagem: ativos
        ? 'Emissora ativada. Avisos ativos. Checkout público fechado.'
        : 'Emissora ativada. Falta reativar os avisos; checkout público fechado.' }, { headers });
  }
  if (dados.acao === 'ofertas') {
    const { offers } = await readPublicOffers();
    const ofertas = offers.flatMap(oferta => (['saldao', 'online'] as const).flatMap(canal => {
      const valor = valorOfertaParaCheckout(oferta, canal);
      return valor !== null && valor >= 500 ? [{ id: oferta.id, nome: oferta.name, canal, valorCentavos: valor }] : [];
    })).sort((a, b) => a.valorCentavos - b.valorCentavos);
    return Response.json({ ofertas, pedidos: { PIX: privado.pix, CREDIT_CARD: privado.cartao }, checkoutPublico: false }, { headers });
  }
  if (dados.acao === 'testar') {
    if (dados.pedido !== (dados.metodo === 'PIX' ? privado.pix : privado.cartao)) throw falha('private_order_required', 'Use somente o pedido reservado para esta validação.');
    const preparada = await lerCredencialIntegracao(db, { ...escopo, finalidade: 'chave-api-em-preparacao' });
    const ativa = await lerRecebedorOficialNoCofre(db);
    if (!ativa || ativa.identificadorPublico !== preparada?.identificadorPublico) throw falha('issuer_pending', 'Ative a conta preparada antes de testar.');
    if (!['PIX', 'CREDIT_CARD'].includes(String(dados.metodo))) throw falha('invalid_method', 'Escolha Pix ou cartão.');
    const request = new Request(origem + '/api/ofertas/saldao-aline/pix', { method: 'POST',
      headers: { origin: origem, 'content-type': 'application/json' }, body: JSON.stringify({
        oferta: dados.oferta, canal: dados.canal, tentativa: dados.pedido, metodo: dados.metodo,
        nome: dados.nome, cpf: dados.cpf,
      }) });
    return iniciarCheckoutPublicoAsaas(request, origem, { ator: usuario.id });
  }
  if (dados.acao === 'consultar' && typeof dados.pedido === 'string' && uuid.test(dados.pedido)) {
    if (![privado.pix, privado.cartao].includes(dados.pedido)) throw falha('private_order_required', 'Pedido fora da validação privada.');
    const consulta = await db.from('ofertas_pix_asaas').select('id,referencia,cliente_id,valor_centavos,pagamento_id,carteira_id,metodo,confirmado_em,cancelado_em,revisao_necessaria_em')
      .eq('empresa_id', empresaId).eq('ambiente', 'producao').eq('id', dados.pedido).maybeSingle();
    if (consulta.error) throw consulta.error;
    if (!consulta.data) throw new MarketplaceError(404, 'not_found', 'Pedido não encontrado.');
    const row = consulta.data;
    const conta = await carregarRecebedorPagamentoAsaas(db, 'producao', row.carteira_id);
    if (!conta) throw falha('issuer_missing', 'Emissora do pedido indisponível.');
    if (row.metodo === 'PIX' && !row.confirmado_em && !row.cancelado_em) await reconciliarPedidoPixAsaas(db, conta, {
      id: row.id, referencia: row.referencia, clienteId: row.cliente_id, valorCentavos: row.valor_centavos, pagamento_id: row.pagamento_id,
    }, 'producao');
    const estado = await db.from('ofertas_pix_asaas').select('confirmado_em,cancelado_em,revisao_necessaria_em')
      .eq('empresa_id', empresaId).eq('id', row.id).single();
    if (estado.error) throw estado.error;
    const status = estado.data.revisao_necessaria_em ? 'em_conferencia' : estado.data.confirmado_em ? 'confirmado' : estado.data.cancelado_em ? 'cancelado' : 'PENDING';
    return Response.json({ pedido: row.id, carteira: row.carteira_id, status, checkoutPublico: false }, { headers });
  }
  throw new MarketplaceError(400, 'invalid_action', 'Operação inválida.');
}
