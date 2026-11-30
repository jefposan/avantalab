import { NextResponse } from 'next/server';
import { autenticarPerfilCobranca } from '@/app/lib/cobranca-servidor';

export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'private, no-store' };
const fail = (mensagem: string, status: number) => NextResponse.json({ mensagem }, { status, headers });

async function responder(request: Request) {
  const empresaId = new URL(request.url).searchParams.get('empresaId')?.trim() || '';
  if (!empresaId) return fail('Selecione um perfil.', 400);
  const alteracao = request.method === 'PATCH';
  const acesso = await autenticarPerfilCobranca(request, empresaId, alteracao);
  if (!acesso) return fail('Acesso à aparência do perfil não autorizado.', 403);

  const configuracoes = acesso.db.from('configuracoes');
  let consulta;
  if (alteracao) {
    const body = await request.json().catch(() => null);
    const temaValido = typeof body?.temaEscuro === 'boolean';
    const corValida = typeof body?.corPrimaria === 'string' && /^#[\da-f]{6}$/i.test(body.corPrimaria);
    if ((!temaValido && !corValida) || (body?.corPrimaria !== undefined && !corValida)
      || (body?.temaEscuro !== undefined && !temaValido)) return fail('Aparência inválida.', 400);
    consulta = configuracoes.update({
      ...(temaValido ? { dark_mode: body.temaEscuro } : {}),
      ...(corValida ? { cor_primaria: body.corPrimaria } : {}),
    }).eq('empresa_id', empresaId).select('dark_mode,cor_primaria').maybeSingle();
  } else {
    consulta = configuracoes.select('dark_mode,cor_primaria').eq('empresa_id', empresaId).maybeSingle();
  }
  const { data, error } = await consulta;
  if (error || !data) return fail('Não foi possível acessar a aparência do perfil.', 503);
  return NextResponse.json({ temaEscuro: data.dark_mode === true, corPrimaria: data.cor_primaria || '#003e73' }, { headers });
}

export const GET = responder;
export const PATCH = responder;
