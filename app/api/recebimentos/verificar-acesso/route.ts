import { NextResponse } from 'next/server';
import { assinaturaEmpresaLiberada, clientesServidor, MODULO_RECEBIMENTOS, respostaErro, usuarioDaRequisicao } from '../_lib';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const clientes = clientesServidor();
    if (!clientes) return respostaErro('Configuração do servidor incompleta.', 500);
    const user = await usuarioDaRequisicao(request, clientes.url, clientes.anonKey);
    if (!user) return respostaErro('Sessão não encontrada.', 401);
    const corpo = await request.json().catch(() => ({}));
    const empresaId = String(corpo.empresaId ?? '').trim();
    if (!empresaId) return respostaErro('Empresa não informada.');

    const { data: colaborador, error: erroColaborador } = await clientes.admin
      .from('recebimentos_colaboradores')
      .select('*')
      .eq('empresa_id', empresaId)
      .eq('user_id', user.id)
      .maybeSingle();
    if (erroColaborador) return NextResponse.json({ ativo: true, indeterminado: true });
    if (!colaborador?.ativo || (!colaborador.pode_recebimentos && !colaborador.pode_servicos && !colaborador.pode_agendamentos && !colaborador.ponto_funcionario_id)) return NextResponse.json({ ativo: false, motivo: 'colaborador' });

    const [{ data: modulo, error: erroModulo }, { data: empresa, error: erroEmpresa }] = await Promise.all([
      clientes.admin
        .from('empresa_modulos')
        .select('id')
        .eq('empresa_id', empresaId)
        .eq('modulo_id', MODULO_RECEBIMENTOS)
        .eq('ativo', true)
        .maybeSingle(),
      clientes.admin
        .from('empresas')
        .select('nome')
        .eq('id', empresaId)
        .maybeSingle(),
    ]);
    const empresaNome = erroEmpresa ? '' : String(empresa?.nome ?? '').trim();
    if (erroModulo) return NextResponse.json({ ativo: true, indeterminado: true, empresaNome });
    const assinaturaAtiva = await assinaturaEmpresaLiberada(empresaId);
    return NextResponse.json({ ativo: Boolean(modulo) && assinaturaAtiva, motivo: !modulo ? 'modulo' : (assinaturaAtiva ? undefined : 'assinatura'), empresaNome, podeRecebimentos: colaborador.pode_recebimentos !== false, podeServicos: colaborador.pode_servicos === true, podeAgendamentos: colaborador.pode_agendamentos === true, podePonto: Boolean(colaborador.ponto_funcionario_id), podeComandoVoz: colaborador.pode_comando_voz !== false });
  } catch (error) {
    console.error('Erro ao verificar acesso de recebimentos:', error);
    return NextResponse.json({ ativo: true, indeterminado: true });
  }
}
