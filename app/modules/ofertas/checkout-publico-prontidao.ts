import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { lerTaxasFaturaCartaoAsaas } from './emitir-fatura-cartao-asaas';
import type { TaxaCartao } from './parcelamento-cartao';
import { OFFERS_COMPANY } from './catalog';
import { carregarRecebedorPagamentoAsaas, finalidadeRecebedorAsaas, integracaoRecebedorAsaas } from './recebedor-pix-asaas';

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const origem = 'https://avanta-saldao-aline.vercel.app';
// Somente o estado do provedor é reutilizado; preço e estoque continuam sem cache.
const verificacoes = new Map<string, { ate: number; resultado: Promise<{ taxasCartao: { ateSeis: TaxaCartao; ateDez: TaxaCartao } | null } | null> }>();

export function configuracaoCheckoutPublicoValida() {
  return process.env.VERCEL_ENV === 'production' && process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO === '1' &&
    process.env.SALDAO_ASAAS_WEBHOOKS_OFICIAIS === '1' && process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL === '1' && process.env.SALDAO_ASAAS_FATURA_CARTAO === '1' &&
    [process.env.CRON_SECRET, process.env.SALDAO_ASAAS_PIX_WEBHOOK_TOKEN, process.env.SALDAO_ASAAS_CARTAO_WEBHOOK_TOKEN,
      process.env.SALDAO_ASAAS_CHECKOUT_IDENTIDADE_SECRET].every(valor => (valor?.length ?? 0) >= 32);
}

/** Nenhuma escrita: confirma emissora, ator e avisos antes de oferecer/reservar uma compra. */
export async function conferirCheckoutPublico(db: SupabaseClient | null) {
  if (!db || !configuracaoCheckoutPublicoValida()) return null;
  try {
    const registro = await db.from('cofre_integracoes').select('identificador_publico,atualizado_por,atualizado_em')
      .eq('empresa_id', OFFERS_COMPANY).eq('ambiente', 'producao').eq('integracao', integracaoRecebedorAsaas)
      .eq('finalidade', finalidadeRecebedorAsaas).maybeSingle();
    if (registro.error || !registro.data || !uuid.test(registro.data.identificador_publico??'') ||
        !uuid.test(registro.data.atualizado_por)) return null;
    const bloqueio=await db.from('cofre_integracoes').select('identificador_publico').eq('empresa_id',OFFERS_COMPANY).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade','checkout-desativado').maybeSingle();
    if(bloqueio.error||bloqueio.data?.identificador_publico===registro.data.identificador_publico)return null;
    const ator = registro.data.atualizado_por;
    const [vinculo, modulo] = await Promise.all([
      db.from('usuarios_empresa').select('perfil,status').eq('empresa_id', OFFERS_COMPANY).eq('user_id', ator).eq('status', 'ativo').maybeSingle(),
      db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id', OFFERS_COMPANY).eq('modulo_id', 'marketplaces').maybeSingle(),
    ]);
    if (vinculo.error || !vinculo.data || !['gestor_master','administrador'].includes(vinculo.data.perfil) ||
        modulo.error || !modulo.data?.ativo || (modulo.data.expira_em && Date.parse(modulo.data.expira_em) <= Date.now())) return null;
    const conta = await carregarRecebedorPagamentoAsaas(db, 'producao', registro.data.identificador_publico);
    if (!conta || conta.carteira !== registro.data.identificador_publico) return null;
    const chave = conta.carteira + ':' + registro.data.atualizado_em;
    let validacao = verificacoes.get(chave);
    if (!validacao || validacao.ate <= Date.now()) {
      const resultado = (async () => {
        if ((await conta.asaas.identificarContaRecebedora(conta.carteira)).estado !== 'validada') return null;
        const lista = await conta.asaas.consultarWebhooks();
        if (!lista.ok || lista.data?.hasMore || !Array.isArray(lista.data?.data)) return null;
        const avisosAtivos = [
          { caminho: '/api/ofertas/pix/asaas/webhook', eventos: ['PAYMENT_RECEIVED','PAYMENT_DELETED'] },
          { caminho: '/api/ofertas/pix/asaas/webhook-cartao', eventos: ['CHECKOUT_CREATED','CHECKOUT_PAID','CHECKOUT_CANCELED','CHECKOUT_EXPIRED','PAYMENT_CONFIRMED','PAYMENT_RECEIVED'] },
        ].every(item => {
          const encontrados = lista.data!.data.filter(aviso => aviso.url === origem + item.caminho);
          return encontrados.length === 1 && encontrados[0].enabled === true && encontrados[0].interrupted === false &&
            encontrados[0].sendType === 'SEQUENTIALLY' && item.eventos.every(evento => encontrados[0].events?.includes(evento));
        });
        if (!avisosAtivos) return null;
        const taxasCartao = process.env.SALDAO_ASAAS_FATURA_CARTAO === '1' ? await lerTaxasFaturaCartaoAsaas(conta.asaas) : null;
        return { taxasCartao };
      })().catch(() => null);
      validacao = { ate: Date.now() + 30_000, resultado };
      verificacoes.clear(); verificacoes.set(chave, validacao);
    }
    const provedor = await validacao.resultado;
    if (!provedor) return null;
    return { ator, conta, taxasCartao: provedor.taxasCartao };
  } catch { return null; }
}
