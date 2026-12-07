import { criarConexaoPagamentoOfertasAsaas } from '@/app/lib/asaas';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';
import { sealMarketplaceSecret } from '@/app/modules/marketplaces/services/secret-vault';
import { authorizeMarketplace, MarketplaceError, managementFailure } from '@/app/modules/marketplaces/services/management-access';

const headers = { 'Cache-Control': 'no-store' };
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
    const estado = await criarConexaoPagamentoOfertasAsaas(acesso.ambiente, chave).validarContaRecebedora(carteira);
    if (estado !== 'validada') {
      const mensagens = {
        carteira_invalida: 'Informe o identificador da carteira Asaas.',
        conta_divergente: 'A chave informada pertence a outra carteira.',
        credencial_nao_validada: 'O Asaas não conseguiu validar a credencial.',
        cadastro_pendente: 'A carteira ainda está pendente no Asaas.',
      };
      throw new MarketplaceError(422, estado, mensagens[estado]);
    }
    const { data, error } = await acesso.db.from('ofertas_pix_asaas_contas').upsert({
      empresa_id: acesso.empresaId, ambiente: acesso.ambiente, carteira_id: carteira,
      credencial: sealMarketplaceSecret(chave),
      validado_em: new Date().toISOString(), validado_por: acesso.usuario.id,
    }, { onConflict: 'empresa_id,ambiente' }).select(camposPublicos).single();
    if (error) throw error;
    return Response.json({ conta: data, ambiente: acesso.ambiente }, { headers });
  } catch (error) {
    return managementFailure(error);
  }
}
