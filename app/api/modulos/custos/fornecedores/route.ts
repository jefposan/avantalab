import { NextResponse } from 'next/server';
import { autenticarPerfilCobranca } from '@/app/lib/cobranca-servidor';
import { createCommercialSupplierService, createSupabaseCommercialSupplierRepository } from '@/app/vendas/lib/server/commercial-supplier-service.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const perfisEdicao = new Set(['gestor_master', 'administrador', 'operador_completo']);

async function contextoFornecedores(request: Request) {
  const empresaId = new URL(request.url).searchParams.get('empresaId')?.trim() || '';
  if (!empresaId) return NextResponse.json({ ok: false, mensagem: 'Selecione o perfil empresarial.' }, { status: 400 });
  const acesso = await autenticarPerfilCobranca(request, empresaId);
  if (!acesso) return NextResponse.json({ ok: false, mensagem: 'Acesso não autorizado.' }, { status: 403 });
  const { data: instalacao } = await acesso.db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id', empresaId).eq('modulo_id', 'custos').maybeSingle();
  if (!instalacao?.ativo || (instalacao.expira_em && instalacao.expira_em <= new Date().toISOString())) {
    return NextResponse.json({ ok: false, mensagem: 'Custos e Precificação não está ativo neste perfil.' }, { status: 403 });
  }

  return { acesso, empresaId };
}

export async function GET(request: Request) {
  const contexto = await contextoFornecedores(request);
  if (contexto instanceof Response) return contexto;
  const { acesso, empresaId } = contexto;
  const { data: fornecedores, error } = await acesso.db
    .from('vendas_fornecedores')
    .select('id,codigo,razao_social,situacao')
    .eq('empresa_id', empresaId)
    .eq('situacao', 'ativo')
    .order('razao_social');
  if (error) return NextResponse.json({ ok: false, mensagem: 'Não foi possível carregar os fornecedores.' }, { status: 500 });

  return NextResponse.json({
    ok: true,
    fornecedores: (fornecedores || []).map((fornecedor) => ({
      id: String(fornecedor.id),
      codigo: String(fornecedor.codigo || ''),
      nome: String(fornecedor.razao_social || ''),
    })),
  }, { headers: { 'Cache-Control': 'no-store, private' } });
}


export async function POST(request: Request) {
  const contexto = await contextoFornecedores(request);
  if (contexto instanceof Response) return contexto;
  const { acesso, empresaId } = contexto;
  if (!perfisEdicao.has(acesso.vinculo.perfil)) {
    return NextResponse.json({ ok: false, mensagem: 'Seu acesso não permite cadastrar fornecedores em Custos e Precificação.' }, { status: 403 });
  }

  if (Number(request.headers.get('content-length') || 0) > 32_000) {
    return NextResponse.json({ ok: false, mensagem: 'O cadastro ultrapassa o limite permitido.' }, { status: 413 });
  }
  const corpo = await request.json().catch(() => null);
  if (!corpo?.fornecedor || typeof corpo.fornecedor !== 'object' || Array.isArray(corpo.fornecedor)) {
    return NextResponse.json({ ok: false, mensagem: 'Revise os dados do fornecedor.' }, { status: 400 });
  }
  const service = createCommercialSupplierService({ repository: createSupabaseCommercialSupplierRepository({ db: acesso.db }) });
  const resultado = await service.create({
    context: {
      companyId: empresaId, actorId: acesso.usuario.id, moduleId: 'custos',
      active: true, moduleActive: true, effectivePermissions: { 'catalog.edit': true },
    },
    input: corpo.fornecedor,
  });
  const erro = resultado.errors?.[0];
  if (!resultado.ok || !('supplier' in resultado) || !resultado.supplier) {
    return NextResponse.json({ ok: false, mensagem: erro?.message || 'Não foi possível cadastrar o fornecedor.' }, {
      status: erro?.code === 'AV-SUPPLIER-STORAGE' ? 503 : erro?.code === 'AV-SUPPLIER-DUPLICATE' ? 409 : 400,
    });
  }
  const fornecedor = resultado.supplier;
  if (!fornecedor.active) {
    return NextResponse.json({ ok: false, mensagem: 'Já existe um fornecedor inativo com este CNPJ.' }, { status: 409 });
  }
  return NextResponse.json({
    ok: true,
    fornecedor: { id: String(fornecedor.id), codigo: String(fornecedor.code || ''), nome: fornecedor.name },
  }, { headers: { 'Cache-Control': 'no-store, private' } });
}
