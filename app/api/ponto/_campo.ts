import type { SupabaseClient } from '@supabase/supabase-js';
import { autenticarPerfilCobranca } from '../../lib/cobranca-servidor';
import { assinaturaEmpresaLiberada, clientesServidor, usuarioDaRequisicao } from '../recebimentos/_lib';

export const CABECALHO_PONTO_CAMPO = 'x-avanta-ponto-campo';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function localizarVinculoPonto(db: SupabaseClient, empresaId: string, cpf: string) {
  const { data, error } = await db.from('ponto_funcionarios').select('id, user_id')
    .eq('empresa_id', empresaId).eq('cpf', cpf).eq('ativo', true).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const vinculo = await db.from('usuarios_empresa').select('id').eq('empresa_id', empresaId)
    .eq('user_id', data.user_id).eq('perfil', 'funcionario_ponto').eq('status', 'ativo').maybeSingle();
  if (vinculo.error) throw vinculo.error;
  return vinculo.data ? data.id as string : null;
}

export async function autorizarPontoCampo(request: Request, empresaId?: string) {
  if (empresaId && !uuid.test(empresaId)) return null;
  const clientes = clientesServidor();
  if (!clientes) return null;
  const ator = await usuarioDaRequisicao(request, clientes.url, clientes.anonKey);
  if (!ator) return null;
  // A empresa vem do cadastro ligado ao usuário autenticado.
  const db = clientes.admin;
  const colaborador = await db.from('recebimentos_colaboradores').select('empresa_id')
    .eq('user_id', ator.id).eq('ativo', true).maybeSingle();
  if (colaborador.error) throw colaborador.error;
  const empresa = colaborador.data?.empresa_id as string | undefined;
  if (!empresa || (empresaId && empresa !== empresaId)) return null;
  const { data: funcionarioId, error } = await db.rpc('ponto_funcionario_de_campo', { p_ator: ator.id, p_empresa: empresa });
  if (error) throw error;
  if (typeof funcionarioId !== 'string' || !await assinaturaEmpresaLiberada(empresa)) return null;
  return { db, atorId: ator.id, empresaId: empresa, funcionarioId };
}

export async function autorizarPontoFacial(request: Request, empresaId: string) {
  if (request.headers.get(CABECALHO_PONTO_CAMPO) === '1') {
    if (!empresaId) return null;
    const acesso = await autorizarPontoCampo(request, empresaId);
    return acesso && { db: acesso.db, usuario: { id: acesso.funcionarioId } };
  }
  return autenticarPerfilCobranca(request, empresaId);
}
