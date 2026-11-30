import { NextResponse } from 'next/server';
import { COBRANCA_ATIVA, assinaturaVigente } from '@/app/lib/cobranca';
import { autenticarPerfilCobranca, resolverEstadoAcesso } from '@/app/lib/cobranca-servidor';
import { obterRegistroModulo } from '@/app/lib/modulos-registro';
import { CRM_TRASH_MS, crmBoard, crmName, newCrmBoard } from '@/app/modules/crm/model';

export const runtime = 'nodejs';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (body: unknown, status = 200) => NextResponse.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});
const fail = (error: string, status: number) => reply({ error }, status);

async function handle(request: Request) {
  const { searchParams } = new URL(request.url);
  const empresaId = searchParams.get('empresaId') ?? '';
  const id = searchParams.get('id');
  const action = searchParams.get('action') ?? '';
  const method = request.method;
  if (!uuid.test(empresaId) || (id !== null && !uuid.test(id))) return fail('Perfil ou quadro inválido.', 400);

  const acesso = await autenticarPerfilCobranca(request, empresaId);
  if (!acesso) return fail('Acesso não autorizado.', 403);
  const manifesto = obterRegistroModulo('crm')!;
  const nivel = manifesto.permissoes[acesso.vinculo.perfil as keyof typeof manifesto.permissoes];
  if (!nivel || (method !== 'GET' && nivel === 'visualizar')) return fail('Ação não permitida para este usuário.', 403);

  const [instalacao, estado] = await Promise.all([
    acesso.db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id', empresaId).eq('modulo_id', 'crm').maybeSingle(),
    COBRANCA_ATIVA ? resolverEstadoAcesso(empresaId) : null,
  ]);
  if (instalacao.error) return fail('Não foi possível conferir a instalação.', 503);
  if (!instalacao.data?.ativo || (instalacao.data.expira_em && Date.parse(instalacao.data.expira_em) <= Date.now())
    || (COBRANCA_ATIVA && (!estado || estado.tipoPerfil !== 'empresa' || !assinaturaVigente(estado)))) {
    return fail('O CRM não está ativo neste perfil.', 403);
  }

  const db = acesso.db;
  const lixeira = ['trash', 'archive', 'restore'].includes(action);
  if (lixeira && !acesso.podeGerenciar) return fail('Somente administradores podem acessar a lixeira.', 403);
  const agora = new Date();
  const limite = new Date(agora.getTime() - CRM_TRASH_MS).toISOString();
  if (method === 'GET' && action === 'trash') {
    const { data, error } = await db.from('crm_quadros').select('id,nome,excluido_em')
      .eq('empresa_id', empresaId).gt('excluido_em', limite).order('excluido_em', { ascending: false });
    if (error) return fail('Não foi possível carregar a lixeira.', 503);
    return reply({ crms: data.map(row => ({
      id: row.id, name: row.nome,
      expiresAt: new Date(Date.parse(row.excluido_em) + CRM_TRASH_MS).toISOString(),
    })) });
  }
  if (method === 'POST' && action === 'restore' && id) {
    const { data, error } = await db.from('crm_quadros').update({ excluido_em: null, atualizado_em: agora.toISOString() })
      .eq('empresa_id', empresaId).eq('id', id).gt('excluido_em', limite).select('id,nome').maybeSingle();
    if (error) return fail('Não foi possível restaurar o CRM.', 503);
    return data ? reply({ id: data.id, name: data.nome }) : fail('O CRM não está mais disponível para restauração.', 404);
  }
  if (method === 'GET' && action === 'bootstrap') {
    const { data, error } = await db.from('crm_quadros').select('id,nome').eq('empresa_id', empresaId).is('excluido_em', null).order('criado_em').order('id');
    if (error) return fail('Não foi possível carregar os CRMs deste perfil.', 503);
    return reply({ crms: data.map(row => ({ id: row.id, name: row.nome })) });
  }
  if (method === 'GET' && action === 'board' && id) {
    const { data, error } = await db.from('crm_quadros').select('revisao,documento').eq('empresa_id', empresaId).eq('id', id).is('excluido_em', null).maybeSingle();
    if (error) return fail('Não foi possível carregar o CRM.', 503);
    return data ? reply({ revision: data.revisao, data: data.documento }) : fail('CRM não encontrado.', 404);
  }

  if (!['POST', 'PUT'].includes(method)) return fail('Ação desconhecida.', 404);
  const raw = await request.text();
  if (raw.length > 4_000_000) return fail('Os dados excedem o limite do quadro.', 413);
  const body = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!body || typeof body !== 'object') return fail('Dados inválidos.', 400);

  if (method === 'POST' && action === 'archive' && id) {
    const revision = body.revision;
    if (!Number.isInteger(revision) || revision < 0 || revision >= 2147483647) return fail('Revisão inválida.', 400);
    const { data, error } = await db.from('crm_quadros').update({
      excluido_em: agora.toISOString(), revisao: revision + 1, atualizado_em: agora.toISOString(),
    }).eq('empresa_id', empresaId).eq('id', id).eq('revisao', revision).is('excluido_em', null).select('id').maybeSingle();
    if (error) return fail('Não foi possível mover o CRM para a lixeira.', 503);
    return data ? reply({ ok: true }) : fail('Este CRM mudou em outra aba. Recarregue antes de excluir.', 409);
  }

  if (method === 'POST' && action === 'board' && !id) {
    const name = crmName.safeParse(body.name);
    if (!name.success) return fail('Informe um nome válido para o CRM.', 400);
    const { data, error } = await db.from('crm_quadros').insert({
      empresa_id: empresaId, nome: name.data, documento: newCrmBoard(name.data),
    }).select('id,nome').single();
    if (error?.code === '23505') return fail('Este nome já está em uso ou reservado na lixeira.', 409);
    if (error || !data) return fail('Não foi possível criar o CRM.', 503);
    return reply({ id: data.id, name: data.nome }, 201);
  }
  if (method === 'PUT' && action === 'board' && id) {
    const board = crmBoard.safeParse(body.data);
    const revision = body.revision;
    if (!board.success || !Number.isInteger(revision) || revision < 0 || revision >= 2147483647) return fail('Dados do CRM inválidos.', 400);
    const { data, error } = await db.from('crm_quadros').update({
      nome: board.data.name, documento: board.data, revisao: revision + 1, atualizado_em: new Date().toISOString(),
    }).eq('empresa_id', empresaId).eq('id', id).eq('revisao', revision).is('excluido_em', null).select('revisao').maybeSingle();
    if (error?.code === '23505') return fail('Este nome já está em uso ou reservado na lixeira.', 409);
    if (error) return fail('Não foi possível salvar o CRM.', 503);
    return data ? reply({ revision: data.revisao }) : fail('Este CRM mudou em outra aba ou não está disponível. Recarregue antes de salvar.', 409);
  }
  if (method === 'PUT' && action === 'profile') {
    if (!acesso.podeGerenciar) return fail('Somente administradores podem alterar a aparência.', 403);
    if (!['light', 'dark'].includes(body.theme)) return fail('Aparência inválida.', 400);
    const { data, error } = await db.from('configuracoes').update({ dark_mode: body.theme === 'dark' })
      .eq('empresa_id', empresaId).select('empresa_id').maybeSingle();
    return error || !data ? fail('Não foi possível salvar a aparência.', 503) : reply({ ok: true });
  }
  return fail('Ação desconhecida.', 404);
}

async function guarded(request: Request) {
  try { return await handle(request); }
  catch { return fail('Não foi possível concluir a operação no CRM.', 503); }
}
export const GET = guarded;
export const POST = guarded;
export const PUT = guarded;
