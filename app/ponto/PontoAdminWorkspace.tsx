'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/app/lib/supabase';
import PontoAdminModal, {type AbaPontoAdmin,type DocumentoRepP,type EstadoAssinaturaPonto,type EventoAuditoriaPonto,type FuncionarioFacialPonto,type FuncionarioPonto,type PontoConfig,type PontoDiaNaoUtil,type ResultadoCobrancaFacial} from '@/app/components/PontoAdminModal';
import type {EstadoCobrancaFacial} from '@/app/lib/ponto-facial-cobranca';
export default function PontoAdminWorkspace({empresaId,acessoUsuarioAtualId,darkMode,abaInicial='lista',relatorioInicial=null,onFechar,onPronto}:{empresaId:string;acessoUsuarioAtualId:string;darkMode:boolean;abaInicial?:AbaPontoAdmin;relatorioInicial?:{funcionarioUserId:string;data:string}|null;onFechar:()=>void;onPronto:()=>void}){
 const podeGerenciarPonto=true; // Workspace só monta após confirmação no servidor.
  const [modalPontoAdmin, setModalPontoAdmin] = useState(false);
  const [abaInicialPontoAdmin, setAbaInicialPontoAdmin] = useState<AbaPontoAdmin>(abaInicial);
  const [instanciaPontoAdmin, setInstanciaPontoAdmin] = useState(0);
  const [relatorioInicialPonto, setRelatorioInicialPonto] = useState<{ funcionarioUserId: string; data: string } | null>(relatorioInicial);
  const [pontoFuncionarios, setPontoFuncionarios] = useState<FuncionarioPonto[]>([]);
  const [pontoFuncCarregando, setPontoFuncCarregando] = useState(false);
  const [pontoProntoEmpresa, setPontoProntoEmpresa] = useState('');
  const [conteudoProntoEmpresa, setConteudoProntoEmpresa] = useState('');
  const [pontoConfig, setPontoConfig] = useState<PontoConfig>(null);
  const [pontoFuncionariosFacial, setPontoFuncionariosFacial] = useState<FuncionarioFacialPonto[]>([]);
  const [pontoCobrancaFacial, setPontoCobrancaFacial] = useState<EstadoCobrancaFacial | null>(null);
  const [pontoDiasNaoUteis, setPontoDiasNaoUteis] = useState<PontoDiaNaoUtil[]>([]);
  const [pontoDiasNaoUteisCarregando, setPontoDiasNaoUteisCarregando] = useState(false);
  const [pontoResumoDia, setPontoResumoDia] = useState<Array<{
    userId: string;
    nome: string;
    status: 'atraso' | 'falta' | 'incompleto';
    falhas?: string[];
  }>>([]);
  const [pontoResumoCarregando, setPontoResumoCarregando] = useState(true);
  const [pontoFuncionariosHoje, setPontoFuncionariosHoje] = useState(0);
  async function carregarFuncionariosPonto() {
    if (!empresaId) return;
    setPontoFuncCarregando(true);
    try {
      const principal = await supabase
        .from('ponto_funcionarios')
        .select('id, user_id, nome, login, cpf, cargo, ativo, hora_entrada, hora_saida, dias_trabalho')
        .eq('empresa_id', empresaId)
        .order('nome', { ascending: true });
      if (!principal.error && principal.data) {
        setPontoFuncionarios(principal.data as FuncionarioPonto[]);
      } else {
        // Compatibilidade: se a coluna cpf ainda não existir, recarrega sem ela
        // (evita lista vazia "como se os funcionários tivessem sido apagados").
        console.error('Erro ao carregar funcionários (tentando sem cpf):', principal.error);
        const fallback = await supabase
          .from('ponto_funcionarios')
          .select('id, user_id, nome, login, cargo, ativo, hora_entrada, hora_saida, dias_trabalho')
          .eq('empresa_id', empresaId)
          .order('nome', { ascending: true });
        if (!fallback.error && fallback.data) {
          const comCpf = fallback.data.map((f: Record<string, unknown>) => ({ ...f, cpf: null }));
          setPontoFuncionarios(comCpf as unknown as FuncionarioPonto[]);
        }
      }
    } catch (e) {
      console.error('Erro inesperado ao carregar funcionários de ponto:', e);
    }
    setPontoFuncCarregando(false);
    setPontoProntoEmpresa(empresaId);
  }

  function diaNaoUtilPontoNaData(iso: string, lista: PontoDiaNaoUtil[] = pontoDiasNaoUteis) {
    const md = iso.slice(5);
    return lista.some((item) => {
      if (!item.recorrente_anual) return iso >= item.data_inicio && iso <= item.data_fim;
      const inicio = item.data_inicio.slice(5);
      const fim = item.data_fim.slice(5);
      return inicio <= fim ? md >= inicio && md <= fim : md >= inicio || md <= fim;
    });
  }

  async function carregarDiasNaoUteisPonto() {
    if (!empresaId) return [];
    setPontoDiasNaoUteisCarregando(true);
    try {
      const { data, error } = await supabase
        .from('ponto_dias_nao_uteis')
        .select('id, empresa_id, data_inicio, data_fim, tipo, descricao, recorrente_anual, criado_em')
        .eq('empresa_id', empresaId)
        .order('data_inicio', { ascending: false });
      if (error) {
        console.error('carregarDiasNaoUteisPonto', error);
        return pontoDiasNaoUteis;
      }
      const lista = (data || []) as PontoDiaNaoUtil[];
      setPontoDiasNaoUteis(lista);
      return lista;
    } catch (error) {
      console.error('Erro inesperado ao carregar dias não úteis do ponto:', error);
      return pontoDiasNaoUteis;
    } finally {
      setPontoDiasNaoUteisCarregando(false);
    }
  }

  async function carregarResumoPontoDashboard() {
    if (!empresaId || !podeGerenciarPonto) return;
    try {
      const agora = new Date();
      const dataPartes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
      }).format(agora);
      const horaPartes = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(agora);
      const parteHora = (tipo: string) => Number(horaPartes.find((p) => p.type === tipo)?.value || 0);
      const minutosAgora = parteHora('hour') * 60 + parteHora('minute');
      const [ano, mes, dia] = dataPartes.split('-').map(Number);
      const diaSemana = new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
      const minutosHorario = (valor: string | null) => {
        const match = String(valor || '').match(/^(\d{1,2}):(\d{2})/);
        return match ? Number(match[1]) * 60 + Number(match[2]) : null;
      };

      const [funcionariosResp, registrosResp, diasNaoUteisResp] = await Promise.all([
        supabase
          .from('ponto_funcionarios')
          .select('user_id, nome, hora_entrada, hora_saida, dias_trabalho')
          .eq('empresa_id', empresaId)
          .eq('ativo', true)
          .order('nome', { ascending: true }),
        supabase
          .from('ponto_registros')
          .select('user_id, tipo, registrado_em')
          .eq('empresa_id', empresaId)
          .eq('dia', dataPartes)
          .order('registrado_em', { ascending: true }),
        supabase
          .from('ponto_dias_nao_uteis')
          .select('id, empresa_id, data_inicio, data_fim, tipo, descricao, recorrente_anual, criado_em')
          .eq('empresa_id', empresaId),
      ]);
      if (funcionariosResp.error || registrosResp.error) return;
      const diasNaoUteis = diasNaoUteisResp.error ? pontoDiasNaoUteis : (diasNaoUteisResp.data || []) as PontoDiaNaoUtil[];
      if (!diasNaoUteisResp.error) setPontoDiasNaoUteis(diasNaoUteis);
      if (diaNaoUtilPontoNaData(dataPartes, diasNaoUteis)) {
        setPontoFuncionariosHoje(0);
        setPontoResumoDia([]);
        return;
      }

      const registrosPorUsuario = new Map<string, Array<{ tipo: string; registrado_em: string }>>();
      (registrosResp.data || []).forEach((registro) => {
        const lista = registrosPorUsuario.get(registro.user_id) || [];
        lista.push(registro);
        registrosPorUsuario.set(registro.user_id, lista);
      });

      type ItemResumoPonto = { userId: string; nome: string; status: 'atraso' | 'falta' | 'incompleto'; falhas?: string[] };
      const tiposObrigatorios = ['entrada', 'saida_refeicao', 'retorno_refeicao', 'saida'];
      const rotulosFalha: Record<string, string> = {
        entrada: 'Entrada',
        saida_refeicao: 'Saída almoço',
        retorno_refeicao: 'Retorno almoço',
        saida: 'Saída',
      };
      const resumo = (funcionariosResp.data || []).reduce<ItemResumoPonto[]>((itens, funcionario) => {
        const temEscalaFixa = Array.isArray(funcionario.dias_trabalho) && funcionario.dias_trabalho.length > 0;
        if (!funcionario.user_id || !temEscalaFixa || !funcionario.dias_trabalho.includes(diaSemana)) return itens;
        const entradaPrevista = minutosHorario(funcionario.hora_entrada);
        const saidaPrevista = minutosHorario(funcionario.hora_saida);
        const registros = registrosPorUsuario.get(funcionario.user_id) || [];
        const tipos = new Set(registros.map((registro) => registro.tipo));

        if (saidaPrevista !== null && minutosAgora > saidaPrevista + 10) {
          if (registros.length === 0) {
            itens.push({ userId: funcionario.user_id, nome: funcionario.nome, status: 'falta' });
            return itens;
          }
          const falhas = tiposObrigatorios
            .filter((tipo) => !tipos.has(tipo))
            .map((tipo) => rotulosFalha[tipo]);
          if (falhas.length > 0) {
            itens.push({ userId: funcionario.user_id, nome: funcionario.nome, status: 'incompleto', falhas });
            return itens;
          }
        }

        const entrada = registros.find((registro) => registro.tipo === 'entrada');
        if (entradaPrevista !== null) {
          if (!entrada && minutosAgora > entradaPrevista + 10) {
            itens.push({ userId: funcionario.user_id, nome: funcionario.nome, status: 'atraso' });
            return itens;
          }
          if (entrada) {
            const entradaPartes = new Intl.DateTimeFormat('pt-BR', {
              timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
            }).formatToParts(new Date(entrada.registrado_em));
            const horaEntrada = Number(entradaPartes.find((p) => p.type === 'hour')?.value || 0) * 60
              + Number(entradaPartes.find((p) => p.type === 'minute')?.value || 0);
            if (horaEntrada > entradaPrevista + 10) {
              itens.push({ userId: funcionario.user_id, nome: funcionario.nome, status: 'atraso' });
              return itens;
            }
          }
        }
        return itens;
      }, []);
      setPontoFuncionariosHoje((funcionariosResp.data || []).filter((funcionario) => (
        funcionario.user_id
        && Array.isArray(funcionario.dias_trabalho)
        && funcionario.dias_trabalho.length > 0
        && funcionario.dias_trabalho.includes(diaSemana)
      )).length);
      setPontoResumoDia(resumo);
    } catch (error) {
      console.error('Erro ao carregar resumo diário do ponto:', error);
    } finally {
      setPontoResumoCarregando(false);
    }
  }

  async function criarFuncionarioPonto(dados: { nome: string; cpf: string; senha: string; cargo: string; horaEntrada?: string; horaSaida?: string; diasTrabalho?: number[] }) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return { erro: true, mensagem: 'Sessão não encontrada. Faça login novamente.' };
      const resp = await fetch('/api/criar-funcionario-ponto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ empresaId, ...dados }),
      });
      const r = await resp.json();
      if (!resp.ok || r.erro) return { erro: true, mensagem: r.mensagem || 'Não foi possível cadastrar.' };
      await carregarFuncionariosPonto();
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao cadastrar funcionário.' };
    }
  }

  async function carregarPontoConfig() {
    if (!empresaId) return;
    try {
      const { data, error } = await supabase
        .from('ponto_config')
        .select('latitude, longitude, raio_m, reconhecimento_facial_status, reconhecimento_facial_valor_centavos, reconhecimento_facial_franquia_mensal, reconhecimento_facial_tipos')
        .eq('empresa_id', empresaId)
        .maybeSingle();
      if (!error) {
        const raioConfig = Math.min(10000, Math.max(1, Number(data?.raio_m ?? 100) || 100));
        setPontoConfig(data ? {
          latitude: data.latitude,
          longitude: data.longitude,
          raio_m: raioConfig,
          reconhecimento_facial_status: data.reconhecimento_facial_status || 'desativado',
          reconhecimento_facial_valor_centavos: Number(data.reconhecimento_facial_valor_centavos || 1490),
          reconhecimento_facial_franquia_mensal: Number(data.reconhecimento_facial_franquia_mensal || 120),
          reconhecimento_facial_tipos: data.reconhecimento_facial_tipos || ['entrada'],
        } : { latitude: null, longitude: null, raio_m: 100, reconhecimento_facial_status: 'desativado', reconhecimento_facial_valor_centavos: 1490, reconhecimento_facial_franquia_mensal: 120 });
      }
    } catch {}
  }

  async function salvarPontoConfig(dados: { latitude: number; longitude: number; raio_m: number }) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const raioConfig = Math.min(10000, Math.max(1, Number(dados.raio_m) || 100));
      const { error } = await supabase
        .from('ponto_config')
        .upsert({ empresa_id: empresaId, latitude: dados.latitude, longitude: dados.longitude, raio_m: raioConfig, atualizado_em: new Date().toISOString() }, { onConflict: 'empresa_id' });
      if (error) { console.error('salvarPontoConfig', error); return { erro: true, mensagem: 'Não foi possível salvar o local.' }; }
      setPontoConfig((atual) => ({
        latitude: dados.latitude,
        longitude: dados.longitude,
        raio_m: raioConfig,
        reconhecimento_facial_status: atual?.reconhecimento_facial_status || 'desativado',
        reconhecimento_facial_valor_centavos: atual?.reconhecimento_facial_valor_centavos || 1490,
        reconhecimento_facial_franquia_mensal: atual?.reconhecimento_facial_franquia_mensal || 120,
      }));
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao salvar o local da empresa.' };
    }
  }

  async function carregarFuncionariosFacialPonto() {
    if (!empresaId) return;
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return;
      const resposta = await fetch(`/api/ponto/reconhecimento-facial/configuracao?empresaId=${encodeURIComponent(empresaId)}`, { headers: { Authorization: `Bearer ${token}` } });
      const resultado = await resposta.json().catch(() => null);
      if (resposta.ok && !resultado?.erro) {
        setPontoFuncionariosFacial(resultado.funcionarios || []);
        setPontoCobrancaFacial(resultado.cobranca || null);
      }
    } catch { /* a aba mostra seleção vazia até a próxima abertura */ }
  }

  async function executarCobrancaFacialPonto(
    acao: 'resumir' | 'contratar' | 'cancelar',
    funcionariosIds: string[] = [],
    tiposMarcacao: string[] = [],
    desativarAgora = false,
  ): Promise<ResultadoCobrancaFacial> {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return { erro: true, mensagem: 'Sessão não encontrada. Faça login novamente.' };
      const resposta = await fetch('/api/ponto/reconhecimento-facial/cobranca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ empresaId, acao, funcionariosIds, tiposMarcacao, aceite: true, desativarAgora }),
      });
      const resultado = await resposta.json().catch(() => null);
      if (!resposta.ok || resultado?.erro) return { erro: true, mensagem: resultado?.mensagem || 'Não foi possível processar a cobrança facial.' };
      if (resultado.cobranca) setPontoCobrancaFacial(resultado.cobranca);
      if (acao !== 'resumir') await Promise.all([carregarPontoConfig(), carregarFuncionariosFacialPonto()]);
      return {
        erro: false,
        mensagem: resultado.mensagem,
        resumo: resultado.resumo,
        invoiceUrl: resultado.invoiceUrl || resultado.cobranca?.invoiceUrl || null,
        pendente: resultado.pendente === true,
      };
    } catch {
      return { erro: true, mensagem: 'Erro ao processar a cobrança facial.' };
    }
  }

  const calcularCobrancaFacialPonto = (funcionariosIds: string[], tiposMarcacao: string[]) => executarCobrancaFacialPonto('resumir', funcionariosIds, tiposMarcacao);
  const contratarCobrancaFacialPonto = (funcionariosIds: string[], tiposMarcacao: string[]) => executarCobrancaFacialPonto('contratar', funcionariosIds, tiposMarcacao);
  const cancelarCobrancaFacialPonto = (desativarAgora: boolean) => executarCobrancaFacialPonto('cancelar', [], [], desativarAgora);

  async function criarDiaNaoUtilPonto(dados: { dataInicio: string; dataFim: string; tipo: string; descricao: string; recorrenteAnual: boolean }) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { error } = await supabase
        .from('ponto_dias_nao_uteis')
        .insert({
          empresa_id: empresaId,
          data_inicio: dados.dataInicio,
          data_fim: dados.dataFim,
          tipo: dados.tipo,
          descricao: dados.descricao || null,
          recorrente_anual: dados.recorrenteAnual,
        });
      if (error) {
        console.error('criarDiaNaoUtilPonto', error);
        return { erro: true, mensagem: 'Não foi possível salvar o dia não útil.' };
      }
      await carregarDiasNaoUteisPonto();
      carregarResumoPontoDashboard();
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao salvar o dia não útil.' };
    }
  }

  async function excluirDiaNaoUtilPonto(id: string) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { error } = await supabase
        .from('ponto_dias_nao_uteis')
        .delete()
        .eq('empresa_id', empresaId)
        .eq('id', id);
      if (error) {
        console.error('excluirDiaNaoUtilPonto', error);
        return { erro: true, mensagem: 'Não foi possível remover o dia.' };
      }
      await carregarDiasNaoUteisPonto();
      carregarResumoPontoDashboard();
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao remover o dia.' };
    }
  }

  async function carregarRegistrosPonto(funcionarioUserId: string, dataInicioISO: string) {
    if (!empresaId || !funcionarioUserId) return [];
    try {
      const { data, error } = await supabase
        .from('ponto_registros')
        .select('tipo, registrado_em, dia, distancia_m, latitude, longitude')
        .eq('empresa_id', empresaId)
        .eq('user_id', funcionarioUserId)
        .gte('dia', dataInicioISO)
        .order('registrado_em', { ascending: true });
      if (error) { console.error('carregarRegistrosPonto', error); return []; }
      return data || [];
    } catch {
      return [];
    }
  }

  async function carregarAuditoriaPonto(): Promise<EventoAuditoriaPonto[]> {
    if (!empresaId) return [];
    try {
      const { data, error } = await supabase
        .from('ponto_auditoria')
        .select('id, funcionario_user_id, ator_user_id, evento, origem, motivo, dados, ocorrido_em')
        .eq('empresa_id', empresaId)
        .order('ocorrido_em', { ascending: false })
        .limit(100);
      if (error) { console.error('carregarAuditoriaPonto', error); return []; }
      return (data || []) as EventoAuditoriaPonto[];
    } catch { return []; }
  }

  async function baixarAfdPonto(inicio: string, fim: string): Promise<{ erro: boolean; mensagem?: string }> {
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token || !empresaId) return { erro: true, mensagem: 'Sessão não encontrada.' };
      const resposta = await fetch(`/api/admin-rep-p-afd?empresaId=${encodeURIComponent(empresaId)}&inicio=${inicio}&fim=${fim}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!resposta.ok) { const dados = await resposta.json().catch(() => null); return { erro: true, mensagem: dados?.mensagem || 'Não foi possível gerar o AFD.' }; }
      const arquivo = await resposta.blob(); const url = URL.createObjectURL(arquivo); const link = document.createElement('a'); link.href = url; link.download = `AFD-${inicio}-${fim}.zip`; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      return { erro: false };
    } catch { return { erro: true, mensagem: 'Não foi possível gerar o AFD.' }; }
  }

  async function carregarDocumentosRepP(): Promise<DocumentoRepP[]> {
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token || !empresaId) return [];
      const resposta = await fetch(`/api/ponto/documentos-rep-p?empresaId=${encodeURIComponent(empresaId)}`, { headers: { Authorization: `Bearer ${token}` } });
      const dados = await resposta.json().catch(() => null);
      return resposta.ok && !dados?.erro ? (dados?.documentos || []) as DocumentoRepP[] : [];
    } catch { return []; }
  }

  async function baixarDocumentoRepP(documento: DocumentoRepP): Promise<{ erro: boolean; mensagem?: string }> {
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token || !empresaId) return { erro: true, mensagem: 'Sessão não encontrada.' };
      const resposta = await fetch(`/api/ponto/documentos-rep-p?empresaId=${encodeURIComponent(empresaId)}&documentoId=${encodeURIComponent(documento.id)}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!resposta.ok) { const dados = await resposta.json().catch(() => null); return { erro: true, mensagem: dados?.mensagem || 'Não foi possível baixar o documento.' }; }
      const arquivo = await resposta.blob(); const url = URL.createObjectURL(arquivo); const link = document.createElement('a'); link.href = url; link.download = documento.arquivo_nome; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      return { erro: false };
    } catch { return { erro: true, mensagem: 'Não foi possível baixar o documento.' }; }
  }

  async function prepararManualRepP(): Promise<{ erro: boolean; mensagem?: string }> {
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token || !empresaId) return { erro: true, mensagem: 'Sessão não encontrada.' };
      const resposta = await fetch(`/api/ponto/documentos-rep-p/manual?empresaId=${encodeURIComponent(empresaId)}`, { headers: { Authorization: `Bearer ${token}` } });
      const dados = await resposta.json().catch(() => null);
      return resposta.ok && !dados?.erro ? { erro: false } : { erro: true, mensagem: dados?.mensagem || 'Não foi possível preparar o manual.' };
    } catch { return { erro: true, mensagem: 'Não foi possível preparar o manual.' }; }
  }

  async function gerarEspelhoPonto(funcionarioId: string, inicio: string, fim: string): Promise<{ erro: boolean; mensagem?: string }> {
    try { const { data: sessao } = await supabase.auth.getSession(); const token = sessao.session?.access_token; if (!token || !empresaId) return { erro: true, mensagem: 'Sessão não encontrada.' }; const resposta = await fetch(`/api/ponto/documentos-rep-p/espelho?empresaId=${encodeURIComponent(empresaId)}&funcionarioId=${encodeURIComponent(funcionarioId)}&inicio=${inicio}&fim=${fim}`, { headers: { Authorization: `Bearer ${token}` } }); if (!resposta.ok) { const dados = await resposta.json().catch(() => null); return { erro: true, mensagem: dados?.mensagem || 'Não foi possível gerar o Espelho.' }; } const arquivo = await resposta.blob(); const url = URL.createObjectURL(arquivo); const link = document.createElement('a'); link.href = url; link.download = `espelho-ponto-${inicio}-${fim}.pdf`; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url); return { erro: false }; } catch { return { erro: true, mensagem: 'Não foi possível gerar o Espelho.' }; }
  }

  async function carregarAssinaturaPonto(): Promise<EstadoAssinaturaPonto | null> {
    if (!empresaId) return null;
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return null;
      const resposta = await fetch(`/api/ponto/assinatura?empresaId=${encodeURIComponent(empresaId)}`, { headers: { Authorization: `Bearer ${token}` } });
      const dados = await resposta.json();
      return resposta.ok && !dados.erro ? dados.assinatura as EstadoAssinaturaPonto : null;
    } catch { return null; }
  }

  async function atualizarFuncionarioPonto(funcionarioUserId: string, dados: { nome: string; cargo: string; cpf?: string; horaEntrada?: string; horaSaida?: string; ativo: boolean; diasTrabalho?: number[] }) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return { erro: true, mensagem: 'Sessão não encontrada. Faça login novamente.' };
      const resp = await fetch('/api/atualizar-funcionario-ponto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ empresaId, funcionarioUserId, ...dados }),
      });
      const r = await resp.json();
      if (!resp.ok || r.erro) return { erro: true, mensagem: r.mensagem || 'Não foi possível salvar.' };
      await carregarFuncionariosPonto();
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao salvar o funcionário.' };
    }
  }

  async function redefinirSenhaPonto(funcionarioUserId: string, novaSenha: string) {
    if (!empresaId) return { erro: true, mensagem: 'Perfil não identificado.' };
    try {
      const { data: sessao } = await supabase.auth.getSession();
      const token = sessao.session?.access_token;
      if (!token) return { erro: true, mensagem: 'Sessão não encontrada. Faça login novamente.' };
      const resp = await fetch('/api/redefinir-senha-ponto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ empresaId, funcionarioUserId, novaSenha }),
      });
      const r = await resp.json();
      if (!resp.ok || r.erro) return { erro: true, mensagem: r.mensagem || 'Não foi possível alterar a senha.' };
      return { erro: false };
    } catch {
      return { erro: true, mensagem: 'Erro ao alterar a senha.' };
    }
  }


 useEffect(()=>{let ativo=true;setModalPontoAdmin(true);void Promise.all([carregarFuncionariosPonto(),carregarPontoConfig(),carregarFuncionariosFacialPonto(),carregarDiasNaoUteisPonto()]).then(()=>{if(ativo)onPronto()});return()=>{ativo=false}},[empresaId]);
