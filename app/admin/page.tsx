'use client';

import { useMemo, useRef, useState } from 'react';
import ModalConfirmacao from '../components/ModalConfirmacao';
import BotaoVisibilidadeSenha from '../components/BotaoVisibilidadeSenha';
import { PLANOS_COMERCIAIS, type PlanoEmpresarial } from '../lib/planos-comerciais';

type FeedbackStatus = 'novo' | 'em_analise' | 'respondido' | 'arquivado';
type AdminView = 'avaliacoes' | 'disparos' | 'conteudo-vendas' | 'cupons' | 'perfis' | 'consumo' | 'rep-p' | 'configuracoes';
type ConfirmacaoAdmin = {
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  variante: 'destrutiva' | 'primaria';
  aoConfirmar: () => void | Promise<void>;
};

type CertificadoRepP = {
  id: string;
  modo: 'homologacao' | 'producao';
  validadeInicio: string;
  validadeFim: string;
  impressaoSha256: string;
  criadoEm: string;
};

type ConsumoItem = {
  nome: string;
  usado: number | null;
  limite: number | null;
  formato: 'bytes' | 'numero' | 'minutos' | 'segundos' | 'reais' | 'brl' | 'percentual';
  detalhe?: string;
};

type ConsumoPlataforma = {
  nome: string;
  configurado: boolean;
  itens: ConsumoItem[];
  avisos: string[];
  link: string;
};

const ITENS_TECNICOS_AWS_OCULTOS = new Set([
  'Chamadas AWS bem-sucedidas (30 dias)',
  'Liveness iniciados pela AWS',
  'CompareFaces na AWS',
  'Erros AWS (30 dias)',
  'Chamadas limitadas',
  'Latência média AWS',
]);

function itensConsumoVisiveis(plataforma: ConsumoPlataforma) {
  if (plataforma.nome !== 'AWS · Reconhecimento facial') return plataforma.itens;
  return plataforma.itens.filter((item) => (
    !ITENS_TECNICOS_AWS_OCULTOS.has(item.nome)
    && !item.nome.startsWith('Free Tier')
  ));
}

function avisosConsumoVisiveis(plataforma: ConsumoPlataforma) {
  if (plataforma.nome !== 'AWS · Reconhecimento facial') return plataforma.avisos;
  return plataforma.avisos.filter((aviso) => (
    !aviso.startsWith('AWS: métricas do Rekognition indisponíveis')
    && !aviso.startsWith('AWS: uso do Free Tier indisponível')
  ));
}

type HistoricoIa = {
  id: string;
  nome_perfil: string;
  tipo_documento: 'automatico' | 'extrato-bancario' | 'fatura-cartao';
  paginas: number;
  status: 'processando' | 'concluida' | 'falha_validacao' | 'falha_api' | 'falha_tecnica';
  modelos_utilizados: string[];
  contingencia_utilizada: boolean;
  tokens_entrada: number;
  tokens_saida: number;
  tokens_raciocinio: number;
  tokens_total: number;
  codigo_resultado: string | null;
  criado_em: string;
};

type Perfil = {
  id: string;
  nome: string;
  tipo_perfil: string;
  criado_em: string | null;
  ultimo_acesso: string | null;
  status: string;
  plano: string | null;
  ciclo: string | null;
  valido_ate: string | null;
  trial_fim: string | null;
  cupom_id: string | null;
  tem_acesso: boolean;
  tem_registro: boolean;
  assinatura_compartilhada?: boolean;
  assinatura_origem_empresa_id?: string | null;
  assinatura_origem_nome?: string | null;
};
type PerfilFiltro = 'todos' | 'com_acesso' | 'sem_acesso' | 'trial' | 'ativa' | 'cortesia' | 'inadimplente' | 'cancelada' | 'expirada';
type PerfilTipoFiltro = 'todos' | 'empresa' | 'pessoal';
type PerfilOrdem = 'nome_asc' | 'nome_desc' | 'criado_em_desc' | 'criado_em_asc';

const FILTROS_PERFIL: Array<{ id: PerfilFiltro; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'com_acesso', label: 'Com acesso' },
  { id: 'sem_acesso', label: 'Sem acesso' },
  { id: 'ativa', label: 'Assinatura ativa' },
  { id: 'trial', label: 'Trial' },
  { id: 'cortesia', label: 'Cortesia / Cupom' },
  { id: 'inadimplente', label: 'Pagamento pendente' },
  { id: 'cancelada', label: 'Cancelado / Revogado' },
  { id: 'expirada', label: 'Expirado / Grátis' },
];

function situacaoPerfil(perfil: Perfil) {
  const situacoes: Record<string, string> = {
    ativa: 'Ativa',
    trial: 'Em teste',
    cortesia: 'Cortesia',
    inadimplente: 'Pagamento pendente',
    cancelada: 'Cancelada',
    expirada: perfil.tipo_perfil === 'pessoal' ? 'Grátis' : 'Expirada',
  };
  return situacoes[perfil.status] || (perfil.tem_acesso ? 'Ativo' : 'Inativo');
}

type UsuariosAtivosSistema = {
  total: number | null;
  carregando: boolean;
};

type PlataformaCadastro = 'todos' | 'avantalab' | 'avantavendas';
type ConsultaCadastros = PlataformaCadastro | 'perfis_avantalab';
type FiltroVinculoCadastro = 'todos' | 'somente_avantalab' | 'somente_avantavendas' | 'ambos';

type CadastroPlataforma = {
  id: string;
  nome: string;
  email: string | null;
  criadoEm: string | null;
  ultimoAcesso: string | null;
  plataformas: Array<Exclude<PlataformaCadastro, 'todos'>>;
};

type ResumoDownloadsLoja = {
  downloads: number | null;
  atualizadoEm: string | null;
  dataMaisRecente: string | null;
  situacao: 'atualizado' | 'atrasado' | 'sem_dados';
};

type DownloadsDasLojas = Record<'avantalab' | 'avantavendas', Record<'apple_app_store' | 'google_play', ResumoDownloadsLoja>>;

function dataDownloadLegivel(data: string | null) {
  if (!data) return 'sem leitura oficial';
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' }).format(new Date(`${data}T12:00:00.000Z`));
}

function statusDownloadLoja(resumo: ResumoDownloadsLoja | undefined) {
  if (!resumo || resumo.situacao === 'sem_dados') return { texto: 'Sem leitura oficial', classe: 'text-slate-500' };
  if (resumo.situacao === 'atrasado') return { texto: `Dados até ${dataDownloadLegivel(resumo.dataMaisRecente)}`, classe: 'text-amber-700' };
  return { texto: `Dados até ${dataDownloadLegivel(resumo.dataMaisRecente)}`, classe: 'text-emerald-700' };
}

const PLATAFORMAS_CADASTRO: Array<{ id: ConsultaCadastros; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'avantalab', label: 'AvantaLab' },
  { id: 'avantavendas', label: 'AvantaVendas' },
  { id: 'perfis_avantalab', label: 'Perfis AvantaLab' },
];

function rotuloPlataformaCadastro(plataforma: PlataformaCadastro) {
  if (plataforma === 'avantalab') return 'AvantaLab';
  if (plataforma === 'avantavendas') return 'AvantaVendas';
  return 'Todos';
}

function ehConsultaDeCadastro(consulta: ConsultaCadastros): consulta is PlataformaCadastro {
  return consulta !== 'perfis_avantalab';
}

function detalheAcesso(p: Perfil): string {
  if (p.status === 'cortesia') {
    const origem = p.cupom_id ? 'Cupom' : 'Cortesia';
    const plano = p.tipo_perfil === 'pessoal'
      ? PLANOS_COMERCIAIS.pessoal_premium.nome
      : p.plano === 'business' || p.plano === 'business_pro' || p.plano === 'business_premium'
        ? PLANOS_COMERCIAIS[p.plano].nome
        : PLANOS_COMERCIAIS.business_pro.nome;
    return p.valido_ate ? `${origem} · ${plano} · até ${formatDate(p.valido_ate)}` : `${origem} · ${plano} · sem prazo`;
  }
  if (p.status === 'trial') return p.trial_fim ? `Trial até ${formatDate(p.trial_fim)}` : 'Trial';
  if (p.status === 'ativa') {
    if (p.plano) {
      const plano = p.plano in PLANOS_COMERCIAIS
        ? PLANOS_COMERCIAIS[p.plano as keyof typeof PLANOS_COMERCIAIS].nome
        : 'Empresa';
      const ciclo = p.ciclo === 'anual' ? 'Anual' : p.ciclo === 'mensal' ? 'Mensal' : '';
      return ciclo ? `Assinatura · ${plano} · ${ciclo}` : `Assinatura · ${plano}`;
    }
    return 'Assinatura ativa';
  }
  if (p.status === 'cancelada') return 'Acesso revogado';
  if (p.status === 'expirada') return p.tipo_perfil === 'pessoal' ? 'Grátis' : 'Expirada';
  if (p.status === 'inadimplente') return p.valido_ate ? `Pagamento pendente até ${formatDate(p.valido_ate)}` : 'Pagamento pendente';
  return p.status || 'Sem assinatura';
}
type StatusFilter = 'ativos' | 'todos' | FeedbackStatus;

type Cupom = {
  id: string;
  codigo: string;
  tipo: 'vitalicio' | 'periodo';
  duracao_valor: number | null;
  duracao_unidade: 'dias' | 'semanas' | 'meses' | null;
  max_usos: number | null;
  usos: number;
  validade: string | null;
  ativo: boolean;
  criado_em: string;
};

type Feedback = {
  id: string;
  empresa_id: string | null;
  usuario_id: string | null;
  acesso_id: string | null;
  nome_empresa: string | null;
  nome_usuario: string | null;
  email_usuario: string | null;
  tipo: 'sugestao' | 'duvida' | 'reclamacao' | 'avaliacao';
  mensagem: string;
  status: FeedbackStatus;
  created_at: string;
};

type Disparo = {
  id?: string;
  titulo: string;
  mensagem: string;
  usuarios: number;
  pushes_enviados: number;
  total_inscricoes: number;
  status: 'enviado' | 'erro';
  erro?: string | null;
  aplicativo?: 'gestao' | 'avantavendas';
  origem?: 'manual' | 'automatico';
  programacao_id?: string | null;
  created_at?: string;
};

type AplicativoDisparo = 'gestao' | 'avantavendas';
type TipoDestinoDisparo = 'todos' | 'usuario' | 'perfil';
type DestinatarioDisparo = {
  id: string;
  nome: string;
  email: string | null;
};
type PerfilDestinoDisparo = {
  id: string;
  nome: string;
  usuarios: number;
};
type GatilhoDisparo = 'data_programada' | 'apos_cadastro' | 'sem_acesso';
type ProgramacaoDisparo = {
  id: string;
  nome: string;
  aplicativo: AplicativoDisparo;
  gatilho: GatilhoDisparo;
  titulo: string;
  mensagem: string;
  data_programada: string | null;
  intervalo_valor: number | null;
  intervalo_unidade: 'horas' | 'dias' | 'semanas' | null;
  ativo: boolean;
  ultima_execucao_em: string | null;
  criado_em: string;
};

type ProgramacaoDisparoEdicao = {
  id: string;
  nome: string;
  aplicativo: AplicativoDisparo;
  gatilho: GatilhoDisparo;
  titulo: string;
  mensagem: string;
  dataLocal: string;
  intervaloValor: string;
  intervaloUnidade: 'horas' | 'dias' | 'semanas';
};

type ConteudoVendasPagina = 'novidades' | 'informacoes';
type ConteudoVendas = {
  id: string;
  pagina: ConteudoVendasPagina;
  tipo: string;
  titulo: string;
  descricao: string;
  ativo: boolean;
  criado_em: string;
  atualizado_em: string;
};

type ConteudoVendasForm = { tipo: string; titulo: string; descricao: string };

type IconName = 'inbox' | 'send' | 'content' | 'settings' | 'refresh' | 'check' | 'archive' | 'trash' | 'reopen' | 'logout' | 'lock' | 'ticket' | 'search' | 'filter' | 'gauge';

function Icon({ name, size = 17 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'send') return <svg {...common}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>;
  if (name === 'settings') return <svg {...common}><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.1A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.2 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H2v-4h.5A1.7 1.7 0 0 0 4.2 8a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8.6 3.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V2h4v.1A1.7 1.7 0 0 0 15 3.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 8a1.7 1.7 0 0 0 .6 1 1.7 1.7 0 0 0 1.1.4h.9v4h-.9a1.7 1.7 0 0 0-1.7 1.6Z" /></svg>;
  if (name === 'refresh') return <svg {...common}><path d="M20 7h-5V2" /><path d="M20 7a8 8 0 1 0 1 8" /></svg>;
  if (name === 'check') return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === 'archive') return <svg {...common}><path d="M3 5h18v4H3zM5 9v11h14V9M9 13h6" /></svg>;
  if (name === 'trash') return <svg {...common}><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6" /></svg>;
  if (name === 'reopen') return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
  if (name === 'logout') return <svg {...common}><path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" /></svg>;
  if (name === 'lock') return <svg {...common}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
  if (name === 'ticket') return <svg {...common}><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z" /><path d="M13 7v10" /></svg>;
  if (name === 'search') return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
  if (name === 'filter') return <svg {...common}><path d="M4 5h16M7 12h10M10 19h4" /></svg>;
  if (name === 'gauge') return <svg {...common}><path d="M12 14 8 8" /><path d="M3.3 17a10 10 0 1 1 17.4 0" /></svg>;
  if (name === 'content') return <svg {...common}><rect x="3" y="4" width="8" height="7" rx="1" /><rect x="13" y="4" width="8" height="7" rx="1" /><path d="M3 15h8M3 19h8M13 15h8M13 19h5" /></svg>;
  return <svg {...common}><path d="M4 4h16v13H7l-3 3Z" /><path d="M8 9h8M8 13h5" /></svg>;
}

function formatBytes(valor: number) {
  if (valor >= 1024 * 1024 * 1024) return `${(valor / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (valor >= 1024 * 1024) return `${(valor / (1024 * 1024)).toFixed(1)} MB`;
  if (valor >= 1024) return `${(valor / 1024).toFixed(0)} KB`;
  return `${valor} B`;
}

function formatConsumo(valor: number | null, formato: ConsumoItem['formato']) {
  if (valor === null) return '—';
  if (formato === 'bytes') return formatBytes(valor);
  if (formato === 'minutos') return `${valor.toLocaleString('pt-BR')} min`;
  if (formato === 'segundos') return `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} s`;
  if (formato === 'reais') return `US$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  if (formato === 'brl') return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  if (formato === 'percentual') return `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 1 })}%`;
  return valor.toLocaleString('pt-BR');
}

function corBarraConsumo(pct: number) {
  if (pct >= 90) return '#DC2626';
  if (pct >= 70) return '#D97706';
  return '#059669';
}

function rotuloTipoDocumentoIa(tipo: HistoricoIa['tipo_documento']) {
  if (tipo === 'fatura-cartao') return 'Fatura de cartão';
  if (tipo === 'extrato-bancario') return 'Extrato bancário';
  return 'Detecção automática';
}

function rotuloStatusIa(status: HistoricoIa['status']) {
  const rotulos: Record<HistoricoIa['status'], string> = {
    processando: 'Processando',
    concluida: 'Concluída',
    falha_validacao: 'Não conferiu',
    falha_api: 'Falha da IA',
    falha_tecnica: 'Falha técnica',
  };
  return rotulos[status];
}

function formatDate(value?: string) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
}

function formatDateTimeLocal(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (numero: number) => String(numero).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDateOnly(value?: string | null) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(value));
}

function typeLabel(type: Feedback['tipo']) {
  return { sugestao: 'Sugestão', duvida: 'Dúvida', reclamacao: 'Reclamação', avaliacao: 'Avaliação' }[type];
}

function statusLabel(status: FeedbackStatus) {
  return { novo: 'Novo', em_analise: 'Em análise', respondido: 'Resolvido', arquivado: 'Arquivado' }[status];
}

function typeClass(type: Feedback['tipo']) {
  if (type === 'reclamacao') return 'border-red-200 bg-red-50 text-red-700';
  if (type === 'duvida') return 'border-cyan-200 bg-cyan-50 text-cyan-800';
  if (type === 'avaliacao') return 'border-indigo-200 bg-indigo-50 text-indigo-700';
  return 'border-emerald-200 bg-emerald-50 text-emerald-700';
}

