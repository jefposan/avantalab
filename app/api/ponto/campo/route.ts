import { NextResponse } from 'next/server';
import { autorizarPontoCampo } from '../_campo';
import { cobrancaFacialPermiteUso } from '../../../lib/ponto-facial-cobranca';

const tipos = ['entrada', 'saida_refeicao', 'retorno_refeicao', 'saida'];
const camposConfig = 'latitude, longitude, raio_m, reconhecimento_facial_status, reconhecimento_facial_tipos';
const dataLocal = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());

function json(dados: object, status = 200) {
  return NextResponse.json(dados, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => ({}));
    const acesso = await autorizarPontoCampo(request);
    if (!acesso) return json({ mensagem: 'O Controle de ponto não está disponível para seu acesso. Fale com o gestor ou entre novamente.' }, 403);
    const { db, atorId, empresaId, funcionarioId } = acesso;
    const configuracao = () => db.from('ponto_config').select(camposConfig).eq('empresa_id', empresaId).maybeSingle();
    const registros = () => db.from('ponto_registros').select('id, tipo, registrado_em, dia, distancia_m')
      .eq('empresa_id', empresaId).eq('user_id', funcionarioId);

    if (corpo.acao === 'contexto') {
      const [funcionario, empresa, config, hoje] = await Promise.all([
        db.from('ponto_funcionarios').select('nome, cargo, ativo, dias_trabalho, hora_entrada, hora_saida, empresa_id')
          .eq('empresa_id', empresaId).eq('user_id', funcionarioId).single(),
        db.from('empresas').select('id, nome').eq('id', empresaId).single(),
        configuracao(),
        registros().eq('dia', dataLocal()).order('registrado_em'),
      ]);
      if (funcionario.error || empresa.error || config.error || hoje.error) throw new Error('Falha na consulta de ponto');
      return json({ funcionario: funcionario.data, empresa: empresa.data, configuracao: config.data, hoje: hoje.data });
    }
    if (corpo.acao === 'registros') {
      let consulta = registros();
      if (corpo.inicio != null) {
        if (typeof corpo.inicio !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(corpo.inicio)) return json({ mensagem: 'Data inválida.' }, 400);
        consulta = consulta.gte('dia', corpo.inicio);
      }
      const { data, error } = await consulta.order('registrado_em');
      if (error) throw error;
      return json({ registros: data });
    }
    if (corpo.acao !== 'registrar' || !tipos.includes(corpo.tipo)) return json({ mensagem: 'Marcação inválida.' }, 400);
    const [config, facial, assinatura] = await Promise.all([
      configuracao(),
      db.from('ponto_facial_funcionarios').select('status').eq('empresa_id', empresaId).eq('funcionario_user_id', funcionarioId).maybeSingle(),
      db.from('ponto_facial_assinaturas').select('status, valido_ate').eq('empresa_id', empresaId).maybeSingle(),
    ]);
    if (config.error || facial.error || assinatura.error) throw new Error('Falha na consulta facial');
    const tiposFaciais = config.data?.reconhecimento_facial_tipos ?? ['entrada'];
    const exigeFacial = facial.data?.status === 'ativo' && Boolean(config.data)
      && !['desativado', 'suspenso'].includes(config.data?.reconhecimento_facial_status)
      && cobrancaFacialPermiteUso(assinatura.data)
      && Array.isArray(tiposFaciais) && tiposFaciais.includes(corpo.tipo);
    const { data, error } = await db.rpc('ponto_registrar_de_campo', {
      p_ator: atorId, p_empresa: empresaId, p_funcionario: funcionarioId, p_tipo: corpo.tipo,
      p_lat: Number.isFinite(corpo.latitude) ? corpo.latitude : null,
      p_lng: Number.isFinite(corpo.longitude) ? corpo.longitude : null,
      p_precisao: Number.isFinite(corpo.precisao_m) ? corpo.precisao_m : null,
      p_dispositivo: request.headers.get('user-agent') || '',
      p_sessao_facial: typeof corpo.sessaoFacial === 'string' && /^[a-z0-9-]{8,128}$/i.test(corpo.sessaoFacial) ? corpo.sessaoFacial : null,
      p_exigir_facial: exigeFacial,
    }).single();
    if (error?.code === '22023') return json({ mensagem: error.message }, 400);
    if (error?.code === '42501') return json({ mensagem: 'O acesso ao Controle de ponto foi desativado.' }, 403);
    if (error) throw error;
    return json({ registro: data });
  } catch {
    return json({ mensagem: 'Não foi possível acessar o Controle de ponto agora. Tente novamente.' }, 503);
  }
}
