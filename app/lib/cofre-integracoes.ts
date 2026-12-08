import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { openMarketplaceSecret, sealMarketplaceSecret } from '@/app/modules/marketplaces/services/secret-vault';

export type AmbienteCredencial = 'sandbox' | 'producao';
type Escopo = { empresaId: string; ambiente: AmbienteCredencial; integracao: string; finalidade: string };

export async function guardarCredencialIntegracao(
  db: SupabaseClient,
  dados: Escopo & { valor: string; usuarioId: string; identificadorPublico?: string },
) {
  const credencial = sealMarketplaceSecret(dados.valor, 'AVANTA_INTEGRATION_SECRETS_KEY');
  const resposta = await db.from('cofre_integracoes').upsert({
    empresa_id: dados.empresaId, ambiente: dados.ambiente, integracao: dados.integracao,
    finalidade: dados.finalidade, credencial, identificador_publico: dados.identificadorPublico ?? null,
    atualizado_em: new Date().toISOString(), atualizado_por: dados.usuarioId,
  }, { onConflict: 'empresa_id,ambiente,integracao,finalidade' }).select('integracao,finalidade,ambiente,identificador_publico,atualizado_em,credencial').single();
  if (resposta.error || !resposta.data || openMarketplaceSecret(resposta.data.credencial, 'AVANTA_INTEGRATION_SECRETS_KEY') !== dados.valor) {
    throw new Error('Não foi possível verificar a credencial no cofre.');
  }
  const { integracao, finalidade, ambiente, identificador_publico, atualizado_em } = resposta.data;
  return { integracao, finalidade, ambiente, identificador_publico, atualizado_em };
}

export async function lerCredencialIntegracao(db: SupabaseClient, escopo: Escopo) {
  const { data, error } = await db.from('cofre_integracoes').select('credencial,identificador_publico,atualizado_em')
    .eq('empresa_id', escopo.empresaId).eq('ambiente', escopo.ambiente)
    .eq('integracao', escopo.integracao).eq('finalidade', escopo.finalidade).maybeSingle();
  if (error) throw error;
  return data && {
    valor: openMarketplaceSecret(data.credencial, 'AVANTA_INTEGRATION_SECRETS_KEY'), identificadorPublico: data.identificador_publico as string | null,
    atualizadoEm: String(data.atualizado_em),
  };
}
