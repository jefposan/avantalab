import { NextResponse } from 'next/server';
import { criarAssinaturaAsaas, criarClienteAsaas, listarClientesAsaasPorReferencia, listarCobrancasAssinaturaAsaas, removerAssinaturaAsaas } from '../../../../lib/asaas';
import { calcularFimPeriodoPago, STATUS_FATURA_PAGA } from '../../../../lib/cobranca-fluxo';
import { autenticarPerfilCobranca, resolverEstadoAcesso } from '../../../../lib/cobranca-servidor';
import { validarCpf, validarCnpj } from '../../../../lib/cadastro-perfil';
import { normalizarEmail, validarEmail, emailTecnicoUsuario } from '../../../../lib/email';
import { assinaturaVigente } from '../../../../lib/cobranca';
import { normalizarPlanoComercial, VALOR_MODULO_AVULSO_MENSAL } from '../../../../lib/planos-comerciais';
import { crmDisponivelEmTesteLocal } from '@/app/lib/crm-catalogo-local';
import { MENSAGEM_MODULO_EM_FINALIZACAO, moduloDisponivelParaEmpresa } from '../../../../lib/modulos-disponibilidade';

export const runtime = 'nodejs';

const STATUS_PAGAVEL = new Set(['PENDING', 'OVERDUE']);

function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