function statusClass(status: FeedbackStatus) {
  if (status === 'novo') return 'border-amber-200 bg-amber-50 text-amber-800';
  if (status === 'respondido') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  if (status === 'arquivado') return 'border-slate-200 bg-slate-100 text-slate-600';
  return 'border-cyan-200 bg-cyan-50 text-cyan-800';
}

const tiposConteudoVendas: Record<ConteudoVendasPagina, { value: string; label: string; icon: IconName }[]> = {
  novidades: [
    { value: 'versao', label: 'Versão', icon: 'content' },
    { value: 'inclusao', label: 'Inclusão', icon: 'check' },
    { value: 'ajuste', label: 'Ajuste', icon: 'settings' },
    { value: 'correcao', label: 'Correção', icon: 'refresh' },
    { value: 'melhoria', label: 'Melhoria', icon: 'gauge' },
    { value: 'aviso', label: 'Aviso', icon: 'inbox' },
    { value: 'comunicado', label: 'Comunicado', icon: 'send' },
  ],
  informacoes: [
    { value: 'versao', label: 'Versão', icon: 'content' },
    { value: 'melhorias', label: 'Melhorias', icon: 'gauge' },
    { value: 'atualizacoes', label: 'Atualizações', icon: 'refresh' },
    { value: 'participe', label: 'Participe', icon: 'send' },
    { value: 'orientacao', label: 'Orientação', icon: 'inbox' },
    { value: 'seguranca', label: 'Segurança', icon: 'lock' },
    { value: 'dica', label: 'Dica', icon: 'check' },
  ],
};

