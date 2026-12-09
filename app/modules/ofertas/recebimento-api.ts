import { guardarCredencialIntegracao } from '@/app/lib/cofre-integracoes';
import { prepararWebhooksAsaas } from '@/app/modules/ofertas/preparar-webhooks-asaas';
import { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { finalidadeRecebedorAsaas, integracaoRecebedorAsaas } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { sealMarketplaceSecret } from '@/app/modules/marketplaces/services/secret-vault';
import { authorizeMarketplace, MarketplaceError, managementFailure } from '@/app/modules/marketplaces/services/management-access';

const headers = { 'Cache-Control': 'no-store' };
const finalidadeContaEmPreparacao = 'chave-api-em-preparacao';
const camposPublicos = 'carteira_id,validado_em';

async function autorizar(request: Request, empresaId: unknown) {
  const bancoSandbox = process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://srpbzccrqfakdjunxljq.supabase.co';
  const sandbox = process.env.SALDAO_ASAAS_AJUSTES_SANDBOX === '1' &&
    ['preview', undefined].includes(process.env.VERCEL_ENV) && bancoSandbox;
  const producao = process.env.SALDAO_ASAAS_AJUSTES_PRODUCAO === '1' &&
    process.env.VERCEL_ENV === 'production' && !bancoSandbox;
  if ((!sandbox && !producao) || empresaId !== OFFERS_COMPANY) {
    throw new MarketplaceError(404, 'unavailable', 'Configuração de pagamento indisponível.');
  }
  const acesso = await authorizeMarketplace(request, empresaId, 'connections');
  return { ...acesso, ambiente: sandbox ? 'sandbox' as const : 'producao' as const };
}

export async function GET(request: Request) {
  try {
    const acesso = await autorizar(request, new URL(request.url).searchParams.get('empresaId'));
    if (acesso.ambiente === 'producao') {
      const { data, error } = await acesso.db.from('cofre_integracoes')
        .select('finalidade,identificador_publico,atualizado_em')
        .eq('empresa_id', acesso.empresaId).eq('ambiente', acesso.ambiente)
        .eq('integracao', integracaoRecebedorAsaas).in('finalidade', [finalidadeRecebedorAsaas, 'chave-api-pix', finalidadeContaEmPreparacao]);
      if (error) throw error;
      const atual = data.find(registro => registro.finalidade === finalidadeRecebedorAsaas) ?? data.find(registro => registro.finalidade === 'chave-api-pix');
      const preparada = data.find(registro => registro.finalidade === finalidadeContaEmPreparacao);
      return Response.json({
        ambiente: acesso.ambiente,
        conta: atual ? { carteira_id: atual.identificador_publico, validado_em: atual.atualizado_em } : null,
        preparada: preparada ? { carteira_id: preparada.identificador_publico, validado_em: preparada.atualizado_em } : null,
      }, { headers });
    }
    const { data, error } = await acesso.db.from('ofertas_pix_asaas_contas')
      .select(camposPublicos).eq('empresa_id', acesso.empresaId).eq('ambiente', acesso.ambiente).maybeSingle();
    if (error) throw error;
    return Response.json({ conta: data, ambiente: acesso.ambiente }, { headers });
  } catch (error) {
    return managementFailure(error);
  }
}

export async function POST(request: Request) {
  try {
    const dados = await request.json().catch(() => null);
    const acesso = await autorizar(request, dados?.empresaId);
    const chave = typeof dados?.chave === 'string' ? dados.chave.trim() : '';
    const carteira = typeof dados?.carteira === 'string' ? dados.carteira.trim().toLowerCase() : '';
    const formato = acesso.ambiente === 'sandbox' ? /^\$aact_hmlg_[^\s]{20,512}$/ : /^\$aact_prod_[^\s]{20,512}$/;
    if (!formato.test(chave)) {
      throw new MarketplaceError(400, 'invalid_key', acesso.ambiente === 'sandbox'
        ? 'Informe uma chave do Asaas Sandbox.' : 'Informe uma chave de produção do Asaas.');
    }
    const asaas = criarConexaoPagamentoOfertasAsaas(acesso.ambiente, chave);
    const resultado = await asaas.identificarContaRecebedora(carteira || undefined);
    const estado = resultado.estado;
    if (estado !== 'validada') {
      const mensagens = {
        carteira_invalida: 'O Asaas não retornou uma carteira única para esta chave.',
        conta_divergente: 'A chave informada pertence a outra carteira.',
        credencial_nao_validada: 'O Asaas não conseguiu validar a credencial.',
        cadastro_pendente: 'A carteira ainda está pendente no Asaas.',
      };
      throw new MarketplaceError(422, estado, mensagens[estado]);
    }
    if (acesso.ambiente === 'producao') {
      const { data: atual, error: erroAtual } = await acesso.db.from('cofre_integracoes')
        .select('identificador_publico').eq('empresa_id', acesso.empresaId).eq('ambiente', acesso.ambiente)
        .eq('integracao', integracaoRecebedorAsaas).eq('finalidade', finalidadeRecebedorAsaas).maybeSingle();
      if (erroAtual) throw erroAtual;
      if (atual?.identificador_publico === resultado.carteira) {
        throw new MarketplaceError(409, 'same_wallet', 'Esta carteira já é a emissora atual. Informe a chave da nova conta.');
      }
      const registro = await guardarCredencialIntegracao(acesso.db, {
        empresaId: acesso.empresaId, ambiente: acesso.ambiente, integracao: integracaoRecebedorAsaas,
        finalidade: finalidadeContaEmPreparacao, valor: chave, usuarioId: acesso.usuario.id,
        identificadorPublico: resultado.carteira,
      });
      const estadoWebhooks = await prepararWebhooksAsaas(asaas, acesso.usuario.email, process.env);
      return Response.json({ ambiente: acesso.ambiente, estadoWebhooks, preparada: {
        carteira_id: registro.identificador_publico, validado_em: registro.atualizado_em,
      } }, { headers });
    }
    const { data, error } = await acesso.db.from('ofertas_pix_asaas_contas').upsert({
      empresa_id: acesso.empresaId, ambiente: acesso.ambiente, carteira_id: resultado.carteira,
      credencial: sealMarketplaceSecret(chave),
      validado_em: new Date().toISOString(), validado_por: acesso.usuario.id,
    }, { onConflict: 'empresa_id,ambiente' }).select(camposPublicos).single();
    if (error) throw error;
    return Response.json({ conta: data, ambiente: acesso.ambiente }, { headers });
  } catch (error) {
    return managementFailure(error);
  }
}

/** Todas as ações privadas reutilizam sessão e permissão de conexões da Gestão. */
export async function PATCH(request: Request) {
  try {
    const dados = await request.json().catch(() => null);
    const acesso = await autorizar(request, dados?.empresaId);
    if (acesso.ambiente !== 'producao') throw new MarketplaceError(404, 'unavailable', 'Operação indisponível.');
    const { operarRecebimentoPrivado } = await import('./recebimento-privado');
    return await operarRecebimentoPrivado(acesso, dados);
  } catch (error) { return managementFailure(error); }
}