// Uma assinatura recorrente por módulo, exclusivamente para o Business.
// A ativação em empresa_modulos é feita apenas pelo webhook após pagamento.
export async function POST(request: Request) {
  const corpo = await request.json().catch(() => ({}));
  const empresaId = String(corpo.empresaId || '').trim();
  const moduloId = String(corpo.moduloId || '').trim();
  if (!empresaId || !moduloId) return NextResponse.json({ erro: true, mensagem: 'Dados inválidos.' }, { status: 400 });

  const acesso = await autenticarPerfilCobranca(request, empresaId, true);
  if (!acesso) return NextResponse.json({ erro: true, mensagem: 'Acesso não autorizado.' }, { status: 403 });
  if (!moduloDisponivelParaEmpresa(moduloId, empresaId)) {
    return NextResponse.json({ erro: true, mensagem: MENSAGEM_MODULO_EM_FINALIZACAO }, { status: 404 });
  }

  const estado = await resolverEstadoAcesso(empresaId);
  if (!estado || !assinaturaVigente(estado) || normalizarPlanoComercial(estado.plano) !== 'business') {
    return NextResponse.json({ erro: true, mensagem: 'Módulos avulsos estão disponíveis apenas para uma assinatura Business ativa.' }, { status: 409 });
  }

  const { data: perfil, error: erroPerfil } = await acesso.db.from('empresas')
    .select('assinatura_origem_empresa_id').eq('id', empresaId).maybeSingle();
  if (erroPerfil || !perfil) return NextResponse.json({ erro: true, mensagem: 'Não foi possível conferir o perfil de cobrança.' }, { status: 503 });
  const empresaCobrancaId = perfil?.assinatura_origem_empresa_id || empresaId;
  const [{ data: modulo }, { data: empresa }, { data: custos }, { data: assinaturaPrincipal, error: erroPrincipal }, { data: existente, error: erroExistente }] = await Promise.all([
    acesso.db.from('modulos').select('id, nome, disponivel, perfis').eq('id', moduloId).maybeSingle(),
    acesso.db.from('empresas').select('tipo_perfil').eq('id', empresaId).maybeSingle(),
    moduloId === 'vendas'
      ? acesso.db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id', empresaId).eq('modulo_id', 'custos').maybeSingle()
      : Promise.resolve({ data: null }),
    acesso.db.from('assinaturas').select('gateway_customer_id').eq('empresa_id', empresaCobrancaId).maybeSingle(),
    acesso.db.from('assinaturas_modulos').select('status, gateway_subscription_id, valido_ate').eq('empresa_id', empresaId).eq('modulo_id', moduloId).maybeSingle(),
  ]);
  if (erroPrincipal || erroExistente) return NextResponse.json({ erro: true, mensagem: 'Não foi possível conferir as assinaturas deste perfil.' }, { status: 503 });
  if (!modulo || (!modulo.disponivel && !(moduloId === 'crm' && crmDisponivelEmTesteLocal(empresaId)))) return NextResponse.json({ erro: true, mensagem: 'Módulo indisponível.' }, { status: 404 });
  const tipoPerfil = empresa?.tipo_perfil === 'pessoal' ? 'pessoal' : 'empresa';
  if (!Array.isArray(modulo.perfis) || !modulo.perfis.includes(tipoPerfil)) {
    return NextResponse.json({ erro: true, mensagem: 'Módulo indisponível para este tipo de perfil.' }, { status: 404 });
  }
  const custosExpirado = custos?.expira_em && new Date(custos.expira_em) <= new Date();
  if (moduloId === 'vendas' && (custos?.ativo !== true || custosExpirado)) {
    return NextResponse.json({ erro: true, mensagem: 'Instale primeiro o módulo Custos e Precificação neste perfil.' }, { status: 409 });
  }

  if (existente?.status === 'ativa' || existente?.status === 'inadimplente') {
    return NextResponse.json({ erro: true, mensagem: 'Este módulo já possui uma assinatura. Use o gerenciamento do módulo.' }, { status: 409 });
  }
  if (existente?.status === 'cancelada') {
    if (existente.valido_ate && new Date(existente.valido_ate) > new Date()) {
      return NextResponse.json({ erro: true, mensagem: 'O cancelamento já está agendado e o acesso permanece ativo até o fim do período pago.' }, { status: 409 });
    }
  }

  if (existente?.gateway_subscription_id) {
    const cobrancas = await listarCobrancasAssinaturaAsaas(existente.gateway_subscription_id);
    if (!cobrancas.ok) {
      return NextResponse.json({ erro: true, mensagem: 'Não foi possível verificar a cobrança anterior do módulo.' }, { status: 502 });
    }
    const pagamentos = cobrancas.data?.data || [];
    const possuiPagamentoVigente = pagamentos.some((item) => STATUS_FATURA_PAGA.has(item.status || ''))
      && !!calcularFimPeriodoPago(pagamentos, 'mensal', existente.valido_ate);
    if (possuiPagamentoVigente) {
      return NextResponse.json({
        erro: true,
        mensagem: 'Este módulo já possui pagamento registrado. Atualize a página antes de tentar novamente.',
      }, { status: 409 });
    }
    const pendente = cobrancas.data?.data?.find((item) => item.invoiceUrl && STATUS_PAGAVEL.has(item.status || ''));
    if (pendente?.invoiceUrl && existente.status !== 'cancelada') {
      return NextResponse.json({ ok: true, reutilizada: true, invoiceUrl: pendente.invoiceUrl, assinaturaId: existente.gateway_subscription_id });
    }
    const removida = await removerAssinaturaAsaas(existente.gateway_subscription_id);
    if (!removida.ok && removida.status !== 404) {
      return NextResponse.json({ erro: true, mensagem: 'Não foi possível substituir a cobrança anterior do módulo.' }, { status: 502 });
    }
  }

  let clienteId = assinaturaPrincipal?.gateway_customer_id;
  if (!clienteId && estado.status === 'cortesia') {
    // Reutiliza o cliente da empresa em caso de interrupção após o cadastro no Asaas.
    const referencia = await listarClientesAsaasPorReferencia(empresaCobrancaId);
    if (!referencia.ok || !Array.isArray(referencia.data?.data)) {
      return NextResponse.json({ erro: true, mensagem: 'Não foi possível verificar o cadastro no Asaas. Tente novamente.' }, { status: 502 });
    }
    const encontrados = referencia.data.data;
    if (referencia.data.hasMore || encontrados.length > 1 || encontrados.some(item => item.externalReference !== empresaCobrancaId || !item.id)) {
      return NextResponse.json({ erro: true, mensagem: 'O cadastro de cobrança precisa ser conferido pelo suporte.' }, { status: 409 });
    }
    clienteId = encontrados[0]?.id;
    if (!clienteId) {
      const { data: cadastro, error } = await acesso.db.from('cadastros_perfil')
        .select('razao_social,nome_responsavel,nome_fantasia,documento,email_empresa,telefone,whatsapp')
        .eq('empresa_id', empresaCobrancaId).maybeSingle();
      if (error) return NextResponse.json({ erro: true, mensagem: 'Não foi possível consultar o cadastro do perfil.' }, { status: 503 });
      const name = (cadastro?.razao_social || cadastro?.nome_responsavel || cadastro?.nome_fantasia || '').trim();
      const cpfCnpj = String(cadastro?.documento || '').replace(/\D/g, '');
      const email = normalizarEmail(cadastro?.email_empresa);
      const mobilePhone = String(cadastro?.whatsapp || cadastro?.telefone || '').replace(/\D/g, '');
      if (name.length < 3 || (!validarCpf(cpfCnpj) && !validarCnpj(cpfCnpj))) {
        return NextResponse.json({
          erro: true, codigo: 'cadastro_cobranca_incompleto',
          mensagem: 'Complete o nome e o CPF ou CNPJ no cadastro do perfil para assinar o módulo.',
        }, { status: 422 });
      }
      const cliente = await criarClienteAsaas({
        name, cpfCnpj, externalReference: empresaCobrancaId,
        ...(validarEmail(email) && !emailTecnicoUsuario(email) ? { email } : {}),
        ...(mobilePhone.length >= 10 && mobilePhone.length <= 13 ? { mobilePhone } : {}),
      });
      if (!cliente.ok || !cliente.data?.id) {
        return NextResponse.json({ erro: true, mensagem: 'Não foi possível preparar o cadastro de cobrança no Asaas.' }, { status: 502 });
      }
      clienteId = cliente.data.id;
    }
  }
  if (!clienteId) return NextResponse.json({ erro: true, mensagem: 'Não foi possível localizar o cadastro de cobrança deste perfil.' }, { status: 409 });

  const criada = await criarAssinaturaAsaas({
    customer: clienteId,
    billingType: 'UNDEFINED',
    value: VALOR_MODULO_AVULSO_MENSAL,
    nextDueDate: hojeSaoPaulo(),
    cycle: 'MONTHLY',
    description: `AvantaLab — módulo ${modulo.nome} (mensal)`,
    externalReference: `modulo:${empresaId}:${moduloId}`,
  });
  if (!criada.ok || !criada.data?.id) return NextResponse.json({ erro: true, mensagem: criada.erro || 'Não foi possível criar a assinatura do módulo.' }, { status: 502 });

  const cobrancas = await listarCobrancasAssinaturaAsaas(criada.data.id);
  const pendente = cobrancas.data?.data?.find((item) => item.invoiceUrl && STATUS_PAGAVEL.has(item.status || ''));
  const base = {
    empresa_id: empresaId,
    modulo_id: moduloId,
    status: 'expirada',
    ciclo: 'mensal',
    valor: VALOR_MODULO_AVULSO_MENSAL,
    gateway: 'asaas',
    gateway_customer_id: clienteId,
    gateway_subscription_id: criada.data.id,
    valido_ate: null,
    atualizado_em: new Date().toISOString(),
  };
  const { error: erroPersistencia } = await acesso.db.from('assinaturas_modulos').upsert(base, { onConflict: 'empresa_id,modulo_id' });
  if (erroPersistencia) {
    await removerAssinaturaAsaas(criada.data.id).catch(() => null);
    return NextResponse.json({
      erro: true,
      mensagem: 'A cobrança foi desfeita porque não foi possível registrar a assinatura do módulo.',
    }, { status: 500 });
  }

  return NextResponse.json({ ok: true, invoiceUrl: pendente?.invoiceUrl || null, assinaturaId: criada.data.id });
}