function dadosTipoConteudo(pagina: ConteudoVendasPagina, tipo: string) {
  return tiposConteudoVendas[pagina].find((item) => item.value === tipo)
    || { value: tipo, label: tipo, icon: 'content' as IconName };
}

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [mostrarToken, setMostrarToken] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [view, setView] = useState<AdminView>('avaliacoes');
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [broadcasts, setBroadcasts] = useState<Disparo[]>([]);
  const [broadcastPagina, setBroadcastPagina] = useState(1);
  const [broadcastTotal, setBroadcastTotal] = useState(0);
  const [broadcastTotalPaginas, setBroadcastTotalPaginas] = useState(1);
  const [broadcastsCarregando, setBroadcastsCarregando] = useState(false);
  const [conteudosVendas, setConteudosVendas] = useState<ConteudoVendas[]>([]);
  const [conteudosVendasPendente, setConteudosVendasPendente] = useState(false);
  const [conteudoVendasSalvando, setConteudoVendasSalvando] = useState<ConteudoVendasPagina | null>(null);
  const [formulariosConteudoVendas, setFormulariosConteudoVendas] = useState<Record<ConteudoVendasPagina, ConteudoVendasForm>>({
    novidades: { tipo: 'versao', titulo: '', descricao: '' },
    informacoes: { tipo: 'versao', titulo: '', descricao: '' },
  });
  const [loading, setLoading] = useState(false);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmacaoAdmin, setConfirmacaoAdmin] = useState<ConfirmacaoAdmin | null>(null);
  const [confirmacaoAdminCarregando, setConfirmacaoAdminCarregando] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'todos' | Feedback['tipo']>('todos');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ativos');
  const [broadcastTitle, setBroadcastTitle] = useState('Novidade no AvantaLab');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastApp, setBroadcastApp] = useState<AplicativoDisparo>('gestao');
  const [broadcastDestinoTipo, setBroadcastDestinoTipo] = useState<TipoDestinoDisparo>('todos');
  const [broadcastDestinoId, setBroadcastDestinoId] = useState('');
  const [broadcastDestinatarios, setBroadcastDestinatarios] = useState<DestinatarioDisparo[]>([]);
  const [broadcastPerfis, setBroadcastPerfis] = useState<PerfilDestinoDisparo[]>([]);
  const [broadcastDestinatariosCarregando, setBroadcastDestinatariosCarregando] = useState(false);
  const [broadcastDestinatariosErro, setBroadcastDestinatariosErro] = useState('');
  const requisicaoDestinatariosDisparo = useRef(0);
  const [sending, setSending] = useState(false);
  const [historyPending, setHistoryPending] = useState(false);
  const [programacoesDisparo, setProgramacoesDisparo] = useState<ProgramacaoDisparo[]>([]);
  const [programacoesPagina, setProgramacoesPagina] = useState(1);
  const [programacoesTotal, setProgramacoesTotal] = useState(0);
  const [programacoesTotalPaginas, setProgramacoesTotalPaginas] = useState(1);
  const [programacoesCarregando, setProgramacoesCarregando] = useState(false);
  const [programacoesPendentes, setProgramacoesPendentes] = useState(false);
  const [programacaoSalvando, setProgramacaoSalvando] = useState(false);
  const [programacaoNome, setProgramacaoNome] = useState('');
  const [programacaoApp, setProgramacaoApp] = useState<AplicativoDisparo>('gestao');
  const [programacaoGatilho, setProgramacaoGatilho] = useState<GatilhoDisparo>('data_programada');
  const [programacaoData, setProgramacaoData] = useState('');
  const [programacaoIntervalo, setProgramacaoIntervalo] = useState('7');
  const [programacaoUnidade, setProgramacaoUnidade] = useState<'horas' | 'dias' | 'semanas'>('dias');
  const [programacaoTitulo, setProgramacaoTitulo] = useState('Sentimos sua falta');
  const [programacaoMensagem, setProgramacaoMensagem] = useState('Estamos com saudade de você. Volte para acompanhar suas informações.');
  const [programacaoEditando, setProgramacaoEditando] = useState<ProgramacaoDisparoEdicao | null>(null);
  const [customPassword, setCustomPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  const [mostrarConfirmacaoSenha, setMostrarConfirmacaoSenha] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [cupons, setCupons] = useState<Cupom[]>([]);
  const [cupomCodigo, setCupomCodigo] = useState('');
  const [cupomTipo, setCupomTipo] = useState<'vitalicio' | 'periodo'>('vitalicio');
  const [cupomDuracaoValor, setCupomDuracaoValor] = useState('3');
  const [cupomDuracaoUnidade, setCupomDuracaoUnidade] = useState<'dias' | 'semanas' | 'meses'>('meses');
  const [cupomUsosIlimitado, setCupomUsosIlimitado] = useState(true);
  const [cupomMaxUsos, setCupomMaxUsos] = useState('50');
  const [creatingCupom, setCreatingCupom] = useState(false);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [perfilBusca, setPerfilBusca] = useState('');
  const [cadastroBusca, setCadastroBusca] = useState('');
  const [filtroVinculoCadastro, setFiltroVinculoCadastro] = useState<FiltroVinculoCadastro>('todos');
  const [perfilFiltro, setPerfilFiltro] = useState<PerfilFiltro>('todos');
  const [perfilTipoFiltro, setPerfilTipoFiltro] = useState<PerfilTipoFiltro>('todos');
  const [perfilOrdem, setPerfilOrdem] = useState<PerfilOrdem>('nome_asc');
  const [filtrosPerfilAbertos, setFiltrosPerfilAbertos] = useState(false);
  const [buscandoPerfis, setBuscandoPerfis] = useState(false);
  const [perfilPagina, setPerfilPagina] = useState(1);
  const [perfilPorPagina, setPerfilPorPagina] = useState(20);
  const [perfilTotal, setPerfilTotal] = useState(0);
  const [perfisCarregados, setPerfisCarregados] = useState(false);
  const [usuariosAtivosSistema, setUsuariosAtivosSistema] = useState<UsuariosAtivosSistema>({ total: null, carregando: false });
  const [plataformaCadastro, setPlataformaCadastro] = useState<PlataformaCadastro>('todos');
  const [consultaCadastros, setConsultaCadastros] = useState<ConsultaCadastros>('todos');
  const [cadastros, setCadastros] = useState<CadastroPlataforma[]>([]);
  const [cadastrosCarregados, setCadastrosCarregados] = useState(false);
  const [cadastrosCarregando, setCadastrosCarregando] = useState(false);
  const [cadastroPagina, setCadastroPagina] = useState(1);
  const [cadastroTotal, setCadastroTotal] = useState(0);
  const [downloadsDasLojas, setDownloadsDasLojas] = useState<DownloadsDasLojas | null>(null);
  const [downloadsDasLojasCarregando, setDownloadsDasLojasCarregando] = useState(false);
  const [downloadsDasLojasMensagem, setDownloadsDasLojasMensagem] = useState('');
  const [downloadsDasLojasJanelaDias, setDownloadsDasLojasJanelaDias] = useState(90);
  const [consumo, setConsumo] = useState<ConsumoPlataforma[]>([]);
  const [historicoIa, setHistoricoIa] = useState<HistoricoIa[]>([]);
  const [consumoCarregando, setConsumoCarregando] = useState(false);
  const [consumoGeradoEm, setConsumoGeradoEm] = useState('');
  const [liberarPerfil, setLiberarPerfil] = useState<Perfil | null>(null);
  const [liberarTipo, setLiberarTipo] = useState<'indeterminado' | 'periodo'>('indeterminado');
  const [liberarPlano, setLiberarPlano] = useState<PlanoEmpresarial | ''>('');
  const [liberarValor, setLiberarValor] = useState('1');
  const [liberarUnidade, setLiberarUnidade] = useState<'dias' | 'semanas' | 'meses'>('meses');
  const [certificadoRepP, setCertificadoRepP] = useState<CertificadoRepP | null>(null);
  const [arquivoRepP, setArquivoRepP] = useState<File | null>(null);
  const [senhaRepP, setSenhaRepP] = useState('');
  const [mostrarSenhaRepP, setMostrarSenhaRepP] = useState(false);
  const [modoRepP, setModoRepP] = useState<'homologacao' | 'producao'>('homologacao');
  const [enviandoCertificadoRepP, setEnviandoCertificadoRepP] = useState(false);
  const [registroInpiRepP, setRegistroInpiRepP] = useState('');
  const [documentoDesenvolvedorRepP, setDocumentoDesenvolvedorRepP] = useState('');

  const totalFiltrosPerfilAtivos = Number(perfilFiltro !== 'todos') + Number(perfilTipoFiltro !== 'todos');
  const totalFiltrosCadastroAtivos = Number(filtroVinculoCadastro !== 'todos');
  const totalFiltrosConsultaAtivos = consultaCadastros === 'todos'
    ? totalFiltrosCadastroAtivos + totalFiltrosPerfilAtivos
    : consultaCadastros === 'perfis_avantalab'
      ? totalFiltrosPerfilAtivos
      : totalFiltrosCadastroAtivos;

  const authHeaders = (value = token) => ({ Authorization: `Bearer ${value.trim()}` });

  const carregarConsumo = async () => {
    if (consumoCarregando) return;
    setConsumoCarregando(true);
    setError('');
    try {
      const response = await fetch('/api/admin-consumo', { headers: authHeaders() });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível consultar o consumo.');
      setConsumo(data.plataformas || []);
      setHistoricoIa(data.historicoIa || []);
      setConsumoGeradoEm(data.geradoEm || '');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível consultar o consumo.');
    } finally {
      setConsumoCarregando(false);
    }
  };

  const buscarPerfis = async (pagina = 1, filtros?: { situacao?: PerfilFiltro; tipo?: PerfilTipoFiltro; ordem?: PerfilOrdem }, busca = perfilBusca, porPagina = perfilPorPagina, value = token) => {
    const cleanToken = value.trim();
    if (!cleanToken) return;
    setBuscandoPerfis(true);
    setError('');
    try {
      const situacao = filtros?.situacao ?? perfilFiltro;
      const tipo = filtros?.tipo ?? perfilTipoFiltro;
      const ordem = filtros?.ordem ?? perfilOrdem;
      const response = await fetch(`/api/admin-perfis?q=${encodeURIComponent(busca.trim())}&filtro=${situacao}&tipo=${tipo}&ordem=${ordem}&pagina=${pagina}&porPagina=${porPagina}`, { headers: authHeaders(cleanToken) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível buscar.');
      setPerfis(data.perfis || []);
      setPerfilTotal(data.total || 0);
      setPerfilPagina(pagina);
      setPerfisCarregados(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível buscar.');
    } finally {
      setBuscandoPerfis(false);
    }
  };

  const carregarCadastros = async (plataforma = plataformaCadastro, pagina = 1, value = token, opcoes?: { ordem?: PerfilOrdem; porPagina?: number; busca?: string; vinculo?: FiltroVinculoCadastro }) => {
    const cleanToken = value.trim();
    if (!cleanToken) return;
    const ordem = opcoes?.ordem ?? perfilOrdem;
    const porPagina = opcoes?.porPagina ?? perfilPorPagina;
    const busca = opcoes?.busca ?? cadastroBusca;
    const vinculo = opcoes?.vinculo ?? filtroVinculoCadastro;
    setCadastrosCarregando(true);
    setUsuariosAtivosSistema((current) => current.carregando ? current : { ...current, carregando: true });
    try {
      const response = await fetch(`/api/admin-cadastros?plataforma=${plataforma}&vinculo=${vinculo}&ordem=${ordem}&q=${encodeURIComponent(busca.trim())}&pagina=${pagina}&porPagina=${porPagina}`, { headers: authHeaders(cleanToken) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível carregar os cadastros.');
      const total = Number(data?.total);
      setUsuariosAtivosSistema({ total: Number.isFinite(total) ? total : 0, carregando: false });
      setCadastros(data?.cadastros || []);
      setCadastroTotal(Number.isFinite(total) ? total : 0);
      setCadastroPagina(pagina);
      setCadastrosCarregados(true);
    } catch (requestError) {
      setUsuariosAtivosSistema({ total: null, carregando: false });
      setCadastros([]);
      setCadastrosCarregados(false);
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar os cadastros.');
    } finally {
      setCadastrosCarregando(false);
    }
  };

  const carregarConsultaAdministrativa = async (consulta = consultaCadastros, busca?: string) => {
    if (consulta === 'perfis_avantalab') {
      return buscarPerfis(1, undefined, busca ?? perfilBusca);
    }

    const termo = busca ?? cadastroBusca;
    if (consulta === 'todos') {
      await Promise.allSettled([
        carregarCadastros('todos', 1, token, { busca: termo }),
        buscarPerfis(1, undefined, termo),
      ]);
      return;
    }

    return carregarCadastros(consulta, 1, token, { busca: termo });
  };

  const carregarDownloadsDasLojas = async (value = token) => {
    const cleanToken = value.trim();
    if (!cleanToken || downloadsDasLojasCarregando) return;
    setDownloadsDasLojasCarregando(true);
    try {
      const response = await fetch('/api/admin-downloads', { headers: authHeaders(cleanToken) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível carregar os downloads das lojas.');
      setDownloadsDasLojas(data.lojas || null);
      setDownloadsDasLojasJanelaDias(Number(data.janelaDias) || 90);
      setDownloadsDasLojasMensagem('');
    } catch (requestError) {
      // Cadastros continuam disponíveis enquanto a integração oficial é
      // configurada ou o cron recupera um erro transitório da loja.
      console.warn(requestError);
      setDownloadsDasLojasMensagem('Não foi possível consultar as fontes oficiais agora. Os números não foram atualizados.');
    } finally {
      setDownloadsDasLojasCarregando(false);
    }
  };

  const sincronizarDownloadsDasLojas = async (value = token) => {
    const cleanToken = value.trim();
    if (!cleanToken || downloadsDasLojasCarregando) return;
    setDownloadsDasLojasCarregando(true);
    try {
      const response = await fetch('/api/admin-downloads', { method: 'POST', headers: authHeaders(cleanToken) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível atualizar os downloads das lojas.');
      setDownloadsDasLojas(data.lojas || null);
      setDownloadsDasLojasJanelaDias(Number(data.janelaDias) || 90);
      const falhas = Array.isArray(data.resultados) ? data.resultados.filter((resultado: { ok?: boolean; configurado?: boolean }) => !resultado.ok || !resultado.configurado) : [];
      setDownloadsDasLojasMensagem(falhas.length
        ? `A atualização oficial ficou incompleta: ${falhas.map((resultado: { loja?: string; erro?: string; configurado?: boolean }) => resultado.erro || (resultado.configurado === false ? `${resultado.loja === 'google_play' ? 'Google Play' : 'Apple App Store'} não configurada` : `${resultado.loja === 'google_play' ? 'Google Play' : 'Apple App Store'} indisponível`)).join(' · ')}`
        : 'Dados oficiais atualizados.');
    } catch (requestError) {
      // A lista de cadastros continua disponível quando uma loja demora para
      // disponibilizar o relatório oficial ou responde com falha transitória.
      console.warn(requestError);
      setDownloadsDasLojasMensagem('Não foi possível atualizar as fontes oficiais. Os números anteriores foram mantidos identificados pela data.');
    } finally {
      setDownloadsDasLojasCarregando(false);
    }
  };

  const atualizarOrdemDasListas = (ordem: PerfilOrdem) => {
    setPerfilOrdem(ordem);
    void carregarCadastros(plataformaCadastro, 1, token, { ordem });
    if (perfisCarregados) void buscarPerfis(1, { ordem }, consultaCadastros === 'todos' ? cadastroBusca : perfilBusca);
  };

  const atualizarTamanhoDasListas = (porPagina: number) => {
    setPerfilPorPagina(porPagina);
    void carregarCadastros(plataformaCadastro, 1, token, { porPagina });
    if (perfisCarregados) void buscarPerfis(1, undefined, consultaCadastros === 'todos' ? cadastroBusca : perfilBusca, porPagina);
  };

  const executarAcaoPerfil = async (perfil: Perfil, corpo: { acao: 'revogar' | 'liberar'; plano?: PlanoEmpresarial; duracaoValor?: number; duracaoUnidade?: string }) => {
    setWorkingId(perfil.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-perfis', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ empresaId: perfil.id, ...corpo }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível executar.');
      setPerfis((current) => current.map((item) => item.id === perfil.id
        ? { ...item, status: data.status, valido_ate: data.validoAte ?? null, trial_fim: data.trialFim ?? null, plano: data.plano ?? null, ciclo: null, cupom_id: data.cupomId ?? null, tem_acesso: Boolean(data.temAcesso), tem_registro: Boolean(data.temRegistro) }
        : item));
      const mensagens: Record<string, string> = {
        revogar: 'Acesso revogado.',
        liberar: 'Acesso liberado por cortesia.',
      };
      setNotice(mensagens[corpo.acao]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível executar.');
    } finally {
      setWorkingId(null);
    }
  };

  const executarConfirmacaoAdmin = async () => {
    if (!confirmacaoAdmin || confirmacaoAdminCarregando) return;
    const confirmacaoAtual = confirmacaoAdmin;
    setConfirmacaoAdminCarregando(true);
    try {
      await confirmacaoAtual.aoConfirmar();
      setConfirmacaoAdmin(null);
    } finally {
      setConfirmacaoAdminCarregando(false);
    }
  };

  const revogarPerfil = (perfil: Perfil) => {
    setConfirmacaoAdmin({
      titulo: 'Revogar cortesia',
      mensagem: `O perfil “${perfil.nome}” ficará bloqueado até assinar ou receber uma nova liberação.`,
      textoConfirmar: 'Revogar acesso',
      variante: 'destrutiva',
      aoConfirmar: () => executarAcaoPerfil(perfil, { acao: 'revogar' }),
    });
  };

  const abrirLiberar = (perfil: Perfil) => {
    setLiberarTipo('indeterminado');
    setLiberarPlano('');
    setLiberarValor('1');
    setLiberarUnidade('meses');
    setLiberarPerfil(perfil);
  };

  const confirmarLiberar = async () => {
    if (!liberarPerfil) return;
    const alvo = liberarPerfil;
    if (alvo.tipo_perfil !== 'pessoal' && !liberarPlano) {
      setError('Selecione o plano da cortesia empresarial.');
      return;
    }
    const plano = alvo.tipo_perfil === 'pessoal' ? undefined : liberarPlano || undefined;
    const corpo = liberarTipo === 'periodo'
      ? { acao: 'liberar' as const, plano, duracaoValor: Number(liberarValor), duracaoUnidade: liberarUnidade }
      : { acao: 'liberar' as const, plano };
    setLiberarPerfil(null);
    await executarAcaoPerfil(alvo, corpo);
  };

  const loadCupons = async (value = token) => {
    const response = await fetch('/api/admin-cupons', { headers: authHeaders(value) });
    const data = await response.json().catch(() => null);
    if (response.ok && !data?.erro) setCupons(data.cupons || []);
  };

  const criarCupom = async () => {
    const codigo = cupomCodigo.trim().toUpperCase();
    if (!codigo) { setError('Informe o código do cupom.'); return; }
    setCreatingCupom(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-cupons', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo,
          tipo: cupomTipo,
          duracaoValor: cupomTipo === 'periodo' ? Number(cupomDuracaoValor) : null,
          duracaoUnidade: cupomTipo === 'periodo' ? cupomDuracaoUnidade : null,
          maxUsos: cupomUsosIlimitado ? null : Number(cupomMaxUsos),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível criar o cupom.');
      setCupons((current) => [data.cupom, ...current]);
      setCupomCodigo('');
      setCupomMaxUsos('');
      setNotice(`Cupom "${codigo}" criado.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível criar o cupom.');
    } finally {
      setCreatingCupom(false);
    }
  };

  const toggleCupom = async (cupom: Cupom) => {
    setWorkingId(cupom.id);
    setError('');
    try {
      const response = await fetch('/api/admin-cupons', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cupom.id, ativo: !cupom.ativo }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível atualizar.');
      setCupons((current) => current.map((item) => item.id === cupom.id ? { ...item, ativo: !item.ativo } : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível atualizar.');
    } finally {
      setWorkingId(null);
    }
  };

  const loadBroadcasts = async (pagina = 1, value = token) => {
    setBroadcastsCarregando(true);
    try {
      const params = new URLSearchParams({ pagina: String(pagina) });
      const response = await fetch(`/api/admin-disparos?${params}`, { headers: authHeaders(value) });
      const data = await response.json().catch(() => null);
      if (response.ok && !data?.erro) {
        setBroadcasts(data.disparos || []);
        setBroadcastPagina(Number(data.pagina || 1));
        setBroadcastTotal(Number(data.total || 0));
        setBroadcastTotalPaginas(Math.max(1, Number(data.totalPaginas || 1)));
        setHistoryPending(Boolean(data.configuracaoPendente));
      } else {
        throw new Error(data?.mensagem || 'Não foi possível carregar o histórico.');
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar o histórico.');
    } finally {
      setBroadcastsCarregando(false);
    }
  };

  const carregarDestinosDisparo = async (aplicativo: AplicativoDisparo, value = token) => {
    const requisicaoAtual = ++requisicaoDestinatariosDisparo.current;
    setBroadcastDestinatariosCarregando(true);
    setBroadcastDestinatariosErro('');
    try {
      const params = new URLSearchParams({ destinos: aplicativo });
      const response = await fetch(`/api/admin-disparos?${params}`, { headers: authHeaders(value) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível carregar os destinos.');
      if (requisicaoAtual !== requisicaoDestinatariosDisparo.current) return;
      setBroadcastDestinatarios(data.usuarios || []);
      setBroadcastPerfis(data.perfis || []);
    } catch (requestError) {
      if (requisicaoAtual !== requisicaoDestinatariosDisparo.current) return;
      setBroadcastDestinatarios([]);
      setBroadcastPerfis([]);
      setBroadcastDestinatariosErro(requestError instanceof Error ? requestError.message : 'Não foi possível carregar os destinos.');
    } finally {
      if (requisicaoAtual === requisicaoDestinatariosDisparo.current) setBroadcastDestinatariosCarregando(false);
    }
  };

  const loadProgramacoesDisparo = async (pagina = 1, value = token) => {
    if (pagina !== programacoesPagina) setProgramacaoEditando(null);
    setProgramacoesCarregando(true);
    try {
      const params = new URLSearchParams({ pagina: String(pagina) });
      const response = await fetch(`/api/admin-disparos/programacoes?${params}`, { headers: authHeaders(value) });
      const data = await response.json().catch(() => null);
      if (response.ok && !data?.erro) {
        setProgramacoesDisparo(data.programacoes || []);
        setProgramacoesPagina(Number(data.pagina || 1));
        setProgramacoesTotal(Number(data.total || 0));
        setProgramacoesTotalPaginas(Math.max(1, Number(data.totalPaginas || 1)));
        setProgramacoesPendentes(Boolean(data.configuracaoPendente));
      } else {
        throw new Error(data?.mensagem || 'Não foi possível carregar as automações.');
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar as automações.');
    } finally {
      setProgramacoesCarregando(false);
    }
  };

  const loadConteudosVendas = async (value = token) => {
    const response = await fetch('/api/admin-conteudos-vendas', { headers: authHeaders(value) });
    const data = await response.json().catch(() => null);
    if (response.ok && !data?.erro) {
      setConteudosVendas(data.conteudos || []);
      setConteudosVendasPendente(Boolean(data.configuracaoPendente));
    }
  };

  const atualizarFormularioConteudo = (pagina: ConteudoVendasPagina, campo: keyof ConteudoVendasForm, valor: string) => {
    setFormulariosConteudoVendas((atual) => ({ ...atual, [pagina]: { ...atual[pagina], [campo]: valor } }));
  };

  const publicarConteudoVendas = async (pagina: ConteudoVendasPagina) => {
    const formulario = formulariosConteudoVendas[pagina];
    if (!formulario.titulo.trim() || !formulario.descricao.trim()) {
      setError('Preencha o título e a descrição da publicação.');
      return;
    }
    setConteudoVendasSalvando(pagina);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-conteudos-vendas', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ pagina, ...formulario }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível publicar.');
      setConteudosVendas((atual) => [data.conteudo, ...atual]);
      setFormulariosConteudoVendas((atual) => ({ ...atual, [pagina]: { ...atual[pagina], titulo: '', descricao: '' } }));
      setNotice(`Conteúdo publicado em ${pagina === 'novidades' ? 'Novidades' : 'Informações'}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível publicar.');
    } finally {
      setConteudoVendasSalvando(null);
    }
  };

  const executarExclusaoConteudoVendas = async (conteudo: ConteudoVendas) => {
    setWorkingId(conteudo.id);
    setError('');
    try {
      const response = await fetch(`/api/admin-conteudos-vendas?id=${encodeURIComponent(conteudo.id)}`, { method: 'DELETE', headers: authHeaders() });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível apagar.');
      setConteudosVendas((atual) => atual.filter((item) => item.id !== conteudo.id));
      setNotice('Conteúdo apagado.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível apagar.');
    } finally {
      setWorkingId(null);
    }
  };

  const excluirConteudoVendas = (conteudo: ConteudoVendas) => {
    setConfirmacaoAdmin({
      titulo: 'Apagar conteúdo',
      mensagem: `Deseja apagar “${conteudo.titulo}” do App Vendas?`,
      textoConfirmar: 'Apagar conteúdo',
      variante: 'destrutiva',
      aoConfirmar: () => executarExclusaoConteudoVendas(conteudo),
    });
  };

  const loadSettings = async (value = token) => {
    const response = await fetch('/api/admin-configuracoes', { headers: authHeaders(value) });
    const data = await response.json().catch(() => null);
    if (response.ok && !data?.erro) setCustomPassword(Boolean(data.senhaPersonalizada));
  };

  const carregarCertificadoRepP = async (value = token) => {
    const response = await fetch('/api/admin-rep-p-certificado', { headers: authHeaders(value) });
    const data = await response.json().catch(() => null);
    if (response.ok && !data?.erro) { setCertificadoRepP(data.certificado || null); setRegistroInpiRepP(data.configuracao?.registro_inpi || ''); setDocumentoDesenvolvedorRepP(data.configuracao?.documento_desenvolvedor || ''); }
  };

  const salvarRegistroInpi = async () => { try { const resposta = await fetch('/api/admin-rep-p-certificado', { method: 'PATCH', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ registroInpi: registroInpiRepP, documentoDesenvolvedor: documentoDesenvolvedorRepP }) }); const dados = await resposta.json().catch(() => null); if (!resposta.ok || dados?.erro) throw new Error(dados?.mensagem || 'Não foi possível salvar.'); setNotice('Registro INPI guardado.'); } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.'); } };

  const salvarCertificadoRepP = async () => {
    if (!arquivoRepP) { setError('Selecione o certificado A1 .pfx ou .p12.'); return; }
    if (!senhaRepP) { setError('Informe a senha do certificado.'); return; }
    setEnviandoCertificadoRepP(true);
    setError('');
    setNotice('');
    try {
      const formulario = new FormData();
      formulario.set('certificado', arquivoRepP);
      formulario.set('senha', senhaRepP);
      formulario.set('modo', modoRepP);
      const response = await fetch('/api/admin-rep-p-certificado', { method: 'POST', headers: authHeaders(), body: formulario });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível guardar o certificado.');
      setCertificadoRepP(data.certificado);
      setArquivoRepP(null);
      setSenhaRepP('');
      setNotice(data.situacao === 'vencido' ? 'Certificado vencido guardado somente para homologação.' : 'Certificado REP-P guardado com segurança.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível guardar o certificado.');
    } finally {
      setEnviandoCertificadoRepP(false);
    }
  };

  const loadPanel = async (value = token) => {
    const cleanToken = value.trim();
    if (!cleanToken) {
      setError('Informe a senha administrativa.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin-feedbacks', { headers: authHeaders(cleanToken) });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) {
        setAuthorized(false);
        setUsuariosAtivosSistema({ total: null, carregando: false });
        setError(data?.mensagem || 'Não foi possível acessar o painel.');
        return;
      }
      setFeedbacks(data.feedbacks || []);
      setAuthorized(true);
      await Promise.allSettled([loadBroadcasts(1, cleanToken), carregarDestinosDisparo('gestao', cleanToken), loadProgramacoesDisparo(1, cleanToken), loadConteudosVendas(cleanToken), loadSettings(cleanToken), loadCupons(cleanToken), carregarCertificadoRepP(cleanToken), carregarCadastros('todos', 1, cleanToken), buscarPerfis(1, undefined, '', perfilPorPagina, cleanToken), carregarDownloadsDasLojas(cleanToken)]);
    } catch {
      setAuthorized(false);
      setError('Erro inesperado ao acessar o painel.');
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedbacks = useMemo(() => feedbacks.filter((feedback) => {
    const statusMatches = statusFilter === 'todos'
      || (statusFilter === 'ativos' && feedback.status !== 'arquivado')
      || feedback.status === statusFilter;
    const typeMatches = typeFilter === 'todos' || feedback.tipo === typeFilter;
    return statusMatches && typeMatches;
  }), [feedbacks, statusFilter, typeFilter]);

  const totals = useMemo(() => ({
    total: feedbacks.length,
    novos: feedbacks.filter((item) => item.status === 'novo').length,
    resolvidos: feedbacks.filter((item) => item.status === 'respondido').length,
    arquivados: feedbacks.filter((item) => item.status === 'arquivado').length,
  }), [feedbacks]);

  const updateFeedback = async (id: string, status: FeedbackStatus) => {
    setWorkingId(id);
    setError('');
    try {
      const response = await fetch('/api/admin-feedbacks', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível atualizar.');
      setFeedbacks((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível atualizar.');
    } finally {
      setWorkingId(null);
    }
  };

  const executarExclusaoFeedback = async (feedback: Feedback) => {
    setWorkingId(feedback.id);
    setError('');
    try {
      const response = await fetch(`/api/admin-feedbacks?id=${encodeURIComponent(feedback.id)}`, { method: 'DELETE', headers: authHeaders() });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível apagar.');
      setFeedbacks((current) => current.filter((item) => item.id !== feedback.id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível apagar.');
    } finally {
      setWorkingId(null);
    }
  };

  const deleteFeedback = (feedback: Feedback) => {
    setConfirmacaoAdmin({
      titulo: 'Apagar mensagem',
      mensagem: 'Esta mensagem será apagada definitivamente. Esta ação não pode ser desfeita.',
      textoConfirmar: 'Apagar mensagem',
      variante: 'destrutiva',
      aoConfirmar: () => executarExclusaoFeedback(feedback),
    });
  };

  const executarEnvioBroadcast = async () => {
    setSending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-disparos', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: broadcastTitle,
          mensagem: broadcastMessage,
          aplicativo: broadcastApp,
          tipoDestino: broadcastDestinoTipo,
          destinoId: broadcastDestinoTipo === 'todos' ? null : broadcastDestinoId,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível enviar.');
      const usuario = broadcastDestinatarios.find((item) => item.id === broadcastDestinoId);
      const perfil = broadcastPerfis.find((item) => item.id === broadcastDestinoId);
      setNotice(broadcastDestinoTipo === 'todos'
        ? `Aviso do ${broadcastApp === 'gestao' ? 'App Gestão' : 'AvantaVendas'} enviado para ${data.resultado?.usuarios || 0} usuários.`
        : broadcastDestinoTipo === 'usuario'
          ? `Aviso enviado somente para ${usuario?.nome || 'o usuário selecionado'}.`
          : `Aviso do perfil ${perfil?.nome || 'selecionado'} enviado para ${data.resultado?.usuarios || 0} usuários.`);
      setBroadcastMessage('');
      await loadBroadcasts(1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível enviar.');
    } finally {
      setSending(false);
    }
  };

  const sendBroadcast = () => {
    if (!broadcastMessage.trim()) {
      setError('Digite a mensagem do disparo.');
      return;
    }
    const usuario = broadcastDestinatarios.find((item) => item.id === broadcastDestinoId);
    const perfil = broadcastPerfis.find((item) => item.id === broadcastDestinoId);
    const todos = broadcastDestinoTipo === 'todos';
    if (broadcastDestinoTipo === 'usuario' && !usuario) {
      setError('Selecione o usuário que receberá a mensagem.');
      return;
    }
    if (broadcastDestinoTipo === 'perfil' && !perfil) {
      setError(`Selecione ${broadcastApp === 'gestao' ? 'o perfil' : 'a conta'} que receberá a mensagem.`);
      return;
    }
    setConfirmacaoAdmin({
      titulo: `Enviar para ${broadcastApp === 'gestao' ? 'App Gestão' : 'AvantaVendas'}`,
      mensagem: todos
        ? `Este aviso será direcionado a todos os usuários ativos do ${broadcastApp === 'gestao' ? 'App Gestão' : 'AvantaVendas'}. Deseja continuar?`
        : broadcastDestinoTipo === 'usuario'
          ? `Este aviso será enviado somente para ${usuario?.nome}${usuario?.email ? ` (${usuario.email})` : ''}. Deseja continuar?`
          : `Este aviso será enviado aos ${perfil?.usuarios || 0} usuários ativos vinculados a ${perfil?.nome}. Deseja continuar?`,
      textoConfirmar: todos ? 'Enviar para todos' : 'Enviar mensagem',
      variante: 'primaria',
      aoConfirmar: executarEnvioBroadcast,
    });
  };

  const criarProgramacaoDisparo = async () => {
    if (!programacaoNome.trim() || !programacaoTitulo.trim() || !programacaoMensagem.trim()) {
      setError('Preencha nome, título e mensagem da automação.');
      return;
    }
    if (programacaoGatilho === 'data_programada' && !programacaoData) {
      setError('Informe a data e a hora do disparo.');
      return;
    }
    setProgramacaoSalvando(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-disparos/programacoes', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: programacaoNome,
          aplicativo: programacaoApp,
          gatilho: programacaoGatilho,
          titulo: programacaoTitulo,
          mensagem: programacaoMensagem,
          dataProgramada: programacaoGatilho === 'data_programada' ? new Date(programacaoData).toISOString() : null,
          intervaloValor: programacaoGatilho === 'data_programada' ? null : Number(programacaoIntervalo),
          intervaloUnidade: programacaoGatilho === 'data_programada' ? null : programacaoUnidade,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível criar a automação.');
      setProgramacaoNome('');
      setNotice('Automação criada e ativada.');
      await loadProgramacoesDisparo(1);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível criar a automação.');
    } finally {
      setProgramacaoSalvando(false);
    }
  };

  const alternarProgramacaoDisparo = async (programacao: ProgramacaoDisparo) => {
    setWorkingId(programacao.id);
    setError('');
    try {
      const response = await fetch('/api/admin-disparos/programacoes', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: programacao.id, ativo: !programacao.ativo }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível atualizar a automação.');
      setProgramacoesDisparo((atuais) => atuais.map((item) => item.id === programacao.id ? { ...item, ativo: !programacao.ativo } : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível atualizar a automação.');
    } finally {
      setWorkingId(null);
    }
  };

  const iniciarEdicaoProgramacaoDisparo = (programacao: ProgramacaoDisparo) => {
    setError('');
    setNotice('');
    setProgramacaoEditando({
      id: programacao.id,
      nome: programacao.nome,
      aplicativo: programacao.aplicativo,
      gatilho: programacao.gatilho,
      titulo: programacao.titulo,
      mensagem: programacao.mensagem,
      dataLocal: formatDateTimeLocal(programacao.data_programada),
      intervaloValor: String(programacao.intervalo_valor || 7),
      intervaloUnidade: programacao.intervalo_unidade || 'dias',
    });
  };

  const atualizarEdicaoProgramacaoDisparo = <Campo extends keyof ProgramacaoDisparoEdicao,>(campo: Campo, valor: ProgramacaoDisparoEdicao[Campo]) => {
    setProgramacaoEditando((atual) => atual ? { ...atual, [campo]: valor } : atual);
  };

  const salvarEdicaoProgramacaoDisparo = async () => {
    if (!programacaoEditando) return;
    if (!programacaoEditando.nome.trim() || !programacaoEditando.titulo.trim() || !programacaoEditando.mensagem.trim()) {
      setError('Preencha nome, título e mensagem da automação.');
      return;
    }
    if (programacaoEditando.gatilho === 'data_programada' && !programacaoEditando.dataLocal) {
      setError('Informe a data e a hora do disparo.');
      return;
    }
    const intervalo = Number(programacaoEditando.intervaloValor);
    if (programacaoEditando.gatilho !== 'data_programada' && (!Number.isInteger(intervalo) || intervalo < 1 || intervalo > 999)) {
      setError('Informe um intervalo entre 1 e 999.');
      return;
    }

    setWorkingId(programacaoEditando.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-disparos/programacoes', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: programacaoEditando.id,
          nome: programacaoEditando.nome,
          aplicativo: programacaoEditando.aplicativo,
          gatilho: programacaoEditando.gatilho,
          titulo: programacaoEditando.titulo,
          mensagem: programacaoEditando.mensagem,
          dataProgramada: programacaoEditando.gatilho === 'data_programada' ? new Date(programacaoEditando.dataLocal).toISOString() : null,
          intervaloValor: programacaoEditando.gatilho === 'data_programada' ? null : intervalo,
          intervaloUnidade: programacaoEditando.gatilho === 'data_programada' ? null : programacaoEditando.intervaloUnidade,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível salvar a automação.');
      setProgramacoesDisparo((atuais) => atuais.map((item) => item.id === programacaoEditando.id ? data.programacao : item));
      setProgramacaoEditando(null);
      setNotice('Automação atualizada.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível salvar a automação.');
    } finally {
      setWorkingId(null);
    }
  };

  const excluirProgramacaoDisparo = (programacao: ProgramacaoDisparo) => {
    setConfirmacaoAdmin({
      titulo: 'Excluir automação',
      mensagem: `A automação “${programacao.nome}” será removida. O histórico de disparos já realizados será mantido.`,
      textoConfirmar: 'Excluir automação',
      variante: 'destrutiva',
      aoConfirmar: async () => {
        setWorkingId(programacao.id);
        try {
          const response = await fetch(`/api/admin-disparos/programacoes?id=${encodeURIComponent(programacao.id)}`, { method: 'DELETE', headers: authHeaders() });
          const data = await response.json().catch(() => null);
          if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível excluir a automação.');
          const paginaAlvo = programacoesDisparo.length === 1 && programacoesPagina > 1
            ? programacoesPagina - 1
            : programacoesPagina;
          await loadProgramacoesDisparo(paginaAlvo);
          setNotice('Automação excluída.');
        } catch (requestError) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível excluir a automação.');
        } finally {
          setWorkingId(null);
        }
      },
    });
  };

  const changePassword = async () => {
    setSavingPassword(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin-configuracoes', {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ novaSenha: newPassword, confirmarSenha: confirmPassword }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.erro) throw new Error(data?.mensagem || 'Não foi possível alterar a senha.');
      setToken(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setCustomPassword(true);
      setNotice('Senha alterada. Esta sessão já está usando a nova senha.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível alterar a senha.');
    } finally {
      setSavingPassword(false);
    }
  };

  const logout = () => {
    setToken('');
    setAuthorized(false);
    setFeedbacks([]);
    setBroadcasts([]);
    setConteudosVendas([]);
    setConteudosVendasPendente(false);
    setCertificadoRepP(null);
    setArquivoRepP(null);
    setSenhaRepP('');
    setError('');
    setNotice('');
    setView('avaliacoes');
    setUsuariosAtivosSistema({ total: null, carregando: false });
  };

  const navigation: { id: AdminView; label: string; icon: IconName }[] = [
    { id: 'avaliacoes', label: 'Avaliações', icon: 'inbox' },
    { id: 'disparos', label: 'Disparos', icon: 'send' },
    { id: 'conteudo-vendas', label: 'Novidades Vendas', icon: 'content' },
    { id: 'cupons', label: 'Cupons', icon: 'ticket' },
    { id: 'perfis', label: 'Perfis', icon: 'search' },
    { id: 'consumo', label: 'Consumo', icon: 'gauge' },
    { id: 'rep-p', label: 'REP-P', icon: 'lock' },
    { id: 'configuracoes', label: 'Configurações', icon: 'settings' },
  ];

  const renderColunaConteudoVendas = (pagina: ConteudoVendasPagina) => {
    const novidades = pagina === 'novidades';
    const formulario = formulariosConteudoVendas[pagina];
    const tipoSelecionado = dadosTipoConteudo(pagina, formulario.tipo);
    const historico = conteudosVendas.filter((item) => item.pagina === pagina);
    return <section className="min-w-0 space-y-4">
      <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <header className={`p-4 text-white ${novidades ? 'bg-gradient-to-br from-cyan-800 to-sky-600' : 'bg-gradient-to-br from-slate-900 to-cyan-800'}`}>
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15"><Icon name={novidades ? 'inbox' : 'content'} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/70">App Vendas</p><h2 className="text-lg font-black">{novidades ? 'Novidades' : 'Informações'}</h2></div></div>
          <p className="mt-2 text-xs leading-relaxed text-white/80">{novidades ? 'Publicações gerais exibidas em Novidades no AvantaVendas.' : 'Conteúdos sobre versões, melhorias e orientações exibidos na página Informações.'}</p>
        </header>
        <div className="p-4">
          <label className="block text-[10px] font-black uppercase text-slate-500">Subtítulo / tipo</label>
          <div className="mt-1 flex gap-2"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name={tipoSelecionado.icon} size={16} /></span><select value={formulario.tipo} onChange={(event) => atualizarFormularioConteudo(pagina, 'tipo', event.target.value)} className="h-10 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-cyan-700">{tiposConteudoVendas[pagina].map((tipo) => <option key={tipo.value} value={tipo.value}>{tipo.label}</option>)}</select></div>
          <label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Título</label>
          <input value={formulario.titulo} onChange={(event) => atualizarFormularioConteudo(pagina, 'titulo', event.target.value)} maxLength={120} placeholder="Título da publicação" className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm font-bold outline-none focus:border-cyan-700" />
          <label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Descrição</label>
          <textarea value={formulario.descricao} onChange={(event) => atualizarFormularioConteudo(pagina, 'descricao', event.target.value)} maxLength={2000} rows={5} placeholder="Descreva a novidade ou informação..." className="mt-1 w-full resize-y rounded-md border border-slate-300 p-3 text-sm leading-relaxed outline-none focus:border-cyan-700" />
          <button type="button" onClick={() => void publicarConteudoVendas(pagina)} disabled={conteudoVendasSalvando !== null} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60"><Icon name="send" />{conteudoVendasSalvando === pagina ? 'Publicando...' : `Publicar em ${novidades ? 'Novidades' : 'Informações'}`}</button>
        </div>
      </article>
      <div><div className="mb-2 flex items-center justify-between gap-2"><div><h3 className="text-sm font-black text-slate-950">Histórico de {novidades ? 'novidades' : 'informações'}</h3><p className="text-[11px] text-slate-500">Publicações mais recentes primeiro.</p></div><span className="rounded-full bg-slate-200 px-2 py-1 text-[9px] font-black text-slate-600">{historico.length}</span></div>
        {historico.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-xs text-slate-500">Nenhuma publicação cadastrada.</div> : <div className="grid gap-2">{historico.map((conteudo) => { const tipo = dadosTipoConteudo(pagina, conteudo.tipo); return <article key={conteudo.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><div className="flex items-start gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name={tipo.icon} size={15} /></span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className="text-[8px] font-black uppercase tracking-wide text-cyan-700">{tipo.label}</span><h4 className="truncate text-sm font-black text-slate-950">{conteudo.titulo}</h4></div><button type="button" onClick={() => void excluirConteudoVendas(conteudo)} disabled={workingId === conteudo.id} aria-label={`Apagar ${conteudo.titulo}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-40"><Icon name="trash" size={14} /></button></div><p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">{conteudo.descricao}</p><time className="mt-2 block border-t border-slate-100 pt-2 text-[9px] font-bold text-slate-400">{formatDate(conteudo.criado_em)}</time></div></div></article>; })}</div>}
      </div>
    </section>;
  };

  return (
    <main className="min-h-screen bg-[#f4f7f9] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 sm:px-5">
          <div className="flex h-14 items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-700">AvantaLab</p>
              <h1 className="truncate text-base font-black text-slate-950">Central administrativa</h1>
            </div>
            {authorized && <button type="button" onClick={logout} className="flex h-9 items-center gap-2 rounded-md border border-slate-300 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"><Icon name="logout" />Sair</button>}
          </div>

          {authorized && <nav className="grid grid-cols-4 gap-0.5 border-t border-slate-100 py-2 sm:grid-cols-8 sm:gap-1" aria-label="Áreas administrativas">
            {navigation.map((item) => <button key={item.id} type="button" title={item.label} onClick={() => { setView(item.id); setError(''); setNotice(''); }} className={`flex h-10 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-0.5 text-[8px] font-black transition sm:h-9 sm:flex-row sm:gap-1 sm:px-1 sm:text-[10px] ${view === item.id ? 'bg-cyan-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}><Icon name={item.icon} size={13} /><span className="max-w-full truncate">{item.label}</span></button>)}
          </nav>}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-6">
        {!authorized ? <form id="admin-login" method="post" action="/admin" autoComplete="on" onSubmit={(event) => { event.preventDefault(); if (!loading) void loadPanel(); }} className="mx-auto mt-8 max-w-sm rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name="lock" size={20} /></span>
          <h2 className="mt-4 text-lg font-black text-slate-950">Acesso administrativo</h2>
          <p className="mt-1 text-sm text-slate-500">Entre com a senha administrativa para acessar mensagens, disparos e configurações.</p>
          <input type="text" name="username" autoComplete="username" value="admin" readOnly tabIndex={-1} aria-label="Identificador administrativo" className="sr-only" />
          <label htmlFor="admin-password" className="mt-5 block text-[10px] font-black uppercase tracking-wide text-slate-500">Senha</label>
          <div className="relative mt-1">
            <input id="admin-password" name="password" type={mostrarToken ? 'text' : 'password'} value={token} onChange={(event) => setToken(event.target.value)} autoComplete="current-password" autoCapitalize="none" spellCheck={false} required aria-describedby={error ? 'admin-login-error' : undefined} aria-invalid={Boolean(error)} className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 pr-11 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/15" placeholder="Digite a senha" />
            <BotaoVisibilidadeSenha visivel={mostrarToken} onToggle={() => setMostrarToken((valor) => !valor)} className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800" />
          </div>
          {error && <p id="admin-login-error" role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="mt-4 h-11 w-full rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60">{loading ? 'Acessando...' : 'Acessar painel'}</button>
        </form> : <>
          {(error || notice) && <div className={`mb-4 rounded-md border px-3 py-2.5 text-sm font-bold ${error ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>{error || notice}</div>}

          {view === 'avaliacoes' && <div className="space-y-4">
            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm" aria-label="Totais de mensagens">
              <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0">
                {[['Total', totals.total, 'text-slate-950'], ['Novos', totals.novos, 'text-amber-700'], ['Resolvidos', totals.resolvidos, 'text-emerald-700'], ['Arquivados', totals.arquivados, 'text-slate-600']].map(([label, value, color]) => <div key={String(label)} className="px-4 py-3"><p className="text-[9px] font-black uppercase tracking-wide text-slate-400">{label}</p><p className={`mt-0.5 text-xl font-black ${color}`}>{value}</p></div>)}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div><h2 className="text-base font-black text-slate-950">Mensagens recebidas</h2><p className="text-xs text-slate-500">Acompanhe, resolva ou arquive os contatos enviados pelo sistema.</p></div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)} className="h-10 rounded-md border border-slate-300 bg-white px-3 text-xs font-bold outline-none focus:border-cyan-700"><option value="todos">Todos os tipos</option><option value="sugestao">Sugestões</option><option value="duvida">Dúvidas</option><option value="reclamacao">Reclamações</option><option value="avaliacao">Avaliações</option></select>
                  <button type="button" onClick={() => void loadPanel()} disabled={loading} className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 px-3 text-xs font-bold hover:bg-slate-50 disabled:opacity-50"><Icon name="refresh" />Atualizar</button>
                </div>
              </div>
              <div className="mt-3 flex gap-1 overflow-x-auto border-t border-slate-100 pt-3">
                {([['ativos', 'Ativas'], ['novo', 'Novas'], ['respondido', 'Resolvidas'], ['arquivado', 'Arquivadas'], ['todos', 'Todas']] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setStatusFilter(id)} className={`h-9 shrink-0 rounded-md px-3 text-[11px] font-black ${statusFilter === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{label}</button>)}
              </div>
            </section>

            {filteredFeedbacks.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Nenhuma mensagem encontrada neste filtro.</div> : <div className="grid gap-3">
              {filteredFeedbacks.map((feedback) => {
                const busy = workingId === feedback.id;
                return <article key={feedback.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                  <header className="flex flex-col gap-2 border-b border-slate-100 bg-slate-50 px-3 py-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0"><div className="flex flex-wrap gap-1.5"><span className={`rounded-full border px-2 py-0.5 text-[9px] font-black uppercase ${typeClass(feedback.tipo)}`}>{typeLabel(feedback.tipo)}</span><span className={`rounded-full border px-2 py-0.5 text-[9px] font-black uppercase ${statusClass(feedback.status)}`}>{statusLabel(feedback.status)}</span></div><h3 className="mt-2 truncate text-sm font-black text-slate-950">{feedback.nome_empresa || 'Perfil não informado'}</h3><p className="mt-0.5 break-words text-[11px] text-slate-500">{feedback.nome_usuario || 'Usuário não informado'}{feedback.email_usuario ? ` · ${feedback.email_usuario}` : ''}</p></div>
                    <time className="shrink-0 text-[10px] font-bold text-slate-400">{formatDate(feedback.created_at)}</time>
                  </header>
                  <div className="p-3"><p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{feedback.mensagem}</p></div>
                  <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-white p-2.5">
                    {feedback.status === 'respondido' || feedback.status === 'arquivado' ? <button type="button" onClick={() => void updateFeedback(feedback.id, 'novo')} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-md border border-cyan-200 px-3 text-[10px] font-black uppercase text-cyan-800 hover:bg-cyan-50 disabled:opacity-50"><Icon name="reopen" size={15} />Reabrir</button> : <button type="button" onClick={() => void updateFeedback(feedback.id, 'respondido')} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[10px] font-black uppercase text-white hover:bg-emerald-700 disabled:opacity-50"><Icon name="check" size={15} />Resolver</button>}
                    {feedback.status !== 'arquivado' && <button type="button" onClick={() => void updateFeedback(feedback.id, 'arquivado')} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-md border border-slate-300 px-3 text-[10px] font-black uppercase text-slate-600 hover:bg-slate-50 disabled:opacity-50"><Icon name="archive" size={15} />Arquivar</button>}
                    <button type="button" onClick={() => void deleteFeedback(feedback)} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-md border border-red-200 px-3 text-[10px] font-black uppercase text-red-700 hover:bg-red-50 disabled:opacity-50"><Icon name="trash" size={15} />Apagar</button>
                  </footer>
                </article>;
              })}
            </div>}
          </div>}

          {view === 'disparos' && <div className="space-y-4">
            <div className="grid gap-4 xl:grid-cols-2">
              <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-700">Envio imediato</p><h2 className="mt-1 text-lg font-black text-slate-950">Novo disparo</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Escolha o aplicativo. A Gestão também recebe o aviso no sininho.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="disparo-app">Aplicativo<select id="disparo-app" value={broadcastApp} onChange={(event) => { const aplicativo = event.target.value as AplicativoDisparo; setBroadcastApp(aplicativo); setBroadcastDestinoTipo('todos'); setBroadcastDestinoId(''); void carregarDestinosDisparo(aplicativo); }} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700"><option value="gestao">App Gestão</option><option value="avantavendas">AvantaVendas</option></select></label>
                  <label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="disparo-tipo-destino">Enviar para<select id="disparo-tipo-destino" value={broadcastDestinoTipo} onChange={(event) => { setBroadcastDestinoTipo(event.target.value as TipoDestinoDisparo); setBroadcastDestinoId(''); }} disabled={broadcastDestinatariosCarregando} className="h-11 min-w-0 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:cursor-wait disabled:opacity-60"><option value="todos">Todos os usuários ({broadcastDestinatarios.length})</option><option value="usuario">Um único usuário</option><option value="perfil">Um {broadcastApp === 'gestao' ? 'perfil' : 'conta'}</option></select></label>
                </div>
                {broadcastDestinoTipo === 'usuario' && <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="disparo-destinatario">Usuário<select id="disparo-destinatario" value={broadcastDestinoId} onChange={(event) => setBroadcastDestinoId(event.target.value)} disabled={broadcastDestinatariosCarregando} className="h-11 min-w-0 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:cursor-wait disabled:opacity-60"><option value="">Selecione um usuário</option>{broadcastDestinatarios.map((item) => <option key={item.id} value={item.id}>{item.nome}{item.email ? ` — ${item.email}` : ''}</option>)}</select></label>}
                {broadcastDestinoTipo === 'perfil' && <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="disparo-perfil">{broadcastApp === 'gestao' ? 'Perfil' : 'Conta'}<select id="disparo-perfil" value={broadcastDestinoId} onChange={(event) => setBroadcastDestinoId(event.target.value)} disabled={broadcastDestinatariosCarregando} className="h-11 min-w-0 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:cursor-wait disabled:opacity-60"><option value="">Selecione {broadcastApp === 'gestao' ? 'um perfil' : 'uma conta'}</option>{broadcastPerfis.map((item) => <option key={item.id} value={item.id}>{item.nome} — {item.usuarios} {item.usuarios === 1 ? 'usuário' : 'usuários'}</option>)}</select></label>}
                {broadcastDestinatariosErro && <p role="alert" className="mt-2 text-xs font-bold text-red-700">{broadcastDestinatariosErro}</p>}
                <label htmlFor="disparo-titulo" className="mt-3 block text-[10px] font-black uppercase text-slate-500">Título</label><input id="disparo-titulo" value={broadcastTitle} onChange={(event) => setBroadcastTitle(event.target.value)} className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm font-bold outline-none focus:border-cyan-700" />
                <label htmlFor="disparo-mensagem" className="mt-3 block text-[10px] font-black uppercase text-slate-500">Mensagem</label><textarea id="disparo-mensagem" value={broadcastMessage} onChange={(event) => setBroadcastMessage(event.target.value)} rows={4} className="mt-1 w-full resize-y rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-cyan-700" placeholder="Escreva uma mensagem objetiva..." />
                <button type="button" onClick={() => void sendBroadcast()} disabled={sending || broadcastDestinatariosCarregando} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60"><Icon name="send" />{sending ? 'Enviando...' : broadcastDestinoTipo === 'todos' ? `Disparar para ${broadcastApp === 'gestao' ? 'Gestão' : 'AvantaVendas'}` : broadcastDestinoTipo === 'usuario' ? 'Disparar para o usuário' : `Disparar para ${broadcastApp === 'gestao' ? 'o perfil' : 'a conta'}`}</button>
              </section>

              <section className="rounded-lg border border-cyan-200 bg-cyan-50/40 p-4 shadow-sm">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-700">Automação</p><h2 className="mt-1 text-lg font-black text-slate-950">Programar disparo</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">O envio ocorre automaticamente, sem precisar abrir o painel.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-nome">Nome da automação<input id="automacao-nome" value={programacaoNome} onChange={(event) => setProgramacaoNome(event.target.value)} placeholder="Ex.: Retorno após 30 dias" className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700" /></label>
                  <label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-app">Aplicativo<select id="automacao-app" value={programacaoApp} onChange={(event) => setProgramacaoApp(event.target.value as AplicativoDisparo)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700"><option value="gestao">App Gestão</option><option value="avantavendas">AvantaVendas</option></select></label>
                </div>
                <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-gatilho">Quando enviar<select id="automacao-gatilho" value={programacaoGatilho} onChange={(event) => setProgramacaoGatilho(event.target.value as GatilhoDisparo)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700"><option value="data_programada">Em data e hora programadas</option><option value="apos_cadastro">Após o cadastro</option><option value="sem_acesso">Após um período sem acesso</option></select></label>
                {programacaoGatilho === 'data_programada' ? <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-data">Data e hora<input id="automacao-data" type="datetime-local" value={programacaoData} onChange={(event) => setProgramacaoData(event.target.value)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700" /></label> : <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3"><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-intervalo">Tempo<input id="automacao-intervalo" type="number" min={1} max={999} value={programacaoIntervalo} onChange={(event) => setProgramacaoIntervalo(event.target.value)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700" /></label><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-unidade">Unidade<select id="automacao-unidade" value={programacaoUnidade} onChange={(event) => setProgramacaoUnidade(event.target.value as typeof programacaoUnidade)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700"><option value="horas">Horas</option><option value="dias">Dias</option><option value="semanas">Semanas</option></select></label></div>}
                <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-titulo">Título<input id="automacao-titulo" value={programacaoTitulo} onChange={(event) => setProgramacaoTitulo(event.target.value)} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700" /></label>
                <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor="automacao-mensagem">Mensagem<textarea id="automacao-mensagem" rows={3} value={programacaoMensagem} onChange={(event) => setProgramacaoMensagem(event.target.value)} className="resize-y rounded-md border border-slate-300 bg-white p-3 text-sm font-normal normal-case outline-none focus:border-cyan-700" /></label>
                <button type="button" onClick={() => void criarProgramacaoDisparo()} disabled={programacaoSalvando} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-900 text-xs font-black uppercase text-white hover:bg-slate-800 disabled:opacity-60"><Icon name="send" />{programacaoSalvando ? 'Salvando...' : 'Criar e ativar automação'}</button>
              </section>
            </div>

            {programacoesPendentes && <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Aplique a migração de disparos no Supabase para ativar as automações.</div>}
            <div className="grid gap-4 xl:grid-cols-2">
              <section className="min-w-0"><div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="text-base font-black text-slate-950">Automações</h2><p className="text-xs text-slate-500">Edite, ative, pause ou exclua cada fluxo.</p></div><button type="button" onClick={() => void loadProgramacoesDisparo(programacoesPagina)} disabled={programacoesCarregando} className="flex h-11 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-[10px] font-black uppercase disabled:cursor-wait disabled:opacity-50"><Icon name="refresh" size={15} />{programacoesCarregando ? 'Atualizando...' : 'Atualizar'}</button></div>
                {programacoesDisparo.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">{programacoesCarregando ? 'Carregando automações...' : 'Nenhuma automação criada.'}</div> : <div className="grid gap-2">{programacoesDisparo.map((item) => programacaoEditando?.id === item.id ? <article key={item.id} className="rounded-lg border border-cyan-300 bg-cyan-50/40 p-3 shadow-sm"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-black text-slate-950">Editar automação</h3><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-black uppercase ${item.ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{item.ativo ? 'Ativa' : 'Pausada'}</span></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-nome-${item.id}`}>Nome da automação<input id={`editar-automacao-nome-${item.id}`} value={programacaoEditando.nome} onChange={(event) => atualizarEdicaoProgramacaoDisparo('nome', event.target.value)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60" /></label><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-app-${item.id}`}>Aplicativo<select id={`editar-automacao-app-${item.id}`} value={programacaoEditando.aplicativo} onChange={(event) => atualizarEdicaoProgramacaoDisparo('aplicativo', event.target.value as AplicativoDisparo)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60"><option value="gestao">App Gestão</option><option value="avantavendas">AvantaVendas</option></select></label></div><label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-gatilho-${item.id}`}>Quando enviar<select id={`editar-automacao-gatilho-${item.id}`} value={programacaoEditando.gatilho} onChange={(event) => atualizarEdicaoProgramacaoDisparo('gatilho', event.target.value as GatilhoDisparo)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60"><option value="data_programada">Em data e hora programadas</option><option value="apos_cadastro">Após o cadastro</option><option value="sem_acesso">Após um período sem acesso</option></select></label>{programacaoEditando.gatilho === 'data_programada' ? <label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-data-${item.id}`}>Data e hora<input id={`editar-automacao-data-${item.id}`} type="datetime-local" value={programacaoEditando.dataLocal} onChange={(event) => atualizarEdicaoProgramacaoDisparo('dataLocal', event.target.value)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60" /></label> : <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3"><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-intervalo-${item.id}`}>Tempo<input id={`editar-automacao-intervalo-${item.id}`} type="number" min={1} max={999} value={programacaoEditando.intervaloValor} onChange={(event) => atualizarEdicaoProgramacaoDisparo('intervaloValor', event.target.value)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60" /></label><label className="grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-unidade-${item.id}`}>Unidade<select id={`editar-automacao-unidade-${item.id}`} value={programacaoEditando.intervaloUnidade} onChange={(event) => atualizarEdicaoProgramacaoDisparo('intervaloUnidade', event.target.value as ProgramacaoDisparoEdicao['intervaloUnidade'])} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60"><option value="horas">Horas</option><option value="dias">Dias</option><option value="semanas">Semanas</option></select></label></div>}<label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-titulo-${item.id}`}>Título<input id={`editar-automacao-titulo-${item.id}`} value={programacaoEditando.titulo} onChange={(event) => atualizarEdicaoProgramacaoDisparo('titulo', event.target.value)} disabled={workingId === item.id} className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold normal-case outline-none focus:border-cyan-700 disabled:opacity-60" /></label><label className="mt-3 grid gap-1 text-[10px] font-black uppercase text-slate-500" htmlFor={`editar-automacao-mensagem-${item.id}`}>Mensagem<textarea id={`editar-automacao-mensagem-${item.id}`} rows={3} value={programacaoEditando.mensagem} onChange={(event) => atualizarEdicaoProgramacaoDisparo('mensagem', event.target.value)} disabled={workingId === item.id} className="resize-y rounded-md border border-slate-300 bg-white p-3 text-sm font-normal normal-case outline-none focus:border-cyan-700 disabled:opacity-60" /></label><div className="mt-3 flex flex-col-reverse gap-2 border-t border-cyan-100 pt-3 sm:flex-row sm:justify-end"><button type="button" disabled={workingId === item.id} onClick={() => setProgramacaoEditando(null)} className="h-11 rounded-md border border-slate-300 bg-white px-4 text-[10px] font-black uppercase text-slate-700 disabled:opacity-50">Cancelar</button><button type="button" disabled={workingId === item.id} onClick={() => void salvarEdicaoProgramacaoDisparo()} className="h-11 rounded-md bg-cyan-700 px-4 text-[10px] font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-50">{workingId === item.id ? 'Salvando...' : 'Salvar alterações'}</button></div></article> : <article key={item.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5"><h3 className="text-sm font-black text-slate-950">{item.nome}</h3><span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${item.aplicativo === 'gestao' ? 'bg-cyan-50 text-cyan-800' : 'bg-violet-50 text-violet-700'}`}>{item.aplicativo === 'gestao' ? 'Gestão' : 'AvantaVendas'}</span></div><p className="mt-1 text-xs font-bold text-slate-600">{item.gatilho === 'data_programada' ? `Em ${formatDate(item.data_programada || undefined)}` : item.gatilho === 'apos_cadastro' ? `${item.intervalo_valor} ${item.intervalo_unidade} após o cadastro` : `${item.intervalo_valor} ${item.intervalo_unidade} sem acesso`}</p><p className="mt-2 text-xs text-slate-500"><b>{item.titulo}</b> · {item.mensagem}</p>{item.ultima_execucao_em && <p className="mt-2 text-[10px] font-bold text-slate-400">Última execução: {formatDate(item.ultima_execucao_em)}</p>}</div><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-black uppercase ${item.ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{item.ativo ? 'Ativa' : 'Pausada'}</span></div><div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-2"><button type="button" disabled={workingId === item.id} onClick={() => iniciarEdicaoProgramacaoDisparo(item)} className="h-9 rounded-md border border-cyan-200 px-3 text-[10px] font-black uppercase text-cyan-800 disabled:opacity-50">Editar</button><button type="button" disabled={workingId === item.id} onClick={() => void alternarProgramacaoDisparo(item)} className="h-9 rounded-md border border-slate-300 px-3 text-[10px] font-black uppercase text-slate-700 disabled:opacity-50">{item.ativo ? 'Pausar' : 'Ativar'}</button><button type="button" disabled={workingId === item.id} onClick={() => excluirProgramacaoDisparo(item)} className="h-9 rounded-md border border-red-200 px-3 text-[10px] font-black uppercase text-red-700 disabled:opacity-50">Excluir</button></div></article>)}</div>}
                {programacoesTotal > 0 && <nav aria-label="Paginação das automações" className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"><p aria-live="polite" className="text-center text-[10px] font-bold text-slate-500 sm:text-left">{programacoesTotal} {programacoesTotal === 1 ? 'automação' : 'automações'} · página {programacoesPagina} de {programacoesTotalPaginas}</p><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => void loadProgramacoesDisparo(programacoesPagina - 1)} disabled={programacoesCarregando || programacoesPagina <= 1} className="h-11 rounded-md border border-slate-300 bg-white px-4 text-[10px] font-black uppercase text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button><button type="button" onClick={() => void loadProgramacoesDisparo(programacoesPagina + 1)} disabled={programacoesCarregando || programacoesPagina >= programacoesTotalPaginas} className="h-11 rounded-md border border-cyan-700 bg-cyan-700 px-4 text-[10px] font-black uppercase text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400">Próxima</button></div></nav>}
              </section>
              <section className="min-w-0"><div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="text-base font-black text-slate-950">Histórico de envios</h2><p className="text-xs text-slate-500">Manuais e automáticos dos dois aplicativos.</p></div><button type="button" onClick={() => void loadBroadcasts(broadcastPagina)} disabled={broadcastsCarregando} className="flex h-11 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-[10px] font-black uppercase disabled:cursor-wait disabled:opacity-50"><Icon name="refresh" size={15} />{broadcastsCarregando ? 'Atualizando...' : 'Atualizar'}</button></div>
                {historyPending && <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Execute a migração administrativa no Supabase para ativar o histórico.</div>}
                {broadcasts.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">{broadcastsCarregando ? 'Carregando histórico...' : 'Nenhum disparo registrado.'}</div> : <div className="grid gap-2">{broadcasts.map((item, index) => <article key={item.id || `${item.created_at}-${index}`} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5"><h3 className="text-sm font-black text-slate-950">{item.titulo}</h3><span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${item.aplicativo === 'avantavendas' ? 'bg-violet-50 text-violet-700' : 'bg-cyan-50 text-cyan-800'}`}>{item.aplicativo === 'avantavendas' ? 'AvantaVendas' : 'Gestão'}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-black uppercase text-slate-500">{item.origem === 'automatico' ? 'Automático' : 'Manual'}</span></div><p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">{item.mensagem}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-black uppercase ${item.status === 'enviado' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{item.status}</span></div><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[10px] font-bold text-slate-500"><span>{formatDate(item.created_at)}</span><span>{item.usuarios} usuários</span><span>{item.pushes_enviados}/{item.total_inscricoes} pushes</span></div>{item.erro && <p className="mt-2 text-xs font-bold text-red-700">{item.erro}</p>}</article>)}</div>}
                {broadcastTotal > 0 && <nav aria-label="Paginação do histórico de envios" className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"><p aria-live="polite" className="text-center text-[10px] font-bold text-slate-500 sm:text-left">{broadcastTotal} {broadcastTotal === 1 ? 'envio' : 'envios'} · página {broadcastPagina} de {broadcastTotalPaginas}</p><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => void loadBroadcasts(broadcastPagina - 1)} disabled={broadcastsCarregando || broadcastPagina <= 1} className="h-11 rounded-md border border-slate-300 bg-white px-4 text-[10px] font-black uppercase text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button><button type="button" onClick={() => void loadBroadcasts(broadcastPagina + 1)} disabled={broadcastsCarregando || broadcastPagina >= broadcastTotalPaginas} className="h-11 rounded-md border border-cyan-700 bg-cyan-700 px-4 text-[10px] font-black uppercase text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400">Próxima</button></div></nav>}
              </section>
            </div>
          </div>}

          {view === 'conteudo-vendas' && <div className="space-y-4">
            {conteudosVendasPendente && <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Execute a migração de conteúdos do Vendas no Supabase para ativar publicações e carregar o histórico inicial.</div>}
            <div className="mx-auto max-w-3xl">
              {renderColunaConteudoVendas('novidades')}
            </div>
          </div>}

          {view === 'cupons' && <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <section className="self-start rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-32">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-700">Cortesias</p><h2 className="mt-1 text-lg font-black text-slate-950">Novo cupom</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Libera acesso sem pagamento (avaliadores, promoções). Vale para empresa e pessoal.</p>
              <label className="mt-4 block text-[10px] font-black uppercase text-slate-500">Código</label><input value={cupomCodigo} onChange={(event) => setCupomCodigo(event.target.value.toUpperCase())} placeholder="EX: AVALIADOR" className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm font-bold uppercase tracking-wide outline-none focus:border-cyan-700" />
              <label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Tipo</label><select value={cupomTipo} onChange={(event) => setCupomTipo(event.target.value as 'vitalicio' | 'periodo')} className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-cyan-700"><option value="vitalicio">Vitalício (sem prazo)</option><option value="periodo">Período (meses)</option></select>
              {cupomTipo === 'periodo' && <><label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Duração do acesso</label><div className="mt-1 flex gap-2"><input type="number" min={1} value={cupomDuracaoValor} onChange={(event) => setCupomDuracaoValor(event.target.value)} className="h-10 w-24 rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-cyan-700" /><select value={cupomDuracaoUnidade} onChange={(event) => setCupomDuracaoUnidade(event.target.value as 'dias' | 'semanas' | 'meses')} className="h-10 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-cyan-700"><option value="dias">Dias</option><option value="semanas">Semanas</option><option value="meses">Meses</option></select></div></>}
              <label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Quantidade de usos</label>
              <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-1">
                <button type="button" onClick={() => setCupomUsosIlimitado(true)} className={`rounded px-3 py-1.5 text-xs font-black uppercase transition ${cupomUsosIlimitado ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:bg-white'}`}>Ilimitado</button>
                <button type="button" onClick={() => setCupomUsosIlimitado(false)} className={`rounded px-3 py-1.5 text-xs font-black uppercase transition ${!cupomUsosIlimitado ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:bg-white'}`}>Definir número</button>
              </div>
              {!cupomUsosIlimitado && <input type="number" min={1} value={cupomMaxUsos} onChange={(event) => setCupomMaxUsos(event.target.value)} placeholder="Ex: 50" className="mt-2 h-10 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-cyan-700" />}
              <button type="button" onClick={() => void criarCupom()} disabled={creatingCupom || !cupomCodigo.trim()} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60"><Icon name="ticket" />{creatingCupom ? 'Criando...' : 'Criar cupom'}</button>
            </section>
            <section className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="text-base font-black text-slate-950">Cupons</h2><p className="text-xs text-slate-500">Ative ou desative a qualquer momento.</p></div><button type="button" onClick={() => void loadCupons()} className="flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-[10px] font-black uppercase"><Icon name="refresh" size={15} />Atualizar</button></div>
              {cupons.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Nenhum cupom criado.</div> : <div className="grid gap-2">{cupons.map((cupom) => {
                const busy = workingId === cupom.id;
                const detalhe = cupom.tipo === 'vitalicio' ? 'Vitalício' : `${cupom.duracao_valor} ${cupom.duracao_unidade}`;
                const usosTxt = cupom.max_usos ? `${cupom.usos}/${cupom.max_usos} usos` : `${cupom.usos} usos`;
                return <article key={cupom.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5"><span className="font-mono text-sm font-black text-slate-950">{cupom.codigo}</span><span className={`rounded-full border px-2 py-0.5 text-[9px] font-black uppercase ${cupom.ativo ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500'}`}>{cupom.ativo ? 'Ativo' : 'Inativo'}</span></div><p className="mt-1 text-[11px] font-bold text-slate-500">{detalhe} · {usosTxt}</p></div>
                  <button type="button" onClick={() => void toggleCupom(cupom)} disabled={busy} className={`shrink-0 rounded-md border px-3 py-2 text-[10px] font-black uppercase disabled:opacity-50 ${cupom.ativo ? 'border-slate-300 text-slate-600 hover:bg-slate-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}>{cupom.ativo ? 'Desativar' : 'Ativar'}</button>
                </article>;
              })}</div>}
            </section>
          </div>}

          {view === 'perfis' && <div className="space-y-4">
            <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
                <div className="min-w-0">
                  <h2 className="text-base font-black text-slate-950">Perfis</h2>
                </div>
                <div className="flex min-w-0 flex-col gap-2 2xl:flex-row 2xl:items-center">
                  <div className="grid w-full grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 sm:grid-cols-4 2xl:w-auto" role="group" aria-label="Escolher a leitura administrativa">
                    {PLATAFORMAS_CADASTRO.map((plataforma) => {
                      const selecionada = consultaCadastros === plataforma.id;
                      return <button key={plataforma.id} type="button" aria-pressed={selecionada} onClick={() => {
                        setConsultaCadastros(plataforma.id);
                        if (ehConsultaDeCadastro(plataforma.id)) {
                          setPlataformaCadastro(plataforma.id);
                          void carregarConsultaAdministrativa(plataforma.id);
                          if (plataforma.id === 'avantalab' || plataforma.id === 'avantavendas') {
                            void sincronizarDownloadsDasLojas();
                          }
                        } else {
                          void carregarConsultaAdministrativa(plataforma.id);
                        }
                      }} className={`h-10 rounded-md px-2 text-[10px] font-black uppercase transition focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-1 ${selecionada ? 'bg-cyan-700 text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-cyan-800'}`}>
                        {plataforma.label}
                      </button>;
                    })}
                  </div>
                  <div className="grid w-full grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-cyan-100 bg-cyan-50 px-3 py-2 text-left sm:grid-cols-4 2xl:w-[560px]">
                    <div className="min-w-0 border-r border-cyan-100 pr-3 sm:col-span-1">
                      <p className="whitespace-nowrap text-[9px] font-black uppercase tracking-wide text-cyan-800">{consultaCadastros === 'todos' ? 'Resultados' : consultaCadastros === 'perfis_avantalab' ? 'Perfis' : 'Cadastros'}</p>
                      <p className="mt-0.5 text-xl font-black leading-none text-cyan-950" aria-live="polite">
                        {consultaCadastros === 'todos'
                          ? cadastrosCarregando || buscandoPerfis
                            ? '...'
                            : cadastrosCarregados && perfisCarregados
                              ? (cadastroTotal + perfilTotal).toLocaleString('pt-BR')
                              : '-'
                          : consultaCadastros === 'perfis_avantalab'
                          ? buscandoPerfis
                            ? '...'
                            : perfisCarregados
                              ? perfilTotal.toLocaleString('pt-BR')
                              : '-'
                          : usuariosAtivosSistema.carregando
                            ? '...'
                            : usuariosAtivosSistema.total === null
                              ? '-'
                              : usuariosAtivosSistema.total.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    {consultaCadastros !== 'perfis_avantalab' && <>
                      {(plataformaCadastro === 'todos' || plataformaCadastro === 'avantalab') && (() => {
                        const resumo = downloadsDasLojas?.avantalab.apple_app_store;
                        const status = statusDownloadLoja(resumo);
                        return <div className="min-w-0" title={`Apple App Store · ${status.texto}`}>
                          <p className="whitespace-nowrap text-[9px] font-black uppercase tracking-wide text-cyan-800">Apple · AvantaLab</p>
                          <p className="mt-0.5 text-xl font-black leading-none text-cyan-950" aria-live="polite">{downloadsDasLojasCarregando ? '...' : resumo?.downloads?.toLocaleString('pt-BR') ?? '-'}</p>
                          <p className={`mt-1 text-[9px] font-bold leading-none ${status.classe}`}>{downloadsDasLojasCarregando ? 'Consultando...' : status.texto}</p>
                        </div>;
                      })()}
                      {(plataformaCadastro === 'todos' || plataformaCadastro === 'avantavendas') && (() => {
                        const resumo = downloadsDasLojas?.avantavendas.apple_app_store;
                        const status = statusDownloadLoja(resumo);
                        return <div className="min-w-0" title={`Apple App Store · ${status.texto}`}>
                          <p className="whitespace-nowrap text-[9px] font-black uppercase tracking-wide text-cyan-800">Apple · Vendas</p>
                          <p className="mt-0.5 text-xl font-black leading-none text-cyan-950" aria-live="polite">{downloadsDasLojasCarregando ? '...' : resumo?.downloads?.toLocaleString('pt-BR') ?? '-'}</p>
                          <p className={`mt-1 text-[9px] font-bold leading-none ${status.classe}`}>{downloadsDasLojasCarregando ? 'Consultando...' : status.texto}</p>
                        </div>;
                      })()}
                      {(plataformaCadastro === 'todos' || plataformaCadastro === 'avantavendas') && (() => {
                        const resumo = downloadsDasLojas?.avantavendas.google_play;
                        const status = statusDownloadLoja(resumo);
                        return <div className="min-w-0" title={`Google Play · ${status.texto}`}>
                          <p className="whitespace-nowrap text-[9px] font-black uppercase tracking-wide text-cyan-800">Google Play · Vendas</p>
                          <p className="mt-0.5 text-xl font-black leading-none text-cyan-950" aria-live="polite">{downloadsDasLojasCarregando ? '...' : resumo?.downloads?.toLocaleString('pt-BR') ?? '-'}</p>
                          <p className={`mt-1 text-[9px] font-bold leading-none ${status.classe}`}>{downloadsDasLojasCarregando ? 'Consultando...' : status.texto}</p>
                        </div>;
                      })()}
                    </>}
                  </div>
                </div>
              </div>
              {consultaCadastros !== 'perfis_avantalab' && <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className={`text-[10px] font-medium ${downloadsDasLojasMensagem ? 'text-amber-800' : 'text-slate-500'}`} role="status">{downloadsDasLojasMensagem || `Downloads iniciais oficiais nos últimos ${downloadsDasLojasJanelaDias} dias. A data abaixo de cada indicador informa a última leitura disponível.`}</p>
                <button type="button" onClick={() => void sincronizarDownloadsDasLojas()} disabled={downloadsDasLojasCarregando} className="flex h-8 items-center gap-1.5 rounded-md border border-cyan-200 bg-white px-2.5 text-[9px] font-black uppercase tracking-wide text-cyan-800 transition hover:bg-cyan-50 disabled:cursor-wait disabled:opacity-60"><Icon name="refresh" size={13} />{downloadsDasLojasCarregando ? 'Atualizando...' : 'Atualizar lojas'}</button>
              </div>}
              <div className="mt-3 flex flex-col gap-2 lg:flex-row">
                <div className="relative min-w-0 flex-1"><input value={consultaCadastros === 'perfis_avantalab' ? perfilBusca : cadastroBusca} onChange={(event) => consultaCadastros === 'perfis_avantalab' ? setPerfilBusca(event.target.value) : setCadastroBusca(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void carregarConsultaAdministrativa(); }} placeholder={consultaCadastros === 'todos' ? 'Nome, e-mail ou perfil (vazio = todos)' : consultaCadastros === 'perfis_avantalab' ? 'Nome do perfil (vazio = todos)' : 'Nome ou e-mail do cadastro (vazio = todos)'} className="h-11 w-full min-w-0 rounded-md border border-slate-300 px-3 pr-11 text-sm outline-none focus:border-cyan-700 lg:h-10" />{(consultaCadastros === 'perfis_avantalab' ? perfilBusca : cadastroBusca) && <button type="button" onClick={() => { if (consultaCadastros === 'perfis_avantalab') setPerfilBusca(''); else setCadastroBusca(''); void carregarConsultaAdministrativa(consultaCadastros, ''); }} aria-label="Limpar busca" title="Limpar busca" className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-md text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-700 lg:h-8 lg:w-8">×</button>}</div>
                <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:shrink-0">
                  <button type="button" onClick={() => setFiltrosPerfilAbertos((aberto) => !aberto)} aria-expanded={filtrosPerfilAbertos} className={`relative flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-md border px-2 text-xs font-black uppercase lg:h-10 lg:px-3 ${filtrosPerfilAbertos || totalFiltrosConsultaAtivos ? 'border-cyan-300 bg-cyan-50 text-cyan-800' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}><Icon name="filter" size={15} />Filtros{totalFiltrosConsultaAtivos > 0 && <span className="rounded-full bg-cyan-700 px-1.5 py-0.5 text-[9px] text-white">{totalFiltrosConsultaAtivos}</span>}</button>
                  <button type="button" onClick={() => { const porCriacao = perfilOrdem.startsWith('criado_em'); const ordem = porCriacao ? (perfilOrdem === 'criado_em_desc' ? 'criado_em_asc' : 'criado_em_desc') : (perfilOrdem === 'nome_asc' ? 'nome_desc' : 'nome_asc'); atualizarOrdemDasListas(ordem); }} aria-label={perfilOrdem.startsWith('criado_em') ? `Ordenar perfis e cadastros por data de criação, ${perfilOrdem === 'criado_em_desc' ? 'mais antigos primeiro' : 'mais recentes primeiro'}` : `Ordenar perfis e cadastros de ${perfilOrdem === 'nome_asc' ? 'Z a A' : 'A a Z'}`} className="flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 px-2 text-xs font-black uppercase text-slate-600 hover:bg-slate-50 lg:h-10 lg:px-3"><Icon name="filter" size={15} />Ordem {perfilOrdem === 'nome_desc' || perfilOrdem === 'criado_em_desc' ? 'Z/A' : 'A/Z'}</button>
                  <select value={perfilPorPagina} onChange={(event) => atualizarTamanhoDasListas(Number(event.target.value))} aria-label="Perfis e cadastros por página" className="h-11 min-w-0 w-full rounded-md border border-slate-300 bg-white px-2 text-xs font-bold outline-none focus:border-cyan-700 lg:h-10 lg:w-auto"><option value={20}>20/pág</option><option value={50}>50/pág</option><option value={100}>100/pág</option></select>
                  <button type="button" onClick={() => void carregarConsultaAdministrativa()} disabled={consultaCadastros === 'todos' ? cadastrosCarregando || buscandoPerfis : consultaCadastros === 'perfis_avantalab' ? buscandoPerfis : cadastrosCarregando} className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-md bg-cyan-700 px-2 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60 lg:h-10 lg:w-[172px] lg:shrink-0 lg:px-4"><Icon name="search" size={15} />{(consultaCadastros === 'todos' ? cadastrosCarregando || buscandoPerfis : consultaCadastros === 'perfis_avantalab' ? buscandoPerfis : cadastrosCarregando) ? 'Carregando...' : <><span className="lg:hidden">Buscar</span><span className="hidden lg:inline">Carregar / Buscar</span></>}</button>
                </div>
              </div>
              {filtrosPerfilAbertos && (consultaCadastros === 'perfis_avantalab' ? <div className="mt-3 rounded-lg border border-cyan-100 bg-cyan-50/40 p-3">
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Situação de acesso</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">{FILTROS_PERFIL.map((filtro) => <button key={filtro.id} type="button" onClick={() => setPerfilFiltro(filtro.id)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilFiltro === filtro.id ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>{filtro.label}</button>)}<button type="button" onClick={() => atualizarOrdemDasListas('criado_em_desc')} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilOrdem.startsWith('criado_em') ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>Data de criação</button></div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Tipo de perfil</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">{([['todos', 'Todos os tipos'], ['empresa', 'Empresa'], ['pessoal', 'Pessoal']] as Array<[PerfilTipoFiltro, string]>).map(([tipo, label]) => <button key={tipo} type="button" onClick={() => setPerfilTipoFiltro(tipo)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilTipoFiltro === tipo ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>{label}</button>)}</div>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-cyan-100 pt-3"><button type="button" onClick={() => { setPerfilFiltro('todos'); setPerfilTipoFiltro('todos'); atualizarOrdemDasListas('nome_asc'); void buscarPerfis(1, { situacao: 'todos', tipo: 'todos', ordem: 'nome_asc' }); }} className="h-9 rounded-md px-3 text-[10px] font-black uppercase text-slate-600 hover:bg-white">Limpar</button><button type="button" onClick={() => { setFiltrosPerfilAbertos(false); void buscarPerfis(1); void carregarCadastros(plataformaCadastro, 1); }} disabled={buscandoPerfis} className="h-9 rounded-md bg-cyan-700 px-3 text-[10px] font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60">Aplicar filtros</button></div>
                </div>
              </div> : <div className="mt-3 rounded-lg border border-cyan-100 bg-cyan-50/40 p-3">
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Vínculo com as plataformas</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">{([['todos', 'Todos'], ['somente_avantalab', 'Somente AvantaLab'], ['somente_avantavendas', 'Somente AvantaVendas'], ['ambos', 'Usa as duas']] as Array<[FiltroVinculoCadastro, string]>).map(([vinculo, label]) => <button key={vinculo} type="button" onClick={() => setFiltroVinculoCadastro(vinculo)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${filtroVinculoCadastro === vinculo ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>{label}</button>)}</div>
                  </div>
                  {consultaCadastros === 'todos' && <>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Situação dos Perfis AvantaLab</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">{FILTROS_PERFIL.map((filtro) => <button key={filtro.id} type="button" onClick={() => setPerfilFiltro(filtro.id)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilFiltro === filtro.id ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>{filtro.label}</button>)}</div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Tipo de Perfil AvantaLab</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">{([['todos', 'Todos os tipos'], ['empresa', 'Empresa'], ['pessoal', 'Pessoal']] as Array<[PerfilTipoFiltro, string]>).map(([tipo, label]) => <button key={tipo} type="button" onClick={() => setPerfilTipoFiltro(tipo)} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilTipoFiltro === tipo ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>{label}</button>)}</div>
                    </div>
                  </>}
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Ordenação</p>
                    <div className="mt-2 flex flex-wrap gap-1.5"><button type="button" onClick={() => atualizarOrdemDasListas('nome_asc')} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilOrdem.startsWith('nome_') ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>Nome</button><button type="button" onClick={() => atualizarOrdemDasListas('criado_em_desc')} className={`rounded-full border px-2.5 py-1 text-[10px] font-black transition ${perfilOrdem.startsWith('criado_em') ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300'}`}>Data de cadastro</button></div>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-cyan-100 pt-3"><button type="button" onClick={() => { setFiltroVinculoCadastro('todos'); setPerfilFiltro('todos'); setPerfilTipoFiltro('todos'); setPerfilOrdem('nome_asc'); void carregarCadastros(plataformaCadastro, 1, token, { vinculo: 'todos', ordem: 'nome_asc' }); if (consultaCadastros === 'todos') void buscarPerfis(1, { situacao: 'todos', tipo: 'todos', ordem: 'nome_asc' }, cadastroBusca); }} className="h-9 rounded-md px-3 text-[10px] font-black uppercase text-slate-600 hover:bg-white">Limpar</button><button type="button" onClick={() => { setFiltrosPerfilAbertos(false); void carregarConsultaAdministrativa(); }} disabled={cadastrosCarregando || (consultaCadastros === 'todos' && buscandoPerfis)} className="h-9 rounded-md bg-cyan-700 px-3 text-[10px] font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60">Aplicar filtros</button></div>
                </div>
              </div>)}
            </section>
            {ehConsultaDeCadastro(consultaCadastros) && !(consultaCadastros === 'todos' && cadastroBusca.trim() && cadastrosCarregados && cadastroTotal === 0) && <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-2 border-b border-cyan-100 bg-cyan-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-black text-cyan-950">Cadastros · {rotuloPlataformaCadastro(plataformaCadastro)}</h3>
                  <p className="text-[11px] text-cyan-800/70">Cada pessoa é contada uma vez, mesmo que participe de mais de um perfil ou conta.</p>
                </div>
                <div className="sm:shrink-0">
                  <button type="button" onClick={() => void carregarCadastros(plataformaCadastro, cadastroPagina)} disabled={cadastrosCarregando} className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-cyan-200 px-3 text-[10px] font-black uppercase text-cyan-800 hover:bg-white disabled:opacity-60"><Icon name="refresh" size={14} />{cadastrosCarregando ? 'Atualizando...' : 'Atualizar'}</button>
                </div>
              </div>
              {!cadastrosCarregados && !cadastrosCarregando ? <p className="px-4 py-8 text-center text-sm text-slate-500">Os cadastros serão carregados ao acessar o painel.</p>
               : cadastrosCarregando && !cadastros.length ? <p className="px-4 py-8 text-center text-sm text-slate-500">Carregando cadastros...</p>
               : !cadastros.length ? <p className="px-4 py-8 text-center text-sm text-slate-500">Nenhum cadastro ativo nesta plataforma.</p>
               : <>
                <div className="divide-y divide-slate-100">
                  {cadastros.map((cadastro) => <article key={cadastro.id} className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-black text-slate-900">{cadastro.nome}</h4>
                      <p className="truncate text-[11px] text-slate-500">{cadastro.email || 'E-mail não disponível'} · Cadastro: {formatDateOnly(cadastro.criadoEm)} · Último acesso: {formatDateOnly(cadastro.ultimoAcesso)}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-1.5">
                      {cadastro.plataformas.map((origem) => <span key={origem} className={`rounded-full px-2 py-1 text-[9px] font-black uppercase ${origem === 'avantavendas' ? 'bg-violet-50 text-violet-700' : 'bg-cyan-50 text-cyan-800'}`}>{rotuloPlataformaCadastro(origem)}</span>)}
                    </div>
                  </article>)}
                </div>
                {cadastroTotal > perfilPorPagina && (() => {
                  const totalPaginas = Math.ceil(cadastroTotal / perfilPorPagina);
                  return <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-3 text-xs font-bold text-slate-600">
                    <span>{cadastroTotal} cadastros · página {cadastroPagina} de {totalPaginas}</span>
                    <div className="flex gap-1.5">
                      <button type="button" disabled={cadastroPagina <= 1 || cadastrosCarregando} onClick={() => void carregarCadastros(plataformaCadastro, cadastroPagina - 1)} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40">Anterior</button>
                      <button type="button" disabled={cadastroPagina >= totalPaginas || cadastrosCarregando} onClick={() => void carregarCadastros(plataformaCadastro, cadastroPagina + 1)} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40">Próxima</button>
                    </div>
                  </div>;
                })()}
              </>}
            </section>}
            {(consultaCadastros === 'todos' || consultaCadastros === 'perfis_avantalab') && !(consultaCadastros === 'todos' && cadastroBusca.trim() && perfisCarregados && perfilTotal === 0) && <section className="space-y-2">
              <div className="flex flex-col gap-2 rounded-lg border border-cyan-100 bg-cyan-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-black text-cyan-950">Perfis AvantaLab</h3>
                  <p className="text-[11px] text-cyan-800/70">Empresas e perfis financeiros aparecem aqui independentemente da situação de acesso.</p>
                </div>
                <button type="button" onClick={() => void buscarPerfis(perfilPagina, undefined, consultaCadastros === 'todos' ? cadastroBusca : perfilBusca)} disabled={buscandoPerfis} className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-cyan-200 px-3 text-[10px] font-black uppercase text-cyan-800 hover:bg-white disabled:opacity-60"><Icon name="refresh" size={14} />{buscandoPerfis ? 'Atualizando...' : 'Atualizar'}</button>
              </div>
              {!perfisCarregados && buscandoPerfis ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Carregando perfis...</div>
             : !perfisCarregados ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Clique em &quot;Carregar / Buscar&quot; para listar os perfis.</div>
             : perfis.length === 0 ? <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Nenhum perfil encontrado.</div>
             : <>
              <div className="grid gap-2">{perfis.map((perfil) => {
                const busy = workingId === perfil.id;
                const tipoTxt = perfil.tipo_perfil === 'pessoal' ? 'Pessoal' : 'Empresa';
                const podeRevogar = perfil.status === 'cortesia' && perfil.tem_acesso;
                return <article key={perfil.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-black text-slate-950">{perfil.nome}</h3>
                    <dl className="mt-1 grid gap-0.5 text-[11px] font-bold text-slate-500 sm:grid-cols-3 sm:gap-x-4">
                      <div><dt className="inline text-slate-400">Tipo: </dt><dd className="inline text-slate-700">{tipoTxt}</dd></div>
                      <div><dt className="inline text-slate-400">Situação: </dt><dd className={`inline ${perfil.tem_acesso ? 'text-emerald-700' : 'text-red-600'}`}>{situacaoPerfil(perfil)}</dd></div>
                      <div className="sm:col-span-3"><dt className="inline text-slate-400">Acesso: </dt><dd className="inline text-slate-700">{detalheAcesso(perfil)}</dd></div>
                      {perfil.assinatura_compartilhada && (
                        <div className="sm:col-span-3"><dt className="inline text-slate-400">Vinculação: </dt><dd className="inline font-black text-cyan-800">Perfil vinculado · assinatura compartilhada{perfil.assinatura_origem_nome ? ` de ${perfil.assinatura_origem_nome}` : ''}</dd></div>
                      )}
                      <div className="sm:col-span-3"><dt className="inline text-slate-400">Criado em: </dt><dd className="inline text-slate-700">{formatDateOnly(perfil.criado_em)}</dd></div>
                      <div className="sm:col-span-3"><dt className="inline text-slate-400">Último acesso: </dt><dd className="inline text-slate-700">{formatDateOnly(perfil.ultimo_acesso)}</dd></div>
                    </dl>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                    {podeRevogar && (
                      <button type="button" onClick={() => void revogarPerfil(perfil)} disabled={busy} className="rounded-md border border-red-200 px-3 py-2 text-[10px] font-black uppercase text-red-700 hover:bg-red-50 disabled:opacity-50">Revogar acesso</button>
                    )}
                    <button type="button" onClick={() => abrirLiberar(perfil)} disabled={busy} className="rounded-md border border-emerald-200 px-3 py-2 text-[10px] font-black uppercase text-emerald-700 hover:bg-emerald-50 disabled:opacity-50">Liberar</button>
                  </div>
                </article>;
              })}</div>
              {perfilTotal > perfilPorPagina && (() => {
                const totalPaginas = Math.ceil(perfilTotal / perfilPorPagina);
                return <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs font-bold text-slate-600">
                  <span>{perfilTotal} perfis · página {perfilPagina} de {totalPaginas}</span>
                  <div className="flex gap-1.5">
                    <button type="button" disabled={perfilPagina <= 1 || buscandoPerfis} onClick={() => void buscarPerfis(perfilPagina - 1, undefined, consultaCadastros === 'todos' ? cadastroBusca : perfilBusca)} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40">Anterior</button>
                    <button type="button" disabled={perfilPagina >= totalPaginas || buscandoPerfis} onClick={() => void buscarPerfis(perfilPagina + 1, undefined, consultaCadastros === 'todos' ? cadastroBusca : perfilBusca)} className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40">Próxima</button>
                  </div>
                </div>;
              })()}
             </>}</section>}
            {consultaCadastros === 'todos' && cadastroBusca.trim() && cadastrosCarregados && perfisCarregados && cadastroTotal === 0 && perfilTotal === 0 && <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Nenhum usuário ou perfil encontrado.</div>}
          </div>}

          {view === 'consumo' && <div className="space-y-4">
            <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-black text-slate-950">Consumo das plataformas</h2>
                <p className="text-xs text-slate-500">Uso, limites, saldos, créditos e custos disponíveis em cada serviço.{consumoGeradoEm ? ` Atualizado em ${formatDate(consumoGeradoEm)}.` : ''}</p>
              </div>
              <button type="button" onClick={() => void carregarConsumo()} disabled={consumoCarregando} className="flex h-10 items-center justify-center gap-2 rounded-md bg-cyan-700 px-4 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-60">
                <Icon name="refresh" size={15} />{consumoCarregando ? 'Consultando...' : consumo.length ? 'Atualizar' : 'Consultar consumo'}
              </button>
            </section>

            {!consumo.length && !consumoCarregando && (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">Clique em &quot;Consultar consumo&quot; para carregar os dados.</div>
            )}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {consumo.map((plataforma) => {
                const itensVisiveis = itensConsumoVisiveis(plataforma);
                const avisosVisiveis = avisosConsumoVisiveis(plataforma);
                return <section key={plataforma.nome} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-slate-950">{plataforma.nome}</h3>
                    <a href={plataforma.link} target="_blank" rel="noreferrer" className="rounded-md border border-slate-300 px-2.5 py-1.5 text-[10px] font-black uppercase text-slate-600 hover:bg-slate-50">Abrir painel</a>
                  </div>

                  <div className="mt-3 grid gap-3">
                    {itensVisiveis.map((item) => {
                      const pct = item.usado !== null && item.limite ? Math.min(100, Math.round((item.usado / item.limite) * 100)) : null;
                      return (
                        <div key={item.nome}>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700">{item.nome}</span>
                            <span className="text-xs font-black text-slate-900">
                              {formatConsumo(item.usado, item.formato)}
                              {item.limite !== null && <span className="font-bold text-slate-400"> / {formatConsumo(item.limite, item.formato)}</span>}
                            </span>
                          </div>
                          {pct !== null && (
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                                <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: corBarraConsumo(pct) }} />
                              </div>
                              <span className="w-9 text-right text-[10px] font-black" style={{ color: corBarraConsumo(pct) }}>{pct}%</span>
                            </div>
                          )}
                          {item.detalhe && <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{item.detalhe}</p>}
                        </div>
                      );
                    })}
                    {!itensVisiveis.length && <p className="text-xs text-slate-400">Sem métricas disponíveis.</p>}
                  </div>

                  {avisosVisiveis.length > 0 && (
                    <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-2.5">
                      {avisosVisiveis.map((aviso, indice) => aviso.trimStart().startsWith('create or replace')
                        ? <pre key={indice} className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 text-[9px] leading-relaxed text-emerald-300">{aviso}</pre>
                        : <p key={indice} className="text-[11px] font-semibold leading-snug text-amber-800">{aviso}</p>)}
                    </div>
                  )}
                </section>;
              })}
            </div>

            {consumo.length > 0 && (
              <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-1 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-black text-slate-950">Análises de documentos com maior consumo</h2>
                    <p className="text-xs text-slate-500">Extratos e faturas ordenados pelo total de tokens. Nenhum arquivo ou conteúdo financeiro é armazenado.</p>
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-400">Até 100 ações</span>
                </div>
                {!historicoIa.length ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-500">Nenhuma análise de documento registrada.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-[920px] w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Perfil e ação</th>
                          <th className="px-3 py-3">Páginas</th>
                          <th className="px-3 py-3">Modelo</th>
                          <th className="px-3 py-3 text-right">Entrada</th>
                          <th className="px-3 py-3 text-right">Saída</th>
                          <th className="px-3 py-3 text-right">Raciocínio</th>
                          <th className="px-3 py-3 text-right">Total</th>
                          <th className="px-4 py-3">Resultado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {historicoIa.map((item) => (
                          <tr key={item.id} className="align-top text-slate-700">
                            <td className="px-4 py-3">
                              <strong className="block max-w-[240px] truncate text-slate-950">{item.nome_perfil}</strong>
                              <span className="block text-[10px] text-slate-500">{rotuloTipoDocumentoIa(item.tipo_documento)} · {formatDate(item.criado_em)}</span>
                            </td>
                            <td className="px-3 py-3 font-bold">{item.paginas}</td>
                            <td className="px-3 py-3">
                              <span className="font-bold">{item.modelos_utilizados.length ? item.modelos_utilizados.join(' → ') : '—'}</span>
                              {item.contingencia_utilizada && <span className="mt-1 block text-[9px] font-black uppercase text-amber-700">Contingência</span>}
                            </td>
                            <td className="px-3 py-3 text-right tabular-nums">{item.tokens_entrada.toLocaleString('pt-BR')}</td>
                            <td className="px-3 py-3 text-right tabular-nums">{item.tokens_saida.toLocaleString('pt-BR')}</td>
                            <td className="px-3 py-3 text-right tabular-nums">{item.tokens_raciocinio.toLocaleString('pt-BR')}</td>
                            <td className="px-3 py-3 text-right font-black tabular-nums text-slate-950">{item.tokens_total.toLocaleString('pt-BR')}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex rounded-full px-2 py-1 text-[9px] font-black uppercase ${
                                item.status === 'concluida'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : item.status === 'processando'
                                    ? 'bg-cyan-50 text-cyan-700'
                                    : 'bg-amber-50 text-amber-800'
                              }`}>{rotuloStatusIa(item.status)}</span>
                              {item.codigo_resultado && <span className="mt-1 block text-[9px] text-slate-400">{item.codigo_resultado}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </div>}

          {view === 'rep-p' && <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name="lock" /></span>
              <h2 className="mt-3 text-base font-black text-slate-950">Certificado REP-P</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">O A1 é criptografado antes de ser armazenado. O arquivo e a senha não podem ser visualizados ou baixados após o envio.</p>
              <label className="mt-4 block text-[10px] font-black uppercase text-slate-500" htmlFor="rep-p-certificado">Arquivo A1</label>
              <input id="rep-p-certificado" type="file" accept=".pfx,.p12,application/x-pkcs12" onChange={(event) => setArquivoRepP(event.target.files?.[0] || null)} className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-cyan-700 file:px-3 file:text-xs file:font-black file:uppercase file:text-white hover:file:bg-cyan-800" />
              <label className="mt-3 block text-[10px] font-black uppercase text-slate-500" htmlFor="rep-p-senha">Senha do certificado</label>
              <div className="relative mt-1">
                <input id="rep-p-senha" type={mostrarSenhaRepP ? 'text' : 'password'} autoComplete="new-password" value={senhaRepP} onChange={(event) => setSenhaRepP(event.target.value)} className="h-10 w-full rounded-md border border-slate-300 px-3 pr-11 text-sm outline-none focus:border-cyan-700" placeholder="Senha do A1" />
                <BotaoVisibilidadeSenha visivel={mostrarSenhaRepP} onToggle={() => setMostrarSenhaRepP((valor) => !valor)} className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800" />
              </div>
              <label className="mt-3 block text-[10px] font-black uppercase text-slate-500" htmlFor="rep-p-modo">Ambiente</label>
              <select id="rep-p-modo" value={modoRepP} onChange={(event) => setModoRepP(event.target.value as 'homologacao' | 'producao')} className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-cyan-700"><option value="homologacao">Homologação — emissão legal bloqueada</option><option value="producao">Produção — exige certificado vigente</option></select>
              <button type="button" onClick={() => void salvarCertificadoRepP()} disabled={enviandoCertificadoRepP || !arquivoRepP || !senhaRepP} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-40"><Icon name="lock" size={15} />{enviandoCertificadoRepP ? 'Criptografando...' : 'Guardar certificado'}</button>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700"><Icon name="check" /></span>
              <h2 className="mt-3 text-base font-black text-slate-950">Certificado ativo</h2>
              {!certificadoRepP ? <p className="mt-3 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-center text-xs text-slate-500">Nenhum certificado cadastrado.</p> : <dl className="mt-3 divide-y divide-slate-100 rounded-md border border-slate-200 text-xs"><div className="flex justify-between gap-3 p-3"><dt className="font-bold text-slate-500">Ambiente</dt><dd className="font-black text-slate-900">{certificadoRepP.modo === 'homologacao' ? 'Homologação' : 'Produção'}</dd></div><div className="flex justify-between gap-3 p-3"><dt className="font-bold text-slate-500">Vigência</dt><dd className="text-right font-black text-slate-900">até {formatDate(certificadoRepP.validadeFim)}</dd></div><div className="p-3"><dt className="font-bold text-slate-500">Impressão SHA-256</dt><dd className="mt-1 break-all font-mono text-[10px] text-slate-700">{certificadoRepP.impressaoSha256}</dd></div></dl>}
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">A substituição preserva o histórico criptografado e torna o novo certificado o único ativo.</p>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name="archive" /></span>
              <h2 className="mt-3 text-base font-black text-slate-950">Registro do software no INPI</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">Informe o número do certificado de registro do programa de computador. A emissão e o histórico de AFD ficam disponíveis somente para a empresa, em Controle de Ponto &gt; Conformidade.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
                <label className="block text-[10px] font-black uppercase text-slate-500">Registro INPI<input value={registroInpiRepP} onChange={(event) => setRegistroInpiRepP(event.target.value.replace(/\D/g, '').slice(0, 17))} className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm font-bold outline-none focus:border-cyan-700" inputMode="numeric" /></label>
                <div className="flex items-end"><button type="button" onClick={() => void salvarRegistroInpi()} className="h-10 w-full rounded-md border border-cyan-200 px-4 text-xs font-black uppercase text-cyan-800 hover:bg-cyan-50">Guardar registro INPI</button></div>
              </div>
            </section>
          </div>}

          {view === 'configuracoes' && <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-50 text-cyan-800"><Icon name="lock" /></span>
              <h2 className="mt-3 text-base font-black text-slate-950">Senha administrativa</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{customPassword ? 'Uma senha personalizada está ativa.' : 'A senha inicial do ambiente ainda está ativa.'} A alteração vale no próximo acesso.</p>
              <label className="mt-4 block text-[10px] font-black uppercase text-slate-500">Nova senha</label>
              <div className="relative mt-1">
                <input type={mostrarNovaSenha ? 'text' : 'password'} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" className="h-10 w-full rounded-md border border-slate-300 px-3 pr-11 text-sm outline-none focus:border-cyan-700" placeholder="Mínimo de 10 caracteres" />
                <BotaoVisibilidadeSenha visivel={mostrarNovaSenha} onToggle={() => setMostrarNovaSenha((valor) => !valor)} className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800" />
              </div>
              <label className="mt-3 block text-[10px] font-black uppercase text-slate-500">Confirmar nova senha</label>
              <div className="relative mt-1">
                <input type={mostrarConfirmacaoSenha ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" className="h-10 w-full rounded-md border border-slate-300 px-3 pr-11 text-sm outline-none focus:border-cyan-700" />
                <BotaoVisibilidadeSenha visivel={mostrarConfirmacaoSenha} onToggle={() => setMostrarConfirmacaoSenha((valor) => !valor)} className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800" />
              </div>
              <button type="button" onClick={() => void changePassword()} disabled={savingPassword || !newPassword || !confirmPassword} className="mt-3 h-10 w-full rounded-md bg-cyan-700 text-xs font-black uppercase text-white hover:bg-cyan-800 disabled:opacity-40">{savingPassword ? 'Salvando...' : 'Alterar senha'}</button>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"><span className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700"><Icon name="settings" /></span><h2 className="mt-3 text-base font-black text-slate-950">Sessão administrativa</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">A senha permanece somente na memória desta página. Ao sair ou fechar a aba, será necessário informar novamente.</p><dl className="mt-4 divide-y divide-slate-100 rounded-md border border-slate-200 text-xs"><div className="flex justify-between gap-3 p-3"><dt className="font-bold text-slate-500">Acesso</dt><dd className="font-black text-emerald-700">Autorizado</dd></div><div className="flex justify-between gap-3 p-3"><dt className="font-bold text-slate-500">Persistência local</dt><dd className="font-black text-slate-700">Desativada</dd></div></dl><button type="button" onClick={logout} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-200 text-xs font-black uppercase text-red-700 hover:bg-red-50"><Icon name="logout" />Encerrar sessão</button></section>
          </div>}
        </>}
      </div>

      {liberarPerfil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={() => setLiberarPerfil(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="liberar-acesso-titulo" className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <h3 id="liberar-acesso-titulo" className="text-base font-black text-slate-950">Liberar acesso</h3>
            <p className="mt-1 text-xs text-slate-500">Cortesia para <strong>{liberarPerfil.nome}</strong>. Escolha o plano e a duração do acesso.</p>

            {liberarPerfil.tipo_perfil === 'pessoal' ? (
              <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2.5">
                <p className="text-[10px] font-black uppercase tracking-wide text-cyan-800">Plano da cortesia</p>
                <p className="mt-1 text-sm font-black text-slate-900">{PLANOS_COMERCIAIS.pessoal_premium.nome}</p>
              </div>
            ) : (
              <fieldset className="mt-4">
                <legend className="text-xs font-black text-slate-700">Plano da cortesia</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {([
                    ['business', '1 usuário · 1 empresa'],
                    ['business_pro', '3 usuários · 3 empresas'],
                    ['business_premium', '10 usuários · 10 empresas'],
                  ] as Array<[PlanoEmpresarial, string]>).map(([plano, resumo]) => {
                    const selecionado = liberarPlano === plano;
                    return <button
                      key={plano}
                      type="button"
                      aria-pressed={selecionado}
                      onClick={() => setLiberarPlano(plano)}
                      className={`min-h-16 rounded-xl border px-3 py-2 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:ring-offset-2 ${selecionado ? 'border-cyan-700 bg-cyan-700 text-white shadow' : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-300 hover:bg-cyan-50'}`}
                    >
                      <span className="block text-[11px] font-black leading-tight">{PLANOS_COMERCIAIS[plano].nome}</span>
                      <span className={`mt-1 block text-[9px] font-bold leading-tight ${selecionado ? 'text-cyan-50' : 'text-slate-500'}`}>{resumo}</span>
                    </button>;
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button type="button" onClick={() => setLiberarTipo('indeterminado')} className={`rounded px-3 py-1.5 text-xs font-black uppercase transition ${liberarTipo === 'indeterminado' ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:bg-white'}`}>Ilimitado</button>
              <button type="button" onClick={() => setLiberarTipo('periodo')} className={`rounded px-3 py-1.5 text-xs font-black uppercase transition ${liberarTipo === 'periodo' ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:bg-white'}`}>Por período</button>
            </div>

            {liberarTipo === 'periodo' && (
              <div className="mt-3 grid grid-cols-[96px_1fr] gap-2">
                <label className="text-[10px] font-black uppercase text-slate-500">Duração<input type="number" min={1} value={liberarValor} onChange={(event) => setLiberarValor(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/20" /></label>
                <label className="text-[10px] font-black uppercase text-slate-500">Unidade<select value={liberarUnidade} onChange={(event) => setLiberarUnidade(event.target.value as 'dias' | 'semanas' | 'meses')} className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/20"><option value="dias">Dias</option><option value="semanas">Semanas</option><option value="meses">Meses</option></select></label>
              </div>
            )}

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setLiberarPerfil(null)} className="h-11 flex-1 rounded-xl border border-slate-300 text-xs font-black uppercase text-slate-600 hover:bg-slate-50">Cancelar</button>
              <button type="button" onClick={() => void confirmarLiberar()} disabled={liberarPerfil.tipo_perfil !== 'pessoal' && !liberarPlano} className="h-11 flex-1 rounded-xl bg-emerald-600 text-xs font-black uppercase text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40">Liberar</button>
            </div>
          </div>
        </div>
      )}
      <ModalConfirmacao
        aberto={Boolean(confirmacaoAdmin)}
        titulo={confirmacaoAdmin?.titulo || ''}
        mensagem={confirmacaoAdmin?.mensagem || ''}
        textoCancelar="Voltar"
        textoConfirmar={confirmacaoAdmin?.textoConfirmar || 'Confirmar'}
        carregando={confirmacaoAdminCarregando}
        variante={confirmacaoAdmin?.variante || 'destrutiva'}
        aoCancelar={() => {
          if (!confirmacaoAdminCarregando) setConfirmacaoAdmin(null);
        }}
        aoConfirmar={() => void executarConfirmacaoAdmin()}
      />
    </main>
  );
}
