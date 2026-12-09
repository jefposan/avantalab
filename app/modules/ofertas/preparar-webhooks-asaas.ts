import type { criarConexaoPagamentoOfertasAsaas } from '../../lib/asaas';

const origem = 'https://avanta-saldao-aline.vercel.app';
const esperados = [
  { name: 'AvantaLab | Saldão Aline | Pix', path: '/api/ofertas/pix/asaas/webhook', token: 'SALDAO_ASAAS_PIX_WEBHOOK_TOKEN', events: ['PAYMENT_RECEIVED', 'PAYMENT_DELETED'] },
  { name: 'AvantaLab | Saldão Aline | Cartão', path: '/api/ofertas/pix/asaas/webhook-cartao', token: 'SALDAO_ASAAS_CARTAO_WEBHOOK_TOKEN', events: [
    'CHECKOUT_CREATED', 'CHECKOUT_PAID', 'CHECKOUT_CANCELED', 'CHECKOUT_EXPIRED', 'PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED',
  ] },
] as const;

/** Só a validação explícita da nova conta provisiona avisos. Nunca ativa filas. */
export async function prepararWebhooksAsaas(
  asaas: Pick<ReturnType<typeof criarConexaoPagamentoOfertasAsaas>, 'consultarWebhooks' | 'criarWebhookDePagamento'>,
  email: string | undefined,
  ambiente: Record<string, string | undefined>,
) {
  async function ler() {
    const resposta = await asaas.consultarWebhooks();
    return resposta.ok && Array.isArray(resposta.data?.data) && !resposta.data.hasMore ? resposta.data.data : null;
  }
  let lista = await ler();
  if (!lista) return 'consulta_indisponivel';
  const faltantes = esperados.filter(item => !lista!.some(registro => registro?.url === origem + item.path));
  const tokens = faltantes.map(item => ambiente[item.token] ?? '');
  if (faltantes.length && lista.length + faltantes.length <= 10 && email &&
      tokens.every(token => /^[^\s]{32,255}$/.test(token) && !token.startsWith('$aact_'))) {
    for (const [indice, item] of faltantes.entries()) {
      const criado = await asaas.criarWebhookDePagamento({
        name: item.name, url: origem + item.path, email, authToken: tokens[indice], events: item.events,
      });
      if (!criado.ok) break;
    }
    lista = await ler();
    if (!lista) return 'consulta_indisponivel';
  }
  const encontrados = esperados.map(item => {
    const correspondentes = lista!.filter(registro => registro?.url === origem + item.path);
    return correspondentes.length === 1 && item.events.every(evento => correspondentes[0].events?.includes(evento))
      ? correspondentes[0] : null;
  });
  if (!encontrados.every(Boolean)) return lista.length >= 10 ? 'limite_atingido' : 'faltam_configuracoes';
  return encontrados.every(item => item?.enabled === true && item.interrupted === false) ? 'configurados' : 'fila_pausada';
}