return (<PontoAdminModal
  rotuloFechar={'Início'}
  key={`${abaInicialPontoAdmin}-${instanciaPontoAdmin}`}
  aberto={modalPontoAdmin}
  rascunhoEscopo={`${acessoUsuarioAtualId || 'acesso'}:${empresaId || 'perfil'}`}
  abaInicial={abaInicialPontoAdmin}
  relatorioInicial={relatorioInicialPonto}
  onFechar={() => onFechar()}
  funcionarios={pontoFuncionarios}
  carregando={pontoFuncCarregando}
  onCriar={criarFuncionarioPonto}
  onAtualizar={atualizarFuncionarioPonto}
  onRedefinirSenha={redefinirSenhaPonto}
  config={pontoConfig}
  onSalvarConfig={salvarPontoConfig}
  funcionariosFacial={pontoFuncionariosFacial}
  cobrancaFacial={pontoCobrancaFacial}
  onCalcularCobrancaFacial={calcularCobrancaFacialPonto}
  onContratarCobrancaFacial={contratarCobrancaFacialPonto}
  onCancelarCobrancaFacial={cancelarCobrancaFacialPonto}
  onAtualizarCobrancaFacial={carregarFuncionariosFacialPonto}
  onCarregarRegistros={carregarRegistrosPonto}
  onCarregarAuditoria={carregarAuditoriaPonto}
  onCarregarAssinatura={carregarAssinaturaPonto}
  onBaixarAfd={baixarAfdPonto}
  onCarregarDocumentosRepP={carregarDocumentosRepP}
  onBaixarDocumentoRepP={baixarDocumentoRepP}
  onPrepararManualRepP={prepararManualRepP}
  onGerarEspelhoPonto={gerarEspelhoPonto}
  diasNaoUteis={pontoDiasNaoUteis}
  diasNaoUteisCarregando={pontoDiasNaoUteisCarregando}
  onCriarDiaNaoUtil={criarDiaNaoUtilPonto}
  onExcluirDiaNaoUtil={excluirDiaNaoUtilPonto}
  darkMode={darkMode}
/>
);
}
