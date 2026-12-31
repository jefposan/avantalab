const STORAGE_KEY = 'avantalab.vendas_mobile.v1';
const PREFIXO_PROMPT_NOTIFICACOES_VENDAS_ANTERIOR = 'avantalab:notificacoes-primeiro-acesso:v1:avantavendas:';
const PREFIXO_PROMPT_NOTIFICACOES_VENDAS = 'avantalab:notificacoes-primeiro-acesso:v2:avantavendas:';
const LOGIN_SOCIAL_PENDENTE_KEY = 'avantalab.vendas_mobile.login_social_pendente';
const LOGIN_SOCIAL_PENDENTE_ATE_KEY = 'avantalab.vendas_mobile.login_social_pendente_ate';
const GOOGLE_CONNECTING_KEY_ANTIGA = 'avantalab.vendas_mobile.google_connecting';
const REDIRECT_OAUTH_NATIVO_VENDAS = 'br.com.avantalab.vendas://auth/callback';
const LEMBRAR_CONECTADO_ATE_KEY = 'avantalab.vendas_mobile.lembrar_conectado_ate';
const SESSAO_TEMPORARIA_KEY = 'avantalab.vendas_mobile.sessao_temporaria';
const OAUTH_TEMPORARIO_ATE_KEY = 'avantalab.vendas_mobile.oauth_temporario_ate';
const LOGIN_LEMBRAR_KEY = 'avantalab.vendas_mobile.lembrar';
const LOGIN_CONTATO_LEMBRADO_KEY = 'avantalab.vendas_mobile.login_contato';
const LOGIN_TIPO_LEMBRADO_KEY = 'avantalab.vendas_mobile.login_tipo';
const ACESSO_OFFLINE_VENDAS_KEY = 'avantalab.vendas_mobile.acesso_offline.v1';
const TRINTA_DIAS_MS = 1000 * 60 * 60 * 24 * 30;
const DEZ_MINUTOS_MS = 1000 * 60 * 10;
const PREPARING_VIEWPORT_HEIGHT_KEY_LEGACY = 'avantalab.vendas_mobile.preparing_viewport_height';
const ENTRADA_VENDAS_PELA_GESTAO_KEY = 'avantalab_vendas_entrada_gestao';
const ORIGEM_ACESSO_VENDAS_KEY = 'avantalab_mobile_origem_acesso';
const RASCUNHO_CADASTRO_VENDAS_KEY = 'avantalab:rascunho:v1:vendas:cadastro-conta';
const AVISO_EXCLUSAO_CONCLUIDA_PARAM = 'conta_excluida';
const CACHE_VENDAS_DB = 'avantalab.vendas_mobile.cache';
const CACHE_VENDAS_STORE = 'sessoes';
const CACHE_VENDAS_PENDENCIAS_STORE = 'pendencias';
const CACHE_VENDAS_VERSAO = 5;
const CACHE_VENDAS_VALIDADE_MS = 1000 * 60 * 60 * 24 * 30;
const PREFERENCIAS_VENDAS_VERSAO = 4;
const META_CELEBRADA_PREFIX = 'avantalab.vendas_mobile.meta_celebrada';
const SOLICITACOES_VOZ_PENDENTES_PREFIX = 'avantalab.vendas.voice_command.official.v1';
const IDS_ATALHOS_PREFERENCIAS_VENDAS = new Set(['tema', 'dashboard', 'clientes', 'produtos', 'vendas', 'vender', 'agenda', 'divulgacao']);
const IDS_SALA_PREFERENCIAS_VENDAS = new Set(['dashboard', 'clientes', 'produtos', 'vendas', 'vender', 'agenda', 'novidades', 'divulgacao', 'informacoes']);
const IDS_CARDS_CONFIGURACOES_VENDAS = new Set([
  'conta-vendas',
  'dados-usuario',
  'dados-seguranca',
  'aparencia',
  'notificacoes',
  'funcoes',
  'meta-periodo',
  'integracao-gestao',
  'empresas-conteudos',
  'senha-conta',
  'catalogo-produtos',
  'controle-estoque',
  'aplicativo-web',
  'resetar-perfil',
  'excluir-conta',
]);
const HOJE = new Date();
const INICIO_MES = new Date(HOJE.getFullYear(), HOJE.getMonth(), 1);
const FIM_MES = new Date(HOJE.getFullYear(), HOJE.getMonth() + 1, 0);

function isoData(data) {
  const local = new Date(data.getTime() - data.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function limitesDoMes(dataReferencia) {
  const referencia = /^\d{4}-\d{2}-\d{2}$/.test(String(dataReferencia || ''))
    ? new Date(`${dataReferencia}T12:00:00`)
    : new Date();
  const ano = Number.isNaN(referencia.getTime()) ? HOJE.getFullYear() : referencia.getFullYear();
  const mes = Number.isNaN(referencia.getTime()) ? HOJE.getMonth() : referencia.getMonth();
  return {
    inicio: new Date(ano, mes, 1),
    fim: new Date(ano, mes + 1, 0),
  };
}

function aplicarPeriodoCompletoMesSelecionado() {
  const { inicio, fim } = limitesDoMes(state.mesReferencia);
  state.mesReferencia = isoData(inicio);
  state.filtroInicio = isoData(inicio);
  state.filtroFim = isoData(fim);
}

const estadoInicial = {
  usuario: {
    nome: 'Vendedor Autônomo',
    perfil: 'porta a porta',
  },
  produtos: [],
  pacotesProdutos: [],
  clientes: [],
  vendas: [],
  pagamentos: [],
  conteudosVendas: null,
  divulgacaoPastas: [],
  divulgacaoMateriais: [],
  carrinho: [],
  aba: 'dashboard',
  menuAberto: true,
  busca: '',
  autenticado: true,
  filtroInicio: isoData(INICIO_MES),
  filtroFim: isoData(FIM_MES),
  mesReferencia: isoData(INICIO_MES),
  agendaAno: new Date().getFullYear(),
  agendaMes: new Date().getMonth(),
  agendaDiaSelecionado: null,
  agendaFormAberto: false,
  agendaClientePreselecionado: '',
  agendaDataFormulario: '',
  agendaExpandida: false,
  agendaItemMovendo: null,
  agendaAnimar: '',
  agendaItens: [],
  agendaAlertaAniversarioDias: 7,
  metaMensal: 0,
  dashboardDiasInativos: 30,
  dashboardAnoRelatorio: new Date().getFullYear(),
  dashboardClientesInativosOrdem: 'mais-antiga',
  dashboardConsignadosExpandido: false,
  dashboardEvolucaoMesSelecionado: '',
  dashboardEstoqueExpandido: false,
  dashboardEstoqueBuscaAberta: false,
  dashboardEstoqueBusca: '',
  temaEscuro: false,
  acessoVendas: null,
  solicitacaoAcesso: null,
  usuarioSemAcesso: false,
  moduloVendasAtivo: true,
  premiumVendasBloqueado: false,
  estadoAssinaturaVendas: null,
  sincronizacaoCatalogo: { adicionados: 0, ja_recebidos: 0, sem_preco: 0 },
  integracaoGestao: { base_receita: 'recebidos', pode_configurar: false },
  vinculosComerciais: [],
  vinculoComercialAtivo: null,
  contasVendas: [],
  contaVendasAtiva: null,
  perfisFinanceiros: [],
  atalhoInferiorEsquerdo: 'tema',
  atalhoInferiorDireito: 'agenda',
  ordemSalaBotoes: [],
  ordemCardsConfiguracoes: [],
  solicitacaoVozAtiva: false,
  notificacoesAtivas: false,
  nomeEmpresaComprovantes: '',
  organizandoSalaBotoes: false,
};

let state = carregarEstado();
let alterandoPerfilFinanceiroVendas = false;
const usuarioPreferenciasLocaisId = state.usuario?.id || null;
// O dashboard é mensal: um filtro salvo nunca pode cortar os últimos dias do
// mês selecionado. Isso mantém vendas e recebimentos alinhados à Gestão.
aplicarPeriodoCompletoMesSelecionado();
document.documentElement.classList.toggle('dark-theme', Boolean(state.temaEscuro));
let buscaAplicada = state.busca || '';
let buscaClientesMemorizada = state.aba === 'clientes' ? state.busca || '' : '';
let buscaClientesAplicadaMemorizada = state.aba === 'clientes' ? buscaAplicada : '';
let backendAtivo = Boolean(window.VendasDb?.client);
let carregandoBackend = backendAtivo;
let preferenciasServidorCarregadas = false;
let assinaturaPreferenciasServidor = '';
let assinaturaPreferenciasAgendada = '';
let timerPreferenciasServidor = null;
let salvamentoPreferenciasServidor = null;
const loginLembradoVendas = carregarLoginLembradoVendas();
let loginTipo = loginLembradoVendas.tipo;
let modoLogin = new URLSearchParams(window.location.search).get('cadastro') === '1' ? 'cadastro' : 'entrar';
let cadastroEtapa = 'dados';
let cadastroPendente = null;
let loginRascunho = { contato: loginLembradoVendas.contato, senha: '', lembrar: loginLembradoVendas.lembrar };
let cadastroRascunho = carregarRascunhoCadastroVendas();
let campoRetornoAvisoAcessoVendas = '';
let retomarRecuperacaoSenhaAposAviso = false;
let avisoExclusaoContaPendente = new URLSearchParams(window.location.search).get(AVISO_EXCLUSAO_CONCLUIDA_PARAM) === '1';
let segundosReenvioSmsCadastro = 0;
let timerReenvioSmsCadastro = null;
let confirmandoCadastroSms = false;
let reenviandoSmsCadastro = false;
let cadastroSmsValidado = false;
let loginSocialPendente = lerLoginSocialPendenteVendas();
let provedorOAuthNativoPendente = loginSocialPendente;
let appVendasInicializado = false;
let concluindoOAuthNativoVendas = false;
let processandoRetornoOAuthNativoVendas = false;
let retornoOAuthNativoConcluidoVendas = false;
let revisaoLoginSocialVendas = 0;
let conclusaoAcessoVendas = null;
let assinaturaPersistenciaSessaoVendas = null;
let preparoOAuthNativoVendas = null;
let listenersOAuthNativoVendas = [];
const INTERVALO_VERIFICACAO_APROVACAO_MS = 15000;
let timerVerificacaoAprovacao = null;
let timerAtualizacaoVinculo = null;
let atualizandoVinculoAprovado = false;
let atualizacaoVinculoForcada = false;
let modoOfflineVendas = false;
const INTERVALO_TENTATIVA_REDE_VENDAS_MS = 15000;
let timerTentativaRedeVendas = null;
let retomadaVendasPendente = null;
let timerRetomadaVendas = null;
let ultimaAtualizacaoRetomadaVendas = 0;
let sincronizacaoRetomadaAguardandoTela = false;
let contaLeituraPendenteVendas = '';
let trocaContaVendasEmCurso = null;
let complementosAcessoVendasPendente = null;
let ultimaAtualizacaoComplementosVendas = 0;
const CONTEXTO_RETOMADA_VENDAS_PREFIXO = 'avantalab.vendas_mobile.retomada.v1.';

function carregarRascunhoCadastroVendas() {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(RASCUNHO_CADASTRO_VENDAS_KEY) || 'null');
    if (!salvo || Number(salvo.expiraEm || 0) <= Date.now()) {
      sessionStorage.removeItem(RASCUNHO_CADASTRO_VENDAS_KEY);
      return { nome: '', email: '', telefone: '', ddi: '55', codigo: '', senha: '', confirmarSenha: '', codigoSms: '' };
    }
    return {
      nome: String(salvo.nome || ''),
      email: String(salvo.email || ''),
      telefone: String(salvo.telefone || ''),
      ddi: String(salvo.ddi || '55').replace(/\D/g, '') || '55',
      codigo: '',
      senha: '',
      confirmarSenha: '',
      codigoSms: '',
    };
  } catch {
    return { nome: '', email: '', telefone: '', ddi: '55', codigo: '', senha: '', confirmarSenha: '', codigoSms: '' };
  }
}

function salvarRascunhoCadastroVendas() {
  try {
    sessionStorage.setItem(RASCUNHO_CADASTRO_VENDAS_KEY, JSON.stringify({
      versao: 1,
      expiraEm: Date.now() + 24 * 60 * 60 * 1000,
      nome: cadastroRascunho.nome,
      email: cadastroRascunho.email,
      telefone: cadastroRascunho.telefone,
      ddi: cadastroRascunho.ddi,
    }));
  } catch { /* armazenamento indisponível */ }
}

function limparRascunhoCadastroVendas() {
  cadastroRascunho = { nome: '', email: '', telefone: '', ddi: '55', codigo: '', senha: '', confirmarSenha: '', codigoSms: '' };
  try { sessionStorage.removeItem(RASCUNHO_CADASTRO_VENDAS_KEY); } catch { /* armazenamento indisponível */ }
}

function lerLoginSocialPendenteVendas() {
  try {
    const provedorSessao = sessionStorage.getItem(LOGIN_SOCIAL_PENDENTE_KEY);
    const validadeLocal = Number(localStorage.getItem(LOGIN_SOCIAL_PENDENTE_ATE_KEY) || 0);
    const provedorLocal = validadeLocal > Date.now() ? localStorage.getItem(LOGIN_SOCIAL_PENDENTE_KEY) : '';
    const provedor = validadeLocal > Date.now() ? provedorSessao || provedorLocal : '';
    if (provedor === 'google' || provedor === 'apple') return provedor;
    localStorage.removeItem(LOGIN_SOCIAL_PENDENTE_KEY);
    localStorage.removeItem(LOGIN_SOCIAL_PENDENTE_ATE_KEY);
    sessionStorage.removeItem(LOGIN_SOCIAL_PENDENTE_KEY);
    if (sessionStorage.getItem(GOOGLE_CONNECTING_KEY_ANTIGA) === '1') {
      sessionStorage.setItem(LOGIN_SOCIAL_PENDENTE_KEY, 'google');
      sessionStorage.removeItem(GOOGLE_CONNECTING_KEY_ANTIGA);
      return 'google';
    }
  } catch { /* armazenamento indisponível */ }
  return '';
}

function salvarLoginSocialPendenteVendas(provedor) {
  revisaoLoginSocialVendas += 1;
  loginSocialPendente = provedor === 'apple' ? 'apple' : 'google';
  try {
    sessionStorage.setItem(LOGIN_SOCIAL_PENDENTE_KEY, loginSocialPendente);
    localStorage.setItem(LOGIN_SOCIAL_PENDENTE_KEY, loginSocialPendente);
    localStorage.setItem(LOGIN_SOCIAL_PENDENTE_ATE_KEY, String(Date.now() + DEZ_MINUTOS_MS));
    sessionStorage.removeItem(GOOGLE_CONNECTING_KEY_ANTIGA);
  } catch { /* armazenamento indisponível */ }
}

function limparLoginSocialPendenteVendas() {
  revisaoLoginSocialVendas += 1;
  loginSocialPendente = '';
  try {
    sessionStorage.removeItem(LOGIN_SOCIAL_PENDENTE_KEY);
    localStorage.removeItem(LOGIN_SOCIAL_PENDENTE_KEY);
    localStorage.removeItem(LOGIN_SOCIAL_PENDENTE_ATE_KEY);
    sessionStorage.removeItem(GOOGLE_CONNECTING_KEY_ANTIGA);
  } catch { /* armazenamento indisponível */ }
}

function prepararOrigemAcessoVendas() {
  try {
    const origem = new URLSearchParams(window.location.search).get('origem');
    sessionStorage.setItem(ORIGEM_ACESSO_VENDAS_KEY, origem === 'gestao' ? 'gestao' : 'vendas');
  } catch { /* armazenamento indisponível */ }
}

function carregarLoginLembradoVendas() {
  try {
    const lembrarSalvo = localStorage.getItem(LOGIN_LEMBRAR_KEY);
    const lembrar = lembrarSalvo === null ? true : lembrarSalvo === '1';
    const tipo = localStorage.getItem(LOGIN_TIPO_LEMBRADO_KEY) === 'telefone' ? 'telefone' : 'email';
    return {
      contato: lembrar ? String(localStorage.getItem(LOGIN_CONTATO_LEMBRADO_KEY) || '') : '',
      lembrar,
      tipo,
    };
  } catch {
    return { contato: '', lembrar: true, tipo: 'email' };
  }
}

function salvarLoginLembradoVendas(manter, contato, tipo) {
  try {
    localStorage.setItem(LOGIN_LEMBRAR_KEY, manter ? '1' : '0');
    if (manter) {
      localStorage.setItem(LOGIN_CONTATO_LEMBRADO_KEY, String(contato || '').trim());
      localStorage.setItem(LOGIN_TIPO_LEMBRADO_KEY, tipo === 'telefone' ? 'telefone' : 'email');
      return;
    }
    localStorage.removeItem(LOGIN_CONTATO_LEMBRADO_KEY);
    localStorage.removeItem(LOGIN_TIPO_LEMBRADO_KEY);
  } catch { /* armazenamento indisponível */ }
}

function lembrarMeAtivoVendas() {
  try {
    return localStorage.getItem(LOGIN_LEMBRAR_KEY) === '1';
  } catch {
    return false;
  }
}

function lerLembrarLoginVendas() {
  return document.getElementById('loginLembrar')?.checked ?? loginRascunho.lembrar;
}

function preferenciaLembrarRegistradaVendas() {
  try {
    return localStorage.getItem(LOGIN_LEMBRAR_KEY) !== null;
  } catch {
    return false;
  }
}

async function sincronizarLoginLembradoComSessaoVendas() {
  if (!lembrarMeAtivoVendas()) return;

  try {
    const contatoSalvo = String(localStorage.getItem(LOGIN_CONTATO_LEMBRADO_KEY) || '').trim();
    if (contatoSalvo) return;

    const usuario = await limitarAcessoWebVendas(window.VendasDb.currentUser());
    const email = String(usuario?.email || '').trim();
    if (email) {
      salvarLoginLembradoVendas(true, email, 'email');
      return;
    }

    const telefoneCompleto = String(usuario?.phone || '').replace(/\D/g, '');
    const telefone = telefoneCompleto.startsWith('55') && telefoneCompleto.length > 11
      ? telefoneCompleto.slice(2)
      : telefoneCompleto;
    if (telefone) salvarLoginLembradoVendas(true, telefone, 'telefone');
  } catch {
    // A sessão continua válida; a próxima abertura tenta concluir a migração.
  }
}

function origemAcessoVendas() {
  try { return sessionStorage.getItem(ORIGEM_ACESSO_VENDAS_KEY) || 'vendas'; } catch { return 'vendas'; }
}

function limparPreferenciaSessaoVendas() {
  try {
    localStorage.removeItem(LEMBRAR_CONECTADO_ATE_KEY);
    localStorage.removeItem(SESSAO_TEMPORARIA_KEY);
    localStorage.removeItem(OAUTH_TEMPORARIO_ATE_KEY);
    sessionStorage.removeItem(SESSAO_TEMPORARIA_KEY);
  } catch { /* armazenamento indisponível */ }
}

function registrarPreferenciaSessaoVendas(manterConectado, aguardandoOAuth = false) {
  try {
    localStorage.setItem(LOGIN_LEMBRAR_KEY, manterConectado ? '1' : '0');
    if (manterConectado) {
      localStorage.setItem(LEMBRAR_CONECTADO_ATE_KEY, String(Date.now() + TRINTA_DIAS_MS));
      localStorage.removeItem(SESSAO_TEMPORARIA_KEY);
      localStorage.removeItem(OAUTH_TEMPORARIO_ATE_KEY);
      sessionStorage.removeItem(SESSAO_TEMPORARIA_KEY);
      return;
    }
    localStorage.removeItem(LEMBRAR_CONECTADO_ATE_KEY);
    localStorage.setItem(SESSAO_TEMPORARIA_KEY, '1');
    sessionStorage.setItem(SESSAO_TEMPORARIA_KEY, '1');
    if (aguardandoOAuth) localStorage.setItem(OAUTH_TEMPORARIO_ATE_KEY, String(Date.now() + DEZ_MINUTOS_MS));
    else localStorage.removeItem(OAUTH_TEMPORARIO_ATE_KEY);
  } catch { /* armazenamento indisponível */ }
}

function sessaoPersistenteValidaVendas() {
  try {
    const validade = Number(localStorage.getItem(LEMBRAR_CONECTADO_ATE_KEY) || 0);
    if (!validade) return false;
    if (validade > Date.now()) return true;
    // A consulta não apaga o prazo vencido: a abertura precisa reconhecer
    // a expiração antes de decidir encerrar ou migrar uma sessão legada.
  } catch { /* armazenamento indisponível */ }
  return false;
}

function renovarSessaoPersistenteVendas(migrarPreferenciaLegada = false) {
  const sessaoPersistente = sessaoPersistenteValidaVendas();
  if (!sessaoPersistente) {
    if (migrarPreferenciaLegada && lembrarMeAtivoVendas()
      && !localStorage.getItem(LEMBRAR_CONECTADO_ATE_KEY)
      && localStorage.getItem(SESSAO_TEMPORARIA_KEY) !== '1') {
      registrarPreferenciaSessaoVendas(true);
    }
    return;
  }
  if (migrarPreferenciaLegada && !preferenciaLembrarRegistradaVendas()) {
    salvarLoginLembradoVendas(true, '', 'email');
  }
  try { localStorage.setItem(LEMBRAR_CONECTADO_ATE_KEY, String(Date.now() + TRINTA_DIAS_MS)); } catch { /* armazenamento indisponível */ }
}

function assinarPersistenciaSessaoVendas() {
  if (assinaturaPersistenciaSessaoVendas || !window.VendasDb?.client?.auth?.onAuthStateChange) return;
  const { data } = window.VendasDb.client.auth.onAuthStateChange((evento, sessao) => {
    // Callback síncrono: não consultar Supabase aqui (o SDK antigo mantém
    // um lock de autenticação enquanto notifica seus assinantes).
    if (sessao && (evento === 'SIGNED_IN' || evento === 'TOKEN_REFRESHED')) {
      renovarSessaoPersistenteVendas();
    }
    if (evento === 'SIGNED_OUT') limparPreferenciaSessaoVendas();
  });
  assinaturaPersistenciaSessaoVendas = data?.subscription || null;
}

function salvarAcessoOfflineVendas() {
  if (!state.autenticado || !state.usuario?.id || !state.acessoVendas || !state.contaVendasAtiva?.id) return;
  try {
    localStorage.setItem(ACESSO_OFFLINE_VENDAS_KEY, JSON.stringify({
      versao: 1,
      autorizadoAte: Date.now() + TRINTA_DIAS_MS,
      usuario: state.usuario,
      acessoVendas: state.acessoVendas,
      contasVendas: state.contasVendas,
      contaVendasAtiva: state.contaVendasAtiva,
      moduloVendasAtivo: state.moduloVendasAtivo,
      premiumVendasBloqueado: state.premiumVendasBloqueado,
      estadoAssinaturaVendas: state.estadoAssinaturaVendas,
    }));
  } catch { /* Sem armazenamento não há acesso offline, mas a sessão online permanece. */ }
}

function restaurarAcessoOfflineVendas() {
  if (navigator.onLine) return false;
  try {
    const salvo = JSON.parse(localStorage.getItem(ACESSO_OFFLINE_VENDAS_KEY) || 'null');
    if (!salvo || salvo.versao !== 1 || Number(salvo.autorizadoAte || 0) <= Date.now() || !salvo.usuario?.id || !salvo.acessoVendas || !salvo.contaVendasAtiva?.id) return false;
    state.usuario = salvo.usuario;
    state.acessoVendas = salvo.acessoVendas;
    state.contasVendas = Array.isArray(salvo.contasVendas) ? salvo.contasVendas : [];
    state.contaVendasAtiva = salvo.contaVendasAtiva;
    state.moduloVendasAtivo = salvo.moduloVendasAtivo !== false;
    state.premiumVendasBloqueado = salvo.premiumVendasBloqueado === true;
    state.estadoAssinaturaVendas = salvo.estadoAssinaturaVendas || null;
    state.autenticado = true;
    state.usuarioSemAcesso = false;
    modoOfflineVendas = true;
    contextoAberturaVendas = null;
    return true;
  } catch { return false; }
}

function limparAcessoOfflineVendas() {
  try { localStorage.removeItem(ACESSO_OFFLINE_VENDAS_KEY); } catch { /* logout continua mesmo sem armazenamento */ }
}

function deveEncerrarSessaoSalvaVendas() {
  try {
    if (sessaoPersistenteValidaVendas()) return false;
    const prazoPersistente = Number(localStorage.getItem(LEMBRAR_CONECTADO_ATE_KEY) || 0);
    if (prazoPersistente && prazoPersistente <= Date.now()) return true;
    if (localStorage.getItem(SESSAO_TEMPORARIA_KEY) !== '1') return false;
    if (sessionStorage.getItem(SESSAO_TEMPORARIA_KEY) === '1') return false;
    const validadeOAuth = Number(localStorage.getItem(OAUTH_TEMPORARIO_ATE_KEY) || 0);
    if (validadeOAuth > Date.now()) {
      sessionStorage.setItem(SESSAO_TEMPORARIA_KEY, '1');
      localStorage.removeItem(OAUTH_TEMPORARIO_ATE_KEY);
      return false;
    }
    limparPreferenciaSessaoVendas();
    return true;
  } catch {
    return false;
  }
}
let recuperacaoSenhaVendas = null;
let vinculoTelefonePendente = null;
let telefonePerfilPendente = null;
let telefonePerfilSalvando = false;
let rolagemAnteriorSheet = 0;
let elementoRolagemAnteriorSheet = null;
let cardsClientesEmDestaque = [];
let cardClienteEmDestaque = null;
let quadroDestaqueClientes = 0;
let calendarioCentralizado = null;
let botaoFeedbackAtivo = null;
let atualizacaoPwaPendente = false;
let filtroPedidos = 'todos';
let criterioOrdemPedidos = 'cliente';
let ordemPedidos = 'asc';
let filtroPagamentos = 'todos';
let ordemPagamentos = 'asc';
let erroAcessoVendas = '';
let limitePedidos = 10;
let limiteClientesPagamentos = 10;
const ITENS_POR_LOTE_HISTORICO = 10;
let pedidoClienteRascunho = null;
let pedidoClienteSalvando = false;
let conversaoConsignadoRascunho = null;
let pagamentoClienteRascunho = null;
let pagamentoClienteSalvando = false;
let clientePersistenciaIdAtual = '';
let ordemAlfabetica = 'asc';
let feedbackVendasEnviando = false;
let feedbackVendasEnviado = false;
let produtoImagemUploadPendente = null;
let divulgacaoPastaAtualId = null;
let divulgacaoMaterialAtualId = null;
let arquivoMaterialDivulgacaoPreparado = null;
let preparoArquivoVisualizacaoMaterial = null;
const LIMITE_PREPARO_MATERIAL_MS = 45000;
let revisaoPreparacaoArquivoMaterialDivulgacao = 0;
let downloadMaterialAndroidEmAndamento = false;
let divulgacaoSelecaoAtiva = false;
let divulgacaoSelecaoPastaId = null;
const divulgacaoMateriaisSelecionados = new Set();
let divulgacaoCompartilhamentoMultiploEmAndamento = false;
let divulgacaoCompartilhamentoStatus = '';
let divulgacaoCompartilhamentoAbortController = null;
let divulgacaoEnvioPreparado = null;
let divulgacaoPreparoDemorado = false;
let divulgacaoAbrindoCompartilhamento = false;
let limparArrasteSelecaoDivulgacao = null;
let ignorarCliqueSelecaoDivulgacaoAte = 0;
const LIMITE_SELECAO_MATERIAIS_DIVULGACAO = 10;
let divulgacaoAtualizando = false;
let conteudosSecundariosCarregando = false;
const novidadesVistasPorPerfil = new Map();
let conteudosSecundariosCarregados = false;
// Toda resposta assíncrona de uma conta só pode alterar a tela enquanto aquele
// mesmo perfil continuar ativo. Isso impede que o catálogo ou os conteúdos do
// perfil anterior apareçam durante a troca de perfil.
let revisaoContaVendasAtiva = 0;
let requisicaoCarregamentoBackendVendas = 0;
let requisicaoConteudosSecundariosVendas = 0;
let requisicaoAtualizacaoDivulgacao = 0;
let gestoAtualizacaoDivulgacao = null;
let indicadorAtualizacaoDivulgacaoEl = null;
let camadaAtualizacaoDivulgacaoEl = null;
let opacidadeAtualizacaoDivulgacaoAtual = 0;
let opacidadeAtualizacaoDivulgacaoDestino = 0;
let frameOpacidadeAtualizacaoDivulgacao = null;
let ultimoFrameOpacidadeAtualizacaoDivulgacao = 0;
const LIMIAR_ATUALIZACAO_DIVULGACAO = 280;
const EXIBIR_ATUALIZACAO_DIVULGACAO_APOS = 20;
const OPACIDADE_ATUALIZACAO_DIVULGACAO_EM = 56;
let gestoMaterialDivulgacao = null;
let ignorarCliqueMaterialDivulgacaoAte = 0;
let renderizacaoPdfMaterialAtual = 0;
let temporizadorRedimensionamentoPdfMaterial = 0;
let navegacaoInferiorBloqueadaAte = 0;
let navegacaoInferiorPersistida = null;
let acaoNavegacaoInferiorEmCurso = '';
let estoqueProdutoAtualId = '';
let estoqueMovimentosAtuais = [];
let arrasteSalaBotoes = null;
let arrasteCardsConfiguracoes = null;
const FAIXA_ROLAGEM_AUTOMATICA_CONFIGURACOES = 96;
const VELOCIDADE_MAXIMA_ROLAGEM_CONFIGURACOES = 1200;
let preparandoRecursosSala = false;
let recursosSalaBotoesPromise = null;
const imagensSalaBotoesPrecarregadas = new Map();
let revisaoPreloaderSalaBotoes = 0;
let temporizadorReconstrucaoSala = 0;
let temporizadorGarantiaSala = 0;
let tentativasGarantiaSala = 0;
let salaEmLayoutCompacto = window.matchMedia('(max-width: 850px)').matches;
let assinaturaSalaRenderizada = '';
let rolagemPorAba = {};
let contextoAberturaVendas = null;
let sincronizacaoCatalogoEmAndamento = false;
let atualizacaoCatalogoEmAndamento = false;
let produtosAtualizando = false;
let timerAtualizacaoCatalogo = null;
let dadosOperacionaisCarregando = false;
let revisaoDadosOperacionais = 0;
let revisaoNavegacaoManual = 0;
let mutacoesDadosEmAndamento = 0;
let filaCacheVendas = Promise.resolve();
let reenviandoPendenciasVendas = false;
let quantidadePendenciasSincronizacaoVendas = 0;
let revisaoPendenciasSincronizacaoVendas = 0;

try {
  rolagemPorAba = JSON.parse(sessionStorage.getItem('avantalab.vendas_mobile.rolagem_abas') || '{}') || {};
} catch {
  rolagemPorAba = {};
}

const PAISES_DDI = [
  ['Brasil', '55', '🇧🇷'], ['Portugal', '351', '🇵🇹'], ['Estados Unidos / Canadá', '1', '🇺🇸'],
  ['Argentina', '54', '🇦🇷'], ['Uruguai', '598', '🇺🇾'], ['Paraguai', '595', '🇵🇾'],
  ['Chile', '56', '🇨🇱'], ['Bolívia', '591', '🇧🇴'], ['Peru', '51', '🇵🇪'], ['Colômbia', '57', '🇨🇴'],
  ['Equador', '593', '🇪🇨'], ['Venezuela', '58', '🇻🇪'], ['México', '52', '🇲🇽'], ['Panamá', '507', '🇵🇦'],
  ['Costa Rica', '506', '🇨🇷'], ['Guatemala', '502', '🇬🇹'], ['Honduras', '504', '🇭🇳'], ['El Salvador', '503', '🇸🇻'],
  ['Nicarágua', '505', '🇳🇮'], ['Cuba', '53', '🇨🇺'], ['Angola', '244', '🇦🇴'], ['Moçambique', '258', '🇲🇿'],
  ['Cabo Verde', '238', '🇨🇻'], ['Espanha', '34', '🇪🇸'], ['França', '33', '🇫🇷'], ['Itália', '39', '🇮🇹'],
  ['Alemanha', '49', '🇩🇪'], ['Reino Unido', '44', '🇬🇧'], ['Irlanda', '353', '🇮🇪'], ['Países Baixos', '31', '🇳🇱'],
  ['Bélgica', '32', '🇧🇪'], ['Suíça', '41', '🇨🇭'], ['Áustria', '43', '🇦🇹'], ['Suécia', '46', '🇸🇪'],
  ['Noruega', '47', '🇳🇴'], ['Dinamarca', '45', '🇩🇰'], ['Finlândia', '358', '🇫🇮'], ['Polônia', '48', '🇵🇱'],
  ['Rússia', '7', '🇷🇺'], ['Ucrânia', '380', '🇺🇦'], ['Grécia', '30', '🇬🇷'], ['Turquia', '90', '🇹🇷'],
  ['Israel', '972', '🇮🇱'], ['Emirados Árabes Unidos', '971', '🇦🇪'], ['Arábia Saudita', '966', '🇸🇦'], ['Catar', '974', '🇶🇦'],
  ['Índia', '91', '🇮🇳'], ['China', '86', '🇨🇳'], ['Japão', '81', '🇯🇵'], ['Coreia do Sul', '82', '🇰🇷'],
  ['Singapura', '65', '🇸🇬'], ['Malásia', '60', '🇲🇾'], ['Tailândia', '66', '🇹🇭'], ['Indonésia', '62', '🇮🇩'],
  ['Filipinas', '63', '🇵🇭'], ['Vietnã', '84', '🇻🇳'], ['Austrália', '61', '🇦🇺'], ['Nova Zelândia', '64', '🇳🇿'],
  ['África do Sul', '27', '🇿🇦'], ['Nigéria', '234', '🇳🇬'], ['Egito', '20', '🇪🇬'], ['Marrocos', '212', '🇲🇦'],
];

const UFS_BRASIL = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'], ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins'],
];

const app = document.getElementById('app');

function prepararAlturaPreparacao() {
  // O teclado reduz visualViewport durante o envio do formulário. A cena de
  // preparação não pode herdar nem congelar essa altura transitória: 100dvh
  // (ou 100svh no WKWebView) acompanha novamente a tela quando o teclado fecha.
  const campoAtivo = document.activeElement;
  if (campoAtivo instanceof HTMLElement && campoAtivo.closest('.login-screen')) campoAtivo.blur();
  liberarAlturaPreparacao();
}

function liberarAlturaPreparacao() {
  document.documentElement.style.removeProperty('--vendas-preparing-height');
  try { sessionStorage.removeItem(PREPARING_VIEWPORT_HEIGHT_KEY_LEGACY); } catch { /* armazenamento indisponível */ }
}

function cancelarLoginSocialVendas() {
  // Depois de recebido o callback, não interromper a confirmação da sessão.
  // O card deixa de oferecer cancelamento nessa etapa.
  if (processandoRetornoOAuthNativoVendas) return;
  provedorOAuthNativoPendente = '';
  carregandoBackend = false;
  preparandoRecursosSala = false;
  erroAcessoVendas = '';
  limparLoginSocialPendenteVendas();
  limparPreferenciaSessaoVendas();
  liberarAlturaPreparacao();
  render();
  const Browser = window.Capacitor?.Plugins?.Browser;
  if (ehAplicativoNativoVendas() && Browser?.close) {
    Promise.resolve(Browser.close()).catch(() => undefined);
  }
}

function reconstruirSalaAposRotacao() {
  window.clearTimeout(temporizadorReconstrucaoSala);
  temporizadorReconstrucaoSala = window.setTimeout(() => {
    const novoLayoutCompacto = window.matchMedia('(max-width: 850px)').matches;
    salaEmLayoutCompacto = novoLayoutCompacto;
    if (!state.autenticado || !state.menuAberto || carregandoBackend || loginSocialPendente || preparandoRecursosSala) return;
    arrasteSalaBotoes = null;
    state.organizandoSalaBotoes = false;
    render();
  }, 240);
}

function sincronizarSalaAoMudarLargura() {
  const novoLayoutCompacto = window.matchMedia('(max-width: 850px)').matches;
  if (novoLayoutCompacto === salaEmLayoutCompacto) return;
  salaEmLayoutCompacto = novoLayoutCompacto;
  reconstruirSalaAposRotacao();
}

function formatarTelefoneCadastro(input) {
  formatarTelefoneCampo(input, 'cadastroDdi');
}

function formatarTelefoneCampo(input, ddiId) {
  const ddi = document.getElementById(ddiId)?.value || '55';
  const numeros = String(input.value || '').replace(/\D/g, '');
  if (ddi !== '55') {
    input.value = numeros.slice(0, 15);
    return;
  }

  const telefone = numeros.slice(0, 11);
  if (telefone.length <= 2) input.value = telefone ? `(${telefone}` : '';
  else if (telefone.length <= 6) input.value = `(${telefone.slice(0, 2)}) ${telefone.slice(2)}`;
  else if (telefone.length <= 10) input.value = `(${telefone.slice(0, 2)}) ${telefone.slice(2, 6)}-${telefone.slice(6)}`;
  else input.value = `(${telefone.slice(0, 2)}) ${telefone.slice(2, 7)}-${telefone.slice(7)}`;
}

function dataNascimentoParaCampo(valorData) {
  const valor = String(valorData || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return '';
  const [, mes, dia] = valor.split('-');
  return `${dia}/${mes}`;
}

function formatarDataNascimentoCampo(input) {
  const digitos = String(input.value || '').replace(/\D/g, '').slice(0, 4);
  input.value = digitos.replace(/(\d{2})(\d)/, '$1/$2');
}

function dataNascimentoParaIso(valorData) {
  const valor = String(valorData || '').trim();
  if (!valor) return null;
  const partes = valor.match(/^(\d{2})\/(\d{2})$/);
  if (!partes) return undefined;
  const [, dia, mes] = partes;
  // O ano-base é apenas técnico: aniversários são sempre exibidos e repetidos por dia/mês.
  const data = new Date(`2000-${mes}-${dia}T12:00:00`);
  if (data.getMonth() + 1 !== Number(mes) || data.getDate() !== Number(dia)) return undefined;
  return `2000-${mes}-${dia}`;
}

function campoVendasAceitaCursorNoFim(elemento) {
  if (!elemento || elemento.disabled || elemento.readOnly) return false;
  if (!(elemento instanceof HTMLInputElement || elemento instanceof HTMLTextAreaElement)) return false;
  if (elemento.hasAttribute('data-ava-chat-input')) return false;
  if (elemento instanceof HTMLTextAreaElement) return true;

  return [
    'text',
    'search',
    'tel',
    'url',
    'password',
    'email',
    'number',
  ].includes(String(elemento.type || 'text').toLowerCase());
}

function posicionarCursorNoFimDoCampoVendas(evento) {
  const elemento = evento.target;
  if (!campoVendasAceitaCursorNoFim(elemento)) return;

  window.requestAnimationFrame(() => {
    if (document.activeElement !== elemento) return;

    try {
      if (
        typeof elemento.selectionStart === 'number'
        && typeof elemento.selectionEnd === 'number'
        && elemento.selectionStart !== elemento.selectionEnd
      ) {
        return;
      }

      const fim = String(elemento.value || '').length;
      elemento.setSelectionRange(fim, fim);
    } catch {
      // E-mail e número não expõem Selection API em todos os navegadores.
      // Reaplicar o mesmo valor posiciona o cursor no fim sem emitir input.
      const valorAtual = elemento.value;
      elemento.value = '';
      elemento.value = valorAtual;
    }
  });
}

document.addEventListener('input', (event) => {
  const campo = event.target;
  if (campo?.id === 'cadastroTelefone') formatarTelefoneCadastro(campo);
  if (campo?.dataset.phoneField) formatarTelefoneCampo(campo, campo.dataset.ddiTarget);
  if (campo?.id === 'loginContato') loginRascunho.contato = campo.value || '';
  if (campo?.id === 'loginSenha') loginRascunho.senha = campo.value || '';
  if (campo?.id === 'cadastroNome') normalizarNomeCadastroVendas(campo, true);
  if (campo?.id === 'cadastroEmail') cadastroRascunho.email = campo.value || '';
  if (campo?.id === 'cadastroTelefone') cadastroRascunho.telefone = campo.value || '';
  if (campo?.id === 'cadastroCodigo') cadastroRascunho.codigo = campo.value || '';
  if (campo?.id === 'cadastroSenha') cadastroRascunho.senha = campo.value || '';
  if (campo?.id === 'cadastroConfirmarSenha') cadastroRascunho.confirmarSenha = campo.value || '';
  if (campo?.id === 'cadastroCodigoSms') normalizarCodigoSmsCadastro(campo);
  if (['cadastroNome', 'cadastroEmail', 'cadastroTelefone'].includes(campo?.id)) salvarRascunhoCadastroVendas();
});

document.addEventListener('change', (event) => {
  if (event.target?.id === 'loginLembrar') loginRascunho.lembrar = event.target.checked === true;
  if (event.target?.id === 'cadastroDdi') {
    const telefone = document.getElementById('cadastroTelefone');
    if (telefone) formatarTelefoneCadastro(telefone);
    cadastroRascunho.ddi = event.target.value || '55';
    cadastroRascunho.telefone = telefone?.value || '';
    salvarRascunhoCadastroVendas();
  }
  if (event.target?.dataset.phoneDdi) {
    const telefone = document.getElementById(event.target.dataset.phoneTarget);
    if (telefone) formatarTelefoneCampo(telefone, event.target.id);
  }
});

document.addEventListener('click', posicionarCursorNoFimDoCampoVendas);

if (window.__VENDAS_MOBILE_EMBEDDED__ && !document.querySelector('base[data-vendas-mobile]')) {
  const base = document.createElement('base');
  base.href = '/avantavendas/recursos/';
  base.dataset.vendasMobile = 'true';
  document.head.prepend(base);
}

function carregarEstado() {
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    // Pesquisas são contexto temporário: jamais são restauradas junto com a
    // sala de botões em uma nova abertura.
    if (!salvo) return { ...estadoInicial };
    const estadoLocal = {
      ...estadoInicial,
      ...salvo,
      carrinho: [],
      busca: '',
      menuAberto: true,
      organizandoSalaBotoes: false,
    };
    return { ...estadoLocal, ...normalizarPreferenciasVendas(estadoLocal) };
  } catch {
    return { ...estadoInicial };
  }
}

function limitarNumeroPreferenciaVendas(valor, minimo, maximo, padrao) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return padrao;
  return Math.max(minimo, Math.min(maximo, numero));
}

function normalizarPreferenciasVendas(origem = {}) {
  const atalhoEsquerdo = IDS_ATALHOS_PREFERENCIAS_VENDAS.has(origem.atalhoInferiorEsquerdo)
    ? origem.atalhoInferiorEsquerdo
    : estadoInicial.atalhoInferiorEsquerdo;
  let atalhoDireito = IDS_ATALHOS_PREFERENCIAS_VENDAS.has(origem.atalhoInferiorDireito)
    ? origem.atalhoInferiorDireito
    : estadoInicial.atalhoInferiorDireito;
  if (atalhoDireito === atalhoEsquerdo) atalhoDireito = atalhoEsquerdo === 'agenda' ? 'tema' : 'agenda';
  const ordemSalaBotoes = Array.isArray(origem.ordemSalaBotoes)
    ? [...new Set(origem.ordemSalaBotoes.filter((id) => IDS_SALA_PREFERENCIAS_VENDAS.has(id)))]
    : [];
  const ordemCardsConfiguracoes = Array.isArray(origem.ordemCardsConfiguracoes)
    ? [...new Set(origem.ordemCardsConfiguracoes.filter((id) => IDS_CARDS_CONFIGURACOES_VENDAS.has(id)))]
    : [];
  return {
    versao: PREFERENCIAS_VENDAS_VERSAO,
    temaEscuro: Boolean(origem.temaEscuro),
    atalhoInferiorEsquerdo: atalhoEsquerdo,
    atalhoInferiorDireito: atalhoDireito,
    ordemSalaBotoes,
    ordemCardsConfiguracoes,
    solicitacaoVozAtiva: origem.solicitacaoVozAtiva === true,
    nomeEmpresaComprovantes: String(origem.nomeEmpresaComprovantes || '').trim().slice(0, 80),
    agendaAlertaAniversarioDias: limitarNumeroPreferenciaVendas(origem.agendaAlertaAniversarioDias, 0, 30, estadoInicial.agendaAlertaAniversarioDias),
    metaMensal: limitarNumeroPreferenciaVendas(origem.metaMensal, 0, Number.MAX_SAFE_INTEGER, estadoInicial.metaMensal),
    dashboardDiasInativos: limitarNumeroPreferenciaVendas(origem.dashboardDiasInativos, 1, 365, estadoInicial.dashboardDiasInativos),
    dashboardAnoRelatorio: limitarNumeroPreferenciaVendas(origem.dashboardAnoRelatorio, 2000, 2100, estadoInicial.dashboardAnoRelatorio),
    dashboardClientesInativosOrdem: origem.dashboardClientesInativosOrdem === 'mais-recente' ? 'mais-recente' : 'mais-antiga',
  };
}

function extrairPreferenciasVendas(origem = state) {
  return normalizarPreferenciasVendas(origem);
}

function aplicarPreferenciasVendas(preferencias) {
  const normalizadas = normalizarPreferenciasVendas(preferencias);
  Object.assign(state, normalizadas);
  document.documentElement.classList.toggle('dark-theme', normalizadas.temaEscuro);
  return normalizadas;
}

function assinaturaPreferenciasVendas(preferencias = extrairPreferenciasVendas()) {
  return JSON.stringify(preferencias);
}

async function sincronizarPreferenciasVendasServidor() {
  if (!preferenciasServidorCarregadas || !backendAtivo || !window.VendasDb?.salvarPreferencias) return;
  if (salvamentoPreferenciasServidor) {
    await salvamentoPreferenciasServidor.catch(() => undefined);
    if (!preferenciasServidorCarregadas) return;
  }
  const preferencias = extrairPreferenciasVendas();
  const assinatura = assinaturaPreferenciasVendas(preferencias);
  let salvo = false;
  assinaturaPreferenciasAgendada = '';
  if (assinatura === assinaturaPreferenciasServidor) return;
  salvamentoPreferenciasServidor = window.VendasDb.salvarPreferencias(preferencias, PREFERENCIAS_VENDAS_VERSAO);
  try {
    await salvamentoPreferenciasServidor;
    assinaturaPreferenciasServidor = assinatura;
    salvo = true;
  } catch (error) {
    console.warn('Não foi possível sincronizar as preferências do Vendas com o servidor.', error);
  } finally {
    salvamentoPreferenciasServidor = null;
  }
  if (salvo && preferenciasServidorCarregadas && assinaturaPreferenciasVendas() !== assinaturaPreferenciasServidor) {
    agendarSincronizacaoPreferenciasVendas();
  }
}

function agendarSincronizacaoPreferenciasVendas() {
  if (!preferenciasServidorCarregadas || !backendAtivo || !window.VendasDb?.salvarPreferencias) return;
  const assinatura = assinaturaPreferenciasVendas();
  if (assinatura === assinaturaPreferenciasServidor || assinatura === assinaturaPreferenciasAgendada) return;
  assinaturaPreferenciasAgendada = assinatura;
  if (timerPreferenciasServidor) window.clearTimeout(timerPreferenciasServidor);
  timerPreferenciasServidor = window.setTimeout(() => {
    timerPreferenciasServidor = null;
    void sincronizarPreferenciasVendasServidor();
  }, 500);
}

async function inicializarPreferenciasVendasServidor(dados) {
  preferenciasServidorCarregadas = false;
  assinaturaPreferenciasServidor = '';
  assinaturaPreferenciasAgendada = '';
  if (!dados?.user || dados.preferenciasServidorDisponivel !== true || !window.VendasDb?.salvarPreferencias) return;

  if (dados.preferencias && typeof dados.preferencias === 'object') {
    const preferencias = aplicarPreferenciasVendas(dados.preferencias);
    assinaturaPreferenciasServidor = assinaturaPreferenciasVendas(preferencias);
    preferenciasServidorCarregadas = true;
    return;
  }

  const pertenceAoUsuarioAtual = !usuarioPreferenciasLocaisId || usuarioPreferenciasLocaisId === dados.user.id;
  const preferencias = aplicarPreferenciasVendas(pertenceAoUsuarioAtual ? state : estadoInicial);
  try {
    salvamentoPreferenciasServidor = window.VendasDb.salvarPreferencias(preferencias, PREFERENCIAS_VENDAS_VERSAO);
    await salvamentoPreferenciasServidor;
    assinaturaPreferenciasServidor = assinaturaPreferenciasVendas(preferencias);
    preferenciasServidorCarregadas = true;
  } catch (error) {
    console.warn('As preferências locais serão mantidas até ser possível migrá-las para o servidor.', error);
  } finally {
    salvamentoPreferenciasServidor = null;
  }
}

async function suspenderSincronizacaoPreferenciasVendas() {
  const estavaAtiva = preferenciasServidorCarregadas;
  preferenciasServidorCarregadas = false;
  assinaturaPreferenciasAgendada = '';
  if (timerPreferenciasServidor) {
    window.clearTimeout(timerPreferenciasServidor);
    timerPreferenciasServidor = null;
  }
  if (salvamentoPreferenciasServidor) await salvamentoPreferenciasServidor.catch(() => undefined);
  salvamentoPreferenciasServidor = null;
  return estavaAtiva;
}

function salvarEstado() {
  const persistente = backendAtivo ? {
    usuario: state.usuario,
    aba: state.aba,
    filtroInicio: state.filtroInicio,
    filtroFim: state.filtroFim,
    mesReferencia: state.mesReferencia,
    agendaAno: state.agendaAno,
    agendaMes: state.agendaMes,
    agendaDiaSelecionado: state.agendaDiaSelecionado,
    agendaAlertaAniversarioDias: state.agendaAlertaAniversarioDias,
    metaMensal: state.metaMensal,
    dashboardDiasInativos: state.dashboardDiasInativos,
    dashboardAnoRelatorio: state.dashboardAnoRelatorio,
    dashboardClientesInativosOrdem: state.dashboardClientesInativosOrdem,
    dashboardConsignadosExpandido: state.dashboardConsignadosExpandido,
    dashboardEvolucaoMesSelecionado: state.dashboardEvolucaoMesSelecionado,
    temaEscuro: state.temaEscuro,
    atalhoInferiorEsquerdo: state.atalhoInferiorEsquerdo,
    atalhoInferiorDireito: state.atalhoInferiorDireito,
    ordemSalaBotoes: state.ordemSalaBotoes,
    ordemCardsConfiguracoes: state.ordemCardsConfiguracoes,
    solicitacaoVozAtiva: state.solicitacaoVozAtiva,
    nomeEmpresaComprovantes: state.nomeEmpresaComprovantes,
  } : { ...state, carrinho: [], organizandoSalaBotoes: false };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistente));
  } catch (error) {
    console.warn('Não foi possível salvar as preferências locais do Vendas.', error);
  }
  agendarSincronizacaoPreferenciasVendas();
}

function abrirBancoCacheVendas() {
  return new Promise((resolver, rejeitar) => {
    if (!('indexedDB' in window)) { rejeitar(new Error('Cache local indisponível.')); return; }
    const pedido = window.indexedDB.open(CACHE_VENDAS_DB, CACHE_VENDAS_VERSAO);
    pedido.onupgradeneeded = () => {
      if (!pedido.result.objectStoreNames.contains(CACHE_VENDAS_STORE)) pedido.result.createObjectStore(CACHE_VENDAS_STORE);
      if (!pedido.result.objectStoreNames.contains(CACHE_VENDAS_PENDENCIAS_STORE)) pedido.result.createObjectStore(CACHE_VENDAS_PENDENCIAS_STORE);
    };
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rejeitar(pedido.error || new Error('Não foi possível abrir o cache local.'));
  });
}

function chaveCacheVendas(usuarioId = state.usuario?.id, contaId = state.contaVendasAtiva?.id) {
  if (!usuarioId || !contaId) return '';
  return `${usuarioId}:${contaId}`;
}

async function lerCacheVendas() {
  const chave = chaveCacheVendas();
  if (!chave) return null;
  try {
    const banco = await abrirBancoCacheVendas();
    const cache = await new Promise((resolver, rejeitar) => {
      const pedido = banco.transaction(CACHE_VENDAS_STORE, 'readonly').objectStore(CACHE_VENDAS_STORE).get(chave);
      pedido.onsuccess = () => resolver(pedido.result || null);
      pedido.onerror = () => rejeitar(pedido.error);
    });
    banco.close();
    if (!cache || cache.versao !== CACHE_VENDAS_VERSAO || Date.now() - Number(cache.atualizadoEm || 0) > CACHE_VENDAS_VALIDADE_MS) return null;
    return cache;
  } catch {
    return null;
  }
}

async function salvarCacheVendas() {
  const chave = chaveCacheVendas();
  if (!chave || !state.autenticado || !state.acessoVendas || state.moduloVendasAtivo === false) return;
  const cacheAtual = {
    versao: CACHE_VENDAS_VERSAO,
    atualizadoEm: Date.now(),
    dados: {
      produtos: state.produtos,
      pacotesProdutos: state.pacotesProdutos,
      clientes: state.clientes,
      vendas: state.vendas,
      pagamentos: state.pagamentos,
      agendaItens: state.agendaItens,
      conteudosVendas: state.conteudosVendas,
      divulgacaoPastas: state.divulgacaoPastas,
      divulgacaoMateriais: state.divulgacaoMateriais,
      conteudosSecundariosCarregados,
      sincronizacaoCatalogo: state.sincronizacaoCatalogo,
      integracaoGestao: state.integracaoGestao,
      vinculosComerciais: state.vinculosComerciais,
      vinculoComercialAtivo: state.vinculoComercialAtivo,
      perfisFinanceiros: state.perfisFinanceiros,
    },
  };
  let cache;
  try {
    cache = typeof structuredClone === 'function'
      ? structuredClone(cacheAtual)
      : JSON.parse(JSON.stringify(cacheAtual));
  } catch {
    return;
  }
  filaCacheVendas = filaCacheVendas.catch(() => undefined).then(async () => {
    try {
      const banco = await abrirBancoCacheVendas();
      await new Promise((resolver, rejeitar) => {
        const pedido = banco.transaction(CACHE_VENDAS_STORE, 'readwrite').objectStore(CACHE_VENDAS_STORE).put(cache, chave);
        pedido.onsuccess = () => resolver();
        pedido.onerror = () => rejeitar(pedido.error);
      });
      banco.close();
    } catch { /* o Supabase continua sendo a fonte oficial dos dados */ }
  });
  await filaCacheVendas;
}

function iniciarMutacaoDadosVendas() {
  revisaoDadosOperacionais += 1;
  mutacoesDadosEmAndamento += 1;
}

async function confirmarMutacaoDadosVendas() {
  revisaoDadosOperacionais += 1;
  salvarEstado();
  await salvarCacheVendas();
}

function finalizarMutacaoDadosVendas() {
  mutacoesDadosEmAndamento = Math.max(0, mutacoesDadosEmAndamento - 1);
}

function uuidPersistenciaVendas() {
  if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (caractere) => {
    const aleatorio = Math.floor(Math.random() * 16);
    const valor = caractere === 'x' ? aleatorio : (aleatorio & 0x3) | 0x8;
    return valor.toString(16);
  });
}

function chavePendenciaVendas(tipo, identificador) {
  const contexto = chaveCacheVendas();
  return contexto && identificador ? `${contexto}:${tipo}:${identificador}` : '';
}

async function registrarPendenciaVendas(tipo, identificador, payload) {
  const contexto = chaveCacheVendas();
  const chave = chavePendenciaVendas(tipo, identificador);
  if (!chave) return '';
  try {
    const banco = await abrirBancoCacheVendas();
    await new Promise((resolver, rejeitar) => {
      const pedido = banco.transaction(CACHE_VENDAS_PENDENCIAS_STORE, 'readwrite')
        .objectStore(CACHE_VENDAS_PENDENCIAS_STORE)
        .put({ contexto, tipo, identificador, payload, atualizadoEm: Date.now() }, chave);
      pedido.onsuccess = () => resolver();
      pedido.onerror = () => rejeitar(pedido.error);
    });
    banco.close();
    void atualizarIndicadoresSincronizacaoVendas();
    return chave;
  } catch {
    return '';
  }
}

async function removerPendenciaVendas(chave) {
  if (!chave) return;
  try {
    const banco = await abrirBancoCacheVendas();
    await new Promise((resolver, rejeitar) => {
      const pedido = banco.transaction(CACHE_VENDAS_PENDENCIAS_STORE, 'readwrite')
        .objectStore(CACHE_VENDAS_PENDENCIAS_STORE)
        .delete(chave);
      pedido.onsuccess = () => resolver();
      pedido.onerror = () => rejeitar(pedido.error);
    });
    banco.close();
    void atualizarIndicadoresSincronizacaoVendas();
  } catch { /* a operação idempotente será conferida novamente */ }
}

async function listarPendenciasVendas() {
  const contexto = chaveCacheVendas();
  if (!contexto) return [];
  try {
    const banco = await abrirBancoCacheVendas();
    const registros = await new Promise((resolver, rejeitar) => {
      const pedido = banco.transaction(CACHE_VENDAS_PENDENCIAS_STORE, 'readonly')
        .objectStore(CACHE_VENDAS_PENDENCIAS_STORE)
        .getAll();
      pedido.onsuccess = () => resolver(pedido.result || []);
      pedido.onerror = () => rejeitar(pedido.error);
    });
    banco.close();
    return registros.filter((registro) => registro.contexto === contexto);
  } catch {
    return [];
  }
}

function estaSemRedeVendas() {
  // Em PWAs do iPhone, navigator.onLine pode permanecer true enquanto a sessão
  // já foi restaurada do cache por falta de conexão útil. Para a voz, os dois
  // sinais representam indisponibilidade: ela sempre depende do servidor.
  return modoOfflineVendas || (typeof navigator !== 'undefined' && navigator.onLine === false);
}

async function atualizarIndicadoresSincronizacaoVendas() {
  const revisao = ++revisaoPendenciasSincronizacaoVendas;
  const pendencias = await listarPendenciasVendas();
  if (revisao !== revisaoPendenciasSincronizacaoVendas) return;
  quantidadePendenciasSincronizacaoVendas = pendencias.length;
  atualizarAcoesCabecalhoSistemaVendas();
}

function erroTemporarioPersistencia(error) {
  const texto = String(error?.message || error || '');
  return !navigator.onLine || /fetch|network|conex|offline|timeout|tempo limite|demorou|abort|failed to fetch|load failed/i.test(texto);
}

function limparTentativaRedeVendas() {
  if (!timerTentativaRedeVendas) return;
  window.clearTimeout(timerTentativaRedeVendas);
  timerTentativaRedeVendas = null;
}

function agendarTentativaRedeVendas() {
  if (timerTentativaRedeVendas || navigator.onLine === false) return;
  timerTentativaRedeVendas = window.setTimeout(() => {
    timerTentativaRedeVendas = null;
    void sincronizarAoReconectarVendas().catch(() => agendarTentativaRedeVendas());
  }, INTERVALO_TENTATIVA_REDE_VENDAS_MS);
}

function marcarRedeIndisponivelVendas() {
  modoOfflineVendas = true;
  atualizarAcoesCabecalhoSistemaVendas();
  atualizarDisponibilidadeSolicitacaoVozVendas();
  agendarTentativaRedeVendas();
}

function erroSessaoExpiradaVendas(error) {
  return /sess[aã]o expirada|invalid refresh token|refresh token.*(?:invalid|expired|not found)/i.test(String(error?.message || error || ''));
}

function marcarResultadoPendenteOfflineVendas(resultado) {
  if (!resultado || typeof resultado !== 'object') return resultado;
  Object.defineProperty(resultado, '__avantaPendenteOffline', { value: true, enumerable: false });
  return resultado;
}

function resultadoPendenteOfflineVendas(tipo, payload) {
  if (tipo === 'pedido_salvar') return marcarResultadoPendenteOfflineVendas({ ...payload.pedido });
  if (tipo === 'pedido_excluir') return marcarResultadoPendenteOfflineVendas({ pedido_id: payload.id, estoques_atualizados: [] });
  if (tipo === 'cliente_excluir' || tipo === 'pagamento_excluir') return marcarResultadoPendenteOfflineVendas({ id: payload.id });
  return marcarResultadoPendenteOfflineVendas({ ...payload });
}

function mutacaoPendenteOfflineVendas(resultado) {
  return resultado?.__avantaPendenteOffline === true;
}

async function executarMutacaoGarantidaVendas(tipo, identificador, payload, executar) {
  const chave = await registrarPendenciaVendas(tipo, identificador, payload);
  if (!navigator.onLine) marcarRedeIndisponivelVendas();
  if (!navigator.onLine && chave) return resultadoPendenteOfflineVendas(tipo, payload);
  try {
    const resultado = await executar();
    await removerPendenciaVendas(chave);
    return resultado;
  } catch (error) {
    if (!erroTemporarioPersistencia(error)) await removerPendenciaVendas(chave);
    else if (chave) {
      marcarRedeIndisponivelVendas();
      return resultadoPendenteOfflineVendas(tipo, payload);
    }
    else error.persistenciaLocalIndisponivel = true;
    throw error;
  }
}

async function limparCacheVendas(usuarioId = state.usuario?.id, empresaId = state.acessoVendas?.empresa_id, limparPendencias = false) {
  const chave = chaveCacheVendas(usuarioId, empresaId);
  if (!chave) return;
  try {
    const banco = await abrirBancoCacheVendas();
    await new Promise((resolver, rejeitar) => {
      const pedido = banco.transaction(CACHE_VENDAS_STORE, 'readwrite').objectStore(CACHE_VENDAS_STORE).delete(chave);
      pedido.onsuccess = () => resolver();
      pedido.onerror = () => rejeitar(pedido.error);
    });
    if (limparPendencias) {
      await new Promise((resolver, rejeitar) => {
        const pedido = banco.transaction(CACHE_VENDAS_PENDENCIAS_STORE, 'readwrite')
          .objectStore(CACHE_VENDAS_PENDENCIAS_STORE)
          .openCursor();
        pedido.onsuccess = () => {
          const cursor = pedido.result;
          if (!cursor) { resolver(); return; }
          if (cursor.value?.contexto === chave) cursor.delete();
          cursor.continue();
        };
        pedido.onerror = () => rejeitar(pedido.error);
      });
    }
    banco.close();
  } catch { /* o logout continua mesmo sem acesso ao cache */ }
}

async function limparTodosCachesVendasUsuario(usuarioId = state.usuario?.id) {
  if (!usuarioId) return;
  try {
    const banco = await abrirBancoCacheVendas();
    for (const nomeStore of [CACHE_VENDAS_STORE, CACHE_VENDAS_PENDENCIAS_STORE]) {
      await new Promise((resolver, rejeitar) => {
        const pedido = banco.transaction(nomeStore, 'readwrite').objectStore(nomeStore).openCursor();
        pedido.onsuccess = () => {
          const cursor = pedido.result;
          if (!cursor) { resolver(); return; }
          if (String(cursor.key || '').startsWith(`${usuarioId}:`)) cursor.delete();
          cursor.continue();
        };
        pedido.onerror = () => rejeitar(pedido.error);
      });
    }
    banco.close();
  } catch { /* a exclusão no servidor continua sendo a fonte oficial */ }
}

function restaurarCacheVendas(cache) {
  const dados = cache?.dados;
  if (!dados || !Array.isArray(dados.produtos) || !Array.isArray(dados.clientes) || !Array.isArray(dados.vendas) || !Array.isArray(dados.pagamentos)) return false;
  state.produtos = dados.produtos;
  state.pacotesProdutos = dados.pacotesProdutos || [];
  state.clientes = dados.clientes;
  state.vendas = dados.vendas;
  state.pagamentos = dados.pagamentos;
  if (Array.isArray(dados.agendaItens)) state.agendaItens = dados.agendaItens;
  state.conteudosVendas = dados.conteudosVendas || null;
  state.divulgacaoPastas = dados.divulgacaoPastas || [];
  state.divulgacaoMateriais = dados.divulgacaoMateriais || [];
  conteudosSecundariosCarregados = Object.prototype.hasOwnProperty.call(dados, 'conteudosSecundariosCarregados')
    ? dados.conteudosSecundariosCarregados === true
    : Object.prototype.hasOwnProperty.call(dados, 'divulgacaoMateriais');
  state.sincronizacaoCatalogo = dados.sincronizacaoCatalogo || { adicionados: 0, ja_recebidos: 0, sem_preco: 0 };
  state.integracaoGestao = dados.integracaoGestao || { base_receita: 'recebidos', pode_configurar: false };
  state.vinculosComerciais = dados.vinculosComerciais || [];
  state.vinculoComercialAtivo = dados.vinculoComercialAtivo || null;
  state.perfisFinanceiros = dados.perfisFinanceiros || [];
  // O cache não concede acesso. Uma posição recente só é restaurada depois
  // da confirmação da sessão e da conta no servidor.
  state.menuAberto = true;
  return true;
}

function chaveContextoRetomadaVendas() {
  const contexto = chaveCacheVendas();
  return contexto ? `${CONTEXTO_RETOMADA_VENDAS_PREFIXO}${contexto}` : '';
}

function salvarContextoRetomadaVendas() {
  if (!state.autenticado || !state.acessoVendas || carregandoBackend || preparandoRecursosSala) return;
  const chave = chaveContextoRetomadaVendas();
  if (!chave) return;
  try {
    // Somente navegação, nunca campos, senha ou rascunhos de transações.
    localStorage.setItem(chave, JSON.stringify({
      atualizadoEm: Date.now(), aba: state.aba, menuAberto: state.menuAberto,
      rolagem: posicaoRolagemPrincipalVendas(),
    }));
  } catch { /* A retomada em memória continua sem armazenamento local. */ }
}

function restaurarContextoRetomadaVendas() {
  if (!state.autenticado || !state.acessoVendas || !state.moduloVendasAtivo || state.premiumVendasBloqueado) return null;
  try {
    const salvo = JSON.parse(localStorage.getItem(chaveContextoRetomadaVendas()) || 'null');
    const abas = ['dashboard', 'clientes', 'produtos', 'vendas', 'vender', 'agenda', 'configuracoes', 'informacoes'];
    const idade = Date.now() - Number(salvo?.atualizadoEm || 0);
    if (!salvo || idade < 0 || idade > 6 * 60 * 60 * 1000 || !abas.includes(salvo.aba)) return null;
    state.aba = salvo.aba;
    state.menuAberto = salvo.menuAberto !== false;
    return { rolagem: Math.max(0, Math.min(Number(salvo.rolagem) || 0, 10000000)) };
  } catch { return null; }
}

function moeda(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor || 0));
}

function numeroParaCampoMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function numeroCampoMoeda(valorCampo) {
  const texto = String(valorCampo || '').trim().replace(/R\$|\s/g, '');
  if (!texto) return 0;
  const normalizado = texto.includes(',') ? texto.replace(/\./g, '').replace(',', '.') : texto;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : 0;
}

function formatarCampoMoeda(input) {
  if (!(input instanceof HTMLInputElement)) return 0;
  const digitos = input.value.replace(/\D/g, '');
  const numero = digitos ? Number(digitos) / 100 : 0;
  input.value = numeroParaCampoMoeda(numero);
  return numero;
}

function lerCampoMoeda(idCampo) {
  return numeroCampoMoeda(valor(idCampo));
}

function dataBR(value) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(value));
}

function dataCurtaBR(value) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(value));
}

function dataCompactaBR(value) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(new Date(value));
}

function id(prefixo) {
  return `${prefixo}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizar(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function dadosToast(msg, opcoes = {}) {
  const mensagem = String(msg || '').trim();
  const texto = normalizar(mensagem);
  const configuracao = typeof opcoes === 'string' ? { tipo: opcoes } : (opcoes || {});
  let tipo = configuracao.tipo;

  if (!['sucesso', 'informacao', 'atencao', 'erro'].includes(tipo)) {
    if (/^(informe|selecione|digite|confirme|escreva|insira|cole)\b|nao pode (ter data futura|estar no futuro)/.test(texto)) tipo = 'atencao';
    else if (/nao foi possivel|erro|falha|indisponivel|expirou|nao responde|nao encontrado|nao localizada|nao localizado|incorret|invalido|record "|column |relation |violat|duplicat|network|fetch|timeout|unauthor|permission|jwt|token/.test(texto)) tipo = 'erro';
    else if (/informe|selecione|digite|confirme|conecte-se|permita|cadastre|adicione|somente|nao ha|nao possui|nenhum|ja e|no maximo|nao pode|deve ter|deixe o campo|use uma|use a opcao/.test(texto)) tipo = 'atencao';
    else if (/salv|atualiz|adicion|registr|confirm|enviad|gerad|criad|restaur|exclu|removid|ativad|desativad|carregad|aplicad|preenchid|importad|baixad|aprovad|reagendad|agendad|resetad|concedid|inserid/.test(texto)) tipo = 'sucesso';
    else tipo = 'informacao';
  }

  const padroes = {
    sucesso: { titulo: 'Tudo certo', icone: 'check-circle', duracao: 2100 },
    informacao: { titulo: 'Aviso', icone: 'info', duracao: 4600 },
    atencao: { titulo: 'Confira as informações', icone: 'warning', duracao: 5200 },
    erro: { titulo: 'Não foi possível concluir', icone: 'alert-circle', duracao: 6500 },
  };
  const padrao = padroes[tipo];

  if (texto === 'materiais atualizados.' || texto === 'materiais atualizados') {
    return {
      tipo: 'sucesso',
      titulo: 'Materiais atualizados',
      mensagem: 'Pastas e arquivos estão sincronizados.',
      icone: 'check-circle',
      duracao: padroes.sucesso.duracao,
    };
  }

  return {
    tipo,
    titulo: String(configuracao.titulo || padrao.titulo),
    mensagem,
    icone: String(configuracao.icone || padrao.icone),
    duracao: Math.max(1800, Number(configuracao.duracao || padrao.duracao)),
  };
}

function toast(msg, opcoes = {}) {
  const configuracao = typeof opcoes === 'string' ? { tipo: opcoes } : (opcoes || {});
  const acao = configuracao.acao && typeof configuracao.acao.executar === 'function'
    && String(configuracao.acao.rotulo || '').trim()
    ? { rotulo: String(configuracao.acao.rotulo).trim(), executar: configuracao.acao.executar }
    : null;
  const dados = dadosToast(msg, opcoes);
  if (!dados.mensagem || /^(sem confirmacao do servidor\. a alteracao ficou protegida|(?:pedido|pagamento|venda) salv[oa] neste aparelho)/.test(normalizar(dados.mensagem))) return;
  const falha = dados.tipo === 'erro';
  const contexto = falha ? document.body : document.querySelector('.access-validation-dialog')
    || document.querySelector('#sheetBackdrop .sheet')
    || document.activeElement?.closest('form')
    || document.querySelector('#app .login-screen, #app main')
    || document.getElementById('app');
  if (!contexto || (!falha && dados.tipo !== 'atencao' && !acao)) return;
  const atual = contexto.querySelector(falha ? '.toast' : '.vendas-aviso-contextual');
  if (atual) atual.remove();
  const el = document.createElement('section');
  el.className = falha ? 'toast toast-erro' : 'vendas-aviso-contextual';
  if (acao) el.classList.add('toast-com-acao');
  el.setAttribute('role', dados.tipo === 'erro' ? 'alert' : 'status');
  el.setAttribute('aria-live', dados.tipo === 'erro' ? 'assertive' : 'polite');
  el.setAttribute('aria-atomic', 'true');
  el.style.setProperty('--toast-duration', `${dados.duracao}ms`);
  el.innerHTML = falha
    ? `<span class="toast-icon" aria-hidden="true">${svgIconEstavel(dados.icone)}</span><span class="toast-copy"><strong>${escapeHtml(dados.titulo)}</strong><span>${escapeHtml(dados.mensagem)}</span></span><button class="toast-close" type="button" aria-label="Fechar aviso">${svgIcon('x')}</button><i class="toast-progress" aria-hidden="true"></i>`
    : `<span>${escapeHtml(dados.mensagem)}</span><button class="ghost" data-fechar-aviso type="button" aria-label="Fechar orientação">${svgIcon('x')}</button>`;
  let encerrar = () => el.remove();
  const fechar = el.querySelector('.toast-close, [data-fechar-aviso]');
  fechar?.addEventListener('click', () => encerrar());
  if (acao) {
    const acaoBotao = document.createElement('button');
    acaoBotao.type = 'button';
    acaoBotao.className = 'toast-action';
    acaoBotao.textContent = acao.rotulo;
    acaoBotao.addEventListener('click', async () => {
      acaoBotao.disabled = true;
      try {
        const compartilhado = await acao.executar();
        if (compartilhado !== false) encerrar();
        else acaoBotao.disabled = false;
      } catch (error) {
        encerrar();
        toast(traduzErro(error), { tipo: 'erro' });
      }
    });
    fechar?.before(acaoBotao);
  }
  if (!falha) {
    const cabecalho = contexto.querySelector(':scope > .sheet-header');
    if (cabecalho) cabecalho.after(el);
    else contexto.prepend(el);
    el.scrollIntoView({ block: 'nearest' });
    return;
  }
  contexto.appendChild(el);
  const temporizador = window.setTimeout(() => el.remove(), dados.duracao);
  encerrar = () => { window.clearTimeout(temporizador); el.remove(); };
}

function chaveMetaCelebrada(meta) {
  return `${META_CELEBRADA_PREFIX}:${state.mesReferencia}:${Number(meta).toFixed(2)}`;
}

function celebrarMetaAtingida(totalVendido) {
  const meta = Number(state.metaMensal || 0);
  if (!(meta > 0) || Number(totalVendido || 0) < meta) return;

  const chave = chaveMetaCelebrada(meta);
  try {
    if (localStorage.getItem(chave)) return;
    localStorage.setItem(chave, '1');
  } catch { /* Sem armazenamento, a celebração continua disponível nesta abertura. */ }

  const anterior = document.getElementById('metaCelebracaoVendas');
  if (anterior) anterior.remove();
  const celebracao = document.createElement('div');
  celebracao.id = 'metaCelebracaoVendas';
  celebracao.className = 'goal-celebration';
  celebracao.setAttribute('role', 'status');
  celebracao.setAttribute('aria-live', 'polite');
  celebracao.innerHTML = `<div class="goal-celebration-message"><strong>Meta atingida!</strong><span>Parabéns pela conquista do mês.</span></div>${Array.from({ length: 28 }, (_, indice) => `<i class="goal-confetti" style="--x:${(indice * 37) % 100};--delay:${(indice % 7) * 70}ms;--cor:${['#0ea5e9','#22c55e','#f59e0b','#ec4899','#8b5cf6'][indice % 5]}"></i>`).join('')}`;
  document.body.appendChild(celebracao);
  setTimeout(() => celebracao.remove(), 4200);
}

let spriteIconesEstavelPronto = false;

function prepararSpriteIconesEstavel() {
  fetch('./assets/icons.svg')
    .then((resposta) => resposta.ok ? resposta.text() : Promise.reject(new Error('Sprite indisponível.')))
    .then((conteudo) => {
      const origem = document.createElement('div');
      origem.innerHTML = conteudo;
      const defs = origem.querySelector('defs');
      if (!defs || document.getElementById('vendas-sprite-icones')) return;
      const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sprite.id = 'vendas-sprite-icones';
      sprite.setAttribute('aria-hidden', 'true');
      sprite.setAttribute('focusable', 'false');
      sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      sprite.appendChild(document.importNode(defs, true));
      document.body.prepend(sprite);
      spriteIconesEstavelPronto = true;
    })
    .catch(() => undefined);
}

function svgIcon(nome, classe = '') {
  const origem = spriteIconesEstavelPronto ? `#${nome}` : `./assets/icons.svg#${nome}`;
  return `<svg class="svg-icon ${classe}" viewBox="0 0 24 24" aria-hidden="true"><use href="${origem}"></use></svg>`;
}

const ICONES_SVG_ESTAVEIS = {
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-2.83 2.83-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21h-4v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06-2.83-2.83.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3v-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06 2.83-2.83.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3h4v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06 2.83 2.83-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21v4h-.09A1.65 1.65 0 0 0 19.4 15Z"/>',
  calendar: '<path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  cake: '<path d="M4 11h16v9H4zM3 20h18"/><path d="M7 11V8M12 11V6M17 11V8M7 5h0M12 3h0M17 5h0"/><path d="M4 14h16"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  'network-alert': '<path d="M2 8.8a15.8 15.8 0 0 1 20 0M5 12.4a11 11 0 0 1 14 0M8.5 16a5.6 5.6 0 0 1 7 0"/><circle cx="12" cy="20" r="1.2" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  'user-x': '<path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  warning: '<path d="M10.3 3.6 2.5 17.1A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.9L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  'alert-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 17h.01"/>',
  'message-circle': '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.7-5.1A8 8 0 1 1 21 15Z"/>',
  'paper-plane': '<path d="M22 2 15 22l-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M8.2 14.4A6.2 6.2 0 1 1 15.8 14.4c-.8.7-1.3 1.5-1.5 2.6h-4.6c-.2-1.1-.7-1.9-1.5-2.6Z"/>',
  'chevron-up': '<path d="m6 15 6-6 6 6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  maximize: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
};

function svgIconEstavel(nome, classe = '') {
  const conteudo = ICONES_SVG_ESTAVEIS[nome];
  return conteudo ? `<svg class="svg-icon ${classe}" viewBox="0 0 24 24" aria-hidden="true">${conteudo}</svg>` : svgIcon(nome, classe);
}

function logoVendas() {
  return `<span class="vendas-brand-logo" role="img" aria-label="AvantaVendas"><img class="vendas-logo-claro" src="/avantavendas/recursos/assets/logo-avantavendas-positivo-20261110.png" alt=""><img class="vendas-logo-escuro" src="/avantavendas/recursos/assets/logo-avantavendas-negativo-20261110.png" alt="" aria-hidden="true"></span>`;
}

function botaoAgendamentosHojeVendas(agendamentosHoje) {
  if (!agendamentosHoje.length) return '';
  const quantidade = agendamentosHoje.length;
  return `<button class="agenda-header-button" onclick="abrirAgendaHojeVendas()" aria-label="${quantidade} item${quantidade === 1 ? '' : 's'} na agenda de hoje" title="Agenda de hoje">${svgIconEstavel('bell')}<i>${quantidade}</i></button>`;
}

function botaoAniversariosHojeVendas(aniversariantesHoje) {
  if (!aniversariantesHoje.length) return '';
  const quantidade = aniversariantesHoje.length;
  return `<button class="birthday-header-button" onclick="abrirAgendaAniversariantes()" aria-label="${quantidade} aniversário${quantidade === 1 ? '' : 's'} hoje">${svgIconEstavel('cake')}<i>${quantidade}</i></button>`;
}

function avisoRedeOfflineVendas(quantidade) {
  const icon = `<span class="connection-header-icon">${svgIconEstavel('network-alert')}<span class="connection-header-alert">!</span></span>`;
  const contador = quantidade > 0
    ? `<span class="connection-header-divider"></span><span class="connection-header-count">${quantidade > 99 ? '99+' : quantidade}</span><span class="connection-header-text">pendente${quantidade === 1 ? '' : 's'}</span>`
    : '';
  const face = `<span class="connection-header-face" aria-hidden="true">${icon}<span class="connection-header-text">Sem internet</span>${contador}</span>`;
  if (!quantidade) return `<span class="connection-header-indicator" role="status" aria-label="Sem internet. O AvantaVendas está trabalhando offline." title="Sem internet">${face}</span>`;
  const rotulo = `Sem internet. ${quantidade} alteraç${quantidade === 1 ? 'ão' : 'ões'} aguardando conexão. Ver pendências.`;
  return `<button type="button" class="connection-header-indicator" onclick="abrirPendenciasSincronizacaoVendas()" aria-label="${rotulo}" title="${rotulo}">${face}</button>`;
}

function botaoPendenciasSincronizacaoVendas(semRede) {
  if (!quantidadePendenciasSincronizacaoVendas) {
    if (!contaLeituraPendenteVendas || contaLeituraPendenteVendas !== contaVendasDoContextoAtual()) return '';
    return `<span class="sync-pending-header-button" role="status" aria-label="Atualização dos dados pendente. Os dados anteriores estão preservados." title="Atualização dos dados pendente — dados anteriores preservados">${svgIconEstavel('clock')}</span>`;
  }
  if (semRede) return '';
  const quantidade = quantidadePendenciasSincronizacaoVendas;
  const rotulo = `${quantidade} alteraç${quantidade === 1 ? 'ão' : 'ões'} aguardando sincronização`;
  return `<button type="button" class="sync-pending-header-button" onclick="abrirPendenciasSincronizacaoVendas()" aria-label="${rotulo}" title="${rotulo}">${svgIconEstavel('database')}<i>${quantidade}</i></button>`;
}

function botaoTrocaPerfilVendas() {
  const nomePerfil = String(state.contaVendasAtiva?.nome || 'Perfil de vendas').trim() || 'Perfil de vendas';
  return `<button type="button" class="sales-profile-header-button" onclick="abrirContasVendas()" aria-label="Perfis de vendas. Perfil atual: ${escapeAttr(nomePerfil)}" title="Perfis de vendas">${svgIcon('users')}<span title="${escapeAttr(nomePerfil)}">${escapeHtml(nomePerfil)}</span></button>`;
}

function acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje) {
  const semRede = estaSemRedeVendas();
  return `${semRede ? avisoRedeOfflineVendas(quantidadePendenciasSincronizacaoVendas) : ''}${botaoPendenciasSincronizacaoVendas(semRede)}${botaoAgendamentosHojeVendas(agendamentosHoje)}${botaoAniversariosHojeVendas(aniversariantesHoje)}${botaoTrocaPerfilVendas()}`;
}

function atualizarAcoesCabecalhoSistemaVendas() {
  const aniversariantesHoje = aniversariosHojeVendas();
  const agendamentosHoje = agendamentosHojeVendas();
  const cabecalho = app.querySelector('.system-header .system-header-actions');
  const menuMobile = app.querySelector('.mobile-menu-header .system-header-actions');
  if (cabecalho) cabecalho.innerHTML = acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje);
  if (menuMobile) menuMobile.innerHTML = acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje);
}

function preservarCabecalhoSistema(cabecalhoAnterior, aniversariantesHoje, agendamentosHoje) {
  const destino = app.querySelector('[data-system-header-slot]');
  if (!destino) return;
  if (!cabecalhoAnterior) {
    destino.outerHTML = `<header class="system-header"><button class="system-brand brand-home" onclick="abrirSalaBotoes()" aria-label="Ir para a sala de botões">${logoVendas()}</button><div class="system-header-actions">${acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje)}</div></header>`;
    return;
  }
  const acoes = cabecalhoAnterior.querySelector('.system-header-actions');
  const proximoConteudoAcoes = acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje);
  if (acoes && acoes.innerHTML !== proximoConteudoAcoes) acoes.innerHTML = proximoConteudoAcoes;
  destino.replaceWith(cabecalhoAnterior);
}

function elementoRolagemPrincipalVendas() {
  const conteudo = app.querySelector('.content-area');
  if (window.matchMedia('(max-width: 850px)').matches && conteudo) return conteudo;
  return document.scrollingElement || document.documentElement;
}

function posicaoRolagemPrincipalVendas(elemento = elementoRolagemPrincipalVendas()) {
  if (!elemento || elemento === document.documentElement || elemento === document.body) {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }
  return elemento.scrollTop || 0;
}

function rolarConteudoPrincipalVendas(top = 0, behavior = 'auto') {
  const destino = elementoRolagemPrincipalVendas();
  const posicao = Math.max(0, Number(top) || 0);
  if (!destino || destino === document.documentElement || destino === document.body) {
    window.scrollTo({ top: posicao, left: 0, behavior });
    return;
  }
  destino.scrollTo({ top: posicao, left: 0, behavior });
}

function setAba(aba) {
  if (state.aba === 'configuracoes' && aba !== 'configuracoes') cancelarArrasteCardsConfiguracoes(true);
  const entradaClientes = aba === 'clientes'
    && (state.aba !== 'clientes' || state.menuAberto);
  const entradaDivulgacao = aba === 'divulgacao'
    && (state.aba !== 'divulgacao' || state.menuAberto);
  if (aba === state.aba && !state.menuAberto && !document.getElementById('sheetBackdrop')) {
    if (entradaClientes) {
      restaurarPesquisaClientes();
      render();
    }
    if (aba === 'divulgacao') void atualizarDivulgacao('atalho');
    return;
  }
  if (state.aba === 'clientes') memorizarPesquisaClientes();
  if (!state.menuAberto) {
    rolagemPorAba[state.aba] = posicaoRolagemPrincipalVendas();
    try { sessionStorage.setItem('avantalab.vendas_mobile.rolagem_abas', JSON.stringify(rolagemPorAba)); } catch { /* armazenamento indisponível */ }
  }
  // A busca pertence somente à tela atual; nunca deve aparecer em outra área.
  if (aba !== state.aba) {
    state.busca = '';
    buscaAplicada = '';
  }
  if (entradaClientes) restaurarPesquisaClientes();
  if (aba !== 'agenda') fecharCamadasAgenda();
  if (aba !== 'divulgacao') {
    divulgacaoPastaAtualId = null;
    limparSelecaoMateriaisDivulgacao(false);
    cancelarGestoAtualizacaoDivulgacao();
  }
  if (aba === 'vendas' && state.aba !== 'vendas') limitePedidos = 10;
  if (aba === 'vender' && state.aba !== 'vender') limiteClientesPagamentos = 10;
  if (aba === 'informacoes' && state.aba !== 'informacoes') {
    feedbackVendasEnviando = false;
    feedbackVendasEnviado = false;
  }
  state.aba = aba;
  state.menuAberto = false;
  revisaoNavegacaoManual += 1;
  if (aba === 'novidades') void carregarConteudosSecundariosVendas(true);
  render();
  const rolagemSalva = Math.max(0, Number(rolagemPorAba[aba] || 0));
  requestAnimationFrame(() => {
    rolarConteudoPrincipalVendas(rolagemSalva);
    if (entradaDivulgacao) {
      if (!conteudosSecundariosCarregados || conteudosSecundariosCarregando) void carregarConteudosSecundariosVendas(true);
      else void atualizarDivulgacao('entrada');
    }
  });
}

function alternarMenu() {
  state.menuAberto = !state.menuAberto;
  render();
}

function abrirSalaBotoes() {
  if (state.menuAberto && salaEmLayoutCompacto && salaBotoesEstaCompleta()) return;
  // Garante que a volta à sala reutilize imagens já carregadas e decodificadas.
  void prepararRecursosSalaBotoes();
  fecharSheet();
  fecharCamadasAgenda();
  divulgacaoPastaAtualId = null;
  assinaturaSalaRenderizada = '';
  state.menuAberto = true;
  render();
}

function vendasValidasNoPeriodo(inicio, fim) {
  return state.vendas.filter((v) => {
    const d = new Date(v.criado_em);
    return d >= inicio && d <= fim && v.status !== 'cancelada' && !pedidoEhConsignado(v) && !pedidoSomenteBonificado(v);
  });
}

function custoDasVendas(vendas) {
  return vendas.reduce((soma, venda) => {
    const itensVenda = venda.itens || [];
    const todosComCustoHistorico = itensVenda.length > 0 && itensVenda.every((item) => item.preco_custo !== null && item.preco_custo !== undefined && Number.isFinite(Number(item.preco_custo)));
    if (todosComCustoHistorico) return soma + itensVenda.reduce((subtotal, item) => subtotal + Number(item.quantidade || 0) * Number(item.preco_custo || 0), 0);
    const custoRegistrado = Number(metadadosPedido(venda).custo_total);
    if (Number.isFinite(custoRegistrado) && custoRegistrado > 0) return soma + custoRegistrado;
    return soma + itensVenda.reduce((subtotal, item) => {
      const produto = state.produtos.find((registro) => registro.id === item.produto_id);
      return subtotal + Number(item.quantidade || 0) * Number(item.preco_custo ?? produto?.preco_custo ?? produto?.metadados?.preco_custo ?? 0);
    }, 0);
  }, 0);
}

function totaisPeriodo() {
  const inicio = new Date(`${state.filtroInicio}T00:00:00`);
  const fim = new Date(`${state.filtroFim}T23:59:59`);
  const vendasMes = vendasValidasNoPeriodo(inicio, fim);
  const total = vendasMes.reduce((s, v) => s + Number(v.total || 0), 0);
  const itens = vendasMes.reduce((s, v) => s + (v.itens || []).reduce(
    (x, i) => x + (itemPedidoBonificado(i) ? 0 : Number(i.quantidade || 0)),
    0,
  ), 0);
  const produtosSemCusto = new Set();
  vendasMes.forEach((venda) => (venda.itens || []).forEach((item) => {
    const produto = state.produtos.find((registro) => registro.id === item.produto_id);
    const custoItem = Number(item.preco_custo ?? produto?.preco_custo ?? produto?.metadados?.preco_custo ?? 0);
    if (Number(item.quantidade || 0) > 0 && custoItem <= 0) produtosSemCusto.add(item.produto_id || item.produto_nome || 'produto');
  }));
  const custo = custoDasVendas(vendasMes);
  return {
    vendasMes,
    total,
    custo,
    margem: total - custo,
    pedidos: vendasMes.length,
    ticket: vendasMes.length ? total / vendasMes.length : 0,
    itens,
    produtosSemCusto: produtosSemCusto.size,
  };
}

function evolucaoVendasDashboard() {
  const referencia = new Date(`${state.mesReferencia}T12:00:00`);
  const dataReferencia = Number.isNaN(referencia.getTime()) ? new Date() : referencia;
  const meses = [];
  for (let indice = 11; indice >= 0; indice -= 1) {
    const data = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth() - indice, 1);
    const ano = data.getFullYear();
    const mes = data.getMonth();
    const total = state.vendas
      .filter((venda) => {
        const dataVenda = new Date(venda.criado_em);
        return dataVenda.getFullYear() === ano
          && dataVenda.getMonth() === mes
          && venda.status !== 'cancelada'
          && !pedidoEhConsignado(venda)
          && !pedidoSomenteBonificado(venda);
      })
      .reduce((soma, venda) => soma + Number(venda.total || 0), 0);
    meses.push({
      chave: `${ano}-${String(mes + 1).padStart(2, '0')}`,
      rotulo: new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(data).replace('.', '').toUpperCase(),
      descricao: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(data).replace(/^./, (letra) => letra.toUpperCase()),
      total,
    });
  }
  return meses;
}

function selecionarEvolucaoVendasDashboard(chaveMes) {
  state.dashboardEvolucaoMesSelecionado = String(chaveMes || '');
  render();
}

function anosRelatorioAnualDashboard() {
  const anos = new Set([new Date().getFullYear(), Number(state.dashboardAnoRelatorio)]);
  const adicionarAno = (valor, meioDia = false) => {
    const data = new Date(meioDia ? `${valor || ''}T12:00:00` : valor || 0);
    if (Number.isFinite(data.getTime())) anos.add(data.getFullYear());
  };
  state.vendas.forEach((venda) => adicionarAno(venda.criado_em));
  (state.pagamentos || []).forEach((pagamento) => adicionarAno(pagamento.data_pagamento || String(pagamento.criado_em || '').slice(0, 10), true));
  return [...anos].filter((ano) => Number.isInteger(ano) && ano >= 2000 && ano <= 2100).sort((a, b) => b - a);
}

function resumoAnualDashboard(ano) {
  const anoSelecionado = Math.max(2000, Math.min(2100, Number(ano) || new Date().getFullYear()));
  const inicio = new Date(`${anoSelecionado}-01-01T00:00:00`);
  const fim = new Date(`${anoSelecionado}-12-31T23:59:59`);
  const vendas = vendasValidasNoPeriodo(inicio, fim);
  const totalVendas = vendas.reduce((soma, venda) => soma + Number(venda.total || 0), 0);
  const custo = custoDasVendas(vendas);
  const recebido = (state.pagamentos || []).filter((pagamento) => {
    const dataPagamento = new Date(`${pagamento.data_pagamento || String(pagamento.criado_em || '').slice(0, 10)}T12:00:00`);
    return dataPagamento >= inicio && dataPagamento <= fim;
  }).reduce((soma, pagamento) => soma + Number(pagamento.valor || 0), 0);
  return { ano: anoSelecionado, vendas: totalVendas, custo, recebido, lucro: totalVendas - custo };
}

function selecionarAnoRelatorioDashboard(ano) {
  state.dashboardAnoRelatorio = Math.max(2000, Math.min(2100, Number(ano) || new Date().getFullYear()));
  salvarEstado();
  render();
}

function aplicarFiltroDashboard() {
  const inicio = document.getElementById('filtroInicio')?.value || state.filtroInicio;
  const fim = document.getElementById('filtroFim')?.value || state.filtroFim;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fim) || inicio > fim) {
    toast('A data inicial deve ser igual ou anterior à data final.', { tipo: 'erro' });
    return;
  }
  state.filtroInicio = inicio;
  state.filtroFim = fim;
  state.mesReferencia = isoData(limitesDoMes(inicio).inicio);
  salvarEstado();
  render();
}

function campoDataCentralizado(idCampo, data, rotulo) {
  const valorData = /^\d{4}-\d{2}-\d{2}$/.test(String(data || '')) ? data : isoData(new Date());
  const bloquearFuturo = ['pagamentoClienteData', 'editarPagamentoData', 'consignadoPedidoData'].includes(idCampo);
  return `<label class="transaction-field transaction-date-field"><span>${escapeHtml(rotulo)}</span><button id="${idCampo}" type="button" class="date-picker-button" value="${valorData}" data-bloquear-futuro="${bloquearFuturo ? 'true' : 'false'}" onclick="abrirCalendarioCentralizado('${idCampo}')">${dataBR(`${valorData}T12:00:00`)}</button></label>`;
}

function dataEhFutura(data) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(data || '')) && String(data) > isoData(new Date());
}

function calendarioBloqueiaDatasFuturas() {
  const campo = document.getElementById(calendarioCentralizado?.idCampo || '');
  return campo?.dataset?.bloquearFuturo === 'true';
}

function abrirCalendarioCentralizado(idCampo) {
  const campo = document.getElementById(idCampo);
  if (!campo) return;
  const data = String(campo.value || isoData(new Date()));
  const referencia = new Date(`${data}T12:00:00`);
  calendarioCentralizado = { idCampo, data: Number.isNaN(referencia.getTime()) ? new Date() : referencia };
  renderCalendarioCentralizado();
}

function renderCalendarioCentralizado() {
  if (!calendarioCentralizado) return;
  document.getElementById('calendarPickerBackdrop')?.remove();
  const atual = calendarioCentralizado.data;
  const ano = atual.getFullYear();
  const mes = atual.getMonth();
  const inicio = new Date(ano, mes, 1);
  const primeiroDia = inicio.getDay();
  const ultimoDia = new Date(ano, mes + 1, 0).getDate();
  const valorSelecionado = String(document.getElementById(calendarioCentralizado.idCampo)?.value || '');
  const bloquearFuturo = calendarioBloqueiaDatasFuturas();
  const hoje = isoData(new Date());
  const semanas = [];
  for (let indice = 0; indice < 42; indice += 1) {
    const dia = indice - primeiroDia + 1;
    if (dia < 1 || dia > ultimoDia) semanas.push('<i aria-hidden="true"></i>');
    else {
      const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
      const indisponivel = bloquearFuturo && iso > hoje;
      semanas.push(`<button type="button" class="${iso === valorSelecionado ? 'selected ' : ''}${indisponivel ? 'is-disabled' : ''}" onclick="selecionarDataCalendario('${iso}')" ${indisponivel ? 'disabled aria-label="Data futura indisponível"' : ''}>${dia}</button>`);
    }
  }
  const nomesMeses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const wrap = document.createElement('div');
  wrap.id = 'calendarPickerBackdrop';
  wrap.className = 'calendar-picker-backdrop';
  wrap.innerHTML = `<section class="calendar-picker-card" role="dialog" aria-modal="true" aria-label="Selecionar data"><header><button type="button" onclick="mudarMesCalendario(-1)" aria-label="Mês anterior">${svgIcon('chevron-left')}</button><b>${nomesMeses[mes]} de ${ano}</b><button type="button" onclick="mudarMesCalendario(1)" aria-label="Próximo mês">${svgIcon('chevron-right')}</button></header><div class="calendar-picker-weekdays"><span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span></div><div class="calendar-picker-days">${semanas.join('')}</div><footer><button type="button" onclick="fecharCalendarioCentralizado()">Cancelar</button><button type="button" onclick="selecionarDataCalendario('${isoData(new Date())}')">Hoje</button></footer></section>`;
  wrap.addEventListener('click', (event) => { if (event.target === wrap) fecharCalendarioCentralizado(); });
  document.body.appendChild(wrap);
}

function mudarMesCalendario(delta) {
  if (!calendarioCentralizado) return;
  const proximo = new Date(calendarioCentralizado.data.getFullYear(), calendarioCentralizado.data.getMonth() + Number(delta || 0), 1);
  const hoje = new Date();
  if (calendarioBloqueiaDatasFuturas() && proximo > new Date(hoje.getFullYear(), hoje.getMonth(), 1)) return;
  calendarioCentralizado.data = proximo;
  renderCalendarioCentralizado();
}

function selecionarDataCalendario(data) {
  if (!calendarioCentralizado) return;
  if (calendarioBloqueiaDatasFuturas() && dataEhFutura(data)) {
    const mensagem = calendarioCentralizado.idCampo === 'estoqueData'
      ? 'A data da movimentação não pode estar no futuro.'
      : calendarioCentralizado.idCampo === 'consignadoPedidoData'
        ? 'A data do pedido não pode estar no futuro.'
        : 'Pagamento não pode ter data futura.';
    toast(mensagem);
    return;
  }
  const idCampo = calendarioCentralizado.idCampo;
  const campo = document.getElementById(idCampo);
  if (campo) { campo.value = data; campo.textContent = dataBR(`${data}T12:00:00`); }
  if (idCampo === 'pedidoClienteData' && pedidoClienteRascunho) pedidoClienteRascunho.data = data;
  if (idCampo === 'filtroInicio' || idCampo === 'filtroFim') {
    fecharCalendarioCentralizado();
    return;
  }
  fecharCalendarioCentralizado();
}

function fecharCalendarioCentralizado() {
  calendarioCentralizado = null;
  document.getElementById('calendarPickerBackdrop')?.remove();
}

function mudarMes(direcao) {
  const atual = new Date(`${state.mesReferencia}T12:00:00`);
  const novo = new Date(atual.getFullYear(), atual.getMonth() + direcao, 1);
  state.mesReferencia = isoData(novo);
  aplicarPeriodoCompletoMesSelecionado();
  render();
}

function irMesAtual() {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  state.mesReferencia = isoData(inicio);
  aplicarPeriodoCompletoMesSelecionado();
  render();
}

function mesReferenciaAtual() {
  const ref = new Date(`${state.mesReferencia}T12:00:00`);
  const hoje = new Date();
  return ref.getFullYear() === hoje.getFullYear() && ref.getMonth() === hoje.getMonth();
}

function nomeMesReferencia() {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(`${state.mesReferencia}T12:00:00`)).replace(/^./, (c) => c.toUpperCase());
}

function produtosFiltrados() {
  const q = normalizar(buscaAplicada);
  const produtos = q ? state.produtos.filter((p) => [p.nome, p.marca, p.categoria, p.sku].some((v) => normalizar(v).includes(q))) : [...state.produtos];
  return produtos.sort((a, b) => ordemAlfabetica === 'asc'
    ? String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' })
    : String(b.nome || '').localeCompare(String(a.nome || ''), 'pt-BR', { sensitivity: 'base' }));
}

function telefoneCorrespondeBusca(telefone, termo) {
  const busca = String(termo || '').trim();
  if (!/^[+\d\s().-]+$/.test(busca)) return false;
  const digitos = busca.replace(/\D/g, '');
  return Boolean(digitos) && String(telefone || '').replace(/\D/g, '').includes(digitos);
}

function clientesFiltrados() {
  const pesquisa = normalizar(buscaAplicada).trim();
  const somenteInativos = /(^|\s)inativos?(?=\s|$)/.test(pesquisa);
  const q = (somenteInativos ? pesquisa.replace(/\binativos?\b/g, ' ') : pesquisa).replace(/\s+/g, ' ').trim();
  const clientes = state.clientes.filter((c) => (!somenteInativos || c.ativo === false)
    && (!q || telefoneCorrespondeBusca(c.telefone, q) || [c.nome, c.telefone, c.email].some((v) => normalizar(v).includes(q))));
  return clientes.sort((a, b) => Number(a.ativo === false) - Number(b.ativo === false) || (ordemAlfabetica === 'asc'
    ? String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' })
    : String(b.nome || '').localeCompare(String(a.nome || ''), 'pt-BR', { sensitivity: 'base' })));
}

function assinaturaVisualSalaBotoes() {
  return JSON.stringify({
    trocaConta: trocaContaVendasEmCurso?.fase || '',
    temaEscuro: Boolean(state.temaEscuro),
    ordem: itensSalaBotoesOrdenados().map(([id]) => id),
    organizando: Boolean(state.organizandoSalaBotoes),
    aniversarios: aniversariosHojeVendas().map((cliente) => cliente.id).sort(),
    agendaHoje: agendamentosHojeVendas().map((item) => String(item.id)).sort(),
    acesso: `${state.acessoVendas?.empresa_id || ''}:${state.acessoVendas?.papel || ''}`,
    atalhos: [state.atalhoInferiorEsquerdo, state.atalhoInferiorDireito],
    solicitacoesVozPendentes: solicitacoesVozPendentes().map((item) => item.id),
  });
}

function salaBotoesEstaCompleta() {
  if (!salaEmLayoutCompacto || !state.menuAberto) return false;
  const sala = app.querySelector('.mobile-menu');
  const grade = sala?.querySelector('.mobile-menu-grid');
  if (!sala || !grade) return false;
  const esperados = itensSalaBotoesOrdenados().map(([id]) => id);
  const cards = [...grade.querySelectorAll(':scope > [data-sala-botao]')];
  if (cards.length !== esperados.length) return false;
  const idsRenderizados = cards.map((card) => card.dataset.salaBotao || '');
  return esperados.every((id, indice) => idsRenderizados[indice] === id)
    && cards.every((card) => Boolean(card.querySelector('img')));
}

function cancelarGarantiaSalaBotoes() {
  window.clearTimeout(temporizadorGarantiaSala);
  temporizadorGarantiaSala = 0;
  tentativasGarantiaSala = 0;
}

function agendarGarantiaSalaBotoes() {
  window.clearTimeout(temporizadorGarantiaSala);
  if (!state.autenticado || !state.menuAberto || !salaEmLayoutCompacto || carregandoBackend || loginSocialPendente || preparandoRecursosSala) {
    tentativasGarantiaSala = 0;
    return;
  }
  temporizadorGarantiaSala = window.setTimeout(() => {
    temporizadorGarantiaSala = 0;
    if (!state.autenticado || !state.menuAberto || !salaEmLayoutCompacto || carregandoBackend || loginSocialPendente || preparandoRecursosSala) {
      tentativasGarantiaSala = 0;
      return;
    }
    if (salaBotoesEstaCompleta()) {
      tentativasGarantiaSala = 0;
      return;
    }
    if (tentativasGarantiaSala >= 2) {
      console.error('A sala de botões não ficou completa após a reconstrução automática.');
      return;
    }
    tentativasGarantiaSala += 1;
    assinaturaSalaRenderizada = '';
    render();
  }, 40);
}

function podePreservarSalaBotoes(assinatura) {
  return Boolean(
    salaEmLayoutCompacto &&
    state.menuAberto &&
    salaBotoesEstaCompleta() &&
    assinaturaSalaRenderizada === assinatura
  );
}

function render() {
  const rankingAnterior = capturarRolagemProdutosRelatorio();
  limparRolagemProdutosRelatorio?.(); limparRolagemProdutosRelatorio = null;
  limparArrasteSelecaoDivulgacao?.(); limparArrasteSelecaoDivulgacao = null;
  const areaPrincipalAnterior = app.querySelector('.main-area');
  const preservarRolagemConteudo = Boolean(
    window.matchMedia('(max-width: 850px)').matches
    && areaPrincipalAnterior?.dataset.vendasAba === state.aba
  );
  const rolagemConteudoAnterior = preservarRolagemConteudo
    ? areaPrincipalAnterior.querySelector('.content-area')?.scrollTop || 0
    : 0;
  const agendaAtiva = Boolean(state.autenticado && state.aba === 'agenda' && !carregandoBackend && !loginSocialPendente && !preparandoRecursosSala);
  const formularioAgendaAberto = Boolean(state.autenticado && state.agendaFormAberto && !carregandoBackend && !loginSocialPendente && !preparandoRecursosSala);
  const shellSistemaAtivo = Boolean(
    state.autenticado
    && !carregandoBackend
    && !loginSocialPendente
    && !preparandoRecursosSala
    && !state.premiumVendasBloqueado
    && state.moduloVendasAtivo
  );
  document.documentElement.classList.toggle('vendas-shell-active', shellSistemaAtivo);
  document.body.classList.toggle('vendas-shell-active', shellSistemaAtivo);
  document.documentElement.classList.toggle('agenda-open', agendaAtiva);
  document.body.classList.toggle('agenda-open', agendaAtiva);
  document.documentElement.classList.toggle('agenda-form-open', formularioAgendaAberto);
  document.body.classList.toggle('agenda-form-open', formularioAgendaAberto);
  salvarEstado();
  if (!state.autenticado || !state.menuAberto || !salaEmLayoutCompacto || carregandoBackend || loginSocialPendente || preparandoRecursosSala) {
    cancelarGarantiaSalaBotoes();
  }
  if (carregandoBackend || loginSocialPendente || preparandoRecursosSala) {
    limparDestaqueClientes();
    removerNavegacaoInferior();
    renderPreparandoAcessoEstavel();
    app.setAttribute('data-avanta-access-state', 'loading');
    return;
  }
  if (!state.autenticado) {
    limparDestaqueClientes();
    removerNavegacaoInferior();
    app.innerHTML = state.usuarioSemAcesso ? renderSolicitarAcesso() : renderLogin();
    app.setAttribute('data-avanta-access-state', state.usuarioSemAcesso ? 'ready' : modoLogin === 'cadastro' ? 'registration' : 'login');
    if (!state.usuarioSemAcesso) adicionarBotoesGoogle();
    if (!state.usuarioSemAcesso && avisoExclusaoContaPendente) {
      requestAnimationFrame(abrirAvisoExclusaoContaConcluida);
    }
    requestAnimationFrame(limparFocoInicialLogin);
    return;
  }
  if (state.premiumVendasBloqueado) {
    limparDestaqueClientes();
    removerNavegacaoInferior();
    app.innerHTML = renderPremiumVendasBloqueado();
    app.setAttribute('data-avanta-access-state', 'ready');
    assinaturaSalaRenderizada = '';
    return;
  }
  if (!state.moduloVendasAtivo) {
    limparDestaqueClientes();
    removerNavegacaoInferior();
    app.innerHTML = renderModuloVendasDesativado();
    app.setAttribute('data-avanta-access-state', 'ready');
    assinaturaSalaRenderizada = '';
    return;
  }
  if (state.aba === 'novidades' && !state.menuAberto) marcarNovidadesVistas();
  const assinaturaSalaAtual = state.menuAberto && salaEmLayoutCompacto ? assinaturaVisualSalaBotoes() : '';
  if (assinaturaSalaAtual && podePreservarSalaBotoes(assinaturaSalaAtual)) {
    atualizarContadoresNovidades();
    sincronizarNavegacaoInferior();
    agendarGarantiaSalaBotoes();
    return;
  }
  if (!assinaturaSalaAtual) cancelarGarantiaSalaBotoes();
  const aniversariantesHoje = aniversariosHojeVendas();
  const agendamentosHoje = agendamentosHojeVendas();
  const cabecalhoAnterior = app.querySelector('.system-header');
  cabecalhoAnterior?.remove();
  const carregandoConta = trocaContaVendasEmCurso?.fase === 'carregando';
  app.innerHTML = `
    <aside class="sidebar ${state.menuAberto ? 'open' : ''}" ${trocaContaVendasEmCurso ? 'inert' : ''}>
      <button class="sidebar-brand brand-home" onclick="abrirSalaBotoes()" aria-label="Ir para a sala de botões">${logoVendas()}</button>
      <nav class="side-nav">
        ${tab('dashboard', 'home', 'Dashboard')}
        ${tab('clientes', 'users', 'Clientes')}
        ${tab('produtos', 'package', 'Produtos')}
        ${tab('vendas', 'shopping-cart', 'Pedidos')}
        ${tab('vender', 'dollar', 'Pagamento')}
        ${tab('agenda', 'calendar', 'Agenda')}
        ${tab('novidades', 'bell', 'Novidades')}
        ${tab('divulgacao', 'megaphone', 'Divulgação')}
        ${tab('informacoes', 'info', 'Relatórios')}
        ${tab('configuracoes', 'settings', 'Configurações')}
      </nav>
      <button class="side-link exit" onclick="sairSistema()">${svgIcon('log-out')} Sair</button>
      <footer>Desenvolvido por <b>AvantaLab</b></footer>
    </aside>
    <div class="main-area" data-vendas-aba="${escapeAttr(state.aba)}" ${carregandoConta ? 'inert' : ''}>
      <div data-system-header-slot></div>
      <main class="content-area">${trocaContaVendasEmCurso ? '' : renderConteudo()}</main>
    </div>
    ${state.menuAberto ? renderMenuMobile() : ''}
    ${state.aba === 'novo-pedido' ? `<button class="fab" onclick="abrirCarrinho()">${svgIcon('shopping-cart')}</button>` : ''}
    ${state.agendaFormAberto && state.aba !== 'agenda' ? renderFormularioAgendaVendas() : ''}
    ${renderCarregamentoTrocaContaVendas()}
    ${renderErroTrocaContaVendas()}
  `;
  preservarCabecalhoSistema(cabecalhoAnterior, aniversariantesHoje, agendamentosHoje);
  sincronizarNavegacaoInferior();
  mostrarErroTrocaContaVendas();
  if (preservarRolagemConteudo && rolagemConteudoAnterior > 0) {
    requestAnimationFrame(() => {
      const conteudoAtual = app.querySelector('.content-area');
      if (conteudoAtual) conteudoAtual.scrollTop = rolagemConteudoAnterior;
    });
  }
  assinaturaSalaRenderizada = assinaturaSalaAtual;
  if (assinaturaSalaAtual) {
    agendarGarantiaSalaBotoes();
    requestAnimationFrame(prepararExibicaoSalaBotoesNoDom);
  }
  if (state.aba === 'clientes') requestAnimationFrame(configurarDestaqueClientes);
  else limparDestaqueClientes();
  prepararRolagemProdutosRelatorio(rankingAnterior);
  app.setAttribute('data-avanta-access-state', 'ready');
  prepararArrasteSelecaoDivulgacao();
}

function abrirAssinaturaGestaoVendas() {
  const empresaId = state.acessoVendas?.empresa_id || '';
  try {
    localStorage.setItem('avantalab_mobile_sistema_contexto', JSON.stringify({
      empresaId,
      sistema: 'gestao',
      atualizadoEm: new Date().toISOString(),
    }));
    if (empresaId) sessionStorage.setItem(`avantalab_mobile_sistema_sessao_${empresaId}`, 'gestao');
    if (empresaId) localStorage.setItem('avantalab_mobile_ultimo_perfil_id', empresaId);
  } catch { /* navegação continua sem armazenamento local */ }
  window.location.assign('/avantavendas/gestao?origem=vendas&assinatura=1');
}

function renderPremiumVendasBloqueado() {
  return `<section class="module-suspended-screen">
    <header class="mobile-menu-header"><div class="mobile-menu-brand">${logoVendas()}</div></header>
    <div class="module-suspended-preview" aria-hidden="true">
      <div class="mobile-menu-grid">${itensSalaBotoesOrdenados().map(([, arquivo, label]) => `<div class="mobile-menu-card"><img src="./assets/menu/${arquivo}" alt="${label}"></div>`).join('')}</div>
    </div>
    <div class="module-suspended-shade"></div>
    <article class="module-suspended-card" role="alert" aria-live="assertive">
      <span class="module-suspended-icon">${svgIcon('lock')}</span>
      <p>Premium Pessoal</p>
      <h1>Acesso exclusivo para assinantes</h1>
      <div class="module-suspended-message">O Vendas está temporariamente bloqueado neste perfil. O módulo, os clientes, os produtos, os pedidos e os pagamentos permanecem preservados e voltarão exatamente como estavam após a reativação.</div>
      <button class="primary module-backup-button" type="button" onclick="abrirAssinaturaGestaoVendas()">Ir para assinatura</button>
      <button class="ghost module-logout-button" type="button" onclick="sairSistema()">${svgIcon('log-out')} Sair</button>
    </article>
  </section>`;
}

function renderModuloVendasDesativado() {
  const itens = [
    ['1_Dashboard.png', 'Dashboard'], ['4_Clientes.png', 'Clientes'], ['2_Produtos.png', 'Produtos'],
    ['5_Pedidos.png', 'Pedidos'], ['6_Pagamentos.png', 'Pagamentos'], ['3_Agenda.png', 'Agenda'],
    ['8_Novidades.png', 'Novidades'], ['7_Divulgacao.png', 'Divulgação'], ['9_Relatorios.svg', 'Relatórios'],
  ];
  return `<section class="module-suspended-screen">
    <header class="mobile-menu-header"><div class="mobile-menu-brand">${logoVendas()}</div></header>
    <div class="module-suspended-preview" aria-hidden="true">
      <div class="mobile-menu-grid">${itens.map(([arquivo, label]) => `<div class="mobile-menu-card"><img src="./assets/menu/${arquivo}" alt="${label}"></div>`).join('')}</div>
    </div>
    <div class="module-suspended-shade"></div>
    <article class="module-suspended-card" role="alert" aria-live="assertive">
      <span class="module-suspended-icon">${svgIcon('lock')}</span>
      <p>Vendas Mobile</p>
      <h1>Sistema desativado</h1>
      <div class="module-suspended-message">O acesso foi desativado pelo gestor master. Seus dados permanecem preservados e estarão disponíveis novamente quando o módulo for reinstalado.</div>
      <button class="primary module-backup-button" type="button" onclick="exportarBackupVendasExcel()">${svgIcon('download')} Fazer backup dos dados</button>
      <button class="ghost module-logout-button" type="button" onclick="sairSistema()">${svgIcon('log-out')} Sair</button>
    </article>
  </section>`;
}

function configurarDestaqueClientes() {
  if (
    !window.matchMedia('(max-width: 850px)').matches ||
    window.matchMedia('(orientation: landscape) and (max-height: 560px)').matches
  ) {
    limparDestaqueClientes();
    return;
  }
  cardsClientesEmDestaque = [...app.querySelectorAll('.clientes-page .client-card')];
  atualizarDestaqueClientes();
}

function limparDestaqueClientes() {
  if (quadroDestaqueClientes) cancelAnimationFrame(quadroDestaqueClientes);
  cardsClientesEmDestaque.forEach((card) => card.classList.remove('client-card-emphasis', 'client-card-neighbor'));
  cardsClientesEmDestaque = [];
  cardClienteEmDestaque = null;
  quadroDestaqueClientes = 0;
}

function areaUtilVerticalClientes() {
  const cabecalhoPagina = app.querySelector('.system-header');
  const rodapePagina = document.querySelector('.vendas-bottom-nav');
  const topo = Math.max(0, cabecalhoPagina?.getBoundingClientRect().bottom || 0);
  const rodape = Math.min(window.innerHeight, rodapePagina?.getBoundingClientRect().top || window.innerHeight);
  return {
    topo,
    rodape,
    centro: topo + ((rodape - topo) / 2),
    foco: topo + ((rodape - topo) / 2),
  };
}

function atualizarDestaqueClientes() {
  if (
    !window.matchMedia('(max-width: 850px)').matches ||
    window.matchMedia('(orientation: landscape) and (max-height: 560px)').matches
  ) {
    limparDestaqueClientes();
    return;
  }
  if (!cardsClientesEmDestaque.length || state.aba !== 'clientes') return;
  const areaUtil = areaUtilVerticalClientes();
  const centroHorizontal = window.innerWidth / 2;
  const pontosBusca = [areaUtil.foco, areaUtil.foco - 28, areaUtil.foco + 28, areaUtil.foco - 56, areaUtil.foco + 56];
  let cardAtivo = null;
  for (const y of pontosBusca) {
    const elementos = document.elementsFromPoint(centroHorizontal, Math.max(areaUtil.topo + 1, Math.min(areaUtil.rodape - 1, y)));
    cardAtivo = elementos.map((elemento) => elemento.closest?.('.clientes-page .client-card')).find(Boolean) || null;
    if (cardAtivo) break;
  }
  cardAtivo ||= cardClienteEmDestaque;
  if (!cardAtivo?.isConnected || cardAtivo === cardClienteEmDestaque) return;
  cardsClientesEmDestaque.forEach((card) => card.classList.remove('client-card-emphasis', 'client-card-neighbor'));
  cardAtivo.classList.add('client-card-emphasis');
  const indiceAtivo = cardsClientesEmDestaque.indexOf(cardAtivo);
  cardsClientesEmDestaque[indiceAtivo - 1]?.classList.add('client-card-neighbor');
  cardsClientesEmDestaque[indiceAtivo + 1]?.classList.add('client-card-neighbor');
  cardClienteEmDestaque = cardAtivo;
}

function agendarDestaqueClientes() {
  if (state.aba !== 'clientes' || !cardsClientesEmDestaque.length) return;
  if (quadroDestaqueClientes) return;
  quadroDestaqueClientes = requestAnimationFrame(() => {
    quadroDestaqueClientes = 0;
    atualizarDestaqueClientes();
  });
}

function renderPreparandoAcessoEstavel() {
  if (app.firstElementChild?.classList.contains('preparing-access-screen') && app.children.length === 1
    && !app.firstElementChild.querySelector?.('[data-vendas-recuperacao]')) {
    sincronizarProgressoPreparacao();
    return;
  }
  app.innerHTML = renderPreparandoAcesso();
  sincronizarProgressoPreparacao();
}

function renderMarcaAcesso() {
  return `<div class="access-brand-zone"><img src="/avantavendas/recursos/assets/logo-avantavendas-positivo-20261110.png" alt="AvantaVendas"></div>`;
}

function mostrarRecuperacaoAcessoWebVendas(error = null, focar = false) {
  if (ehAplicativoNativoVendas() || !window.__vendasMostrarRecuperacaoWeb) return false;
  const status = Number(error?.status);
  if (status >= 400 && status < 500 && status !== 408) return false;
  if (navigator.onLine !== false && error?.code !== 'AVANTA_TIMEOUT' && !(status >= 500)
    && (!error || !erroTemporarioPersistencia(error))) return false;
  carregandoBackend = false;
  preparandoRecursosSala = false;
  state.autenticado = false;
  state.usuarioSemAcesso = false;
  liberarAlturaPreparacao();
  return window.__vendasMostrarRecuperacaoWeb(() => {
    // Restaurar/validar a sessão, nunca reenviar senha, SMS ou OAuth automaticamente.
    void inicializarApp();
  }, focar);
}

function limitarAcessoWebVendas(promessa) {
  return ehAplicativoNativoVendas() ? promessa
    : comLimiteDeTempo(promessa, 'A conexão demorou para responder.', 12000);
}

function renderLoadingPreparacaoVendas() {
  // React pode montar o filho no próprio template após hidratar; nesse caso
  // innerHTML (template.content) fica vazio, mas a instância oficial existe.
  const template = document.getElementById('vendasAccessLoadingTemplate');
  return template?.innerHTML || template?.firstElementChild?.outerHTML
    || app.querySelector('.preparing-access-card .avanta-loading-pontos')?.outerHTML
    || '';
}

function renderPreparandoAcesso() {
  const progresso = window.__AVANTALAB_VENDAS_PROGRESSO__ || { valor: 5, rotulo: 'Preparando recursos do aplicativo' };
  const rotulo = ehAplicativoNativoVendas() ? 'Iniciando o AvantaVendas' : progresso.rotulo || 'Iniciando o AvantaVendas';
  return `<section class="login-screen preparing-access-screen">${renderMarcaAcesso()}<div class="preparing-access-card" role="status" aria-live="polite" aria-busy="true">${renderLoadingPreparacaoVendas()}<h1>Preparando acesso</h1><small id="accessProgressLabel">${escapeHtml(rotulo)}</small><div class="access-progress" aria-label="Carregando acesso"><i id="accessProgressBar" style="width:${Number(progresso.valor || 5)}%"></i></div><b id="accessProgressValue" class="access-progress-value">${Number(progresso.valor || 5)}%</b></div></section>`;
}

function atualizarProgressoPreparacao(grupo, concluido, total, rotulo) {
  window.__avantalabAtualizarProgressoVendas?.(grupo, concluido, total, rotulo);
}

function concluirPreparacaoInicialVendas() {
  atualizarProgressoPreparacao('interface', 1, 1, 'Sala de botões pronta');
  // A Sala pode ser usada antes de todos os dados operacionais terminarem.
  // Nesse caso, o percentual continua visível no módulo aberto pelo usuário.
  return new Promise((resolver) => requestAnimationFrame(() => requestAnimationFrame(resolver)));
}

function sincronizarProgressoPreparacao() {
  const progresso = window.__AVANTALAB_VENDAS_PROGRESSO__;
  if (!progresso) return;
  [
    ['accessProgressBar', 'accessProgressValue', 'accessProgressLabel'],
    ['dataProgressBar', 'dataProgressValue', 'dataProgressLabel'],
  ].forEach(([barraId, textoId, etapaId]) => {
    const barra = document.getElementById(barraId);
    const texto = document.getElementById(textoId);
    const etapa = document.getElementById(etapaId);
    if (barra) barra.style.width = `${progresso.valor}%`;
    if (texto) texto.textContent = `${progresso.valor}%`;
    if (etapa && (etapaId !== 'accessProgressLabel' || !ehAplicativoNativoVendas())) etapa.textContent = progresso.rotulo;
  });
}

function limparFocoInicialLogin() {
  const campoAtivo = document.activeElement;
  if (campoAtivo instanceof HTMLElement && campoAtivo.matches('.login-screen input, .login-screen select, .login-screen textarea')) {
    campoAtivo.blur();
  }
}

function abrirAvisoAcessoVendas(titulo, mensagem, campoId = '') {
  campoRetornoAvisoAcessoVendas = campoId;
  sheet(`<div class="access-validation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="accessValidationTitle" aria-describedby="accessValidationMessage"><div class="access-validation-icon" aria-hidden="true">${svgIcon('warning')}</div><h2 id="accessValidationTitle">${escapeHtml(titulo)}</h2><p id="accessValidationMessage">${escapeHtml(mensagem)}</p><button id="accessValidationClose" type="button" class="primary" onclick="fecharAvisoAcessoVendas()">Entendi</button></div>`, 'sheet-backdrop-centered access-validation-backdrop');
  requestAnimationFrame(() => document.getElementById('accessValidationClose')?.focus());
}

function abrirAvisoRecuperacaoSenhaVendas(titulo, mensagem) {
  retomarRecuperacaoSenhaAposAviso = true;
  abrirAvisoAcessoVendas(titulo, mensagem);
  document.getElementById('sheetBackdrop')?.classList.add('sheet-backdrop-static');
}

function emailContaJaCadastradaVendas() {
  return String(cadastroPendente?.email || cadastroRascunho.email || '').trim().toLowerCase();
}

function prepararLoginContaJaCadastradaVendas() {
  const email = emailContaJaCadastradaVendas();
  loginTipo = 'email';
  loginRascunho = { contato: email, senha: '', lembrar: true };
  cadastroRascunho = { ...cadastroRascunho, senha: '', confirmarSenha: '', codigoSms: '' };
  voltarParaLogin();
  return email;
}

function irParaLoginContaJaCadastradaVendas() {
  fecharSheet();
  prepararLoginContaJaCadastradaVendas();
  requestAnimationFrame(() => document.getElementById('loginSenha')?.focus({ preventScroll: true }));
}

function recuperarSenhaContaJaCadastradaVendas() {
  fecharSheet();
  const email = prepararLoginContaJaCadastradaVendas();
  recuperacaoSenhaVendas = { email, codigoEnviado: false };
  renderRecuperacaoSenhaVendas();
}

function abrirAvisoContaJaCadastradaVendas() {
  sheet(`<div class="access-validation-dialog account-already-registered-dialog" role="alertdialog" aria-modal="true" aria-labelledby="accountAlreadyRegisteredTitle" aria-describedby="accountAlreadyRegisteredMessage"><div class="access-validation-icon" aria-hidden="true">${svgIcon('warning')}</div><h2 id="accountAlreadyRegisteredTitle">Conta já cadastrada</h2><p id="accountAlreadyRegisteredMessage">Este e-mail já está vinculado a uma conta. Entre com sua senha ou recupere o acesso.</p><div class="access-validation-actions"><button id="accountAlreadyRegisteredLogin" type="button" class="primary" onclick="irParaLoginContaJaCadastradaVendas()">Ir para o login</button><button type="button" class="secondary" onclick="recuperarSenhaContaJaCadastradaVendas()">Recuperar senha</button></div></div>`, 'sheet-backdrop-centered access-validation-backdrop');
  requestAnimationFrame(() => document.getElementById('accountAlreadyRegisteredLogin')?.focus());
}

function fecharAvisoAcessoVendas() {
  const campoId = campoRetornoAvisoAcessoVendas;
  const deveRetomarRecuperacao = retomarRecuperacaoSenhaAposAviso;
  campoRetornoAvisoAcessoVendas = '';
  retomarRecuperacaoSenhaAposAviso = false;
  fecharSheet();
  if (deveRetomarRecuperacao) {
    renderRecuperacaoSenhaVendas();
    requestAnimationFrame(() => {
      const campo = document.getElementById('recuperarEmail');
      if (!(campo instanceof HTMLInputElement)) return;
      campo.focus({ preventScroll: true });
      const fim = String(campo.value || '').length;
      try { campo.setSelectionRange(fim, fim); } catch { /* tipo sem Selection API */ }
    });
    return;
  }
  if (!campoId) return;
  requestAnimationFrame(() => {
    const campo = document.getElementById(campoId);
    if (!(campo instanceof HTMLInputElement || campo instanceof HTMLSelectElement || campo instanceof HTMLTextAreaElement)) return;
    campo.focus({ preventScroll: true });
    if (campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement) {
      const fim = String(campo.value || '').length;
      try { campo.setSelectionRange(fim, fim); } catch { /* tipo sem Selection API */ }
    }
  });
}

function abrirAvisoExclusaoContaConcluida() {
  if (!avisoExclusaoContaPendente || document.getElementById('deletedAccountSuccessAction')) return;
  sheet(`<div class="access-validation-dialog access-success-dialog" role="alertdialog" aria-modal="true" aria-labelledby="deletedAccountSuccessTitle" aria-describedby="deletedAccountSuccessMessage"><div class="access-validation-icon is-success" aria-hidden="true">${svgIconEstavel('check-circle')}</div><h2 id="deletedAccountSuccessTitle">Conta excluída com sucesso</h2><p id="deletedAccountSuccessMessage">Sua conta e os dados do AvantaVendas foram removidos deste serviço.</p><button id="deletedAccountSuccessAction" type="button" class="primary" onclick="voltarInicioAposExclusaoVendas()">Voltar para o início</button></div>`, 'sheet-backdrop-centered access-validation-backdrop access-success-backdrop sheet-backdrop-static');
  requestAnimationFrame(() => document.getElementById('deletedAccountSuccessAction')?.focus());
}

function voltarInicioAposExclusaoVendas() {
  avisoExclusaoContaPendente = false;
  fecharSheet();
  window.location.replace('/avantavendas?entrar=1');
}

function renderLogin() {
  if (modoLogin === 'cadastro') return renderCadastroConta();
  const emailAtivo = loginTipo === 'email';
  return `<section class="login-screen">${renderMarcaAcesso()}<form novalidate onsubmit="entrarSistema(event)"><div class="access-login-heading"><h1>Gestão de Vendas</h1><p>Entre para registrar suas vendas, acompanhar clientes e resultados.</p></div><div class="login-methods"><button type="button" class="${emailAtivo ? 'active' : ''}" onclick="trocarTipoLogin('email')">${svgIcon('mail')} E-mail</button><button type="button" class="${!emailAtivo ? 'active' : ''}" onclick="trocarTipoLogin('telefone')">${svgIcon('phone')} Telefone</button></div><label>${emailAtivo ? 'E-mail' : 'Telefone'}<div class="login-field">${svgIcon(emailAtivo ? 'mail' : 'phone')}<input id="loginContato" type="${emailAtivo ? 'email' : 'tel'}" inputmode="${emailAtivo ? 'email' : 'tel'}" autocomplete="${emailAtivo ? 'email' : 'tel'}" value="${escapeAttr(loginRascunho.contato)}" placeholder="${emailAtivo ? 'Digite seu e-mail' : 'Digite seu telefone'}"></div></label><label>Senha<div class="login-field password-field">${svgIcon('lock')}<input id="loginSenha" type="password" autocomplete="current-password" value="${escapeAttr(loginRascunho.senha)}" placeholder="Digite sua senha"><button type="button" class="password-toggle" onclick="alternarSenhaLogin()" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><div class="login-options"><label class="remember-option"><input id="loginLembrar" type="checkbox" ${loginRascunho.lembrar ? 'checked' : ''}><span></span>Lembrar-me</label><button type="button" class="forgot-link" onclick="abrirRecuperacaoSenha()">Esqueceu a senha?</button></div><button class="primary login-submit" type="submit">Entrar</button><p class="login-register">Não tem conta? <button type="button" onclick="abrirCadastroConta()">Cadastre-se</button></p></form></section>`;
}

function renderCadastroConta() {
  if (cadastroEtapa === 'sms') return renderValidacaoSmsCadastro();
  const paises = PAISES_DDI.map(([nome, ddi, flag]) => `<option value="${ddi}" ${ddi === cadastroRascunho.ddi ? 'selected' : ''}>${flag} +${ddi}</option>`).join('');
  return `<section class="login-screen">${renderMarcaAcesso()}<form class="login-register-form" novalidate onsubmit="criarConta(event)"><label>Nome completo<div class="login-field">${svgIcon('user')}<input id="cadastroNome" autocomplete="name" autocapitalize="words" value="${escapeAttr(cadastroRascunho.nome)}" placeholder="Nome completo" onblur="normalizarNomeCadastroVendas(this)"></div></label><label>E-mail<div class="login-field">${svgIcon('mail')}<input id="cadastroEmail" type="email" autocomplete="email" value="${escapeAttr(cadastroRascunho.email)}" placeholder="Digite seu e-mail" oninput="this.value=this.value.toLowerCase()"></div></label><label>Celular<div class="phone-register-field"><select id="cadastroDdi" aria-label="País (DDI)">${paises}</select><div class="login-field">${svgIcon('phone')}<input id="cadastroTelefone" type="tel" inputmode="numeric" autocomplete="tel-national" value="${escapeAttr(cadastroRascunho.telefone)}" placeholder="DDD + número"></div></div></label><label>Código da empresa (opcional)<div class="login-field">${svgIcon('folder')}<input id="cadastroCodigo" autocomplete="off" autocapitalize="characters" value="${escapeAttr(cadastroRascunho.codigo)}" placeholder="AVA-XXXXXXXX"></div><small>Use apenas para solicitar acesso a Novidades, Divulgação e produtos publicados pela empresa.</small></label><label>Senha<div class="login-field password-field">${svgIcon('lock')}<input id="cadastroSenha" type="password" autocomplete="new-password" value="${escapeAttr(cadastroRascunho.senha)}" placeholder="Crie sua senha" oninput="atualizarRequisitosSenhaCadastro(this.value)"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('cadastroSenha',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div><small id="requisitosSenhaCadastro" class="password-requirements ${senhaCadastroValida(cadastroRascunho.senha) ? 'valid' : ''}">${senhaCadastroValida(cadastroRascunho.senha) ? '✓ Requisitos de senha atendidos.' : '8+ caracteres, maiúscula, minúscula e número.'}</small></label><label>Confirmar senha<div class="login-field password-field">${svgIcon('lock')}<input id="cadastroConfirmarSenha" type="password" autocomplete="new-password" value="${escapeAttr(cadastroRascunho.confirmarSenha)}" placeholder="Digite a senha novamente"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('cadastroConfirmarSenha',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><button class="primary login-submit" type="submit">Continuar</button><p class="login-register">Já tem conta? <button type="button" onclick="voltarParaLogin()">Entrar</button></p></form></section>`;
}

function senhaCadastroValida(senha) {
  return senha.length >= 8 && /[A-Z]/.test(senha) && /[a-z]/.test(senha) && /\d/.test(senha);
}

function nomeCompletoValido(nome) {
  const conectivos = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
  const partes = String(nome || '').normalize('NFC').trim().split(/\s+/);
  if (partes.some((parte) => (
    !conectivos.has(parte.toLocaleLowerCase('pt-BR')) && (
      !/^\p{L}+(?:['’\-]\p{L}+)*$/u.test(parte) ||
      Array.from(parte).filter((caractere) => /\p{L}/u.test(caractere)).length < 2
    )
  ))) return false;
  return partes.filter((parte) => {
    return parte && !conectivos.has(parte.toLocaleLowerCase('pt-BR'));
  }).length >= 2;
}

function formatarParteNomeCadastro(parte, indice) {
  const conectivos = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
  const minuscula = String(parte || '').toLocaleLowerCase('pt-BR');
  if (indice > 0 && conectivos.has(minuscula)) return minuscula;
  return minuscula.replace(/(^|['’\-])(\p{L})/gu, (_trecho, separador, letra) => (
    `${separador}${letra.toLocaleUpperCase('pt-BR')}`
  ));
}

function formatarNomeCompletoCadastro(nome, preservarEspacamento = false) {
  const texto = String(nome || '').normalize('NFC');
  let indice = 0;
  const formatado = texto.split(/(\s+)/).map((parte) => {
    if (!parte || /^\s+$/.test(parte)) return preservarEspacamento ? parte : ' ';
    const resultado = formatarParteNomeCadastro(parte, indice);
    indice += 1;
    return resultado;
  }).join('');
  return preservarEspacamento ? formatado : formatado.trim().replace(/\s+/g, ' ');
}

function normalizarNomeCadastroVendas(campo, preservarEspacamento = false) {
  if (!campo) return '';
  const inicio = Number.isInteger(campo.selectionStart) ? campo.selectionStart : null;
  const nome = formatarNomeCompletoCadastro(campo.value, preservarEspacamento);
  campo.value = nome;
  cadastroRascunho.nome = nome;
  salvarRascunhoCadastroVendas();
  if (inicio !== null && preservarEspacamento) {
    try { campo.setSelectionRange(inicio, inicio); } catch { /* Campo sem Selection API. */ }
  }
  return nome;
}

function atualizarRequisitosSenhaCadastro(senha) {
  const aviso = document.getElementById('requisitosSenhaCadastro');
  if (!aviso) return;
  const valida = senhaCadastroValida(senha);
  aviso.classList.toggle('valid', valida);
  aviso.textContent = valida ? '✓ Requisitos de senha atendidos.' : '8+ caracteres, maiúscula, minúscula e número.';
}

function renderValidacaoSmsCadastro() {
  const telefone = cadastroPendente?.telefone || '';
  const aguardandoReenvio = segundosReenvioSmsCadastro > 0;
  const textoReenvio = aguardandoReenvio
    ? `Reenviar código em <span id="smsContador">${segundosReenvioSmsCadastro}</span>s`
    : 'Reenviar código';
  return `<section class="login-screen">${renderMarcaAcesso()}<form class="login-register-form sms-confirm-form" novalidate onsubmit="confirmarCadastroSms(event)"><p class="login-card-help">Enviamos um código por SMS para <b>${escapeHtml(telefone)}</b>.</p><label>Código de validação<div class="login-field">${svgIcon('lock')}<input id="cadastroCodigoSms" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="10" value="${escapeAttr(cadastroRascunho.codigoSms)}" placeholder="Digite o código recebido" onclick="limparCodigoSmsAoEditar(this)" autofocus></div></label><button id="confirmarSmsCadastro" class="primary login-submit" type="submit">Validar e criar conta</button><button id="reenviarSmsCadastro" class="forgot-link sms-resend ${aguardandoReenvio ? '' : 'is-ready'}" type="button" onclick="reenviarSmsCadastro()" ${aguardandoReenvio ? 'disabled' : ''}>${textoReenvio}</button><p class="login-register"><button type="button" onclick="voltarDadosCadastro()">Alterar dados</button></p></form></section>`;
}

function trocarTipoLogin(tipo) {
  loginTipo = tipo;
  erroAcessoVendas = '';
  render();
}

function alternarSenhaLogin() {
  alternarSenhaCampoVendas('loginSenha', document.querySelector('.password-toggle'));
}

function alternarSenhaCampoVendas(inputId, botao) {
  const input = document.getElementById(inputId);
  if (!input || !botao) return;
  const mostrar = input.type === 'password';
  input.type = mostrar ? 'text' : 'password';
  botao.innerHTML = svgIcon(mostrar ? 'eye-off' : 'eye');
  botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Exibir senha');
  botao.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
  botao.title = mostrar ? 'Ocultar senha' : 'Exibir senha';
}

function tab(idAba, icon, label) {
  return `<button class="side-link ${state.aba === idAba ? 'active' : ''}" onclick="setAba('${idAba}')">${svgIcon(icon)}${label}${renderContadorNovidades(idAba)}</button>`;
}

const SALA_BOTOES_PADRAO = [
  ['dashboard', '1_Dashboard.png', 'Dashboard'], ['clientes', '4_Clientes.png', 'Clientes'], ['produtos', '2_Produtos.png', 'Produtos'],
  ['vendas', '5_Pedidos.png', 'Pedidos'], ['vender', '6_Pagamentos.png', 'Pagamentos'], ['agenda', '3_Agenda.png', 'Agenda'],
  ['novidades', '8_Novidades.png', 'Novidades'], ['divulgacao', '7_Divulgacao.png', 'Divulgação'], ['informacoes', '9_Relatorios.svg', 'Relatórios'],
];

const RECURSOS_SALA_BOTOES = [
  ...SALA_BOTOES_PADRAO.map(([, arquivo]) => `/avantavendas/recursos/assets/menu/${arquivo}`),
  '/avantavendas/recursos/assets/menu/13_Configurações.png',
  '/avantavendas/recursos/assets/menu/14_Sair.png',
  '/avantavendas/recursos/assets/logo-avantavendas-positivo-20261110.png',
  '/avantavendas/recursos/assets/logo-avantavendas-negativo-20261110.png',
];

function carregarImagemEssencial(url) {
  return new Promise((resolver) => {
    const imagem = imagensSalaBotoesPrecarregadas.get(url) || new Image();
    imagensSalaBotoesPrecarregadas.set(url, imagem);
    let finalizado = false;
    const concluir = () => {
      if (finalizado) return;
      finalizado = true;
      resolver();
    };
    const decodificar = () => {
      if (typeof imagem.decode !== 'function') { concluir(); return; }
      imagem.decode().catch(() => undefined).finally(concluir);
    };
    imagem.onload = decodificar;
    imagem.onerror = concluir;
    imagem.decoding = 'async';
    imagem.src = url;
    window.setTimeout(concluir, 7000);
  });
}

function prepararRecursosSalaBotoes() {
  if (!recursosSalaBotoesPromise) {
    let concluidos = 0;
    atualizarProgressoPreparacao('resources', 0, RECURSOS_SALA_BOTOES.length, 'Preparando imagens do menu');
    recursosSalaBotoesPromise = Promise.all(RECURSOS_SALA_BOTOES.map((url) => carregarImagemEssencial(url).then(() => {
      concluidos += 1;
      atualizarProgressoPreparacao('resources', concluidos, RECURSOS_SALA_BOTOES.length, 'Preparando imagens do menu');
    }))).then(() => undefined);
  }
  return recursosSalaBotoesPromise;
}

function aguardarImagemSalaNoDom(imagem) {
  return new Promise((resolver) => {
    let finalizado = false;
    const concluir = () => {
      if (finalizado) return;
      finalizado = true;
      imagem.removeEventListener('load', carregar);
      imagem.removeEventListener('error', falhar);
      resolver();
    };
    const decodificar = () => {
      if (typeof imagem.decode !== 'function') { concluir(); return; }
      imagem.decode().catch(() => undefined).finally(concluir);
    };
    const carregar = () => decodificar();
    const falhar = () => concluir();
    if (imagem.complete) decodificar();
    else {
      imagem.addEventListener('load', carregar, { once: true });
      imagem.addEventListener('error', falhar, { once: true });
    }
    window.setTimeout(concluir, 7000);
  });
}

function prepararExibicaoSalaBotoesNoDom() {
  const sala = app.querySelector('.mobile-menu');
  if (!sala) return;
  const revisao = ++revisaoPreloaderSalaBotoes;
  sala.classList.add('is-loading-images');
  sala.classList.remove('images-ready');
  sala.setAttribute('aria-busy', 'true');
  const imagens = [...sala.querySelectorAll('.mobile-menu-card img, .mobile-menu-wide img')];
  Promise.all(imagens.map(aguardarImagemSalaNoDom)).then(() => {
    requestAnimationFrame(() => {
      if (revisao !== revisaoPreloaderSalaBotoes || !sala.isConnected) return;
      sala.classList.remove('is-loading-images');
      sala.classList.add('images-ready');
      sala.setAttribute('aria-busy', 'false');
    });
  });
}

function itensSalaBotoesOrdenados() {
  const ids = new Set(SALA_BOTOES_PADRAO.map(([idAba]) => idAba));
  const ordemSalva = Array.isArray(state.ordemSalaBotoes) ? state.ordemSalaBotoes.filter((idAba) => ids.has(idAba)) : [];
  const ordem = [...new Set([...ordemSalva, ...SALA_BOTOES_PADRAO.map(([idAba]) => idAba)])];
  return ordem
    .map((idAba) => SALA_BOTOES_PADRAO.find(([id]) => id === idAba))
    .filter(Boolean);
}

function iconeOrganizarSala(concluir = false) {
  return concluir
    ? '<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>'
    : '<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.2-1 9.7-9.7a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z"/><path d="m13.5 7.5 3 3"/></svg>';
}

function atualizarOrganizacaoSalaNoDom() {
  const wrap = app.querySelector('.mobile-menu-grid-wrap');
  const botaoOrganizar = app.querySelector('.mobile-menu-organize');
  const instrucaoOrganizar = app.querySelector('.mobile-menu-organize-instruction');
  if (!wrap || !botaoOrganizar) return false;
  const organizando = Boolean(state.organizandoSalaBotoes);
  wrap.classList.toggle('is-organizing', organizando);
  if (instrucaoOrganizar) instrucaoOrganizar.hidden = !organizando;
  botaoOrganizar.innerHTML = iconeOrganizarSala(organizando);
  botaoOrganizar.setAttribute('aria-label', organizando ? 'Concluir organização da sala' : 'Organizar sala de botões');
  botaoOrganizar.setAttribute('title', organizando ? 'Concluir' : 'Organizar sala');
  if (!organizando) cancelarArrasteSalaBotoes(true);
  app.querySelectorAll('[data-sala-botao]').forEach((card) => {
    const idAba = card.dataset.salaBotao;
    card.classList.toggle('is-organizable', organizando);
    card.classList.remove('is-dragging', 'is-drop-target', 'button-pressed');
    card.removeAttribute('onclick');
    card.onpointerdown = organizando ? (event) => iniciarArrasteSalaBotoes(event, idAba) : null;
    card.onpointermove = organizando ? moverArrasteSalaBotoes : null;
    card.onpointerup = organizando ? finalizarArrasteSalaBotoes : null;
    card.onpointercancel = organizando ? finalizarArrasteSalaBotoes : null;
    card.onkeydown = organizando ? (event) => moverSalaBotoesTeclado(event, idAba) : null;
    if (organizando) {
      card.setAttribute('aria-roledescription', 'item reordenável');
      card.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown');
    } else {
      card.removeAttribute('aria-roledescription');
      card.removeAttribute('aria-keyshortcuts');
    }
    if (!organizando) card.onclick = () => setAba(idAba);
  });
  assinaturaSalaRenderizada = assinaturaVisualSalaBotoes();
  return true;
}

function alternarOrganizacaoSalaBotoes() {
  cancelarArrasteSalaBotoes(true);
  state.organizandoSalaBotoes = !state.organizandoSalaBotoes;
  salvarEstado();
  if (!atualizarOrganizacaoSalaNoDom()) render();
}

function ordemMovidaSalaBotoes(ordem, origemIndice, destinoIndice) {
  const proxima = [...ordem];
  if (origemIndice < 0 || destinoIndice < 0 || origemIndice === destinoIndice) return proxima;
  const [movido] = proxima.splice(origemIndice, 1);
  proxima.splice(destinoIndice, 0, movido);
  return proxima;
}

function reduzirMovimentoSalaBotoes() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

function transformarCardSalaBotoes(card, x, y, animar = true) {
  card.style.setProperty('transition', animar && !reduzirMovimentoSalaBotoes() ? 'transform 170ms cubic-bezier(.2,.8,.2,1)' : 'none', 'important');
  card.style.setProperty('transform', `translate3d(${x}px,${y}px,0)`, 'important');
}

function limparTransformacaoCardSalaBotoes(card) {
  card.style.removeProperty('transition');
  card.style.removeProperty('transform');
}

function criarFlutuanteSalaBotoes(card, retangulo) {
  const flutuante = document.createElement('div');
  flutuante.className = `sala-kanban-overlay${card.classList.contains('image-failed') ? ' image-failed' : ''}`;
  flutuante.setAttribute('aria-hidden', 'true');
  flutuante.style.width = `${retangulo.width}px`;
  flutuante.style.height = `${retangulo.height}px`;
  flutuante.innerHTML = card.innerHTML;
  document.body.appendChild(flutuante);
  return flutuante;
}

function posicionarFlutuanteSalaBotoes(arraste, esquerda, topo, escala = 1.035) {
  arraste.flutuante.style.transform = `translate3d(${esquerda}px,${topo}px,0) scale(${escala})`;
  arraste.flutuanteEsquerda = esquerda;
  arraste.flutuanteTopo = topo;
}

function ordemVisualSalaBotoes(arraste, destinoIndice = arraste.destinoIndice) {
  return ordemMovidaSalaBotoes(arraste.ordemInicial, arraste.origemIndice, destinoIndice);
}

function aplicarDeslocamentoSalaBotoes(arraste) {
  const ordemVisual = ordemVisualSalaBotoes(arraste);
  ordemVisual.forEach((idAba, indiceVisual) => {
    const card = arraste.cards.get(idAba);
    if (!card || idAba === arraste.idAba) return;
    const indiceOriginal = arraste.ordemInicial.indexOf(idAba);
    const origem = arraste.posicoes[indiceOriginal];
    const destino = arraste.posicoes[indiceVisual];
    transformarCardSalaBotoes(card, destino.left - origem.left, destino.top - origem.top);
  });
}

function indiceMaisProximoSalaBotoes(arraste, centroX, centroY) {
  let indice = arraste.destinoIndice;
  let menorDistancia = Number.POSITIVE_INFINITY;
  arraste.posicoes.forEach((retangulo, atual) => {
    const distancia = Math.hypot(centroX - (retangulo.left + retangulo.width / 2), centroY - (retangulo.top + retangulo.height / 2));
    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      indice = atual;
    }
  });
  if (indice === arraste.destinoIndice) return indice;
  const atual = arraste.posicoes[arraste.destinoIndice];
  const distanciaAtual = Math.hypot(centroX - (atual.left + atual.width / 2), centroY - (atual.top + atual.height / 2));
  const tolerancia = Math.min(atual.width, atual.height) * .07;
  return menorDistancia + tolerancia < distanciaAtual ? indice : arraste.destinoIndice;
}

function concluirVisualArrasteSalaBotoes(arraste, ordemFinal = null) {
  window.clearTimeout(arraste.tempoConclusao);
  if (ordemFinal?.length && arraste.grid?.isConnected) {
    ordemFinal.forEach((idAba) => {
      const card = arraste.cards.get(idAba);
      if (card) arraste.grid.appendChild(card);
    });
  }
  arraste.cards.forEach((card) => {
    limparTransformacaoCardSalaBotoes(card);
    card.classList.remove('is-dragging', 'is-drop-target');
  });
  arraste.flutuante?.remove();
  document.body.classList.remove('sala-kanban-arrastando');
  if (arrasteSalaBotoes === arraste) arrasteSalaBotoes = null;
  assinaturaSalaRenderizada = assinaturaVisualSalaBotoes();
  requestAnimationFrame(() => arraste.cards.get(arraste.idAba)?.focus?.({ preventScroll: true }));
}

function cancelarArrasteSalaBotoes(imediato = false) {
  const arraste = arrasteSalaBotoes;
  if (!arraste) return;
  window.clearTimeout(arraste.tempoConclusao);
  if (!imediato && arraste.flutuante && arraste.posicoes[arraste.origemIndice]) {
    const origem = arraste.posicoes[arraste.origemIndice];
    arraste.flutuante.style.transition = reduzirMovimentoSalaBotoes() ? 'none' : 'transform 170ms cubic-bezier(.2,.8,.2,1)';
    posicionarFlutuanteSalaBotoes(arraste, origem.left, origem.top, 1);
    arraste.tempoConclusao = window.setTimeout(() => concluirVisualArrasteSalaBotoes(arraste), reduzirMovimentoSalaBotoes() ? 0 : 175);
    return;
  }
  concluirVisualArrasteSalaBotoes(arraste, arraste.ordemFinal);
}

function iniciarArrasteSalaBotoes(event, idAba) {
  if (!state.organizandoSalaBotoes || arrasteSalaBotoes || (Number.isFinite(event.button) && event.button !== 0)) return;
  event.preventDefault();
  const card = event.currentTarget;
  const grid = card?.closest('.mobile-menu-grid');
  if (!card || !grid) return;
  const cardsLista = [...grid.querySelectorAll(':scope > [data-sala-botao]')];
  const ordemInicial = cardsLista.map((item) => item.dataset.salaBotao || '');
  const origemIndice = ordemInicial.indexOf(idAba);
  if (origemIndice < 0) return;
  const posicoes = cardsLista.map((item) => item.getBoundingClientRect());
  const retangulo = posicoes[origemIndice];
  const cards = new Map(cardsLista.map((item) => [item.dataset.salaBotao || '', item]));
  const flutuante = criarFlutuanteSalaBotoes(card, retangulo);
  arrasteSalaBotoes = {
    idAba,
    pointerId: event.pointerId,
    card,
    grid,
    cards,
    ordemInicial,
    origemIndice,
    destinoIndice: origemIndice,
    posicoes,
    largura: retangulo.width,
    altura: retangulo.height,
    deslocamentoX: event.clientX - retangulo.left,
    deslocamentoY: event.clientY - retangulo.top,
    flutuante,
    flutuanteEsquerda: retangulo.left,
    flutuanteTopo: retangulo.top,
    encerrando: false,
    ordemFinal: null,
    tempoConclusao: 0,
  };
  posicionarFlutuanteSalaBotoes(arrasteSalaBotoes, retangulo.left, retangulo.top);
  document.body.classList.add('sala-kanban-arrastando');
  card.setPointerCapture?.(event.pointerId);
  card.classList.add('is-dragging');
  try { navigator.vibrate?.(12); } catch { /* vibração indisponível */ }
}

function moverArrasteSalaBotoes(event) {
  const arraste = arrasteSalaBotoes;
  if (!arraste || arraste.encerrando || event.pointerId !== arraste.pointerId) return;
  event.preventDefault();
  const esquerda = event.clientX - arraste.deslocamentoX;
  const topo = event.clientY - arraste.deslocamentoY;
  posicionarFlutuanteSalaBotoes(arraste, esquerda, topo);
  const centroX = esquerda + arraste.largura / 2;
  const centroY = topo + arraste.altura / 2;
  const destinoIndice = indiceMaisProximoSalaBotoes(arraste, centroX, centroY);
  if (destinoIndice === arraste.destinoIndice) return;
  arraste.destinoIndice = destinoIndice;
  aplicarDeslocamentoSalaBotoes(arraste);
}

function finalizarArrasteSalaBotoes(event) {
  const arraste = arrasteSalaBotoes;
  if (!arraste || arraste.encerrando || event.pointerId !== arraste.pointerId) return;
  event.preventDefault();
  arraste.encerrando = true;
  if (arraste.card?.hasPointerCapture?.(event.pointerId)) arraste.card.releasePointerCapture(event.pointerId);
  if (event.type === 'pointercancel') {
    cancelarArrasteSalaBotoes();
    return;
  }
  const ordemFinal = ordemVisualSalaBotoes(arraste);
  arraste.ordemFinal = ordemFinal;
  if (arraste.origemIndice !== arraste.destinoIndice) {
    state.ordemSalaBotoes = ordemFinal;
    salvarEstado();
  }
  const destino = arraste.posicoes[arraste.destinoIndice];
  arraste.flutuante.style.transition = reduzirMovimentoSalaBotoes() ? 'none' : 'transform 170ms cubic-bezier(.2,.8,.2,1)';
  posicionarFlutuanteSalaBotoes(arraste, destino.left, destino.top, 1);
  arraste.tempoConclusao = window.setTimeout(
    () => concluirVisualArrasteSalaBotoes(arraste, ordemFinal),
    reduzirMovimentoSalaBotoes() ? 0 : 175,
  );
}

function moverSalaBotoesTeclado(event, idAba) {
  if (!state.organizandoSalaBotoes || arrasteSalaBotoes) return;
  const deslocamento = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' ? -3 : event.key === 'ArrowDown' ? 3 : 0;
  if (!deslocamento) return;
  const ordem = itensSalaBotoesOrdenados().map(([id]) => id);
  const origemIndice = ordem.indexOf(idAba);
  const destinoIndice = Math.max(0, Math.min(ordem.length - 1, origemIndice + deslocamento));
  if (origemIndice < 0 || origemIndice === destinoIndice) return;
  event.preventDefault();
  const grid = event.currentTarget?.closest('.mobile-menu-grid');
  if (!grid) return;
  const posicoesAnteriores = new Map([...grid.querySelectorAll(':scope > [data-sala-botao]')].map((card) => [card.dataset.salaBotao || '', card.getBoundingClientRect()]));
  const ordemFinal = ordemMovidaSalaBotoes(ordem, origemIndice, destinoIndice);
  ordemFinal.forEach((id) => {
    const card = grid.querySelector(`[data-sala-botao="${id}"]`);
    if (card) grid.appendChild(card);
  });
  [...grid.querySelectorAll(':scope > [data-sala-botao]')].forEach((card) => {
    const anterior = posicoesAnteriores.get(card.dataset.salaBotao || '');
    const atual = card.getBoundingClientRect();
    if (!anterior) return;
    transformarCardSalaBotoes(card, anterior.left - atual.left, anterior.top - atual.top, false);
    requestAnimationFrame(() => requestAnimationFrame(() => transformarCardSalaBotoes(card, 0, 0)));
    window.setTimeout(() => limparTransformacaoCardSalaBotoes(card), reduzirMovimentoSalaBotoes() ? 0 : 180);
  });
  state.ordemSalaBotoes = ordemFinal;
  salvarEstado();
  assinaturaSalaRenderizada = assinaturaVisualSalaBotoes();
  const cardMovido = grid.querySelector(`[data-sala-botao="${idAba}"]`);
  requestAnimationFrame(() => cardMovido?.focus?.({ preventScroll: true }));
}

function renderMenuMobile() {
  const itens = itensSalaBotoesOrdenados();
  const organizando = state.organizandoSalaBotoes;
  const aniversariantesHoje = aniversariosHojeVendas();
  const agendamentosHoje = agendamentosHojeVendas();
  const pendenciasVoz = solicitacoesVozPendentes();
  const vozIndisponivel = estaSemRedeVendas();
  const trocandoConta = Boolean(trocaContaVendasEmCurso);
  const atalhosInertes = trocandoConta ? 'inert' : '';
  const controleOrganizar = trocandoConta ? ''
    : `<button type="button" class="mobile-menu-organize" onclick="alternarOrganizacaoSalaBotoes()" aria-label="${organizando ? 'Concluir organização da sala' : 'Organizar sala'}" title="${organizando ? 'Concluir' : 'Organizar sala'}">${iconeOrganizarSala(organizando)}</button>`;
  return `<section class="mobile-menu is-loading-images" ${trocaContaVendasEmCurso?.fase === 'carregando' ? 'inert' : ''} aria-label="Menu principal" aria-busy="true">
    <header class="mobile-menu-header${agendamentosHoje.length ? ' has-agenda-alert' : ''}"><div class="mobile-menu-brand">${logoVendas()}</div><div class="system-header-actions">${acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje)}</div></header>
    ${pendenciasVoz.length ? `<button type="button" ${atalhosInertes} class="mobile-voice-pending-notice" onclick="abrirPendenciasSolicitacaoVoz()" aria-label="${pendenciasVoz.length} solicitação${pendenciasVoz.length === 1 ? '' : 'ões'} por voz pendente${pendenciasVoz.length === 1 ? '' : 's'}">
      <span class="mobile-voice-pending-icon">${svgIconEstavel('mic')}</span><span><b>${pendenciasVoz.length} solicitação${pendenciasVoz.length === 1 ? '' : 'ões'} pendente${pendenciasVoz.length === 1 ? '' : 's'}</b><small>Toque para concluir ou cancelar</small></span><i aria-hidden="true">${pendenciasVoz.length}</i>
    </button>` : ''}
    <div class="mobile-menu-grid-wrap${organizando ? ' is-organizing' : ''}"><div class="mobile-menu-organize-row"><span class="mobile-menu-organize-instruction" aria-live="polite" ${organizando ? '' : 'hidden'}>Segure e arraste. As setas também movem.</span>${controleOrganizar}</div><div class="mobile-menu-grid" ${atalhosInertes}>${itens.map(([idAba, arquivo, label]) => `<button type="button" data-sala-botao="${idAba}" class="mobile-menu-card${organizando ? ' is-organizable' : ''}" ${organizando ? `aria-roledescription="item reordenável" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" onpointerdown="iniciarArrasteSalaBotoes(event,'${idAba}')" onpointermove="moverArrasteSalaBotoes(event)" onpointerup="finalizarArrasteSalaBotoes(event)" onpointercancel="finalizarArrasteSalaBotoes(event)" onkeydown="moverSalaBotoesTeclado(event,'${idAba}')"` : `onclick="setAba('${idAba}')"`}><img src="./assets/menu/${arquivo}" alt="${label}" decoding="sync" fetchpriority="high" onerror="this.closest('.mobile-menu-card')?.classList.add('image-failed')" /><span class="mobile-menu-card-fallback" aria-hidden="true">${escapeHtml(label)}</span>${renderContadorNovidades(idAba)}</button>`).join('')}</div></div>
    <div class="mobile-menu-assistance${state.solicitacaoVozAtiva ? ' has-voice-command' : ''}" ${atalhosInertes}>
      <button type="button" class="mobile-ava-card" onclick="abrirChatIAVendas()">
        <span class="mobile-ava-logo" role="img" aria-label="Ava"></span>
        <span>Pergunte para a Ava...</span>
        <i aria-hidden="true">↑</i>
      </button>
      <div class="mobile-menu-atalhos-ava" role="group" aria-label="Sugestões e divulgação">
        <button type="button" class="mobile-atalho-sugestoes" onclick="abrirSugestoesVendas(this)" aria-label="Enviar sugestão" aria-haspopup="dialog" title="Enviar sugestão">
          <span aria-hidden="true">?</span>
        </button>
        <button type="button" class="mobile-atalho-divulgacao" onclick="abrirDivulgacaoRapida(this)" aria-haspopup="dialog">
          <span class="mobile-atalho-divulgacao-face"><span class="mobile-atalho-divulgacao-icone">${svgIconEstavel('paper-plane')}</span>Divulgação rápida</span>
        </button>
      </div>
      ${state.solicitacaoVozAtiva ? `<div class="mobile-voice-command-slot${vozIndisponivel ? ' is-offline' : ''}" id="voiceCommandSalaMount">
        <div class="mobile-voice-command-body">
          <button type="button" class="mobile-voice-command-trigger" onclick="abrirSolicitacaoVozVendas(this)" aria-label="${vozIndisponivel ? 'Solicitação por voz indisponível sem internet' : 'Iniciar solicitação por voz'}" ${vozIndisponivel ? 'disabled aria-describedby="voiceCommandOfflineHint"' : ''}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.4a3.9 3.9 0 0 0 3.9-3.9V6.4a3.9 3.9 0 1 0-7.8 0v5.1a3.9 3.9 0 0 0 3.9 3.9Z"/><path d="M5.7 10.9v.7a6.3 6.3 0 0 0 12.6 0v-.7M12 17.9V21M9.2 21h5.6"/></svg>
          </button>
          <span class="mobile-voice-command-label">Solicitação por Voz${vozIndisponivel ? '<small id="voiceCommandOfflineHint">Indisponível sem internet</small>' : ''}</span>
        </div>
        <button type="button" class="mobile-voice-command-help" onclick="alternarAjudaSolicitacaoVozVendas(this)" aria-label="Como usar a Solicitação por Voz" aria-expanded="false" aria-controls="voiceCommandHelp" ${vozIndisponivel ? 'disabled' : ''}>
          <span class="mobile-voice-command-help-symbol" aria-hidden="true"><i>i</i></span>
        </button>
        <aside class="mobile-voice-command-help-popover" id="voiceCommandHelp" role="status" hidden>
          <b>Solicitação por Voz</b><p>Ao clicar no botão de gravar, você pode fazer solicitações como lançar um pagamento, lançar um pedido ou lançar um agendamento. Basta descrever todas as informações necessárias para esse lançamento.</p>
        </aside>
      </div>` : ''}
    </div>
    <div class="mobile-menu-bottom" ${atalhosInertes}><button class="mobile-menu-wide" onclick="setAba('configuracoes')"><img src="./assets/menu/13_Configurações.png" alt="Configurações" decoding="sync" fetchpriority="high" /></button><button class="mobile-menu-wide" onclick="sairMenuMobile()"><img src="./assets/menu/14_Sair.png" alt="Sair" decoding="sync" fetchpriority="high" /></button></div>
  </section>`;
}

let carregamentoSolicitacaoVozVendas = null;
let limparFechamentoAjudaSolicitacaoVoz = null;

function atualizarDisponibilidadeSolicitacaoVozVendas() {
  const indisponivel = estaSemRedeVendas();
  if (indisponivel) window.AvantaVoiceActions?.close?.();
  // Atualiza imediatamente o acionador já montado. Além de evitar uma janela
  // visual até a próxima renderização, isso acompanha a perda de rede dentro
  // do PWA mesmo quando o navegador posterga o redesenho da Sala.
  const slot = document.getElementById('voiceCommandSalaMount');
  if (slot) {
    slot.classList.toggle('is-offline', indisponivel);
    const gravar = slot.querySelector('.mobile-voice-command-trigger');
    const ajuda = slot.querySelector('.mobile-voice-command-help');
    if (gravar instanceof HTMLButtonElement) {
      gravar.disabled = indisponivel;
      gravar.setAttribute('aria-label', indisponivel ? 'Solicitação por voz indisponível sem internet' : 'Iniciar solicitação por voz');
      if (indisponivel) gravar.setAttribute('aria-describedby', 'voiceCommandOfflineHint');
      else gravar.removeAttribute('aria-describedby');
    }
    if (ajuda instanceof HTMLButtonElement) ajuda.disabled = indisponivel;
  }
  if (state.menuAberto) render();
}

function fecharAjudaSolicitacaoVozVendas(acionador, ajuda) {
  if (!ajuda || ajuda.hasAttribute('hidden')) return;
  ajuda.setAttribute('hidden', '');
  acionador?.setAttribute('aria-expanded', 'false');
  acionador?.setAttribute('aria-label', 'Como usar a Solicitação por Voz');
  limparFechamentoAjudaSolicitacaoVoz?.();
  limparFechamentoAjudaSolicitacaoVoz = null;
}

function alternarAjudaSolicitacaoVozVendas(acionador) {
  const sala = acionador?.closest?.('.mobile-voice-command-slot');
  const ajuda = sala?.querySelector?.('.mobile-voice-command-help-popover');
  if (!ajuda) return;
  if (!ajuda.hasAttribute('hidden')) {
    fecharAjudaSolicitacaoVozVendas(acionador, ajuda);
    return;
  }

  limparFechamentoAjudaSolicitacaoVoz?.();
  ajuda.removeAttribute('hidden');
  acionador.setAttribute('aria-expanded', 'true');
  acionador.setAttribute('aria-label', 'Fechar ajuda da Solicitação por Voz');

  const fecharAoTocarFora = (evento) => {
    const alvo = evento.target;
    if (ajuda.contains(alvo) || acionador.contains(alvo)) return;
    fecharAjudaSolicitacaoVozVendas(acionador, ajuda);
  };
  const fecharAoEscapar = (evento) => {
    if (evento.key !== 'Escape') return;
    fecharAjudaSolicitacaoVozVendas(acionador, ajuda);
    acionador.focus({ preventScroll: true });
  };

  document.addEventListener('pointerdown', fecharAoTocarFora, true);
  document.addEventListener('keydown', fecharAoEscapar);
  limparFechamentoAjudaSolicitacaoVoz = () => {
    document.removeEventListener('pointerdown', fecharAoTocarFora, true);
    document.removeEventListener('keydown', fecharAoEscapar);
  };
}

function chaveSolicitacoesVozPendentes() {
  const contaId = state.contaVendasAtiva?.id || window.VendasDb?.contaAtivaId?.() || '';
  return contaId ? `${SOLICITACOES_VOZ_PENDENTES_PREFIX}:${contaId}` : '';
}

function solicitacoesVozPendentes() {
  const chave = chaveSolicitacoesVozPendentes();
  if (!chave) return [];
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) || 'null');
    const itens = Array.isArray(salvo?.pendencias)
      ? salvo.pendencias
      : salvo?.current ? [{ id: 'legado', current: salvo.current, savedAt: salvo.savedAt || new Date().toISOString() }] : [];
    return itens.filter((item) => item?.id && ['clarification', 'confirmation'].includes(item?.current?.kind));
  } catch { return []; }
}

function salvarSolicitacoesVozPendentes(itens) {
  const chave = chaveSolicitacoesVozPendentes();
  if (!chave) return;
  try {
    if (itens.length) localStorage.setItem(chave, JSON.stringify({ pendencias: itens }));
    else localStorage.removeItem(chave);
  } catch { /* armazenamento indisponível */ }
}

function resumoSolicitacaoVozPendente(item) {
  const atual = item?.current || {};
  return atual.kind === 'confirmation'
    ? String(atual.title || 'Lançamento aguardando confirmação')
    : String(atual.question || 'Solicitação aguardando informações');
}

function dataSolicitacaoVozPendente(item) {
  const data = new Date(String(item?.updatedAt || item?.savedAt || ''));
  return Number.isNaN(data.getTime()) ? '' : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(data);
}

function atualizarPendenciasSolicitacaoVoz() {
  if (state.menuAberto) render();
}

function abrirPendenciasSolicitacaoVoz() {
  const pendencias = solicitacoesVozPendentes();
  if (!pendencias.length) { atualizarPendenciasSolicitacaoVoz(); return; }
  const itens = pendencias.map((item) => `<article class="voice-pending-item"><div><b>${escapeHtml(resumoSolicitacaoVozPendente(item))}</b><small>${escapeHtml(dataSolicitacaoVozPendente(item))}</small></div><div class="voice-pending-actions"><button type="button" class="secondary" onclick="cancelarSolicitacaoVozPendente('${escapeAttr(item.id)}')">Cancelar</button><button type="button" class="primary" onclick="retomarSolicitacaoVozPendente('${escapeAttr(item.id)}')">Concluir</button></div></article>`).join('');
  sheet(`<div class="sheet-header"><div><h2>Solicitações salvas</h2></div><button class="close" onclick="fecharSheet()">×</button></div><div class="voice-pending-list">${itens}</div>`, 'sheet-backdrop-centered voice-pending-backdrop');
}

function rotuloPendenciaSincronizacaoVendas(pendencia) {
  const novoPedido = Boolean(pendencia?.payload?.novo);
  const rotulos = {
    cliente_salvar: 'Cadastro de cliente',
    cliente_excluir: 'Exclusão de cliente',
    pedido_salvar: novoPedido ? 'Novo pedido' : 'Pedido atualizado',
    pedido_excluir: 'Exclusão de pedido',
    pagamento_salvar: 'Novo recebimento',
    pagamento_atualizar: 'Recebimento atualizado',
    pagamento_excluir: 'Exclusão de recebimento',
  };
  return rotulos[pendencia?.tipo] || 'Alteração operacional';
}

function dataPendenciaSincronizacaoVendas(pendencia) {
  const data = new Date(Number(pendencia?.atualizadoEm || 0));
  return Number.isNaN(data.getTime())
    ? ''
    : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(data);
}

async function abrirPendenciasSincronizacaoVendas() {
  const pendencias = await listarPendenciasVendas();
  quantidadePendenciasSincronizacaoVendas = pendencias.length;
  atualizarAcoesCabecalhoSistemaVendas();
  if (!pendencias.length) {
    toast('Não há alterações aguardando sincronização.');
    return;
  }
  const semRede = estaSemRedeVendas();
  const situacao = semRede ? 'aguardando conexão' : 'aguardando sincronização';
  const itens = pendencias
    .sort((primeira, segunda) => Number(primeira.atualizadoEm || 0) - Number(segunda.atualizadoEm || 0))
    .map((pendencia) => `<article class="sync-pending-item"><span>${svgIconEstavel('database')}</span><div><b>${escapeHtml(rotuloPendenciaSincronizacaoVendas(pendencia))}</b><small>${escapeHtml(dataPendenciaSincronizacaoVendas(pendencia))} · ${situacao}</small></div></article>`)
    .join('');
  const quantidade = pendencias.length;
  const resumo = `${quantidade} alteraç${quantidade === 1 ? 'ão' : 'ões'} ${situacao}.`;
  sheet(`<div class="sheet-header"><div><h2>Sincronização pendente</h2><p class="muted">${resumo}</p></div><button class="close" onclick="fecharSheet()" aria-label="Fechar">×</button></div><div class="sync-pending-list">${itens}</div>`, 'sheet-backdrop-centered sync-pending-backdrop');
}

function cancelarSolicitacaoVozPendente(id) {
  const restantes = solicitacoesVozPendentes().filter((item) => item.id !== id);
  salvarSolicitacoesVozPendentes(restantes);
  fecharSheet();
  atualizarPendenciasSolicitacaoVoz();
  if (restantes.length) window.setTimeout(abrirPendenciasSolicitacaoVoz, 0);
}

function carregarModuloSolicitacaoVozVendas() {
  if (window.AvantaVoiceActions?.open) return Promise.resolve(window.AvantaVoiceActions);
  if (carregamentoSolicitacaoVozVendas) return carregamentoSolicitacaoVozVendas;
  carregamentoSolicitacaoVozVendas = new Promise((resolver, rejeitar) => {
    const script = document.createElement('script');
    const versao = encodeURIComponent(window.__VENDAS_MOBILE_VERSION__ || Date.now());
    script.src = `/avantavendas/recursos/avanta-voice-actions.js?v=${versao}`;
    script.async = true;
    script.onload = () => window.AvantaVoiceActions?.open
      ? resolver(window.AvantaVoiceActions)
      : rejeitar(new Error('O módulo de voz não iniciou corretamente.'));
    script.onerror = () => rejeitar(new Error('Não foi possível carregar a solicitação por voz.'));
    document.body.appendChild(script);
  }).catch((error) => {
    carregamentoSolicitacaoVozVendas = null;
    throw error;
  });
  return carregamentoSolicitacaoVozVendas;
}

async function requisitarSolicitacaoVozVendas(operacao, payload = {}) {
  const contaId = state.contaVendasAtiva?.id || window.VendasDb?.contaAtivaId?.() || '';
  const token = await window.VendasDb?.getAccessToken?.();
  if (!contaId || !token) throw new Error('Sua sessão do Avanta Vendas expirou. Entre novamente.');
  const endpoint = `/api/vendas/solicitacao-voz/${operacao === 'transcribe' ? 'transcrever' : operacao === 'process' ? 'processar' : operacao === 'execute' ? 'executar' : operacao === 'catalog' ? 'catalogo' : 'log'}`;
  const destino = operacao === 'checkExecution' ? '/api/vendas/solicitacao-voz/conferir' : endpoint;
  const controller = new AbortController();
  const signalExterno = payload?.signal;
  const abortarPorCancelamento = () => controller.abort();
  if (signalExterno?.aborted) abortarPorCancelamento();
  else signalExterno?.addEventListener?.('abort', abortarPorCancelamento, { once: true });
  const timeout = window.setTimeout(() => controller.abort(), 50000);
  const startedAt = window.performance?.now?.() || Date.now();
  try {
    let init;
    if (operacao === 'transcribe') {
      const audio = payload.audio;
      if (!(audio instanceof Blob) || !audio.size) throw new Error('Não identificamos áudio. Tente novamente.');
      const form = new FormData();
      form.append('accountId', contaId);
      form.append('audio', audio, `solicitacao-voz.${payload.extension === 'mp4' ? 'mp4' : 'webm'}`);
      init = { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'X-Avanta-Vendas-Account': contaId }, body: form, signal: controller.signal };
    } else {
      init = {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(Object.entries(payload || {}).filter(([chave]) => chave !== 'signal')), accountId: contaId }),
        signal: controller.signal,
      };
    }
    const resposta = await fetch(destino, init);
    const resultado = await resposta.json().catch(() => ({ message: 'O servidor retornou uma resposta inválida.' }));
    if (!resposta.ok) throw Object.assign(new Error(resultado?.message || 'Não foi possível concluir a solicitação.'), { status: resposta.status });
    if (operacao === 'execute' && !resultado?.evidence && resultado?.status !== 'not_found') throw new Error('O servidor não confirmou a operação.');
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      const elapsedMs = Math.round((window.performance?.now?.() || Date.now()) - startedAt);
      console.info('[solicitacao-voz:tempo]', {
        operacao,
        totalMs: elapsedMs,
        servidor: resposta.headers.get('server-timing') || 'indisponível',
        audioBytes: operacao === 'transcribe' && payload.audio instanceof Blob ? payload.audio.size : undefined,
      });
    }
    return resultado;
  } catch (error) {
    if (error?.name === 'AbortError' && signalExterno?.aborted) throw error;
    if (error?.name === 'AbortError') throw new Error('A solicitação demorou mais que o esperado. Tente novamente.');
    if (erroTemporarioPersistencia(error)) {
      modoOfflineVendas = true;
      atualizarDisponibilidadeSolicitacaoVozVendas();
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
    signalExterno?.removeEventListener?.('abort', abortarPorCancelamento);
  }
}

function abrirLancamentoPreenchidoPorVoz(acao) {
  if (!['register_payment', 'create_order', 'create_consignment'].includes(acao?.intent)) return false;
  if (acao.accountId !== contaVendasDoContextoAtual() || trocaContaVendasEmCurso) {
    throw new Error('O perfil mudou. Inicie uma nova solicitação na conta ativa.');
  }
  if (!state.clientes.some(cliente => cliente.id === acao.customerId && cliente.ativo !== false)) {
    throw new Error('O cliente não está disponível neste perfil. Atualize a lista antes de continuar.');
  }
  if (acao.intent === 'register_payment') {
    abrirPagamentoClienteComSelecao(acao.customerId, false, acao);
    return true;
  }
  const itens = acao.items.map(item => {
    const produto = state.produtos.find(p => p.id === item.productId && p.ativo !== false);
    if (!produto) throw new Error('Um produto do pedido não está disponível. Atualize o catálogo antes de continuar.');
    return {
      produto_id: produto.id, produto_nome: produto.nome, produto_sku: produto.sku || null,
      quantidade: item.quantity, preco: item.unitPrice,
      preco_custo: Number(produto.preco_custo ?? produto.metadados?.preco_custo ?? 0), bonificado: false,
    };
  });
  abrirNovoPedidoCliente(acao.customerId, false, {
    itens, tipo: acao.intent === 'create_consignment' ? 'consignado' : 'venda',
    desconto: acao.discountAmount, descontoPercentual: acao.discountPercent,
  });
  return true;
}

async function abrirSolicitacaoVozVendas(acionador = null, pendenciaId = '') {
  if (!state.solicitacaoVozAtiva) {
    toast('Ative a Solicitação por Voz em Configurações.');
    return;
  }
  if (estaSemRedeVendas()) {
    toast('Solicitação por Voz indisponível sem internet. Use os lançamentos manuais.');
    return;
  }
  try {
    const mount = acionador?.closest?.('.mobile-voice-command-slot') || document.getElementById('voiceCommandSalaMount');
    if (!mount) throw new Error('O controle de voz só pode ser iniciado na Sala de Botões.');
    if (acionador) acionador.disabled = true;
    const modulo = await carregarModuloSolicitacaoVozVendas();
    modulo.open({
      mount,
      mountId: 'voiceCommandSalaMount',
      autoStart: !pendenciaId,
      pendingId: pendenciaId,
      storageNamespace: 'avantalab.vendas.voice_command.official.v1',
      recording: { audioBitsPerSecond: 32_000 },
      account: {
        id: state.contaVendasAtiva?.id || window.VendasDb?.contaAtivaId?.() || '',
        label: state.contaVendasAtiva?.nome || state.acessoVendas?.empresa_nome || 'Conta ativa',
      },
      request: async (operacao, payload) => {
        try {
          const resultado = await requisitarSolicitacaoVozVendas(operacao, payload);
          // Uma solicitação antiga pode ter sido executada antes de perder a
          // resposta. Sua retomada mantém a conferência pelo ID original.
          if (operacao === 'process' && !pendenciaId && resultado?.kind === 'confirmation'
            && !payload?.signal?.aborted && abrirLancamentoPreenchidoPorVoz(resultado.action)) {
            return { kind: 'handoff', replacesPrevious: resultado.replacesPrevious };
          }
          return resultado;
        } catch (error) {
          if (operacao !== 'execute' || (error?.status >= 400 && error.status < 500)) throw error;
          let consulta;
          try {
            consulta = await requisitarSolicitacaoVozVendas('checkExecution', { action: payload.action });
          } catch {
            throw new Error('Ainda não foi possível confirmar a gravação. Confira o histórico ou tente novamente nesta mesma solicitação quando a conexão voltar.');
          }
          if (consulta?.evidence) return consulta;
          throw new Error('O lançamento ainda não foi localizado. Confira o histórico ou tente novamente nesta mesma solicitação.');
        }
      },
      notify: (mensagem, opcoes) => toast(mensagem, opcoes),
      afterExecute: async () => carregarDadosBackend(false, false, true, true),
      onPendingChange: atualizarPendenciasSolicitacaoVoz,
      shareReceipt: async (recordId, intent) => {
        if (intent === 'create_order' || intent === 'create_consignment') return compartilharPedido(recordId);
        if (intent === 'register_payment') return compartilharPagamento(recordId);
        return false;
      },
    });
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    if (acionador?.isConnected) acionador.disabled = false;
  }
}

function retomarSolicitacaoVozPendente(id) {
  fecharSheet();
  void abrirSolicitacaoVozVendas(null, id);
}

function contextoAvaVendas() {
  const totais = totaisPeriodo();
  const inicioPeriodo = new Date(`${state.filtroInicio}T00:00:00`);
  const fimPeriodo = new Date(`${state.filtroFim}T23:59:59`);
  const recebido = state.pagamentos
    .filter((pagamento) => {
      const data = new Date(`${pagamento.data_pagamento || String(pagamento.criado_em || '').slice(0, 10)}T12:00:00`);
      return data >= inicioPeriodo && data <= fimPeriodo;
    })
    .reduce((soma, pagamento) => soma + Number(pagamento.valor || 0), 0);
  const debitosPendentes = state.clientes.reduce((soma, cliente) => soma + saldoFinanceiroCliente(cliente.id).debito, 0);
  const consignadosAtivos = state.vendas.filter(pedidoConsignadoAtivo);
  const totalConsignado = consignadosAtivos.reduce((soma, pedido) => soma + Number(pedido.total || 0), 0);
  return [
    'Ambiente atual: Vendas AvantaLab',
    'O usuário já está autenticado no Vendas e pode trabalhar com dashboard, clientes, produtos, pacotes, pedidos de venda, consignados, itens bonificados, pagamentos, agenda, metas e relatórios comerciais.',
    'Ao responder, considere as funções e os dados deste ambiente de vendas, sem redirecionar para o sistema Gestão quando a ação existir aqui.',
    'Quando a pergunta pedir um resultado, total, saldo, valor, quantidade, desempenho ou análise, responda primeiro com os números abaixo e o período. Só indique onde consultar quando a pergunta pedir explicitamente onde ou como encontrar a informação.',
    `Perfil de vendas: ${state.contaVendasAtiva?.nome || state.acessoVendas?.empresa_nome || 'Perfil atual'}`,
    `Período: ${state.filtroInicio} a ${state.filtroFim}`,
    `Vendas: ${moeda(totais.total)}`,
    `Custo: ${moeda(totais.custo)}`,
    `Margem: ${moeda(totais.margem)}`,
    `Pedidos: ${totais.pedidos}`,
    `Recebimentos registrados no período: ${moeda(recebido)}`,
    `Débitos pendentes dos clientes: ${moeda(debitosPendentes)}`,
    `Consignados ativos: ${consignadosAtivos.length} (${moeda(totalConsignado)})`,
    `Clientes cadastrados: ${state.clientes.length}`,
    `Produtos cadastrados: ${state.produtos.length}`,
  ].join('\n');
}

async function abrirChatIAVendas() {
  const agora = new Date();
  let accessToken = '';
  try {
    accessToken = await window.VendasDb?.getAccessToken?.() || '';
  } catch (error) {
    console.error('Não foi possível recuperar a sessão do Vendas para a Ava.', error);
  }
  if (!accessToken) {
    toast('Sua sessão expirou. Entre novamente para conversar com a Ava.');
    return;
  }
  const evento = new CustomEvent('avantalab:open-ava', {
    cancelable: true,
    detail: {
      ano: agora.getFullYear(),
      mes: agora.toLocaleDateString('pt-BR', { month: 'long' }).toUpperCase(),
      empresaId: state.acessoVendas?.empresa_id || '',
      empresaNome: state.contaVendasAtiva?.nome || state.acessoVendas?.empresa_nome || '',
      profileId: state.contaVendasAtiva?.id || state.acessoVendas?.empresa_id || '',
      contexto: contextoAvaVendas(),
      darkMode: Boolean(state.temaEscuro),
      accessToken,
      userName: state.usuario?.nome || '',
      userId: state.usuario?.id || '',
      environment: 'vendas',
    },
  });
  const tratado = !window.dispatchEvent(evento);
  if (!tratado) toast('Não foi possível abrir a Ava neste momento. Atualize o aplicativo e tente novamente.');
}

function abrirSugestoesVendas(origem = null) {
  const retorno = origem || document.getElementById('sheetBackdrop')?.__origemAtalhoSala;
  const conteudos = conteudosPaginaVendas('informacoes');
  const participe = conteudos.find((item) => item.tipo === 'participe');
  const conteudo = feedbackVendasEnviado
    ? `<div class="feedback-success"><span>${svgIconEstavel('message-circle')}</span><h3>Sugestão enviada</h3><p>Obrigado por colaborar com a evolução do Vendas AvantaLab.</p><button type="button" class="ghost" onclick="novaSugestaoVendas()">Enviar outra sugestão</button></div>`
    : `<form class="feedback-sales-form" onsubmit="enviarSugestaoVendas(event)"><label for="sugestaoVendasMensagem">Conte sua ideia, dificuldade ou sugestão</label><textarea id="sugestaoVendasMensagem" rows="5" maxlength="2000" placeholder="Escreva sua sugestão..." required></textarea><div><small>Sua mensagem será enviada à equipe AvantaLab e identificada como originada no App Vendas.</small><button id="sugestaoVendasEnviar" type="submit" class="primary" ${feedbackVendasEnviando ? 'disabled' : ''}>${svgIconEstavel('message-circle')} ${feedbackVendasEnviando ? 'Enviando...' : 'Enviar sugestão'}</button></div></form>`;
  sheet(`<div class="sheet-header"><div><h2 id="sugestoesVendasTitulo">${escapeHtml(participe?.titulo || 'Dicas e sugestões')}</h2><p class="muted small">${escapeHtml(participe?.descricao || 'Ajude a melhorar o aplicativo compartilhando sua experiência com nossa equipe.')}</p></div><button class="close" onclick="fecharSheet()" aria-label="Fechar sugestões">×</button></div>${conteudo}`, 'sheet-backdrop-centered suggestions-sales-backdrop');
  prepararFocoAtalhoSala(document.getElementById('sheetBackdrop'), 'sugestoesVendasTitulo', retorno);
}

function sairMenuMobile() {
  sairSistema();
}

const ATALHOS_INFERIORES_VENDAS = [
  ['tema', 'Modo escuro', 'tema'], ['dashboard', 'Dashboard', 'home'], ['clientes', 'Clientes', 'users'],
  ['produtos', 'Produtos', 'package'], ['vendas', 'Pedidos', 'shopping-cart'], ['vender', 'Pagamentos', 'dollar'],
  ['agenda', 'Agenda', 'calendar'], ['divulgacao', 'Divulgação', 'megaphone'],
];

function atalhosInferioresVendasDisponiveis() {
  return ATALHOS_INFERIORES_VENDAS;
}

function atalhoInferiorVendasValido(valor, padrao) {
  return atalhosInferioresVendasDisponiveis().some(([id]) => id === valor) ? valor : padrao;
}

function dadosAtalhoInferiorVendas(id) {
  return ATALHOS_INFERIORES_VENDAS.find(([valor]) => valor === id) || ATALHOS_INFERIORES_VENDAS[0];
}

function definirAtalhoInferiorVendas(lado, valor) {
  const rolagens = {
    esquerdo: document.getElementById('atalhos-vendas-esquerdo-scroll')?.scrollTop || 0,
    direito: document.getElementById('atalhos-vendas-direito-scroll')?.scrollTop || 0,
  };
  const chave = lado === 'esquerdo' ? 'atalhoInferiorEsquerdo' : 'atalhoInferiorDireito';
  const outraChave = lado === 'esquerdo' ? 'atalhoInferiorDireito' : 'atalhoInferiorEsquerdo';
  const padrao = lado === 'esquerdo' ? 'tema' : 'agenda';
  const anterior = atalhoInferiorVendasValido(state[chave], padrao);
  const proximo = atalhoInferiorVendasValido(valor, padrao);
  if (state[outraChave] === proximo) state[outraChave] = anterior;
  state[chave] = proximo;
  salvarEstado();
  fecharSheet();
  render();
  abrirOrganizarAtalhosVendas(rolagens);
}

function restaurarAtalhosInferioresVendas() {
  state.atalhoInferiorEsquerdo = 'tema';
  state.atalhoInferiorDireito = 'agenda';
  salvarEstado();
  fecharSheet();
  render();
  toast('Atalhos restaurados.');
}

function abrirOrganizarAtalhosVendas(rolagens = {}) {
  const esquerdo = atalhoInferiorVendasValido(state.atalhoInferiorEsquerdo, 'tema');
  const direito = atalhoInferiorVendasValido(state.atalhoInferiorDireito, 'agenda');
  const grupo = (lado, titulo, selecionado) => `<section class="shortcut-organizer-group"><h3>${titulo}</h3><div id="atalhos-vendas-${lado}-scroll">${atalhosInferioresVendasDisponiveis().map(([id, rotulo, icone]) => `<button type="button" class="${selecionado === id ? 'selected' : ''}" onclick="definirAtalhoInferiorVendas('${lado}','${id}')"><span>${iconeNavegacaoInferior(icone)}</span><b>${rotulo}</b>${selecionado === id ? '<small>Selecionado</small>' : ''}</button>`).join('')}</div></section>`;
  sheet(`<div class="sheet-header"><div><h2>Organizar atalhos</h2><p class="muted small">Configurações, Lançar e Início permanecem fixos. Escolha os atalhos ao lado do +.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="shortcut-organizer">${grupo('esquerdo', 'À esquerda do +', esquerdo)}${grupo('direito', 'À direita do +', direito)}<button type="button" class="ghost shortcut-organizer-reset" onclick="restaurarAtalhosInferioresVendas()">Restaurar Modo escuro e Agenda</button></div>`, 'sheet-backdrop-centered');
  requestAnimationFrame(() => {
    const listaEsquerda = document.getElementById('atalhos-vendas-esquerdo-scroll');
    const listaDireita = document.getElementById('atalhos-vendas-direito-scroll');
    if (listaEsquerda) listaEsquerda.scrollTop = Number(rolagens.esquerdo || 0);
    if (listaDireita) listaDireita.scrollTop = Number(rolagens.direito || 0);
  });
}

function iconeNavegacaoInferior(tipo) {
  if (tipo === 'tema') return '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  return svgIconEstavel(tipo);
}

function itemNavegacaoInferior(id, tipo, rotulo, acao) {
  return `<button id="${id}" type="button" class="vendas-nav-item" onclick="acionarNavegacaoInferior(event, '${acao}')" aria-label="${rotulo}"><span>${iconeNavegacaoInferior(tipo)}</span><b>${rotulo}</b></button>`;
}

function renderNavegacaoInferior() {
  const [esquerdo, rotuloEsquerdo, iconeEsquerdo] = dadosAtalhoInferiorVendas(atalhoInferiorVendasValido(state.atalhoInferiorEsquerdo, 'tema'));
  const [direito, rotuloDireito, iconeDireito] = dadosAtalhoInferiorVendas(atalhoInferiorVendasValido(state.atalhoInferiorDireito, 'agenda'));
  return `<nav id="vendas-bottom-nav" class="vendas-bottom-nav" aria-label="Navegação principal"><div class="vendas-bottom-nav-inner">
    <span class="vendas-nav-indicador-trilho" aria-hidden="true"><span class="vendas-nav-indicador" style="transform:translateX(${indiceIndicadorNavegacaoInferior() * 100}%)"></span></span>
    ${itemNavegacaoInferior('nav-configuracoes', 'settings', 'Configurações', 'configuracoes')}
    ${itemNavegacaoInferior('nav-atalho-esquerdo', iconeEsquerdo, rotuloEsquerdo, esquerdo)}
    <button id="nav-novo" type="button" class="vendas-nav-add" onclick="acionarNavegacaoInferior(event, 'novo')" aria-label="Lançar pedido ou pagamento"><span>+</span><b>Lançar</b></button>
    ${itemNavegacaoInferior('nav-atalho-direito', iconeDireito, rotuloDireito, direito)}
    ${itemNavegacaoInferior('nav-inicio', 'home', 'Início', 'inicio')}
  </div></nav>`;
}

function assinaturaNavegacaoInferior() {
  return [
    atalhoInferiorVendasValido(state.atalhoInferiorEsquerdo, 'tema'),
    atalhoInferiorVendasValido(state.atalhoInferiorDireito, 'agenda'),
  ].join('|');
}

function removerNavegacaoInferior() {
  document.getElementById('vendas-bottom-nav')?.remove();
  navegacaoInferiorPersistida = null;
  acaoNavegacaoInferiorEmCurso = '';
}

function indiceIndicadorNavegacaoInferior() {
  const esquerdo = atalhoInferiorVendasValido(state.atalhoInferiorEsquerdo, 'tema');
  const direito = atalhoInferiorVendasValido(state.atalhoInferiorDireito, 'agenda');
  const acoes = ['configuracoes', esquerdo, 'novo', direito, 'inicio'];
  if (acaoNavegacaoInferiorEmCurso) {
    const indice = acoes.indexOf(acaoNavegacaoInferiorEmCurso);
    if (indice >= 0) return indice;
  }
  if (state.menuAberto) return 4;
  const indice = acoes.indexOf(state.aba);
  return indice >= 0 ? indice : 4;
}

function atualizarIndicadorNavegacaoInferior() {
  const indicador = document.querySelector('#vendas-bottom-nav .vendas-nav-indicador');
  if (indicador) indicador.style.transform = `translateX(${indiceIndicadorNavegacaoInferior() * 100}%)`;
}

function sincronizarNavegacaoInferior() {
  const assinatura = assinaturaNavegacaoInferior();
  // Reutilizar o mesmo nó após render(): mantém a posição e a transição da linha.
  const atual = document.getElementById('vendas-bottom-nav') || navegacaoInferiorPersistida;
  const destino = app.querySelector('.main-area');
  if (!destino) {
    removerNavegacaoInferior();
    return;
  }
  if (atual?.dataset.assinatura === assinatura) {
    atual.inert = Boolean(trocaContaVendasEmCurso);
    if (atual.parentElement !== destino) {
      destino.appendChild(atual);
      // Após reconstruir o conteúdo, estabelecer a posição anterior antes do
      // novo destino; sem isso o navegador elimina a transição ao reinserir o nó.
      atual.querySelector('.vendas-nav-indicador')?.getBoundingClientRect();
    }
    atualizarIndicadorNavegacaoInferior();
    return;
  }
  if (atual) atual.remove();
  destino.insertAdjacentHTML('beforeend', renderNavegacaoInferior());
  navegacaoInferiorPersistida = document.getElementById('vendas-bottom-nav');
  if (navegacaoInferiorPersistida) navegacaoInferiorPersistida.inert = Boolean(trocaContaVendasEmCurso);
  navegacaoInferiorPersistida?.setAttribute('data-assinatura', assinatura);
}

const preferenciasToqueTatilMenuVendas = new Map();

function chaveToqueTatilMenuVendas() {
  return `avantalab.avantavendas.toque-tatil.v1.${state.usuario?.id || 'local'}`;
}

function vibracaoMenuVendasAtiva() {
  const chave = chaveToqueTatilMenuVendas();
  if (preferenciasToqueTatilMenuVendas.has(chave)) return preferenciasToqueTatilMenuVendas.get(chave);
  let ativa = true;
  try { ativa = localStorage.getItem(chave) !== '0'; } catch { /* Memória local indisponível. */ }
  preferenciasToqueTatilMenuVendas.set(chave, ativa);
  return ativa;
}

function toqueTatilMenuVendas() {
  if (!vibracaoMenuVendasAtiva()) return;
  try {
    if (typeof window.__avantavendasToqueTatil === 'function') {
      // Nunca esperar a ponte: feedback opcional não pode atrasar a ação.
      Promise.resolve(window.__avantavendasToqueTatil()).catch(() => undefined);
    } else if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
  } catch { /* Sem suporte/permissão, a navegação continua normalmente. */ }
}

function alternarVibracaoMenuVendas(ativo) {
  const chave = chaveToqueTatilMenuVendas();
  preferenciasToqueTatilMenuVendas.set(chave, Boolean(ativo));
  try { localStorage.setItem(chave, ativo ? '1' : '0'); } catch { /* Manter a escolha em memória nesta abertura. */ }
}

function acionarNavegacaoInferior(event, destino) {
  const botao = event.currentTarget || event.target.closest('button');
  if (!botao) return;
  event.preventDefault();
  event.stopPropagation();
  const agora = Date.now();
  if (agora < navegacaoInferiorBloqueadaAte) return;
  navegacaoInferiorBloqueadaAte = agora + 420;
  toqueTatilMenuVendas();
  acaoNavegacaoInferiorEmCurso = destino;
  try {
    fecharCamadasNavegacao();
    if (destino === 'configuracoes') setAba('configuracoes');
    else if (destino === 'tema') alternarTema(!state.temaEscuro);
    else if (destino === 'novo') { render(); abrirAcoesRapidas(); }
    else if (['dashboard', 'clientes', 'produtos', 'vendas', 'vender', 'agenda', 'divulgacao'].includes(destino)) setAba(destino);
    else if (destino === 'inicio') abrirSalaBotoes();
    atualizarIndicadorNavegacaoInferior();
  } finally {
    acaoNavegacaoInferiorEmCurso = '';
  }
}

function fecharCamadasAgenda() {
  state.agendaDiaSelecionado = null;
  state.agendaFormAberto = false;
  state.agendaClientePreselecionado = '';
  state.agendaDataFormulario = '';
  state.agendaExpandida = false;
  state.agendaItemMovendo = null;
}

function fecharCamadasNavegacao() {
  fecharSheet();
  fecharCamadasAgenda();
}

function abrirAcoesRapidas() {
  sheet(`<div class="sheet-header"><div><h2>Novo lançamento</h2><p class="muted small">Escolha o que deseja registrar.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="quick-actions-grid"><button class="secondary quick-action-button quick-action-payment" onclick="abrirNovoPagamentoGeral()">${svgIcon('credit-card')}<span>Lançar pagamento</span></button><button class="primary quick-action-button quick-action-order" onclick="abrirNovoPedidoGeral()">${svgIcon('shopping-bag')}<span>Lançar pedido</span></button></div>`, 'sheet-backdrop-centered');
}

async function sairSistema(destinoForcado = '') {
  if (sairSistema.emCurso) return;
  sairSistema.emCurso = true;
  trocaContaVendasEmCurso = null;
  if (document.getElementById('sheetBackdrop')?.__aoFecharDivulgacaoRapida) fecharSheet(null, true);
  revisaoContaVendasAtiva += 1;
  const destinoLogout = destinoForcado || (origemAcessoVendas() === 'gestao' ? '/?entrar=1' : '/avantavendas?entrar=1');
  const voltarAoLoginLocal = !destinoForcado && destinoLogout === '/avantavendas?entrar=1'
    && window.location.origin === 'https://vendas.avantalab.com.br' && ehAplicativoNativoVendas();
  if (timerVerificacaoAprovacao) window.clearInterval(timerVerificacaoAprovacao);
  if (timerAtualizacaoVinculo) window.clearTimeout(timerAtualizacaoVinculo);
  timerVerificacaoAprovacao = null;
  timerAtualizacaoVinculo = null;
  limparTentativaRedeVendas();
  window.clearTimeout(timerRetomadaVendas);
  sincronizacaoRetomadaAguardandoTela = false;
  try { localStorage.removeItem(chaveContextoRetomadaVendas()); } catch { /* armazenamento indisponível */ }
  void limparCacheVendas();
  limparAcessoOfflineVendas();
  await suspenderSincronizacaoPreferenciasVendas();
  try {
    if (backendAtivo) await window.VendasDb.signOut({ limparSessaoLocal: voltarAoLoginLocal });
  } catch (error) {
    console.warn('Não foi possível encerrar a sessão remotamente.', error?.name || 'Erro');
  } finally {
    if (voltarAoLoginLocal) {
      limparPreferenciaSessaoVendas();
      limparLoginSocialPendenteVendas();
      try { localStorage.removeItem('avantalab.vendas_mobile.entrada_local_pkce'); } catch { /* armazenamento indisponível */ }
    }
  }
  try {
    Object.keys(sessionStorage).forEach((chave) => {
      if (chave.startsWith('avantalab_mobile_sistema_sessao_')) sessionStorage.removeItem(chave);
    });
    sessionStorage.removeItem(ENTRADA_VENDAS_PELA_GESTAO_KEY);
  } catch { /* armazenamento indisponível */ }
  state.autenticado = false;
  state.menuAberto = false;
  state.produtos = [];
  state.pacotesProdutos = [];
  state.clientes = [];
  state.vendas = [];
  state.pagamentos = [];
  state.acessoVendas = null;
  state.solicitacaoAcesso = null;
  state.usuarioSemAcesso = false;
  state.premiumVendasBloqueado = false;
  state.estadoAssinaturaVendas = null;
  try { sessionStorage.removeItem(ORIGEM_ACESSO_VENDAS_KEY); } catch { /* armazenamento indisponível */ }
  const entrada = window.Capacitor?.Plugins?.NativeStartup;
  if (voltarAoLoginLocal && typeof entrada?.returnToLocalLoginAfterLogout === 'function') {
    try {
      const retorno = entrada.returnToLocalLoginAfterLogout();
      if (window.__avantaNativeAccessCoordinator) await retorno;
      else await comLimiteDeTempo(retorno, 'O login local não respondeu.', 2000);
      return;
    } catch { /* binários antigos conservam o login dentro do próprio WebView */ }
  }
  window.location.replace(destinoLogout);
}

async function entrarSistema(event) {
  event.preventDefault();
  if (carregandoBackend || loginSocialPendente) return;
  const contato = valor('loginContato').trim();
  const senha = valor('loginSenha');
  const lembrar = lerLembrarLoginVendas() ? '1' : '0';
  loginRascunho = { contato, senha, lembrar: lembrar === '1' };
  if (!contato) {
    abrirAvisoAcessoVendas('Confira seus dados', `Informe ${loginTipo === 'email' ? 'seu e-mail' : 'seu telefone'} para entrar.`, 'loginContato');
    return;
  }
  if (loginTipo === 'email' && !emailValido(contato)) {
    abrirAvisoAcessoVendas('E-mail inválido', 'Confira o endereço de e-mail informado.', 'loginContato');
    return;
  }
  if (!senha) {
    abrirAvisoAcessoVendas('Senha necessária', 'Digite sua senha para continuar.', 'loginSenha');
    return;
  }
  if (navigator.onLine === false && mostrarRecuperacaoAcessoWebVendas(null, true)) return;
  prepararAlturaPreparacao();
  window.__avantalabReiniciarProgressoVendas?.('Autenticando seu acesso');
  carregandoBackend = true;
  render();
  try {
    if (loginTipo === 'email') await limitarAcessoWebVendas(window.VendasDb.signIn(contato, senha));
    else await limitarAcessoWebVendas(window.VendasDb.signInPhone(`+55${contato.replace(/\D/g, '')}`, senha));
    atualizarProgressoPreparacao('auth', 1, 1, 'Sessão autenticada');
    registrarPreferenciaSessaoVendas(lembrar === '1');
    salvarLoginLembradoVendas(lembrar === '1', contato, loginTipo);
    await concluirAcessoAutenticadoVendas();
  } catch (error) {
    carregandoBackend = false;
    if (mostrarRecuperacaoAcessoWebVendas(error, true)) return;
    erroAcessoVendas = traduzErro(error);
    render();
    abrirAvisoAcessoVendas('Não foi possível entrar', erroAcessoVendas, 'loginSenha');
  }
}

function ehAplicativoNativoVendas() {
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

function lerParametroOAuthVendas(url, nome) {
  return url.searchParams.get(nome) ?? new URLSearchParams(url.hash.replace(/^#/, '')).get(nome);
}

function ehCancelamentoOAuthVendas(mensagem) {
  const normalizada = String(mensagem || '').trim().toLowerCase();
  return ['access_denied', 'access denied', 'user cancelled', 'user canceled', 'cancelado', 'cancelled', 'canceled', 'auth session missing']
    .some((trecho) => normalizada.includes(trecho));
}

async function fecharNavegadorOAuthVendas() {
  try { await window.Capacitor?.Plugins?.Browser?.close?.(); } catch { /* navegador já fechado */ }
}

function concluirAcessoAutenticadoVendas() {
  if (conclusaoAcessoVendas) return conclusaoAcessoVendas;
  carregandoBackend = true;
  // Ao sair do provedor, a preparação já está ativa antes de limpar a
  // intenção social. Não existe um estado intermediário que renderize login.
  limparLoginSocialPendenteVendas();
  provedorOAuthNativoPendente = '';
  render();
  conclusaoAcessoVendas = (async () => {
    const aguardandoEscolha = await prepararSelecaoSistemaAntesDosDadosVendas();
    if (aguardandoEscolha) {
      carregandoBackend = false;
      render();
      liberarAlturaPreparacao();
      return;
    }
    await carregarSistemaVendasCompleto();
  })().finally(() => { conclusaoAcessoVendas = null; });
  return conclusaoAcessoVendas;
}

async function continuarLoginSocialNativoVendas() {
  if (concluindoOAuthNativoVendas || !appVendasInicializado) return;
  concluindoOAuthNativoVendas = true;
  carregandoBackend = true;
  render();
  try {
    if (!await window.VendasDb.hasSession()) throw new Error('A sessão social não pôde ser confirmada.');
    atualizarProgressoPreparacao('auth', 1, 1, 'Sessão autenticada');
    registrarPreferenciaSessaoVendas(lembrarMeAtivoVendas());
    await sincronizarLoginLembradoComSessaoVendas();
    await concluirAcessoAutenticadoVendas();
  } catch (error) {
    carregandoBackend = false;
    preparandoRecursosSala = false;
    state.autenticado = false;
    // Falha em perfis/dados não revoga o login confirmado nem o lembrar-me.
    limparLoginSocialPendenteVendas();
    liberarAlturaPreparacao();
    erroAcessoVendas = traduzErro(error);
    render();
    abrirAvisoAcessoVendas('Não foi possível concluir o login social', erroAcessoVendas);
  } finally {
    concluindoOAuthNativoVendas = false;
  }
}

async function processarRetornoOAuthNativoVendas(urlRecebida) {
  let callbackUrl;
  try { callbackUrl = new URL(urlRecebida); } catch { return false; }
  if (callbackUrl.protocol !== 'br.com.avantalab.vendas:' || callbackUrl.hostname !== 'auth' || callbackUrl.pathname !== '/callback') return false;
  if (processandoRetornoOAuthNativoVendas || retornoOAuthNativoConcluidoVendas) return true;
  if (appVendasInicializado && !provedorOAuthNativoPendente && !loginSocialPendente) return false;

  const provedor = provedorOAuthNativoPendente || loginSocialPendente;
  processandoRetornoOAuthNativoVendas = true;
  provedorOAuthNativoPendente = '';
  carregandoBackend = true;
  render();
  try {
    const erroOAuth = lerParametroOAuthVendas(callbackUrl, 'error_description') ?? lerParametroOAuthVendas(callbackUrl, 'error');
    if (erroOAuth) throw new Error(erroOAuth);
    const codigo = lerParametroOAuthVendas(callbackUrl, 'code');
    const accessToken = lerParametroOAuthVendas(callbackUrl, 'access_token');
    const refreshToken = lerParametroOAuthVendas(callbackUrl, 'refresh_token');
    if (codigo) await comLimiteDeTempo(window.VendasDb.exchangeCodeForSession(codigo), 'Não foi possível confirmar seu acesso. Tente novamente.', 12000);
    else if (accessToken && refreshToken) await comLimiteDeTempo(window.VendasDb.setSession(accessToken, refreshToken), 'Não foi possível confirmar seu acesso. Tente novamente.', 12000);
    else throw new Error('O provedor não retornou os dados necessários para concluir o login.');

    retornoOAuthNativoConcluidoVendas = true;
    registrarPreferenciaSessaoVendas(lembrarMeAtivoVendas());
    limparLoginSocialPendenteVendas();
    await fecharNavegadorOAuthVendas();
    await continuarLoginSocialNativoVendas();
  } catch (error) {
    const cancelado = ehCancelamentoOAuthVendas(error?.message);
    limparLoginSocialPendenteVendas();
    limparPreferenciaSessaoVendas();
    carregandoBackend = false;
    liberarAlturaPreparacao();
    render();
    if (!cancelado) {
      const nomeProvedor = provedor === 'apple' ? 'Apple' : 'Google';
      abrirAvisoAcessoVendas(`Não foi possível continuar com ${nomeProvedor}`, 'Tente novamente em alguns instantes.');
    }
    await fecharNavegadorOAuthVendas();
  } finally {
    processandoRetornoOAuthNativoVendas = false;
  }
  return true;
}

async function prepararOAuthNativoVendas() {
  if (!ehAplicativoNativoVendas()) return;
  const App = window.Capacitor?.Plugins?.App;
  const Browser = window.Capacitor?.Plugins?.Browser;
  if (!App?.addListener || !Browser?.addListener) return;
  if (preparoOAuthNativoVendas) return preparoOAuthNativoVendas;

  preparoOAuthNativoVendas = (async () => {
    listenersOAuthNativoVendas.push(await App.addListener('appUrlOpen', ({ url }) => { void processarRetornoOAuthNativoVendas(url); }));
    listenersOAuthNativoVendas.push(await Browser.addListener('browserFinished', () => {
      // Como na Gestão, o callback assume a operação antes de trocar os tokens.
      // Uma breve janela tolera plataformas que entregam fechamento antes do link.
      if (!provedorOAuthNativoPendente || processandoRetornoOAuthNativoVendas) return;
      const revisao = revisaoLoginSocialVendas;
      window.setTimeout(() => {
        if (revisao !== revisaoLoginSocialVendas || !provedorOAuthNativoPendente || processandoRetornoOAuthNativoVendas) return;
        cancelarLoginSocialVendas();
      }, 500);
    }));
    // Somente observar o ciclo já fornecido pelo Capacitor; não recarregar nem
    // encerrar a WebView. O navegador continua coberto por focus/visibility.
    const listaListeners = listenersOAuthNativoVendas;
    void Promise.resolve().then(() => App.addListener('appStateChange', ({ isActive }) => {
        if (isActive) agendarRetomadaVendas();
        else salvarContextoRetomadaVendas();
      })).then((listener) => {
        if (listenersOAuthNativoVendas === listaListeners) listaListeners.push(listener);
        else return listener?.remove?.();
      }).catch(() => { /* Bridges antigos continuam por focus/visibility. */ });
    // Esse observador opcional jamais é pré-requisito para abrir ou autenticar.
    const aberturaInicial = await App.getLaunchUrl?.();
    if (aberturaInicial?.url) await processarRetornoOAuthNativoVendas(aberturaInicial.url);
  })().catch((error) => {
    removerListenersOAuthNativoVendas();
    throw error;
  });
  return preparoOAuthNativoVendas;
}

function removerListenersOAuthNativoVendas() {
  const listeners = listenersOAuthNativoVendas;
  listenersOAuthNativoVendas = [];
  preparoOAuthNativoVendas = null;
  listeners.forEach((listener) => {
    void Promise.resolve().then(() => listener?.remove?.()).catch(() => {});
  });
}

async function entrarComProvedorSocialVendas(provedor) {
  if (loginSocialPendente || carregandoBackend || concluindoOAuthNativoVendas) return;
  if (navigator.onLine === false && mostrarRecuperacaoAcessoWebVendas(null, true)) return;
  const lembrar = lerLembrarLoginVendas();
  loginRascunho.lembrar = lembrar;
  retornoOAuthNativoConcluidoVendas = false;
  document.activeElement?.blur();
  prepararAlturaPreparacao();
  salvarLoginSocialPendenteVendas(provedor);
  const revisao = revisaoLoginSocialVendas;
  registrarPreferenciaSessaoVendas(lembrar, true);
  salvarLoginLembradoVendas(lembrar, '', loginTipo);
  window.__avantalabReiniciarProgressoVendas?.(`Conectando com ${provedor === 'apple' ? 'Apple' : 'Google'}`);
  render();
  try {
    if (ehAplicativoNativoVendas()) {
      const Browser = window.Capacitor?.Plugins?.Browser;
      if (!Browser?.open) throw new Error('O navegador seguro não está disponível.');
      provedorOAuthNativoPendente = provedor;
      const url = await window.VendasDb.iniciarOAuthNativo(provedor, REDIRECT_OAUTH_NATIVO_VENDAS);
      if (revisao !== revisaoLoginSocialVendas) return;
      await Browser.open({ url, presentationStyle: 'fullscreen' });
      return;
    }
    const origem = origemAcessoVendas();
    const redirectTo = `${window.location.origin}/avantavendas${origem === 'gestao' ? '?origem=gestao' : ''}`;
    if (provedor === 'apple') await window.VendasDb.signInWithApple(redirectTo);
    else await window.VendasDb.signInWithGoogle(redirectTo);
  } catch (error) {
    if (revisao !== revisaoLoginSocialVendas) return;
    provedorOAuthNativoPendente = '';
    limparLoginSocialPendenteVendas();
    limparPreferenciaSessaoVendas();
    liberarAlturaPreparacao();
    erroAcessoVendas = traduzErro(error);
    render();
    abrirAvisoAcessoVendas(`Não foi possível continuar com ${provedor === 'apple' ? 'Apple' : 'Google'}`, erroAcessoVendas);
  }
}

function entrarComGoogle() { return entrarComProvedorSocialVendas('google'); }
function entrarComApple() { return entrarComProvedorSocialVendas('apple'); }

function adicionarBotoesGoogle() {
  const form = app.querySelector('.login-screen form');
  const rodape = form?.querySelector('.login-register');
  if (!form || !rodape || form.querySelector('.google-login-button, .avanta-cadastro-social') || cadastroEtapa === 'sms') return;
  const acao = modoLogin === 'cadastro' ? 'Cadastrar com' : 'Entrar com';
  const textoApple = loginSocialPendente === 'apple' ? 'Conectando...' : 'Apple';
  const textoGoogle = loginSocialPendente === 'google' ? 'Conectando...' : 'Google';
  rodape.insertAdjacentHTML('beforebegin', `
    <div class="avanta-cadastro-social">
      <button type="button" data-provedor="apple" aria-label="${acao} Apple" onclick="entrarComApple()">
        <span class="avanta-cadastro-social__face"><img src="/images/apple-logo-white.svg" alt="" width="16" height="16">${textoApple}</span>
      </button>
      <button type="button" data-provedor="google" aria-label="${acao} Google" onclick="entrarComGoogle()">
        <span class="avanta-cadastro-social__face"><img src="/images/google-logo.svg" alt="" width="16" height="16">${textoGoogle}</span>
      </button>
    </div>`);
  if (loginSocialPendente) {
    form.classList.add('google-connecting');
    form.querySelectorAll('input, select, button').forEach((controle) => { controle.disabled = true; });
  }
}

function abrirRecuperacaoSenha() {
  const email = loginTipo === 'email' ? valor('loginContato').trim().toLowerCase() : '';
  recuperacaoSenhaVendas = { email, codigoEnviado: false };
  renderRecuperacaoSenhaVendas();
}

async function enviarRecuperacaoSenha() {
  const email = (valor('recuperarEmail').trim() || recuperacaoSenhaVendas?.email || '').toLowerCase();
  recuperacaoSenhaVendas = { email, codigoEnviado: false };
  if (!email || !emailValido(email)) {
    abrirAvisoRecuperacaoSenhaVendas('E-mail inválido', 'Confira o e-mail digitado.');
    return;
  }
  try {
    const resposta = await fetch('/api/vendas/senha/enviar-codigo', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
    });
    const resultado = await resposta.json().catch(() => ({}));
    if (resposta.status === 404) {
      abrirAvisoRecuperacaoSenhaVendas('Usuário não localizado', 'Confirme o e-mail digitado.');
      return;
    }
    if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Não foi possível enviar o código por SMS.');
    recuperacaoSenhaVendas = { email, codigoEnviado: true, telefoneMascarado: resultado.telefoneMascarado || 'seu celular confirmado' };
    renderRecuperacaoSenhaVendas();
    toast('Código enviado por SMS.');
  } catch (error) {
    abrirAvisoRecuperacaoSenhaVendas('Não foi possível continuar', traduzErro(error));
  }
}

function renderRecuperacaoSenhaVendas() {
  const recuperacao = recuperacaoSenhaVendas || { email: '', codigoEnviado: false };
  const formulario = recuperacao.codigoEnviado
    ? `<p class="muted small">Código enviado por SMS para <b>${escapeHtml(recuperacao.telefoneMascarado)}</b>. Digite-o abaixo e defina sua nova senha.</p><div class="grid">${campo('recuperarCodigo','Código recebido','','text')}<label class="field"><span>Nova senha</span><div class="password-control"><input id="recuperarSenhaNova" type="password" autocomplete="new-password" minlength="8" placeholder="Mínimo de 8 caracteres"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('recuperarSenhaNova',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><label class="field"><span>Confirme a nova senha</span><div class="password-control"><input id="recuperarSenhaConfirma" type="password" autocomplete="new-password" minlength="8" placeholder="Digite novamente"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('recuperarSenhaConfirma',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><button class="primary" onclick="redefinirSenhaVendas()">Redefinir senha</button><button class="forgot-link" type="button" onclick="enviarRecuperacaoSenha()">Reenviar código por SMS</button></div>`
    : `<p class="muted small">Informe o e-mail apenas para localizar o celular confirmado que receberá o código por SMS.</p><div class="grid">${campo('recuperarEmail','E-mail de acesso',recuperacao.email,'email')}<button class="primary" onclick="enviarRecuperacaoSenha()">Continuar</button></div>`;
  sheet(`<div class="sheet-header"><div><h2>Recuperar senha</h2><p class="muted small">Recuperação segura por SMS.</p></div><button class="close" onclick="fecharSheet()">×</button></div>${formulario}`);
}

async function redefinirSenhaVendas() {
  const codigo = valor('recuperarCodigo').trim();
  const novaSenha = valor('recuperarSenhaNova');
  const confirma = valor('recuperarSenhaConfirma');
  if (!codigo || novaSenha.length < 8 || novaSenha !== confirma) {
    toast('Informe o código e confirme uma senha com pelo menos 8 caracteres.');
    return;
  }
  try {
    const resposta = await fetch('/api/vendas/senha/redefinir', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: recuperacaoSenhaVendas?.email, codigo, novaSenha }),
    });
    const resultado = await resposta.json().catch(() => ({}));
    if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Não foi possível redefinir a senha.');
    recuperacaoSenhaVendas = null;
    fecharSheet();
    toast('Senha redefinida. Você já pode entrar com e-mail e senha.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirCadastroConta() {
  modoLogin = 'cadastro';
  cadastroEtapa = 'dados';
  erroAcessoVendas = '';
  render();
}

function voltarParaLogin() {
  const cap = window.Capacitor;
  if (new URLSearchParams(window.location.search).get('cadastro_app') === '1'
    && cap?.isNativePlatform?.() && typeof cap.nativePromise === 'function') {
    if (window.__avantaReturningToLocal) return;
    window.__avantaReturningToLocal = true;
    void cap.nativePromise('NativeStartup', 'returnToLocalLogin', {}).catch(() => {
      window.__avantaReturningToLocal = false;
      exibirLoginWebVendas();
    });
    return;
  }
  exibirLoginWebVendas();
}

function exibirLoginWebVendas() {
  modoLogin = 'entrar';
  cadastroEtapa = 'dados';
  cadastroPendente = null;
  confirmandoCadastroSms = false;
  reenviandoSmsCadastro = false;
  cadastroSmsValidado = false;
  limparCodigoSmsCadastro();
  erroAcessoVendas = '';
  pararContadorSmsCadastro();
  render();
}

function voltarDadosCadastro() {
  cadastroEtapa = 'dados';
  confirmandoCadastroSms = false;
  reenviandoSmsCadastro = false;
  cadastroSmsValidado = false;
  limparCodigoSmsCadastro();
  erroAcessoVendas = '';
  pararContadorSmsCadastro();
  render();
}

async function criarConta(event) {
  event?.preventDefault();
  const campoNome = document.getElementById('cadastroNome');
  const nome = campoNome
    ? normalizarNomeCadastroVendas(campoNome)
    : formatarNomeCompletoCadastro(valor('cadastroNome'));
  const email = valor('cadastroEmail').trim();
  const senha = valor('cadastroSenha');
  const confirmarSenha = valor('cadastroConfirmarSenha');
  const telefone = valor('cadastroTelefone').replace(/\D/g, '');
  const ddi = valor('cadastroDdi').replace(/\D/g, '') || '55';
  const codigo = valor('cadastroCodigo').trim().toUpperCase();
  const telefoneCompleto = `+${ddi}${telefone}`;
  const ehBrasil = ddi === '55';
  cadastroRascunho = {
    nome,
    email,
    telefone: valor('cadastroTelefone'),
    ddi,
    codigo,
    senha,
    confirmarSenha,
    codigoSms: cadastroRascunho.codigoSms || '',
  };
  salvarRascunhoCadastroVendas();
  if (!nomeCompletoValido(nome)) {
    abrirAvisoAcessoVendas('Nome incompleto', 'Informe o nome completo, com nome e sobrenome.', 'cadastroNome');
    return;
  }
  if (!email || !emailValido(email)) {
    abrirAvisoAcessoVendas('E-mail inválido', 'Informe um endereço de e-mail válido.', 'cadastroEmail');
    return;
  }
  if (!telefone) {
    abrirAvisoAcessoVendas('Celular necessário', 'Informe seu número de celular.', 'cadastroTelefone');
    return;
  }
  if (!senhaCadastroValida(senha)) {
    abrirAvisoAcessoVendas('Senha fora do padrão', 'A senha deve ter 8 caracteres, ao menos uma letra maiúscula, uma minúscula e um número.', 'cadastroSenha');
    return;
  }
  if (ehBrasil ? (telefone.length < 10 || telefone.length > 11) : (telefone.length < 6 || telefone.length > 15)) {
    abrirAvisoAcessoVendas('Celular inválido', ehBrasil ? 'Informe um celular válido com DDD.' : 'Informe um número de celular válido para o país selecionado.', 'cadastroTelefone');
    return;
  }
  if (senha !== confirmarSenha) {
    abrirAvisoAcessoVendas('Senhas diferentes', 'As duas senhas precisam ser iguais.', 'cadastroConfirmarSenha');
    return;
  }
  try {
    cadastroPendente = { nome, email, senha, codigo, telefone: telefoneCompleto };
    cadastroSmsValidado = false;
    await enviarSmsCadastro(telefoneCompleto);
    limparCodigoSmsCadastro();
    cadastroEtapa = 'sms';
    iniciarContadorSmsCadastro();
    render();
  } catch (error) {
    abrirAvisoAcessoVendas('Não foi possível continuar', traduzErro(error), 'cadastroTelefone');
  }
}

async function enviarSmsCadastro(telefone) {
  const resposta = await fetch('/api/sms/enviar-codigo', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ telefone }),
  });
  const resultado = await resposta.json().catch(() => ({}));
  if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Não foi possível enviar o código por SMS.');
}

function atualizarContadorSmsCadastro() {
  const botao = document.getElementById('reenviarSmsCadastro');
  if (!botao) return;
  const aguardando = segundosReenvioSmsCadastro > 0;
  botao.disabled = aguardando;
  botao.classList.toggle('is-ready', !aguardando);
  botao.innerHTML = aguardando
    ? `Reenviar código em <span id="smsContador">${segundosReenvioSmsCadastro}</span>s`
    : 'Reenviar código';
}

function pararContadorSmsCadastro() {
  if (timerReenvioSmsCadastro) window.clearInterval(timerReenvioSmsCadastro);
  timerReenvioSmsCadastro = null;
}

function iniciarContadorSmsCadastro() {
  pararContadorSmsCadastro();
  segundosReenvioSmsCadastro = 60;
  atualizarContadorSmsCadastro();
  timerReenvioSmsCadastro = window.setInterval(() => {
    segundosReenvioSmsCadastro = Math.max(0, segundosReenvioSmsCadastro - 1);
    atualizarContadorSmsCadastro();
    if (segundosReenvioSmsCadastro === 0) pararContadorSmsCadastro();
  }, 1000);
}

async function reenviarSmsCadastro() {
  if (!cadastroPendente || segundosReenvioSmsCadastro > 0 || reenviandoSmsCadastro) return;
  reenviandoSmsCadastro = true;
  const botao = document.getElementById('reenviarSmsCadastro');
  if (botao) { botao.disabled = true; botao.textContent = 'Reenviando...'; }
  try {
    await enviarSmsCadastro(cadastroPendente.telefone);
    cadastroSmsValidado = false;
    limparCodigoSmsCadastro();
    iniciarContadorSmsCadastro();
    toast('Enviamos um novo código por SMS.');
  } catch (error) {
    abrirAvisoAcessoVendas('Não foi possível reenviar', traduzErro(error), 'cadastroCodigoSms');
  } finally {
    reenviandoSmsCadastro = false;
    atualizarContadorSmsCadastro();
  }
}

async function confirmarCadastroSms(event) {
  event?.preventDefault();
  if (confirmandoCadastroSms) return;
  const codigoSms = valor('cadastroCodigoSms').replace(/\D/g, '').slice(0, 10);
  cadastroRascunho.codigoSms = codigoSms;
  if (!cadastroPendente || !codigoSms) {
    abrirAvisoAcessoVendas('Código necessário', 'Digite o código recebido por SMS.', 'cadastroCodigoSms');
    return;
  }
  if (!nomeCompletoValido(cadastroPendente.nome)) {
    abrirAvisoAcessoVendas('Nome incompleto', 'Volte e informe seu nome completo, com nome e sobrenome.', 'cadastroCodigoSms');
    return;
  }
  confirmandoCadastroSms = true;
  const botao = document.getElementById('confirmarSmsCadastro');
  if (botao) { botao.disabled = true; botao.textContent = 'Validando...'; }
  try {
    if (!cadastroSmsValidado) {
      const resposta = await fetch('/api/sms/verificar-codigo', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefone: cadastroPendente.telefone, codigo: codigoSms }),
      });
      const resultado = await resposta.json().catch(() => ({}));
      if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Código inválido ou expirado.');
      cadastroSmsValidado = true;
    }
    const dados = cadastroPendente;
    if (dados.codigo) {
      localStorage.setItem('avantalab.vendas_mobile.solicitacao_pendente', JSON.stringify({ nome: dados.nome, codigo: dados.codigo, telefone: dados.telefone }));
    } else {
      localStorage.removeItem('avantalab.vendas_mobile.solicitacao_pendente');
    }
    await window.VendasDb.signUp({ nome: dados.nome, email: dados.email, password: dados.senha, telefone: dados.telefone });
    pararContadorSmsCadastro();
    cadastroPendente = null;
    cadastroSmsValidado = false;
    limparRascunhoCadastroVendas();
    cadastroEtapa = 'dados';
    modoLogin = 'entrar';
    render();
    toast(dados.codigo
      ? 'Conta criada. Confirme seu e-mail; a solicitação de conteúdo será enviada no primeiro acesso.'
      : 'Conta criada. Confirme seu e-mail para começar a usar o Vendas.');
  } catch (error) {
    if (ehErroContaJaCadastradaVendas(error)) abrirAvisoContaJaCadastradaVendas();
    else abrirAvisoAcessoVendas('Não foi possível criar a conta', traduzErro(error), 'cadastroCodigoSms');
  } finally {
    confirmandoCadastroSms = false;
    const botaoAtual = document.getElementById('confirmarSmsCadastro');
    if (botaoAtual) {
      botaoAtual.disabled = false;
      botaoAtual.textContent = cadastroSmsValidado ? 'Concluir criação da conta' : 'Validar e criar conta';
    }
  }
}

function normalizarCodigoSmsCadastro(campo) {
  if (!campo) return '';
  const codigo = String(campo.value || '').replace(/\D/g, '').slice(0, 10);
  campo.value = codigo;
  cadastroRascunho.codigoSms = codigo;
  return codigo;
}

function limparCodigoSmsCadastro() {
  cadastroRascunho.codigoSms = '';
  const campo = document.getElementById('cadastroCodigoSms');
  if (campo) campo.value = '';
}

function limparCodigoSmsAoEditar(campo) {
  if (!campo || !String(campo.value || '').trim()) return;
  limparCodigoSmsCadastro();
}

function renderSolicitarAcesso() {
  const solicitacao = state.solicitacaoAcesso;
  if (solicitacao?.status === 'pendente') {
    return `<section class="login-screen approval-wait-screen">${renderMarcaAcesso()}<div class="sheet"><div class="sheet-header"><div><h2>Aguardando aprovação</h2><p class="muted small">O gestor do perfil analisará seu acesso. Esta tela será atualizada automaticamente após a aprovação.</p></div></div><button class="primary approval-wait-exit" onclick="sairSistema()">Sair</button></div></section>`;
  }
  if (vinculoTelefonePendente) {
    return `<section class="login-screen">${renderMarcaAcesso()}<div class="sheet access-request-card"><div class="sheet-header"><div><h2>Confirme seu celular</h2><p class="muted small">Enviamos um código SMS para validar seu número antes de solicitar o acesso.</p></div></div><div class="grid"><label class="access-request-label">Código recebido<div class="login-field">${svgIcon('lock')}<input id="vinculoCodigoSms" inputmode="numeric" autocomplete="one-time-code" placeholder="Digite o código" required></div></label><div id="solicitacaoErro" class="login-error"></div><button class="primary" onclick="confirmarTelefoneVinculo()">Confirmar e solicitar aprovação</button><button class="forgot-link" type="button" onclick="cancelarTelefoneVinculo()">Alterar telefone</button></div></div></section>`;
  }
  const telefoneAtual = String(state.usuario?.telefone || '');
  const telefoneObrigatorio = telefoneAtual ? '' : `<label class="access-request-label">Celular<div class="phone-register-field"><select id="solicitacaoDdi" aria-label="País (DDI)">${opcoesDdi()}</select><div class="login-field">${svgIcon('phone')}<input id="solicitacaoTelefone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="DDD + número" required></div></div></label>`;
  const avisoTelefone = telefoneAtual ? `<p class="muted small">Celular confirmado: <b>${escapeHtml(mascararTelefone(telefoneAtual))}</b>.</p>` : '<p class="muted small">Para sua segurança, confirme um celular por SMS antes de solicitar o acesso.</p>';
  return `<section class="login-screen">${renderMarcaAcesso()}<div class="sheet access-request-card"><div class="sheet-header"><div><h2>Vincular a um perfil</h2><p class="muted small">Seu login foi identificado, mas ainda não possui acesso às vendas. Informe o código recebido do gestor para solicitar a aprovação.</p></div></div><div class="grid"><label class="access-request-label">Código da empresa<div class="login-field">${svgIcon('folder')}<input id="solicitacaoCodigo" autocomplete="off" autocapitalize="characters" placeholder="AVA-XXXXXXXX" required></div></label>${telefoneObrigatorio}${avisoTelefone}<div id="solicitacaoErro" class="login-error"></div><button class="primary" onclick="enviarSolicitacaoAcesso()">Solicitar aprovação</button><button class="forgot-link" type="button" onclick="sairSistema()">Sair da conta</button></div></div></section>`;
}

async function enviarSolicitacaoAcesso() {
  const erro = document.getElementById('solicitacaoErro');
  if (erro) erro.textContent = '';
  const nome = state.usuario?.nome || state.usuario?.email || 'Usuário Vendas';
  const codigo = valor('solicitacaoCodigo').trim().toUpperCase();
  if (!codigo) { if (erro) erro.textContent = 'Informe o código da empresa.'; return; }
  let telefone = String(state.usuario?.telefone || '');
  if (!telefone) {
    const ddi = valor('solicitacaoDdi').replace(/\D/g, '') || '55';
    const numero = valor('solicitacaoTelefone').replace(/\D/g, '');
    const ehBrasil = ddi === '55';
    if (!numero || (ehBrasil ? numero.length < 10 || numero.length > 11 : numero.length < 6 || numero.length > 15)) {
      if (erro) erro.textContent = ehBrasil ? 'Informe um celular válido com DDD.' : 'Informe um número de celular válido.';
      return;
    }
    telefone = `+${ddi}${numero}`;
    try {
      await enviarSmsCadastro(telefone);
      vinculoTelefonePendente = { codigo, nome, telefone };
      render();
      toast('Código enviado por SMS.');
    } catch (error) { if (erro) erro.textContent = traduzErro(error); }
    return;
  }
  await enviarSolicitacaoComTelefone({ codigo, nome, telefone, erro });
}

async function confirmarTelefoneVinculo() {
  const erro = document.getElementById('solicitacaoErro');
  const codigoSms = valor('vinculoCodigoSms').trim();
  if (!vinculoTelefonePendente || !codigoSms) { if (erro) erro.textContent = 'Digite o código recebido por SMS.'; return; }
  try {
    const resposta = await fetch('/api/sms/verificar-codigo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ telefone: vinculoTelefonePendente.telefone, codigo: codigoSms }) });
    const resultado = await resposta.json().catch(() => ({}));
    if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Código inválido ou expirado.');
    await window.VendasDb.updateUserMetadata({ telefone: vinculoTelefonePendente.telefone });
    state.usuario.telefone = vinculoTelefonePendente.telefone;
    const dados = vinculoTelefonePendente;
    vinculoTelefonePendente = null;
    await enviarSolicitacaoComTelefone({ ...dados, erro });
  } catch (error) { if (erro) erro.textContent = traduzErro(error); }
}

function cancelarTelefoneVinculo() {
  vinculoTelefonePendente = null;
  render();
}

async function enviarSolicitacaoComTelefone({ codigo, nome, telefone, erro }) {
  try {
    const resposta = await window.VendasDb.solicitarAcesso({ codigo, nome, telefone });
    if (resposta?.status === 'ja_adicionada') {
      state.solicitacaoAcesso = { status: 'aprovada' };
      await atualizarVinculoAprovadoComSincronizacaoForcada();
      toast(`A empresa ${resposta.empresa_nome || ''} já está adicionada a esta conta.`.trim());
      return;
    }
    if (resposta?.status === 'aprovada') {
      state.solicitacaoAcesso = { status: 'aprovada' };
      await atualizarVinculoAprovadoComSincronizacaoForcada();
      toast(`Empresa ${resposta.empresa_nome || ''} vinculada e conteúdos liberados.`.trim());
      return;
    }
    state.solicitacaoAcesso = { status: 'pendente' };
    sincronizarVerificacaoAprovacao();
    render();
  } catch (error) { if (erro) erro.textContent = traduzErro(error); }
}

function mascararTelefone(telefone) {
  const numeros = String(telefone || '').replace(/\D/g, '');
  const brasileiro = numeros.startsWith('55') && numeros.length >= 12 ? numeros.slice(2) : numeros;
  if (brasileiro.length >= 10 && numeros.startsWith('55')) return `(${brasileiro.slice(0, 2)}) ${brasileiro[2] || ''}****-${brasileiro.slice(-4)}`;
  return `${numeros.slice(0, Math.min(3, numeros.length))}••••${numeros.slice(-4)}`;
}

function traduzErro(error) {
  if (error?.persistenciaPendente) return 'Sem confirmação do servidor. A alteração ficou protegida neste aparelho e será reenviada automaticamente quando a conexão estabilizar.';
  if (error?.persistenciaLocalIndisponivel) return 'Não foi possível confirmar no servidor nem proteger a alteração no aparelho. Mantenha esta tela aberta e tente novamente.';
  const texto = String(error?.message || error || 'Erro inesperado.');
  if (error?.code === 'AVANTAVENDAS_SKU_REPETIDO' || (error?.code === '23505' && /vendas_mobile_produtos_conta_sku_unico/.test(texto))) return 'Já existe um produto com este SKU nesta conta. Use outro SKU ou edite o produto existente.';
  const nome = String(error?.name || '');
  if (/invalid login credentials/i.test(texto)) return 'E-mail ou senha incorretos.';
  if (ehErroContaJaCadastradaVendas(texto)) return 'Este e-mail já está vinculado a uma conta.';
  if (/relation .* does not exist/i.test(texto)) return 'O banco do Vendas Mobile ainda não foi instalado.';
  if (/notallowederror/i.test(nome) || /request is not allowed|user denied permission|permission denied/i.test(texto)) return 'Não foi possível concluir a operação. Tente novamente.';
  if (/notsupportederror/i.test(nome) || /not supported|is not supported/i.test(texto)) return 'Este recurso não é compatível com este aparelho ou navegador.';
  if (/networkerror/i.test(nome) || /failed to fetch|network request failed|load failed/i.test(texto)) return 'Não foi possível conectar ao servidor. Confira sua internet e tente novamente.';
  if (/record .* has no field|failed to execute|schema cache|row-level security|duplicate key|foreign key|violat|unauthor|forbidden|\b(?:the|this|request|user agent|platform|current context|permission)\b/i.test(texto)) return 'Não foi possível concluir a operação. Tente novamente em instantes.';
  const parecePortugues = /[áàâãéêíóôõúç]|\b(?:nao|não|possivel|possível|erro|falha|arquivo|usuario|usuário|conta|pedido|pagamento|cliente|produto|saldo|estoque|empresa|email|e-mail|senha|acesso|dados|cadastro|valor|data|campo|perfil|material|conexao|conexão|tente|voce|você|este|esta|nenhum|nenhuma|informe|selecione|operação)\b/i.test(texto);
  if (/[a-z]/i.test(texto) && !parecePortugues) return 'Não foi possível concluir a operação. Tente novamente em instantes.';
  return texto;
}

function traduzErroCompartilhamento(error) {
  const nome = String(error?.name || '');
  const texto = String(error?.message || error || '');
  if (/aborterror/i.test(nome)) return '';
  if (/notallowederror/i.test(nome) || /request is not allowed|user denied permission|permission denied/i.test(texto)) {
    return 'Tente novamente.';
  }
  if (/notsupportederror|dataerror/i.test(nome) || /not supported|cannot share|can.?share|failed to execute ['"]?share/i.test(texto)) {
    return 'Este arquivo não pode ser compartilhado diretamente neste aparelho. Tente baixá-lo e enviar pelo aplicativo desejado.';
  }
  if (/networkerror/i.test(nome) || /failed to fetch|network request failed|load failed/i.test(texto)) {
    return 'Não foi possível preparar o arquivo. Confira sua internet e tente novamente.';
  }
  return traduzErro(error);
}

function ehErroContaJaCadastradaVendas(error) {
  const texto = String(error?.message || error || '').trim();
  return /user already registered|already registered|user already exists|email.*already.*registered/i.test(texto);
}

function atualizarRegistroPersistido(lista, salvo) {
  const atual = Array.isArray(lista) ? lista : [];
  return atual.some((item) => item.id === salvo.id)
    ? atual.map((item) => item.id === salvo.id ? { ...item, ...salvo } : item)
    : [salvo, ...atual];
}

// O servidor devolve os saldos confirmados na mesma transação do pedido. Isso
// mantém o card Estoque atual sincronizado sem esperar uma nova abertura da
// aplicação e sem repetir no navegador a regra financeira do banco.
function aplicarEstoquesConfirmadosPedido(resposta) {
  const atualizados = Array.isArray(resposta?.estoques_atualizados)
    ? resposta.estoques_atualizados
    : [];
  if (!atualizados.length) return;
  const porProduto = new Map(atualizados.map((item) => [String(item.produto_id || ''), Number(item.estoque || 0)]));
  state.produtos = (state.produtos || []).map((produto) => porProduto.has(String(produto.id))
    ? { ...produto, estoque: porProduto.get(String(produto.id)) }
    : produto);
  revisaoDadosOperacionais += 1;
}

// O Dashboard não mantém totais próprios: ele sempre é calculado a partir de
// vendas e pagamentos confirmados. Esta etapa concentra a atualização após um
// lançamento para que cache e uma eventual tela de Dashboard aberta usem a
// mesma revisão dos dados já conferidos no servidor.
async function atualizarDashboardAposLancamento() {
  revisaoDadosOperacionais += 1;
  await salvarCacheVendas();
  if (state.aba === 'dashboard' && !state.menuAberto) render();
}

async function reconciliarFinanceiroCliente(clienteId, confirmados = {}) {
  if (!backendAtivo || !clienteId) return;
  const revisaoConta = revisaoContaVendasAtiva;
  const contaId = contaVendasDoContextoAtual();
  const revisaoAntesDaConferencia = revisaoDadosOperacionais;
  const dados = await window.VendasDb.loadClientFinancial(clienteId);
  if (!contextoContaVendasPermaneceAtual(revisaoConta, contaId) || revisaoAntesDaConferencia !== revisaoDadosOperacionais) return false;
  // A réplica de leitura pode levar alguns instantes para devolver uma gravação
  // já confirmada pela RPC. Preservamos exatamente a resposta confirmada para
  // não transformar essa pequena latência em um falso erro financeiro.
  const vendasConfirmadas = confirmados.pedido
    ? atualizarRegistroPersistido(dados.vendas || [], confirmados.pedido)
    : (dados.vendas || []);
  const pagamentosConfirmados = confirmados.pagamento
    ? atualizarRegistroPersistido(dados.pagamentos || [], confirmados.pagamento)
    : (dados.pagamentos || []);
  state.vendas = [
    ...vendasConfirmadas,
    ...(state.vendas || []).filter((item) => item.cliente_id !== clienteId
      || (item.__avantaPendenteOffline && !vendasConfirmadas.some((r) => r.id === item.id))),
  ];
  state.pagamentos = [
    ...pagamentosConfirmados,
    ...(state.pagamentos || []).filter((item) => item.cliente_id !== clienteId
      || (item.__avantaPendenteOffline && !pagamentosConfirmados.some((r) => r.id === item.id))),
  ];
  revisaoDadosOperacionais += 1;
}

function valoresMonetariosConferem(valorA, valorB) {
  return Math.round(Number(valorA || 0) * 100) === Math.round(Number(valorB || 0) * 100);
}

// O cache acelera a abertura, mas nunca é a fonte para gravar saldo financeiro.
// Antes de confirmar pedido ou recebimento, recarregamos apenas aquela cliente.
async function saldoFinanceiroConfirmadoCliente(clienteId, pedidoIgnoradoId = '') {
  if (backendAtivo) await reconciliarFinanceiroCliente(clienteId);
  return saldoFinanceiroCliente(clienteId, pedidoIgnoradoId);
}

async function reenviarPendenciasVendas() {
  if (reenviandoPendenciasVendas || !backendAtivo || !navigator.onLine || !state.autenticado || !state.acessoVendas) return;
  reenviandoPendenciasVendas = true;
  let houveAtualizacao = false;
  try {
    const pendencias = await listarPendenciasVendas();
    for (const pendencia of pendencias) {
      const chave = chavePendenciaVendas(pendencia.tipo, pendencia.identificador);
      try {
        if (pendencia.tipo === 'cliente_salvar') {
          const salvo = await window.VendasDb.saveClient(pendencia.payload);
          state.clientes = atualizarRegistroPersistido(state.clientes, salvo);
        } else if (pendencia.tipo === 'cliente_excluir') {
          await window.VendasDb.deleteClient(pendencia.payload.id);
          state.clientes = state.clientes.filter((item) => item.id !== pendencia.payload.id);
        } else if (pendencia.tipo === 'pedido_salvar') {
          const salvo = pendencia.payload.novo
            ? await window.VendasDb.saveOrder(pendencia.payload.pedido)
            : await window.VendasDb.updateOrder(pendencia.payload.pedido);
          aplicarEstoquesConfirmadosPedido(salvo);
          state.vendas = atualizarRegistroPersistido(state.vendas, salvo);
        } else if (pendencia.tipo === 'pedido_excluir') {
          const exclusao = await window.VendasDb.deleteOrder(pendencia.payload.id);
          aplicarEstoquesConfirmadosPedido(exclusao);
          state.vendas = state.vendas.filter((item) => item.id !== pendencia.payload.id);
        } else if (pendencia.tipo === 'pagamento_salvar') {
          const salvo = await window.VendasDb.savePayment(pendencia.payload);
          state.pagamentos = atualizarRegistroPersistido(state.pagamentos, salvo);
        } else if (pendencia.tipo === 'pagamento_atualizar') {
          const salvo = await window.VendasDb.updatePayment(pendencia.payload);
          state.pagamentos = atualizarRegistroPersistido(state.pagamentos, salvo);
        } else if (pendencia.tipo === 'pagamento_excluir') {
          await window.VendasDb.deletePayment(pendencia.payload.id);
          state.pagamentos = state.pagamentos.filter((item) => item.id !== pendencia.payload.id);
        }
        await removerPendenciaVendas(chave);
        houveAtualizacao = true;
      } catch (error) {
        if (!erroTemporarioPersistencia(error)) {
          await removerPendenciaVendas(chave);
          console.error('Pendência operacional rejeitada pelo servidor.', error);
          continue;
        }
        marcarRedeIndisponivelVendas();
        break;
      }
    }
    if (houveAtualizacao) {
      revisaoDadosOperacionais += 1;
      await salvarCacheVendas();
      if (podeAplicarDadosRetomadaVendas()) render();
      else sincronizacaoRetomadaAguardandoTela = true;
    }
  } finally {
    reenviandoPendenciasVendas = false;
    await atualizarIndicadoresSincronizacaoVendas();
  }
}

function comLimiteDeTempo(promessa, mensagem = 'A conexão com o AvantaLab demorou mais que o esperado. Tente novamente.', limiteMs = 15000) {
  let timer;
  return Promise.race([
    promessa,
    new Promise((_, rejeitar) => { timer = window.setTimeout(() => rejeitar(Object.assign(new Error(mensagem), { code: 'AVANTA_TIMEOUT' })), limiteMs); }),
  ]).finally(() => window.clearTimeout(timer));
}

function contaVendasDoContextoAtual() {
  return String(window.VendasDb?.contaAtivaId?.() || state.contaVendasAtiva?.id || '');
}

function contextoContaVendasPermaneceAtual(revisao, contaId) {
  return revisao === revisaoContaVendasAtiva
    && (!contaId || contaVendasDoContextoAtual() === String(contaId));
}

function agendarComplementosAcessoVendas() {
  if (!state.autenticado || !state.acessoVendas || !backendAtivo || !navigator.onLine) return;
  if (complementosAcessoVendasPendente || Date.now() - ultimaAtualizacaoComplementosVendas < 60000) return;
  const usuarioId = state.usuario?.id;
  const contaId = state.contaVendasAtiva?.id;
  const revisao = revisaoContaVendasAtiva;
  const contextoValido = () => state.autenticado && state.usuario?.id === usuarioId
    && contextoContaVendasPermaneceAtual(revisao, contaId);
  // Notificações e atividade nunca seguram o carregamento operacional.
  const tarefa = {};
  complementosAcessoVendasPendente = tarefa;
  window.setTimeout(() => {
    if (!contextoValido()) {
      if (complementosAcessoVendasPendente === tarefa) complementosAcessoVendasPendente = null;
      return;
    }
    ultimaAtualizacaoComplementosVendas = Date.now();
    void Promise.allSettled([
      Promise.resolve().then(() => window.VendasDb.registrarAtividadeAplicativo?.()),
      comLimiteDeTempo(Promise.resolve().then(() => window.VendasDb.estadoNotificacoes?.(permiteSincronizarNotificacoesVendas())),
        'Não foi possível conferir as notificações.', 8000).then((ativa) => {
        if (!contextoValido()) return;
        state.notificacoesAtivas = Boolean(ativa);
        if (state.notificacoesAtivas) marcarPromptNotificacoesVendas('ativado');
        avaliarPromptNotificacoesVendas();
      }),
    ]).finally(() => {
      if (complementosAcessoVendasPendente === tarefa) complementosAcessoVendasPendente = null;
    });
  }, 250);
}

function podeAplicarDadosRetomadaVendas() {
  const campo = document.activeElement;
  const editando = campo instanceof HTMLElement && campo.matches('input, textarea, select, [contenteditable="true"]');
  return !editando && !document.getElementById('sheetBackdrop') && mutacoesDadosEmAndamento === 0
    && state.aba !== 'novo-pedido' && !state.agendaFormAberto && !state.agendaItemMovendo && !state.organizandoSalaBotoes && !arrasteCardsConfiguracoes;
}

async function carregarDadosBackend(mostrarCarregamento = true, manterPreparacaoAteRecursos = false, preservarTelaAtual = false, retomada = false, troca = null) {
  if (trocaContaVendasEmCurso && trocaContaVendasEmCurso !== troca) return;
  const revisaoAoIniciar = revisaoDadosOperacionais;
  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  const requisicaoAtual = ++requisicaoCarregamentoBackendVendas;
  let erroDesteCarregamento = '';
  carregandoBackend = mostrarCarregamento;
  if (mostrarCarregamento) render();
  try {
    const contextoPreparado = contextoAberturaVendas;
    contextoAberturaVendas = null;
    let dados = await comLimiteDeTempo(troca
      ? window.VendasDb.loadAll(null, troca.contaId)
      : window.VendasDb.loadAll(contextoPreparado));
    if (troca && !dados.user) throw Object.assign(new Error('Sessão expirada.'), { status: 401 });
    if (troca && (!dados.acesso || dados.contaVendasAtiva?.id !== troca.contaId)) throw new Error('Não foi possível confirmar o acesso a este perfil.');
    if (dados.user && !troca) {
      const pendente = JSON.parse(localStorage.getItem('avantalab.vendas_mobile.solicitacao_pendente') || 'null');
      if (pendente?.codigo && pendente?.nome) {
        await comLimiteDeTempo(window.VendasDb.solicitarAcesso(pendente));
        localStorage.removeItem('avantalab.vendas_mobile.solicitacao_pendente');
        dados = await comLimiteDeTempo(window.VendasDb.loadAll());
      }
    }
    const contaDaResposta = String(dados.contaVendasAtiva?.id || contaAoIniciar || '');
    if (requisicaoAtual !== requisicaoCarregamentoBackendVendas || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaDaResposta)) return;
    if (retomada && !dados.user) {
      invalidarSessaoRetomadaVendas();
      return;
    }
    const acessoRecusado = !dados.user || !dados.acesso || dados.moduloAtivo === false || dados.premiumBloqueado === true;
    if (retomada && acessoRecusado) {
      limparAcessoOfflineVendas();
      fecharSheet();
    }
    if (retomada && !acessoRecusado && (!podeAplicarDadosRetomadaVendas() || revisaoDadosOperacionais !== revisaoAoIniciar)) {
      sincronizacaoRetomadaAguardandoTela = true;
      return;
    }
    state.autenticado = Boolean(dados.user);
    if (dados.user) {
      state.usuario = {
        ...state.usuario,
        id: dados.user.id,
        nome: dados.user.user_metadata?.nome || dados.user.user_metadata?.full_name || dados.user.user_metadata?.name || dados.user.email || state.usuario.nome,
        email: dados.user.email || state.usuario.email || '',
        telefone: dados.user.phone || dados.user.user_metadata?.telefone || dados.user.user_metadata?.phone || state.usuario.telefone || '',
      };
      if (requisicaoAtual !== requisicaoCarregamentoBackendVendas || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaDaResposta)) return;
      if (!retomada || !preferenciasServidorCarregadas) await inicializarPreferenciasVendasServidor(dados);
      if (requisicaoAtual !== requisicaoCarregamentoBackendVendas || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaDaResposta)) return;
      if (retomada && !acessoRecusado && (!podeAplicarDadosRetomadaVendas() || revisaoDadosOperacionais !== revisaoAoIniciar)) {
        sincronizacaoRetomadaAguardandoTela = true;
        return;
      }
      const houveAlteracaoDuranteCarga = revisaoDadosOperacionais !== revisaoAoIniciar;
      if (!houveAlteracaoDuranteCarga) {
        const agendaLocalLegada = [...(state.agendaItens || [])];
        state.produtos = dados.produtos;
        state.pacotesProdutos = dados.pacotes || [];
        state.clientes = dados.clientes;
        state.vendas = dados.vendas;
        state.pagamentos = dados.pagamentos || [];
        state.agendaItens = normalizarAgendaItensServidor(dados.agenda || []);
        if (!state.agendaItens.length && agendaLocalLegada.length && backendAtivo && window.VendasDb?.saveAgendaItem) {
          await migrarAgendaLocalLegadaParaServidor(agendaLocalLegada);
        }
      }
      if (dados.conteudos !== undefined) state.conteudosVendas = dados.conteudos;
      if (dados.divulgacaoPastas !== undefined) state.divulgacaoPastas = dados.divulgacaoPastas || [];
      if (dados.divulgacaoMateriais !== undefined) state.divulgacaoMateriais = dados.divulgacaoMateriais || [];
      if (!preservarTelaAtual) state.menuAberto = true;
      state.acessoVendas = dados.acesso || null;
      state.solicitacaoAcesso = dados.solicitacao || null;
      state.usuarioSemAcesso = false;
      state.moduloVendasAtivo = dados.moduloAtivo !== false;
      state.premiumVendasBloqueado = dados.premiumBloqueado === true;
      state.estadoAssinaturaVendas = dados.estadoAssinatura || null;
      state.sincronizacaoCatalogo = dados.sincronizacaoCatalogo || { adicionados: 0, ja_recebidos: 0, sem_preco: 0 };
      state.integracaoGestao = dados.integracaoGestao || { base_receita: 'recebidos', pode_configurar: false };
      state.vinculosComerciais = dados.vinculosComerciais || [];
      state.vinculoComercialAtivo = dados.vinculoComercialAtivo || null;
      state.contasVendas = dados.contasVendas || [];
      state.contaVendasAtiva = dados.contaVendasAtiva || null;
      state.perfisFinanceiros = dados.perfisFinanceiros || [];
      const assinaturaCatalogo = window.VendasDb.assinarAtualizacoesCatalogo?.(agendarAtualizacaoCatalogoPublicado, dados.user);
      if (!troca) await assinaturaCatalogo;
      else void Promise.resolve(assinaturaCatalogo).catch((erro) => console.warn('Não foi possível observar o catálogo.', erro));
      if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaDaResposta)) return;
      if (!troca) await salvarCacheVendas();
      else void salvarCacheVendas();
      if (requisicaoAtual !== requisicaoCarregamentoBackendVendas || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaDaResposta)) return;
      ultimaAtualizacaoRetomadaVendas = Date.now();
      contaLeituraPendenteVendas = '';
      if (troca) return true;
    }
  } catch (error) {
    if (troca) throw error;
    if (requisicaoAtual !== requisicaoCarregamentoBackendVendas || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return;
    console.error(error);
    if (retomada && state.autenticado && !erroSessaoExpiradaVendas(error)
      && ![401, 403].includes(Number(error?.status)) && erroTemporarioPersistencia(error)) {
      sincronizacaoRetomadaAguardandoTela = true;
      contaLeituraPendenteVendas = contaAoIniciar;
      atualizarAcoesCabecalhoSistemaVendas();
      agendarTentativaRedeVendas();
      return; // Falha de leitura em segundo plano não é falha de lançamento.
    }
    if (!preservarTelaAtual) state.autenticado = false;
    erroDesteCarregamento = traduzErro(error);
  } finally {
    if (!troca && requisicaoAtual !== requisicaoCarregamentoBackendVendas) return;
    // A troca mantém a Sala visível; seu coordenador decide sucesso ou recuperação.
    if (!troca) {
      carregandoBackend = false;
      if (!retomada) {
        provedorOAuthNativoPendente = '';
        limparLoginSocialPendenteVendas();
      }
      if (!retomada || !state.autenticado || !state.acessoVendas || state.premiumVendasBloqueado || state.moduloVendasAtivo === false || podeAplicarDadosRetomadaVendas()) render();
      else sincronizacaoRetomadaAguardandoTela = true;
      if (!manterPreparacaoAteRecursos) liberarAlturaPreparacao();
      if (erroDesteCarregamento) toast(erroDesteCarregamento, { tipo: 'erro' });
    }
  }
}

async function carregarConteudosSecundariosVendas(renderizar = true) {
  if (
    conteudosSecundariosCarregando
    || !backendAtivo
    || !state.autenticado
    || !state.acessoVendas
    || state.moduloVendasAtivo === false
    || state.premiumVendasBloqueado
    || !window.VendasDb?.carregarConteudosSecundarios
  ) return;
  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  const requisicaoAtual = ++requisicaoConteudosSecundariosVendas;
  conteudosSecundariosCarregando = true;
  if (renderizar && !conteudosSecundariosCarregados && ['divulgacao', 'informacoes', 'novidades'].includes(state.aba)) render();
  try {
    const dados = await window.VendasDb.carregarConteudosSecundarios();
    if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return;
    state.conteudosVendas = dados.conteudos || [];
    atualizarContadoresNovidades();
    state.divulgacaoPastas = dados.divulgacaoPastas || [];
    state.divulgacaoMateriais = dados.divulgacaoMateriais || [];
    conteudosSecundariosCarregados = true;
    await salvarCacheVendas();
  } catch (error) {
    if (contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) {
      console.warn('Não foi possível atualizar novidades e Divulgação em segundo plano.', error);
    }
  } finally {
    if (
      requisicaoAtual !== requisicaoConteudosSecundariosVendas
      || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)
    ) return;
    conteudosSecundariosCarregando = false;
    if (renderizar && ['divulgacao', 'informacoes', 'novidades'].includes(state.aba) && !state.menuAberto) render();
  }
}

async function sincronizarCatalogoAutomaticamente(atualizarTela = false) {
  if (sincronizacaoCatalogoEmAndamento || !backendAtivo || state.moduloVendasAtivo === false || !state.acessoVendas) return state.sincronizacaoCatalogo;
  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  sincronizacaoCatalogoEmAndamento = true;
  try {
    const sincronizacao = await window.VendasDb.sincronizarCatalogoVendas();
    if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return state.sincronizacaoCatalogo;
    state.sincronizacaoCatalogo = sincronizacao || { adicionados: 0, ja_recebidos: 0, sem_preco: 0 };
    if (Number(state.sincronizacaoCatalogo.adicionados || 0) > 0) {
      const catalogo = await window.VendasDb.listarCatalogoVendas();
      if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return state.sincronizacaoCatalogo;
      state.produtos = catalogo.produtos;
      state.pacotesProdutos = catalogo.pacotes;
      const campoAtivo = document.activeElement;
      const editando = campoAtivo instanceof HTMLElement && campoAtivo.matches('input, textarea, select, [contenteditable="true"]');
      if (atualizarTela || (state.aba === 'produtos' && !editando)) render();
    }
    void salvarCacheVendas();
    return state.sincronizacaoCatalogo;
  } finally {
    sincronizacaoCatalogoEmAndamento = false;
  }
}

function agendarAtualizacaoCatalogoPublicado() {
  if (!backendAtivo || !state.autenticado) return;
  if (timerAtualizacaoCatalogo) window.clearTimeout(timerAtualizacaoCatalogo);
  timerAtualizacaoCatalogo = window.setTimeout(() => {
    timerAtualizacaoCatalogo = null;
    void atualizarCatalogoPublicadoAutomaticamente();
  }, 120);
}

async function atualizarCatalogoPublicadoAutomaticamente() {
  if (trocaContaVendasEmCurso) return;
  if (atualizacaoCatalogoEmAndamento || !backendAtivo || !state.autenticado) return;
  if (carregandoBackend || preparandoRecursosSala) {
    agendarAtualizacaoCatalogoPublicado();
    return;
  }
  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  atualizacaoCatalogoEmAndamento = true;
  try {
    const catalogo = await window.VendasDb.listarCatalogoVendas();
    if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return;
    state.produtos = catalogo.produtos;
    state.pacotesProdutos = catalogo.pacotes;
    await salvarCacheVendas();
    const campoAtivo = document.activeElement;
    const editando = campoAtivo instanceof HTMLElement && campoAtivo.matches('input, textarea, select, [contenteditable="true"]');
    if (!editando) render();
  } catch (error) {
    console.warn('Não foi possível aplicar a atualização imediata do catálogo.', error);
  } finally {
    atualizacaoCatalogoEmAndamento = false;
  }
}

function renderizarProdutosPreservandoRolagem(posicao) {
  if (state.aba !== 'produtos' || state.menuAberto) return;
  render();
  requestAnimationFrame(() => rolarConteudoPrincipalVendas(posicao));
}

async function atualizarProdutos() {
  if (produtosAtualizando) return;
  if (!backendAtivo || !window.VendasDb?.listarCatalogoVendas) {
    toast('Não foi possível atualizar os produtos neste momento.');
    return;
  }
  if (!navigator.onLine) {
    toast('Conecte-se à internet para atualizar os produtos.');
    return;
  }

  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  const posicaoAnterior = posicaoRolagemPrincipalVendas();
  const iniciadoEm = performance.now();
  produtosAtualizando = true;
  renderizarProdutosPreservandoRolagem(posicaoAnterior);
  await new Promise((resolve) => requestAnimationFrame(resolve));

  try {
    try {
      await sincronizarCatalogoAutomaticamente(false);
    } catch (error) {
      // A atualização manual da lista ainda deve funcionar mesmo se a
      // verificação de publicações novas estiver momentaneamente indisponível.
      console.warn('Não foi possível verificar novas publicações de catálogo.', error);
    }
    const catalogo = await window.VendasDb.listarCatalogoVendas();
    if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return;
    state.produtos = catalogo.produtos;
    state.pacotesProdutos = catalogo.pacotes;
    await salvarCacheVendas();
    toast('Produtos atualizados.');
  } catch (error) {
    console.warn('Não foi possível atualizar os produtos.', error);
    if (contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) {
      toast('Não foi possível atualizar os produtos. Tente novamente.');
    }
  } finally {
    const esperaMinima = Math.max(0, 520 - (performance.now() - iniciadoEm));
    if (esperaMinima) await new Promise((resolve) => window.setTimeout(resolve, esperaMinima));
    produtosAtualizando = false;
    if (contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) {
      renderizarProdutosPreservandoRolagem(posicaoAnterior);
    }
  }
}

async function prepararSelecaoSistemaAntesDosDadosVendas() {
  prepararOrigemAcessoVendas();
  const user = await limitarAcessoWebVendas(window.VendasDb.currentUser());
  const acessoVendas = await limitarAcessoWebVendas(window.VendasDb.buscarAcessoVendas(user));
  let entradaPelaGestao = false;
  try { entradaPelaGestao = sessionStorage.getItem(ENTRADA_VENDAS_PELA_GESTAO_KEY) === '1'; } catch { /* armazenamento indisponível */ }
  state.autenticado = Boolean(user && acessoVendas.acesso);
  state.usuarioSemAcesso = Boolean(user && !acessoVendas.acesso);
  state.acessoVendas = acessoVendas.acesso || null;
  state.solicitacaoAcesso = acessoVendas.solicitacao || null;
  state.moduloVendasAtivo = acessoVendas.moduloAtivo !== false;
  state.premiumVendasBloqueado = acessoVendas.premiumBloqueado === true;
  state.estadoAssinaturaVendas = acessoVendas.estadoAssinatura || null;
  state.contasVendas = acessoVendas.contasVendas || [];
  state.contaVendasAtiva = acessoVendas.contaVendasAtiva || null;
  if (user) {
    state.usuario = {
      ...state.usuario,
      id: user.id,
      nome: user.user_metadata?.nome || user.user_metadata?.full_name || user.user_metadata?.name || user.email || state.usuario.nome,
      email: user.email || state.usuario.email || '',
      telefone: user.phone || user.user_metadata?.telefone || user.user_metadata?.phone || state.usuario.telefone || '',
    };
  }
  try {
    await window.VendasDb.assinarAtualizacoesVinculo?.(agendarAtualizacaoVinculoAprovado, user);
  } catch (error) {
    console.warn('O canal de atualização do vínculo não pôde ser iniciado; a verificação periódica continuará ativa.', error);
  }
  sincronizarVerificacaoAprovacao();
  contextoAberturaVendas = user ? {
    user,
    acessoVendas,
    contasVendas: state.contasVendas,
    contaId: state.contaVendasAtiva?.id || '',
  } : null;
  if (entradaPelaGestao && acessoVendas.acesso?.empresa_id) {
    try {
      sessionStorage.setItem(`avantalab_mobile_sistema_sessao_${acessoVendas.acesso.empresa_id}`, 'vendas');
      sessionStorage.removeItem(ENTRADA_VENDAS_PELA_GESTAO_KEY);
    } catch { /* navegação continua sem armazenamento local */ }
  }
  salvarAcessoOfflineVendas();
  if (!state.autenticado || !state.moduloVendasAtivo) return false;
  return false;
}

async function carregarSistemaVendasCompleto() {
  const revisaoNavegacaoAoIniciar = revisaoNavegacaoManual;
  let contextoRestaurado = null;
  carregandoBackend = true;
  preparandoRecursosSala = true;
  render();
  try {
    // Imagens não concedem acesso e não podem bloquear uma sessão autorizada.
    void prepararRecursosSalaBotoes();
    const cache = await lerCacheVendas();
    const restauradoDoCache = restaurarCacheVendas(cache);
    if (restauradoDoCache) {
      contextoRestaurado = restaurarContextoRetomadaVendas();
      dadosOperacionaisCarregando = false;
      atualizarProgressoPreparacao('data', 1, 1, 'Dados recentes restaurados');
      await concluirPreparacaoInicialVendas();
      carregandoBackend = false;
      preparandoRecursosSala = false;
      render();
      if (contextoRestaurado) requestAnimationFrame(() => {
        if (revisaoNavegacaoManual === revisaoNavegacaoAoIniciar) rolarConteudoPrincipalVendas(contextoRestaurado.rolagem);
      });
      liberarAlturaPreparacao();
      await carregarDadosBackend(false, true, true, true);
    } else {
      // Na primeira abertura, a sala autorizada abre sem esperar imagens.
      // Os dados essenciais continuam com indicador local dentro do módulo.
      dadosOperacionaisCarregando = true;
      const dadosIniciais = carregarDadosBackend(false, true, true);
      await concluirPreparacaoInicialVendas();
      carregandoBackend = false;
      preparandoRecursosSala = false;
      render();
      liberarAlturaPreparacao();
      await dadosIniciais;
      dadosOperacionaisCarregando = false;
      render();
    }
  } finally {
    carregandoBackend = false;
    preparandoRecursosSala = false;
    // A sala é o destino inicial, mas uma navegação feita enquanto a atualização
    // em segundo plano termina tem prioridade e não pode ser sobrescrita.
    if (!contextoRestaurado && revisaoNavegacaoManual === revisaoNavegacaoAoIniciar) {
      state.aba = 'dashboard';
      state.menuAberto = true;
    }
    if (podeAplicarDadosRetomadaVendas()) render();
    else sincronizacaoRetomadaAguardandoTela = true;
    void atualizarIndicadoresSincronizacaoVendas();
    liberarAlturaPreparacao();
    agendarComplementosAcessoVendas();
    window.setTimeout(() => {
      carregarConteudosSecundariosVendas(false).catch((error) => console.warn('Não foi possível carregar conteúdos secundários.', error));
      sincronizarCatalogoAutomaticamente().catch((error) => console.warn('Não foi possível sincronizar o catálogo em segundo plano.', error));
      reenviarPendenciasVendas().catch((error) => console.warn('Não foi possível reenviar alterações pendentes.', error));
    }, 160);
  }
}

function solicitacaoVendasAguardandoAprovacao() {
  return state.solicitacaoAcesso?.status === 'pendente' && Boolean(state.usuario?.id);
}

function sincronizarVerificacaoAprovacao() {
  if (!solicitacaoVendasAguardandoAprovacao()) {
    if (timerVerificacaoAprovacao) window.clearInterval(timerVerificacaoAprovacao);
    timerVerificacaoAprovacao = null;
    return;
  }
  if (timerVerificacaoAprovacao) return;
  timerVerificacaoAprovacao = window.setInterval(
    () => agendarAtualizacaoVinculoAprovado('verificacao'),
    INTERVALO_VERIFICACAO_APROVACAO_MS,
  );
}

function agendarAtualizacaoVinculoAprovado() {
  if (!backendAtivo || !state.usuario?.id) return;
  if (timerAtualizacaoVinculo) window.clearTimeout(timerAtualizacaoVinculo);
  timerAtualizacaoVinculo = window.setTimeout(() => {
    timerAtualizacaoVinculo = null;
    void atualizarVinculoAprovadoAutomaticamente();
  }, 450);
}

async function atualizarVinculoAprovadoComSincronizacaoForcada() {
  atualizacaoVinculoForcada = true;
  try {
    await atualizarVinculoAprovadoAutomaticamente();
  } finally {
    atualizacaoVinculoForcada = false;
  }
}

async function atualizarVinculoAprovadoAutomaticamente() {
  const forcarAtualizacao = atualizacaoVinculoForcada;
  if (atualizandoVinculoAprovado || !backendAtivo || !state.usuario?.id) return;
  if (carregandoBackend || preparandoRecursosSala) {
    agendarAtualizacaoVinculoAprovado();
    return;
  }
  atualizandoVinculoAprovado = true;
  const aguardavaAprovacao = solicitacaoVendasAguardandoAprovacao();
  const empresaAnteriorId = state.vinculoComercialAtivo?.empresa_id || '';
  try {
    if (!state.autenticado || state.usuarioSemAcesso) {
      await prepararSelecaoSistemaAntesDosDadosVendas();
      if (state.autenticado && state.acessoVendas) {
        state.usuarioSemAcesso = false;
        await carregarSistemaVendasCompleto();
      } else {
        render();
      }
    } else {
      await carregarDadosBackend(false, false, true, true);
    }
    const empresaAtualId = state.vinculoComercialAtivo?.empresa_id || '';
    if (state.autenticado && empresaAtualId && (forcarAtualizacao || aguardavaAprovacao || empresaAtualId !== empresaAnteriorId)) {
      // A aprovação não pode depender de reiniciar o navegador: primeiro
      // atualiza as três fontes de conteúdo e então traz o catálogo para a
      // conta que recebeu o vínculo comercial.
      await Promise.all([
        carregarConteudosSecundariosVendas(false),
        sincronizarCatalogoAutomaticamente(true),
      ]);
      const empresaNome = state.vinculoComercialAtivo?.empresa_nome || state.acessoVendas?.empresa_nome || 'empresa';
      toast(`Vínculo com ${empresaNome} aprovado. Conteúdos atualizados.`);
    }
  } catch (error) {
    console.warn('Não foi possível atualizar o vínculo automaticamente.', error);
  } finally {
    atualizandoVinculoAprovado = false;
    sincronizarVerificacaoAprovacao();
  }
}

async function inicializarApp() {
  // A sala continua sendo o destino padrão. Uma posição recente só será
  // recuperada após confirmar acesso e restaurar o cache da mesma conta.
  state.aba = 'dashboard';
  state.menuAberto = true;
  state.busca = '';
  buscaAplicada = '';
  if (!backendAtivo) {
    carregandoBackend = false;
    state.autenticado = true;
    render();
    toast('Modo local: conexão Supabase indisponível.');
    return;
  }
  window.__avantalabReiniciarProgressoVendas?.('Validando sua sessão');
  carregandoBackend = true;
  state.autenticado = false;
  state.usuarioSemAcesso = false;
  render();
  window.requestAnimationFrame(() => {
    const campoAtivo = document.activeElement;
    if (campoAtivo instanceof HTMLElement && campoAtivo.closest('.login-screen')) campoAtivo.blur();
  });
  try {
    if (deveEncerrarSessaoSalvaVendas()) {
      await limitarAcessoWebVendas(window.VendasDb.signOut());
      limparPreferenciaSessaoVendas();
      limparLoginSocialPendenteVendas();
      carregandoBackend = false;
      render();
      liberarAlturaPreparacao();
      return;
    }
    if (!ehAplicativoNativoVendas() && !loginSocialPendente && navigator.onLine === false) {
      if (restaurarAcessoOfflineVendas()) {
        atualizarProgressoPreparacao('auth', 1, 1, 'Modo offline restaurado');
        carregandoBackend = false;
        await carregarSistemaVendasCompleto();
        return;
      }
      if (mostrarRecuperacaoAcessoWebVendas()) return;
    }
    const aguardandoProvedorNativo = ehAplicativoNativoVendas() && Boolean(loginSocialPendente);
    const sessaoAtiva = loginSocialPendente && !aguardandoProvedorNativo
      ? await comLimiteDeTempo(aguardarSessaoSocialVendas(), 'Não foi possível concluir o login social.', 12000)
      : await comLimiteDeTempo(window.VendasDb.hasSession(), 'Não foi possível restaurar sua sessão.', 10000);
    atualizarProgressoPreparacao('auth', 1, 1, sessaoAtiva ? 'Sessão restaurada' : 'Sessão não encontrada');
    if (!sessaoAtiva) {
      if (aguardandoProvedorNativo) {
        // Dez segundos limitam a confirmação de uma sessão retornada, não o
        // tempo que a pessoa pode precisar para autorizar Google ou Apple.
        carregandoBackend = false;
        render();
        return;
      }
      if (restaurarAcessoOfflineVendas()) {
        atualizarProgressoPreparacao('auth', 1, 1, 'Modo offline restaurado');
        carregandoBackend = false;
        await carregarSistemaVendasCompleto();
        return;
      }
      carregandoBackend = false;
      provedorOAuthNativoPendente = '';
      limparLoginSocialPendenteVendas();
      if (navigator.onLine === false && mostrarRecuperacaoAcessoWebVendas()) return;
      render();
      liberarAlturaPreparacao();
      return;
    }
    renovarSessaoPersistenteVendas(true);
    if (loginSocialPendente) registrarPreferenciaSessaoVendas(lembrarMeAtivoVendas());
    await sincronizarLoginLembradoComSessaoVendas();
    await concluirAcessoAutenticadoVendas();
  } catch (error) {
    console.error('Falha ao inicializar o Vendas Mobile.', error);
    if (restaurarAcessoOfflineVendas()) {
      carregandoBackend = false;
      preparandoRecursosSala = false;
      state.autenticado = true;
      await carregarSistemaVendasCompleto();
      return;
    }
    carregandoBackend = false;
    preparandoRecursosSala = false;
    provedorOAuthNativoPendente = '';
    state.autenticado = false;
    state.usuarioSemAcesso = false;
    limparLoginSocialPendenteVendas();
    if (mostrarRecuperacaoAcessoWebVendas(error)) return;
    render();
    liberarAlturaPreparacao();
    toast(`${traduzErro(error)} Atualize a página e tente novamente.`);
  }
}

async function aguardarSessaoSocialVendas() {
  const limite = Date.now() + 10000;
  while (Date.now() < limite) {
    if (await window.VendasDb.hasSession()) return true;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return false;
}

function renderConteudo() {
  if (dadosOperacionaisCarregando && ['dashboard', 'produtos', 'clientes', 'vender', 'novo-pedido', 'vendas', 'importar', 'configuracoes'].includes(state.aba)) {
    const progresso = window.__AVANTALAB_VENDAS_PROGRESSO__ || {};
    const percentual = Math.max(0, Math.min(100, Number(progresso.valor || 0)));
    const rotulo = escapeHtml(progresso.rotulo || 'Sincronizando informações do perfil');
    return `<section class="module-page module-local-loading" role="status" aria-live="polite" aria-busy="true"><div class="publication-empty material-local-loading"><span class="loader" aria-hidden="true"></span><h3>Carregando informações</h3><p id="dataProgressLabel">${rotulo}</p><div class="module-local-progress" aria-label="Progresso da sincronização"><i id="dataProgressBar" style="width:${percentual}%"></i></div><b id="dataProgressValue" class="module-local-progress-value">${percentual}%</b></div></section>`;
  }
  if (state.aba === 'dashboard') return renderDashboard();
  if (state.aba === 'produtos') return renderProdutos();
  if (state.aba === 'clientes') return renderClientes();
  if (state.aba === 'vender') return renderPagamentos();
  if (state.aba === 'novo-pedido') return renderVender();
  if (state.aba === 'vendas') return renderVendas();
  if (state.aba === 'importar') return renderImportar();
  if (state.aba === 'configuracoes') return renderConfiguracoes();
  return renderModuloEmBreve();
}

function rankingClientesDashboard(vendas) {
  const mapa = new Map();
  vendas.filter((venda) => venda.cliente_id).forEach((venda) => {
    const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
    const atual = mapa.get(venda.cliente_id) || { nome: cliente?.nome || 'Cliente', total: 0, pedidos: 0 };
    atual.total += Number(venda.total || 0);
    atual.pedidos += 1;
    mapa.set(venda.cliente_id, atual);
  });
  return [...mapa.values()].sort((a, b) => b.total - a.total);
}

function criarAgrupadorProdutosRelatorio(adicionais = []) {
  // Somente leitura: une retratos históricos por SKU OU nome, sem regravar itens.
  const contaAtual = String(state.contaVendasAtiva?.id || 'local');
  const pais = [], chaves = [], aliases = new Map(), semIdentificacao = new WeakMap();
  const normalizarNome = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
  const tokens = (item,conta) => [
    item.produto_id ? `id:${item.produto_id}` : '',
    String(item.produto_sku || '').trim() ? `sku:${String(item.produto_sku).trim().toUpperCase()}` : '',
    normalizarNome(item.produto_nome) ? `nome:${normalizarNome(item.produto_nome)}` : '',
  ].filter(Boolean).map(t => JSON.stringify([String(conta || contaAtual),t]));
  const raiz = n => { while (pais[n] !== n) { pais[n] = pais[pais[n]]; n = pais[n]; } return n; };
  const registrar = (item,conta) => {
    const n=pais.length, ts=tokens(item,conta); pais.push(n);
    const sku=String(item.produto_sku || '').trim().toUpperCase();
    const chave=String(item.produto_id || (sku ? `sku:${sku}` : `nome:${normalizarNome(item.produto_nome) || `sem-identificacao-${n}`}`));
    chaves.push(String(conta || contaAtual)===contaAtual ? chave : JSON.stringify([conta,chave]));
    if (!ts.length) semIdentificacao.set(item,n);
    ts.forEach(t => { if (aliases.has(t)) { const a=raiz(n),b=raiz(aliases.get(t)); pais[Math.max(a,b)]=Math.min(a,b); } else aliases.set(t,n); });
  };
  (state.produtos || []).forEach(p => registrar({produto_id:p.id,produto_sku:p.sku,produto_nome:p.nome},p.conta_id));
  [...(state.vendas || []),...adicionais].forEach(v => (v.itens || []).forEach(i => registrar(i,v.conta_id)));
  return (item,conta=contaAtual) => {
    const token=tokens(item,conta).find(t=>aliases.has(t));
    const n=token ? aliases.get(token) : semIdentificacao.get(item);
    return n===undefined ? String(item.produto_id || item.produto_sku || item.produto_nome || '') : chaves[raiz(n)];
  };
}

function rankingProdutosDashboard(vendas) {
  const mapa = new Map();
  const chaveAgrupada = criarAgrupadorProdutosRelatorio(vendas);
  vendas.forEach((venda) => (venda.itens || []).forEach((item) => {
    if (itemPedidoBonificado(item)) return;
    const chaveProduto = chaveAgrupada(item,venda.conta_id);
    const atual = mapa.get(chaveProduto) || { nome: item.produto_nome || 'Produto', qtd: 0, total: 0 };
    atual.qtd += Number(item.quantidade || 0);
    atual.total += Number(item.total ?? Number(item.quantidade || 0) * Number(item.preco || item.preco_unitario || 0));
    mapa.set(chaveProduto, atual);
  }));
  return [...mapa.values()].sort((a, b) => b.qtd - a.qtd).slice(0, 10);
}

function resumoConsignadosDashboard() {
  const pedidos = state.vendas.filter(pedidoConsignadoAtivo);
  const produtos = new Map();
  const chaveAgrupada = criarAgrupadorProdutosRelatorio();
  pedidos.forEach((pedido) => (pedido.itens || []).forEach((item) => {
    if (itemPedidoBonificado(item)) return;
    const chave = chaveAgrupada(item,pedido.conta_id);
    const atual = produtos.get(chave) || { chave: String(chave || ''), nome: item.produto_nome || 'Produto', quantidade: 0 };
    atual.quantidade += Number(item.quantidade || 0);
    produtos.set(chave, atual);
  }));
  const listaProdutos = [...produtos.values()].sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, 'pt-BR'));
  return {
    pedidos,
    total: pedidos.reduce((soma, pedido) => soma + Number(pedido.total || 0), 0),
    quantidade: listaProdutos.reduce((soma, item) => soma + item.quantidade, 0),
    produtos: listaProdutos,
  };
}

const cardsExpansiveisDashboard = {
  consignado: { titulo: 'Estoque consignado', conteudo: 'dashboardConsignadoConteudo' },
  clientes: { titulo: 'Top clientes', conteudo: 'dashboardTopClientesConteudo' },
};
let dashboardTopClientesExpandido = false;
let quadroExpansaoCardDashboard = 0;

function botaoExpandirCardDashboard(chave, expandido) {
  const { titulo, conteudo } = cardsExpansiveisDashboard[chave];
  const texto = expandido ? 'Recolher' : 'Expandir';
  return `<button type="button" class="dashboard-consignment-toggle" onclick="alternarCardDashboard('${chave}')" aria-expanded="${expandido}" aria-controls="${conteudo}" aria-label="${escapeAttr(texto + ' ' + titulo)}"><span>${texto}</span>${svgIconEstavel(expandido ? 'chevron-up' : 'chevron-down')}</button>`;
}

function alinharCardExpandidoDashboard(pagina, cabecalho) {
  const rolagem = elementoRolagemPrincipalVendas();
  const topoArea = rolagem === document.scrollingElement || rolagem === document.documentElement
    ? 0 : rolagem.getBoundingClientRect().top;
  const filtros = pagina.querySelector('.dashboard-sticky-head');
  const topo = Math.max(topoArea, filtros?.getBoundingClientRect().bottom || 0) + 8;
  const destino = Math.max(0, posicaoRolagemPrincipalVendas(rolagem) + cabecalho.getBoundingClientRect().top - topo);
  const limite = rolagem.scrollHeight - rolagem.clientHeight;
  // Um card perto do fim também precisa ter espaço para alcançar o topo.
  const folga = Math.max(0, Math.ceil(destino - limite));
  if (folga) pagina.style.setProperty('--dashboard-expansion-bottom-space', `${folga}px`);
  rolarConteudoPrincipalVendas(destino, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
}

function alternarCardDashboard(chave) {
  if (state.aba !== 'dashboard' || (chave !== 'consignado' && chave !== 'clientes')) return;
  const expandido = chave === 'consignado'
    ? (state.dashboardConsignadosExpandido = !state.dashboardConsignadosExpandido)
    : (dashboardTopClientesExpandido = !dashboardTopClientesExpandido);
  cancelAnimationFrame(quadroExpansaoCardDashboard);
  render();
  const pagina = app.querySelector('.dashboard-page');
  const botao = pagina?.querySelector(`button[aria-controls="${cardsExpansiveisDashboard[chave].conteudo}"]`);
  if (!botao) return;
  // Executar depois da restauração da posição feita por render() no celular.
  quadroExpansaoCardDashboard = requestAnimationFrame(() => {
    if (!botao.isConnected || state.aba !== 'dashboard') return;
    botao.focus({ preventScroll: true });
    if (expandido) alinharCardExpandidoDashboard(pagina, botao.closest('h3'));
  });
}

let distribuicaoConsignadoDashboard = null;

function clientesDoProdutoConsignadoDashboard(chave, ordem = 'quantidade-desc') {
  const clientes = new Map();
  const chaveAgrupada = criarAgrupadorProdutosRelatorio();
  for (const pedido of state.vendas.filter(pedidoConsignadoAtivo)) {
    for (const item of pedido.itens || []) {
      if (itemPedidoBonificado(item) || chaveAgrupada(item,pedido.conta_id) !== String(chave)) continue;
      const quantidade = Number(item.quantidade || 0);
      if (!Number.isFinite(quantidade) || quantidade <= 0) continue;
      const idCliente = String(pedido.cliente_id || '');
      const cadastro = state.clientes.find(cliente => String(cliente.id) === idCliente);
      const linha = clientes.get(idCliente) || { id: idCliente, nome: cadastro?.nome || 'Cliente não localizado', disponivel: Boolean(cadastro), quantidade: 0 };
      linha.quantidade += quantidade;
      clientes.set(idCliente, linha);
    }
  }
  return [...clientes.values()].sort((a, b) => {
    const nome = a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' });
    return ordem === 'nome' ? nome : (ordem === 'quantidade-asc' ? a.quantidade - b.quantidade : b.quantidade - a.quantidade) || nome;
  });
}

function conteudoDistribuicaoConsignadoDashboard() {
  const { chave, ordem } = distribuicaoConsignadoDashboard;
  const clientes = clientesDoProdutoConsignadoDashboard(chave, ordem);
  const total = clientes.reduce((soma, cliente) => soma + cliente.quantidade, 0);
  const proximaQuantidade = ordem === 'quantidade-desc' ? 'quantidade-asc' : 'quantidade-desc';
  return `<div class="consignment-distribution-sort" role="group" aria-label="Ordenar clientes"><button type="button" class="${ordem !== 'nome' ? 'active' : ''}" aria-pressed="${ordem !== 'nome'}" onclick="ordenarDistribuicaoConsignadoDashboard('${proximaQuantidade}')">Quantidade ${ordem === 'quantidade-asc' ? '↑' : '↓'}</button><button type="button" class="${ordem === 'nome' ? 'active' : ''}" aria-pressed="${ordem === 'nome'}" onclick="ordenarDistribuicaoConsignadoDashboard('nome')">Nome A–Z</button></div><div class="consignment-distribution-list">${clientes.length ? clientes.map(cliente => `<div>${cliente.disponivel ? `<button type="button" onclick="abrirClienteDashboard(${escapeAttr(JSON.stringify(cliente.id))})">${escapeHtml(cliente.nome)} ${svgIcon('chevron-right')}</button>` : `<span>${escapeHtml(cliente.nome)}</span>`}<b>${cliente.quantidade.toLocaleString('pt-BR')} un.</b></div>`).join('') : '<p class="muted">Nenhum consignado ativo deste produto.</p>'}</div><div class="dashboard-received-total"><span>${clientes.length} ${clientes.length === 1 ? 'cliente' : 'clientes'}</span><strong>${total.toLocaleString('pt-BR')} unidades</strong></div><p class="muted dashboard-received-hint">Toque no nome para abrir a ficha</p>`;
}

function abrirDistribuicaoConsignadoDashboard(chave) {
  const produto = resumoConsignadosDashboard().produtos.find(item => item.chave === String(chave));
  if (!produto) return;
  distribuicaoConsignadoDashboard = { chave: String(chave), ordem: 'quantidade-desc' };
  sheet(`<div class="sheet-header"><div><h2 id="distribuicaoConsignadoTitulo">Estoque consignado</h2><p class="muted small">${escapeHtml(produto.nome)}</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar estoque consignado">${svgIcon('x')}</button></div><div id="distribuicaoConsignadoConteudo">${conteudoDistribuicaoConsignadoDashboard()}</div>`, 'sheet-backdrop-centered consignment-distribution-backdrop');
  const card = document.querySelector('#sheetBackdrop .sheet');
  card?.setAttribute('role', 'dialog');
  card?.setAttribute('aria-modal', 'true');
  card?.setAttribute('aria-labelledby', 'distribuicaoConsignadoTitulo');
  card?.querySelector('.close')?.focus({ preventScroll: true });
}

function ordenarDistribuicaoConsignadoDashboard(ordem) {
  if (!distribuicaoConsignadoDashboard || !['quantidade-desc', 'quantidade-asc', 'nome'].includes(ordem)) return;
  distribuicaoConsignadoDashboard.ordem = ordem;
  const conteudo = document.getElementById('distribuicaoConsignadoConteudo');
  if (conteudo) {
    conteudo.innerHTML = conteudoDistribuicaoConsignadoDashboard();
    conteudo.querySelector('.consignment-distribution-sort .active')?.focus({ preventScroll: true });
  }
}

function alternarEstoqueDashboard() {
  state.dashboardEstoqueExpandido = !state.dashboardEstoqueExpandido;
  if (!state.dashboardEstoqueExpandido) {
    state.dashboardEstoqueBuscaAberta = false;
    state.dashboardEstoqueBusca = '';
  }
  render();
}

function alternarBuscaEstoqueDashboard() {
  state.dashboardEstoqueBuscaAberta = !state.dashboardEstoqueBuscaAberta;
  if (state.dashboardEstoqueBuscaAberta) state.dashboardEstoqueExpandido = true;
  else state.dashboardEstoqueBusca = '';
  const deveFocar = state.dashboardEstoqueBuscaAberta;
  render();
  if (deveFocar) requestAnimationFrame(() => document.getElementById('dashboardEstoqueBusca')?.focus());
}

function atualizarBuscaEstoqueDashboard(valorBusca) {
  state.dashboardEstoqueBusca = String(valorBusca || '');
  const termo = normalizar(state.dashboardEstoqueBusca.trim());
  const linhas = [...document.querySelectorAll('[data-dashboard-estoque-busca]')];
  let encontrados = 0;
  linhas.forEach((linha) => {
    const corresponde = !termo || String(linha.dataset.dashboardEstoqueBusca || '').includes(termo);
    linha.hidden = !corresponde;
    if (corresponde) encontrados += 1;
  });
  const vazio = document.getElementById('dashboardEstoqueBuscaVazia');
  if (vazio) vazio.hidden = encontrados > 0;
}

function limparBuscaEstoqueDashboard() {
  state.dashboardEstoqueBusca = '';
  const campo = document.getElementById('dashboardEstoqueBusca');
  if (campo) campo.value = '';
  atualizarBuscaEstoqueDashboard('');
  campo?.focus();
}

function ajustarDiasInativosDashboard(delta) {
  state.dashboardDiasInativos = Math.max(1, Math.min(365, Number(state.dashboardDiasInativos || 30) + Number(delta || 0)));
  render();
}

function alternarOrdemClientesInativosDashboard() {
  state.dashboardClientesInativosOrdem = state.dashboardClientesInativosOrdem === 'mais-recente'
    ? 'mais-antiga'
    : 'mais-recente';
  salvarEstado();
  render();
}

function abrirClienteDashboard(clienteId) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  sheet(`<div class="sheet-header"><div><h2>${escapeHtml(cliente.nome)}</h2><p class="muted small">Ficha do cliente</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="dashboard-client-preview">${renderCliente(cliente)}</div>`, 'sheet-backdrop-centered dashboard-client-backdrop');
}

function clientesInativosDashboard() {
  const limiteDias = Math.max(1, Number(state.dashboardDiasInativos || 30));
  const fim = new Date(`${state.filtroFim || isoData(new Date())}T23:59:59`);
  const inicio = new Date(fim);
  inicio.setDate(inicio.getDate() - limiteDias);
  return state.clientes.filter((cliente) => cliente.ativo !== false).map((cliente) => {
    const compras = state.vendas
      .filter((venda) => venda.cliente_id === cliente.id && venda.status !== 'cancelada' && !pedidoEhConsignado(venda) && !pedidoSomenteBonificado(venda))
      .sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em));
    const ultima = compras[0];
    const houveCompraNoPeriodo = compras.some((venda) => {
      const data = new Date(venda.criado_em);
      return data >= inicio && data <= fim;
    });
    const dias = ultima ? Math.floor((fim.getTime() - new Date(ultima.criado_em).getTime()) / 86400000) : null;
    return { id: cliente.id, nome: cliente.nome, ultima, dias, houveCompraNoPeriodo };
  }).filter((item) => !item.houveCompraNoPeriodo)
    .sort((a, b) => {
      const maisRecentesPrimeiro = state.dashboardClientesInativosOrdem === 'mais-recente';
      if (!a.ultima && !b.ultima) return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
      if (!a.ultima) return maisRecentesPrimeiro ? 1 : -1;
      if (!b.ultima) return maisRecentesPrimeiro ? -1 : 1;
      const diferenca = new Date(a.ultima.criado_em).getTime() - new Date(b.ultima.criado_em).getTime();
      return maisRecentesPrimeiro ? -diferenca : diferenca;
    });
}

function pagamentosNoPeriodoDashboard() {
  return (state.pagamentos || []).filter((pagamento) => {
    const dataPagamento = new Date(`${pagamento.data_pagamento || String(pagamento.criado_em || '').slice(0, 10)}T12:00:00`);
    return dataPagamento >= new Date(`${state.filtroInicio}T00:00:00`) && dataPagamento <= new Date(`${state.filtroFim}T23:59:59`);
  });
}

function resumoRecebimentosDashboard() {
  const grupos = new Map();
  const nomes = { pix: 'Pix', dinheiro: 'Dinheiro', 'cartao de credito': 'Cartão de crédito', 'cartao credito': 'Cartão de crédito', 'cartao de debito': 'Cartão de débito', 'cartao debito': 'Cartão de débito', cheque: 'Cheque', boleto: 'Boleto' };
  for (const pagamento of pagamentosNoPeriodoDashboard()) {
    const valor = Number(pagamento.valor || 0);
    if (!Number.isFinite(valor)) continue;
    const formaOriginal = String(pagamento.forma_pagamento || '').trim().replace(/\s+/g, ' ');
    const nome = nomes[normalizar(formaOriginal)] || formaOriginal || 'Não informado';
    const chave = normalizar(nome);
    const grupo = grupos.get(chave) || { nome, centavos: 0 };
    grupo.centavos += Math.round(valor * 100);
    grupos.set(chave, grupo);
  }
  const formas = [...grupos.values()].sort((a, b) => b.centavos - a.centavos || a.nome.localeCompare(b.nome, 'pt-BR'));
  return { formas, total: formas.reduce((soma, grupo) => soma + grupo.centavos, 0) / 100 };
}

function abrirRecebimentosDashboard() {
  const origem = document.activeElement;
  const resumo = resumoRecebimentosDashboard();
  const periodo = `${dataBR(state.filtroInicio + 'T12:00:00')} a ${dataBR(state.filtroFim + 'T12:00:00')}`;
  const linhas = resumo.formas.map((forma) => `<div class="dashboard-received-row"><span class="dashboard-received-icon" aria-hidden="true">${svgIcon('credit-card')}</span><span>${escapeHtml(forma.nome)}</span><strong>${moeda(forma.centavos / 100)}</strong></div>`).join('');
  sheet(`<div class="sheet-header"><div><h2 id="dashboardRecebimentosTitulo">Total recebido</h2><p class="muted small">${escapeHtml(periodo)}</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar recebimentos">${svgIcon('x')}</button></div><p class="muted dashboard-received-intro">Recebimentos por forma de pagamento</p><div class="dashboard-received-list">${linhas || '<p class="muted">Nenhum recebimento neste período.</p>'}</div><div class="dashboard-received-total"><span>Total no período</span><strong>${moeda(resumo.total)}</strong></div><p class="muted dashboard-received-hint">Toque fora do card para fechar</p>`, 'sheet-backdrop-centered dashboard-received-backdrop');
  const wrap = document.getElementById('sheetBackdrop');
  if (!wrap) return;
  const card = wrap.querySelector('.sheet');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'dashboardRecebimentosTitulo');
  wrap.__recebimentosOrigem = origem;
  const fechar = card.querySelector('.close');
  fechar.focus({ preventScroll: true });
  wrap.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); fecharSheet(); }
    if (event.key === 'Tab') { event.preventDefault(); fechar.focus(); }
  });
}

function abrirMetaDashboard() {
  if (state.aba !== 'dashboard') return;
  sheet(`<div class="sheet-header"><h2 id="dashboardMetaTitulo">${svgIcon('target')} Meta do período</h2><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar meta do período">${svgIcon('x')}</button></div>${conteudoMetaPeriodo(totaisPeriodo().total, 'dashboardMetaConfig')}`, 'sheet-backdrop-centered dashboard-goal-backdrop');
  const wrap = document.getElementById('sheetBackdrop');
  const card = wrap?.querySelector('.sheet');
  if (!card) return;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'dashboardMetaTitulo');
  const fundoInerte = app.inert;
  app.inert = true;
  wrap.__aoFecharMetaDashboard = (descartarRetorno) => {
    app.inert = fundoInerte;
    if (!descartarRetorno) document.getElementById('dashboardMetaAbrir')?.focus({ preventScroll: true });
  };
  card.querySelector('.close')?.focus({ preventScroll: true });
  wrap.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      fecharSheet(event);
    } else if (event.key === 'Tab') {
      const controles = card.querySelectorAll('button:not([disabled]), input:not([disabled])');
      const primeiro = controles[0];
      const ultimo = controles[controles.length - 1];
      if (document.activeElement === (event.shiftKey ? primeiro : ultimo)) {
        event.preventDefault();
        (event.shiftKey ? ultimo : primeiro)?.focus({ preventScroll: true });
      }
    }
  });
}

function renderDashboard() {
  const t = totaisPeriodo();
  const totalRecebido = resumoRecebimentosDashboard().total;
  const anosRelatorio = anosRelatorioAnualDashboard();
  const anoRelatorio = anosRelatorio.includes(Number(state.dashboardAnoRelatorio))
    ? Number(state.dashboardAnoRelatorio)
    : anosRelatorio[0];
  const relatorioAnual = resumoAnualDashboard(anoRelatorio);
  const totalAReceber = state.clientes.reduce((soma, cliente) => soma + saldoFinanceiroCliente(cliente.id).debito, 0);
  const clientesTop = rankingClientesDashboard(t.vendasMes);
  const produtosTop = rankingProdutosDashboard(t.vendasMes);
  const consignados = resumoConsignadosDashboard();
  const clientesInativos = clientesInativosDashboard();
  const maiorMovimento = Math.max(t.total, totalRecebido, 1);
  const margemPercentual = t.total > 0 ? (t.margem / t.total) * 100 : 0;
  const progressoMensal = state.metaMensal > 0 ? Math.min(100, t.total / state.metaMensal * 100) : 0;
  const metaAtingida = state.metaMensal > 0 && t.total >= state.metaMensal;
  const evolucaoVendas = evolucaoVendasDashboard();
  const maiorVendaMensal = Math.max(...evolucaoVendas.map((item) => item.total), 1);
  const chaveMesAtual = evolucaoVendas[evolucaoVendas.length - 1]?.chave || '';
  const chaveMesEvolucao = evolucaoVendas.some((item) => item.chave === state.dashboardEvolucaoMesSelecionado)
    ? state.dashboardEvolucaoMesSelecionado
    : chaveMesAtual;
  const vendaMensalSelecionada = evolucaoVendas.find((item) => item.chave === chaveMesEvolucao) || evolucaoVendas[evolucaoVendas.length - 1];
  if (metaAtingida) requestAnimationFrame(() => celebrarMetaAtingida(t.total));
  const tabelaClientes = clientesTop.length ? clientesTop.map((item) => `<tr><td><b>${escapeHtml(item.nome)}</b><small>${item.pedidos} ${item.pedidos === 1 ? 'pedido' : 'pedidos'}</small></td><td>${moeda(item.total)}</td></tr>`).join('') : '<tr><td colspan="2">Nenhuma venda no período.</td></tr>';
  const tabelaInativos = clientesInativos.length ? clientesInativos.map((item) => `<tr class="dashboard-inactive-row" tabindex="0" role="button" onclick="abrirClienteDashboard('${item.id}')" onkeydown="if(event.key==='Enter'||event.key===' ')abrirClienteDashboard('${item.id}')"><td>${escapeHtml(item.nome)}</td><td>${item.ultima ? dataCurtaBR(item.ultima.criado_em) : 'Sem compra'}</td><td>${item.dias ?? '—'}</td></tr>`).join('') : '<tr><td colspan="3">Nenhum cliente sem pedido no período selecionado.</td></tr>';
  const graficoProdutos = produtosTop.length ? produtosTop.map((item) => `<div class="dashboard-bar-row"><span><b>${escapeHtml(item.nome)}</b><small>${item.qtd} un. · ${moeda(item.total)}</small></span><i><em style="width:${Math.max(4, item.qtd / produtosTop[0].qtd * 100)}%"></em></i></div>`).join('') : '<p>Sem vendas de produtos no período.</p>';
  const listaConsignados = consignados.produtos.length ? consignados.produtos.map((item) => `<div role="button" tabindex="0" onclick="abrirDistribuicaoConsignadoDashboard(${escapeAttr(JSON.stringify(item.chave))})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}" aria-label="${escapeAttr(item.nome + ': ver clientes com este produto consignado')}"><span>${escapeHtml(item.nome)}</span><b>${item.quantidade.toLocaleString('pt-BR')} un.</b></div>`).join('') : '<p>Nenhum produto consignado ativo.</p>';
  const produtosEstoque = state.produtos
    .filter((produto) => produto.ativo !== false && produto.estoque_controlado)
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
  const estoquePesquisando = Boolean(state.dashboardEstoqueBuscaAberta);
  const estoqueExpandido = Boolean(state.dashboardEstoqueExpandido);
  const produtosEstoqueVisiveis = estoquePesquisando || estoqueExpandido ? produtosEstoque : produtosEstoque.slice(0, 3);
  const linhasEstoque = produtosEstoqueVisiveis.length
    ? produtosEstoqueVisiveis.map((produto) => {
      const saldoEstoque = Number(produto.estoque || 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
      const unidadeEstoque = String(produto.unidade || 'un').trim() || 'un';
      const buscaEstoque = normalizar([produto.nome, produto.sku, produto.codigo].filter(Boolean).join(' '));
      return `<tr data-dashboard-estoque-busca="${escapeAttr(buscaEstoque)}"><td><b>${escapeHtml(produto.nome || 'Produto')}</b></td><td><b>${saldoEstoque} ${escapeHtml(unidadeEstoque)}</b></td></tr>`;
    }).join('')
    : '<tr><td colspan="2">Nenhum produto com controle de estoque ativo.</td></tr>';
  const limiteInativos = Math.max(1, Number(state.dashboardDiasInativos || 30));
  const inativosMaisRecentesPrimeiro = state.dashboardClientesInativosOrdem === 'mais-recente';
  const rotuloOrdemInativos = inativosMaisRecentesPrimeiro ? 'Recentes primeiro' : 'Antigas primeiro';
  const proximaOrdemInativos = inativosMaisRecentesPrimeiro ? 'mais antigas primeiro' : 'mais recentes primeiro';
  return `
    <section class="dashboard-page">
      <div class="dashboard-sticky-head">
        <section class="page-heading"><div><h2>Dashboard</h2><p>Resultados do período selecionado</p></div><div class="date-filter">${campoDataCentralizado('filtroInicio', state.filtroInicio, 'Início')}${campoDataCentralizado('filtroFim', state.filtroFim, 'Fim')}<button class="filter-button" onclick="aplicarFiltroDashboard()">${svgIcon('filter')}<span>Filtrar</span></button><button class="current-month" onclick="irMesAtual()">${svgIcon('calendar')}<span>${mesReferenciaAtual() ? 'Mês atual' : 'Ir para o mês atual'}</span></button></div></section>
        <section class="month-switcher"><div><button aria-label="Mês anterior" onclick="mudarMes(-1)">${svgIcon('chevron-left')}</button><strong>${nomeMesReferencia()}</strong><button aria-label="Próximo mês" onclick="mudarMes(1)">${svgIcon('chevron-right')}</button></div></section>
      </div>
      <section class="goal-grid">
        <article class="goal-card sales-goal ${metaAtingida ? 'goal-achieved' : ''}"><h3>${svgIcon('target')}<span>Meta Mensal</span><button id="dashboardMetaAbrir" type="button" onclick="abrirMetaDashboard()" aria-label="Configurar metas" aria-haspopup="dialog">${svgIcon('settings')}</button></h3><div class="goal-card-body"><div class="goal-values"><b>Vendas <em>${moeda(t.total)}</em></b><b>Meta <em>${moeda(state.metaMensal)}</em></b></div><div class="progress"><i style="width:${Math.max(2, progressoMensal)}%"></i></div><p>${metaAtingida ? '<b>Meta atingida!</b> Parabéns pela conquista.' : `Faltam <b>${moeda(Math.max(0, state.metaMensal - t.total))}</b> para atingir a meta.`}</p></div></article>
      </section>
      <section class="dashboard-kpis">
        ${kpi('Total Vendido', moeda(t.total), '$')}
        ${kpi('Total Recebido', moeda(totalRecebido), '⌁', 'abrirRecebimentosDashboard()')}
        ${kpi('Saldo a Receber', moeda(totalAReceber), '◷')}
        ${kpi('Clientes Ativos', state.clientes.filter((cliente) => cliente.ativo !== false).length, '♧')}
        ${kpi('Pedidos', t.pedidos.toLocaleString('pt-BR'), '▤')}
        ${kpi('Ticket Médio', moeda(t.ticket), '◈')}
        ${kpi('Itens Vendidos', t.itens.toLocaleString('pt-BR'), '◇')}
        ${kpi('Total Consignado', moeda(consignados.total), '◎')}
      </section>
      <section class="dashboard-sales-evolution-card" aria-label="Evolução das vendas nos últimos 12 meses">
        <header><h3>Evolução das vendas</h3><strong aria-live="polite">${moeda(vendaMensalSelecionada?.total || 0)}</strong></header>
        <div class="dashboard-sales-evolution-bars">
          ${evolucaoVendas.map((item) => {
            const selecionado = item.chave === chaveMesEvolucao;
            const altura = Math.max(8, Math.round(item.total / maiorVendaMensal * 100));
            return `<button type="button" class="dashboard-sales-evolution-bar ${selecionado ? 'is-selected' : ''}" onclick="selecionarEvolucaoVendasDashboard('${item.chave}')" aria-pressed="${selecionado}" aria-label="${escapeHtml(item.descricao)}: ${escapeHtml(moeda(item.total))}"><span><i style="height:${altura}%"></i></span><b>${escapeHtml(item.rotulo)}</b></button>`;
          }).join('')}
        </div>
      </section>
      <section class="dashboard-movement-card"><header><h3>${svgIcon('dollar')} Movimento financeiro</h3><small>${escapeHtml(nomeMesReferencia())}</small></header><div class="dashboard-finance-bars"><div><span>Vendas <b>${moeda(t.total)}</b></span><i><em style="width:${t.total / maiorMovimento * 100}%"></em></i></div><div><span>Recebimentos <b>${moeda(totalRecebido)}</b></span><i><em style="width:${totalRecebido / maiorMovimento * 100}%"></em></i></div></div></section>
      <section class="dashboard-annual-report" aria-labelledby="dashboardAnnualReportTitle">
        <header><h3 id="dashboardAnnualReportTitle">${svgIcon('calendar')}<span>Relatório anual</span></h3><label class="dashboard-annual-year"><span class="sr-only">Ano do relatório anual</span><select onchange="selecionarAnoRelatorioDashboard(this.value)" aria-label="Ano do relatório anual">${anosRelatorio.map((ano) => `<option value="${ano}" ${ano === relatorioAnual.ano ? 'selected' : ''}>${ano}</option>`).join('')}</select></label></header>
        <div class="dashboard-annual-report-grid">
          <article><span>Vendas anuais</span><strong>${moeda(relatorioAnual.vendas)}</strong></article>
          <article><span>Custo anual</span><strong>${moeda(relatorioAnual.custo)}</strong></article>
          <article><span>Recebido anual</span><strong>${moeda(relatorioAnual.recebido)}</strong></article>
          <article class="dashboard-annual-profit"><span>Lucro anual</span><strong>${moeda(relatorioAnual.lucro)}</strong></article>
        </div>
      </section>
      <article class="dashboard-panel dashboard-consignment-card ${state.dashboardConsignadosExpandido ? 'expanded' : ''}"><h3 class="dashboard-consignment-header"><span class="dashboard-consignment-heading"><span class="dashboard-consignment-title">${svgIcon('package')}<span>Estoque consignado</span></span><small>${consignados.pedidos.length} ${consignados.pedidos.length === 1 ? 'consignado ativo' : 'consignados ativos'} · ${consignados.quantidade.toLocaleString('pt-BR')} unidades · ${moeda(consignados.total)}</small></span>${botaoExpandirCardDashboard('consignado', Boolean(state.dashboardConsignadosExpandido))}</h3><div id="dashboardConsignadoConteudo" class="dashboard-consignment-products" ${state.dashboardConsignadosExpandido ? '' : 'hidden'}>${state.dashboardConsignadosExpandido ? listaConsignados : ''}</div></article>
      <section class="dashboard-tables">
        <article class="dashboard-panel dashboard-stock-panel ${estoqueExpandido ? 'is-expanded' : ''}">
          <h3>${svgIcon('package')}<span>Estoque atual</span><span class="dashboard-stock-actions">${estoqueExpandido && produtosEstoque.length > 3 ? `<button type="button" class="dashboard-stock-collapse" onclick="alternarEstoqueDashboard()" aria-expanded="true">Recolher</button>` : ''}<button type="button" class="dashboard-stock-search-toggle" onclick="alternarBuscaEstoqueDashboard()" aria-label="${estoquePesquisando ? 'Fechar busca de produtos' : 'Buscar produto no estoque'}" aria-expanded="${estoquePesquisando}" ${produtosEstoque.length ? '' : 'disabled'}>${svgIcon(estoquePesquisando ? 'x' : 'search')}</button></span></h3>
          ${estoquePesquisando ? `<div class="dashboard-stock-search"><div>${svgIcon('search')}<input id="dashboardEstoqueBusca" type="search" autocomplete="off" enterkeyhint="search" value="${escapeAttr(state.dashboardEstoqueBusca)}" placeholder="Buscar produto" oninput="atualizarBuscaEstoqueDashboard(this.value)"><button type="button" onclick="limparBuscaEstoqueDashboard()" aria-label="Limpar busca">×</button></div></div>` : ''}
          <div class="dashboard-panel-body"><table><thead><tr><th>Produto</th><th>Estoque atual</th></tr></thead><tbody>${linhasEstoque}</tbody></table><p id="dashboardEstoqueBuscaVazia" class="dashboard-stock-empty" hidden>Nenhum produto encontrado.</p>${!estoquePesquisando && !estoqueExpandido && produtosEstoque.length > 3 ? `<button type="button" class="dashboard-stock-expand" onclick="alternarEstoqueDashboard()" aria-expanded="false">Expandir estoque</button>` : ''}</div>
        </article>
        <article class="dashboard-panel dashboard-top-clients ${dashboardTopClientesExpandido ? 'expanded' : ''}"><h3 class="dashboard-consignment-header"><span class="dashboard-consignment-title">${svgIcon('users')}<span>Top clientes</span></span>${botaoExpandirCardDashboard('clientes', dashboardTopClientesExpandido)}</h3><div id="dashboardTopClientesConteudo" class="dashboard-panel-body" ${dashboardTopClientesExpandido ? '' : 'hidden'}>${dashboardTopClientesExpandido ? `<table><thead><tr><th>Cliente</th><th>Total comprado</th></tr></thead><tbody>${tabelaClientes}</tbody></table>` : ''}</div></article>
        <article class="dashboard-panel dashboard-inactive-panel"><h3>${svgIcon('calendar')}<span>Clientes sem compra</span><span class="dashboard-inactive-actions"><button type="button" class="dashboard-inactive-sort" onclick="alternarOrdemClientesInativosDashboard()" aria-label="Ordenar última compra: ${proximaOrdemInativos}" title="${rotuloOrdemInativos}">${svgIcon(inativosMaisRecentesPrimeiro ? 'chevron-up' : 'chevron-down')}<span>${rotuloOrdemInativos}</span></button><span class="dashboard-days-control"><button type="button" onclick="ajustarDiasInativosDashboard(-5)" aria-label="Diminuir dias">−</button><b>${limiteInativos} dias</b><button type="button" onclick="ajustarDiasInativosDashboard(5)" aria-label="Aumentar dias">+</button></span></span></h3><p class="dashboard-inactive-help">Sem pedidos nos últimos ${limiteInativos} dias.</p><div class="dashboard-panel-body"><table><thead><tr><th>Cliente</th><th>Última compra</th><th>Dias</th></tr></thead><tbody>${tabelaInativos}</tbody></table></div></article>
        <article class="dashboard-panel"><h3>${svgIcon('package')} Top 10 Produtos</h3><div class="dashboard-panel-body dashboard-product-chart">${graficoProdutos}</div></article>
        <article class="dashboard-panel"><h3>${svgIcon('target')} Rentabilidade</h3><div class="dashboard-panel-body profitability-report"><div><span>Receita de vendas</span><b>${moeda(t.total)}</b></div><div><span>Custo dos produtos</span><b>${moeda(t.custo)}</b></div><div class="highlight"><span>Margem de contribuição</span><b>${moeda(t.margem)}</b></div><div><span>Margem sobre vendas</span><b>${margemPercentual.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</b></div><div class="${t.produtosSemCusto ? 'cost-warning' : 'cost-complete'}"><span>Cadastro de custos</span><b>${t.produtosSemCusto ? `${t.produtosSemCusto} ${t.produtosSemCusto === 1 ? 'produto sem custo' : 'produtos sem custo'}` : 'Completo no período'}</b></div></div></article>
      </section>
    </section>
  `;
}

function kpi(label, value, icon = '', acao = '') {
  if (acao) return `<button type="button" class="kpi kpi-clickable" onclick="${acao}" aria-haspopup="dialog" aria-label="${escapeAttr(label + ': ' + value + '. Ver formas de recebimento')}"><div><span>${label}</span><strong>${value}</strong></div><small class="kpi-details" aria-hidden="true">Ver detalhes ›</small></button>`;
  return `<article class="kpi"><div><span>${label}</span><strong>${value}</strong></div><b>${icon}</b></article>`;
}

let relatorioClienteUI = { id: null, ano: null, mes: null, contexto: null };

function periodoRegistroRelatorio(valor) {
  const texto = String(valor || '');
  const data = new Date(/^\d{4}-\d{2}-\d{2}$/.test(texto) ? `${texto}T12:00:00` : texto);
  return Number.isNaN(data.getTime()) ? null : { ano: data.getFullYear(), mes: data.getMonth() };
}

function dadosRelatorioCliente(clienteId, ano) {
  const cliente = state.clientes.find(c => c.id === clienteId);
  const meses = Array.from({ length: 12 }, (_, mes) => ({ mes, compras: 0, pagamentos: 0, pedidos: 0 }));
  const anos = new Map();
  const produtos = new Map();
  const bonificacoes = [];
  let unidades = 0;
  if (!cliente) return { cliente: null, meses, anos: [], produtos: [], bonificacoes, compras: 0, pagamentos: 0, pedidos: 0, unidades, valorBonificado: 0, referenciasAusentes: false };
  const chaveAgrupada = criarAgrupadorProdutosRelatorio();
  const resumoAno = a => { if (!anos.has(a)) anos.set(a, { ano: a, compras: 0, pagamentos: 0, pedidos: 0, numeroPagamentos: 0 }); return anos.get(a); };
  (state.vendas || []).filter(v => v.cliente_id === clienteId && v.status !== 'cancelada' && !pedidoEhConsignado(v)).forEach(v => {
    const periodo = periodoRegistroRelatorio(v.criado_em);
    if (!periodo) return;
    const resumo = resumoAno(periodo.ano);
    if (!pedidoSomenteBonificado(v)) {
      const centavos = Math.round(Number(v.total || 0) * 100);
      resumo.compras += centavos; resumo.pedidos++;
      if (periodo.ano === ano) { meses[periodo.mes].compras += centavos; meses[periodo.mes].pedidos++; }
    }
    if (periodo.ano !== ano) return;
    (v.itens || []).forEach(item => {
      const quantidade = Number(item.quantidade || 0);
      if (!Number.isFinite(quantidade) || quantidade <= 0) return;
      const preco = Number(item.preco ?? item.preco_unitario);
      if (itemPedidoBonificado(item)) {
        bonificacoes.push({ produto: item.produto_nome || 'Produto', data: v.criado_em, quantidade, valor: Number.isFinite(preco) && preco > 0 ? Math.round(preco * quantidade * 100) : null });
        return;
      }
      unidades += quantidade;
      const chave = chaveAgrupada(item,v.conta_id);
      const produto = produtos.get(chave) || { chave, nome: item.produto_nome || 'Produto', quantidade: 0, valor: 0 };
      produto.quantidade += quantidade;
      produto.valor += Math.round(Number(item.total ?? quantidade * (Number.isFinite(preco) ? preco : 0)) * 100);
      produtos.set(chave, produto);
    });
  });
  (state.pagamentos || []).filter(p => p.cliente_id === clienteId).forEach(p => {
    const periodo = periodoRegistroRelatorio(p.data_pagamento || p.criado_em);
    if (!periodo) return;
    const valor = Math.round(Number(p.valor || 0) * 100);
    const resumo = resumoAno(periodo.ano);
    resumo.pagamentos += valor; resumo.numeroPagamentos++;
    if (periodo.ano === ano) meses[periodo.mes].pagamentos += valor;
  });
  const resumo = resumoAno(ano);
  return { cliente, meses, anos: [...anos.values()].sort((a,b) => b.ano - a.ano), produtos: [...produtos.values()].sort((a,b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, 'pt-BR')), bonificacoes: bonificacoes.sort((a,b) => String(b.data).localeCompare(String(a.data))), unidades, ...resumo, valorBonificado: bonificacoes.reduce((s,b) => s + (b.valor || 0), 0), referenciasAusentes: bonificacoes.some(b => b.valor === null) };
}

function selecionarClienteRelatorio(idCliente) {
  if (!state.clientes.some(c => c.id === idCliente)) return;
  relatorioClienteUI.id = idCliente; relatorioClienteUI.mes = null; relatorioClienteUI.pesquisaSelecionada = buscaAplicada;
  render();
}

function limparClienteRelatorio() {
  relatorioClienteUI.id = null;
  relatorioClienteUI.mes = null;
  relatorioClienteUI.pesquisaSelecionada = '';
  relatorioClienteUI.selecaoLimpa = true;
  state.busca = '';
  buscaAplicada = '';
  render();
  requestAnimationFrame(() => document.querySelector('.relatorio-cliente-page .client-search-input-wrap input')?.focus());
}

function selecionarAnoClienteRelatorio(ano) {
  const numero = Number(ano);
  if (!Number.isInteger(numero) || numero < 1900 || numero > 2200) return;
  relatorioClienteUI.ano = numero; relatorioClienteUI.mes = null; render();
}

function selecionarMesClienteRelatorio(mes) {
  const numero = Number(mes);
  if (!Number.isInteger(numero) || numero < 0 || numero > 11) return;
  relatorioClienteUI.mes = numero; render();
}

function abrirBonificacoesClienteRelatorio() {
  const dados = dadosRelatorioCliente(relatorioClienteUI.id, relatorioClienteUI.ano);
  if (!dados.cliente) return;
  const linhas = dados.bonificacoes.map(b => `<div class="relatorio-bonus-row"><div><b>${escapeHtml(b.produto)}</b><small>${escapeHtml(dataBR(b.data))}</small></div><span>${b.quantidade.toLocaleString('pt-BR')} un.</span><strong>${b.valor === null ? 'Não registrado' : moeda(b.valor / 100)}</strong></div>`).join('');
  sheet(`<div class="sheet-header"><div><h2 id="relatorioBonusTitulo">Bonificações</h2><p class="muted small">${escapeHtml(dados.cliente.nome)} · ${relatorioClienteUI.ano}</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar bonificações">${svgIcon('x')}</button></div><div class="relatorio-bonus-list">${linhas || '<p class="muted">Nenhuma bonificação neste ano.</p>'}</div><div class="dashboard-received-total"><span>${dados.bonificacoes.reduce((s,b) => s + b.quantidade, 0).toLocaleString('pt-BR')} unidades</span><strong>${moeda(dados.valorBonificado / 100)}</strong></div>${dados.referenciasAusentes ? '<p class="muted small">Total apenas dos valores de referência registrados.</p>' : ''}`, 'sheet-backdrop-centered relatorio-bonus-backdrop');
  const wrap = document.getElementById('sheetBackdrop');
  const card = wrap?.querySelector('.sheet');
  card?.setAttribute('role', 'dialog'); card?.setAttribute('aria-modal', 'true'); card?.setAttribute('aria-labelledby', 'relatorioBonusTitulo');
  if (wrap) wrap.__recebimentosOrigem = document.activeElement;
  const fechar = card?.querySelector('.close'); fechar?.focus({ preventScroll: true });
  wrap?.addEventListener('keydown', e => { if (e.key === 'Escape') fecharSheet(e); if (e.key === 'Tab') { e.preventDefault(); fechar?.focus(); } });
}

function historicoComprasProdutoRelatorio(clienteId, chaveProduto) {
  const compras = new Map();
  const chaveAgrupada = criarAgrupadorProdutosRelatorio();
  for (const venda of state.vendas || []) {
    if (venda.cliente_id !== clienteId || venda.status === 'cancelada' || pedidoEhConsignado(venda)) continue;
    const textoData = String(venda.criado_em || '');
    const data = new Date(/^\d{4}-\d{2}-\d{2}$/.test(textoData) ? `${textoData}T12:00:00` : textoData);
    if (!Number.isFinite(data.getTime())) continue;
    const dia = isoData(data);
    for (const item of venda.itens || []) {
      if (itemPedidoBonificado(item) || chaveAgrupada(item, venda.conta_id) !== chaveProduto) continue;
      const quantidade = Number(item.quantidade);
      if (!Number.isFinite(quantidade) || quantidade <= 0) continue;
      const bruto = item.preco ?? item.preco_unitario;
      const preco = typeof bruto === 'number' || (typeof bruto === 'string' && bruto.trim()) ? Number(bruto) : NaN;
      const centavos = Number.isFinite(preco) && preco >= 0 ? Math.round(preco * 100) : null;
      const chave = JSON.stringify([dia, centavos]);
      const compra = compras.get(chave) || { dia, quantidade: 0, centavos };
      compra.quantidade += quantidade;
      compras.set(chave, compra);
    }
  }
  const linhas = [...compras.values()].sort((a, b) => b.dia.localeCompare(a.dia) || (b.centavos ?? -1) - (a.centavos ?? -1));
  const dias = [...new Set(linhas.map(linha => linha.dia))];
  const ultimaCompra = dias[0] || null;
  // Datas civis em UTC no cálculo: dias com preço diferente contam uma vez,
  // sem diferença causada por horário ou mudanças de fuso.
  const intervaloMedio = dias.length < 2 ? null
    : Math.round((Date.parse(ultimaCompra) - Date.parse(dias.at(-1))) / (86400000 * (dias.length - 1)));
  return { linhas, ultimaCompra, intervaloMedio };
}

function abrirHistoricoComprasProdutoRelatorio(origem) {
  if (state.aba !== 'informacoes' || !origem?.isConnected
    || relatorioClienteUI.contexto !== `${state.usuario?.id || ''}:${state.contaVendasAtiva?.id || ''}`) return;
  const dados = dadosRelatorioCliente(relatorioClienteUI.id, relatorioClienteUI.ano);
  const produto = dados.produtos.find(item => item.chave === origem.dataset.chave);
  if (!dados.cliente || !produto) return;
  const historico = historicoComprasProdutoRelatorio(dados.cliente.id, produto.chave);
  const rotuloData = dia => dia ? dia.split('-').reverse().join('/') : '—';
  const intervalo = historico.intervaloMedio;
  const textoIntervalo = intervalo === null ? 'Ainda sem intervalo para calcular' : `${intervalo} ${intervalo === 1 ? 'dia' : 'dias'}`;
  const linhas = historico.linhas.map(linha => `<tr><td><time datetime="${linha.dia}">${rotuloData(linha.dia)}</time></td><td>${linha.quantidade.toLocaleString('pt-BR')}</td><td>${linha.centavos === null ? 'Não registrado' : moeda(linha.centavos / 100)}</td></tr>`).join('');
  sheet(`
    <div class="sheet-header"><div><h2 id="relatorioComprasTitulo">Histórico de compras</h2><p class="muted small">${escapeHtml(produto.nome)} · ${escapeHtml(dados.cliente.nome)}</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar histórico de compras">${svgIcon('x')}</button></div>
    <div class="relatorio-compras-kpis">
      <div><span>Última compra</span><b>${rotuloData(historico.ultimaCompra)}</b></div>
      <div class="relatorio-compras-intervalo"><span>Intervalo médio</span><b${intervalo === null ? ' class="relatorio-compras-sem-intervalo"' : ''}>${textoIntervalo}</b></div>
    </div>
    <h3 id="relatorioComprasListaTitulo">Histórico completo</h3>
    <div class="relatorio-compras-lista" tabindex="0" role="region" aria-labelledby="relatorioComprasListaTitulo">
      <table aria-label="Compras do produto"><thead><tr><th scope="col">Data da compra</th><th scope="col">Qtd.</th><th scope="col">Valor unitário</th></tr></thead><tbody>${linhas || '<tr><td colspan="3">Nenhuma compra registrada.</td></tr>'}</tbody></table>
    </div>`, 'sheet-backdrop-centered relatorio-compras-backdrop');
  const wrap = document.getElementById('sheetBackdrop');
  if (!wrap) return;
  const card = wrap.querySelector('.sheet');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'relatorioComprasTitulo');
  wrap.__recebimentosOrigem = origem;
  const fechar = card.querySelector('.close');
  const lista = card.querySelector('.relatorio-compras-lista');
  fechar.focus({ preventScroll: true });
  wrap.addEventListener('keydown', event => {
    if (event.key === 'Escape') { fecharSheet(event); return; }
    if (event.key === 'Tab') {
      event.preventDefault();
      (document.activeElement === fechar ? lista : fechar).focus({ preventScroll: true });
    }
  });
}

function abrirInformacoesDoRelatorio() {
  sheet(`<div class="sheet-header"><div><h2>Informações do aplicativo</h2></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar informações">${svgIcon('x')}</button></div>${renderInformacoesVendas()}`, 'sheet-backdrop-centered relatorio-bonus-backdrop');
}

let bibliotecaPdfRelatorioPendente = null;
let gerandoRelatorioPdf = false;

function carregarBibliotecaPdfRelatorio() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  if (bibliotecaPdfRelatorioPendente) return bibliotecaPdfRelatorioPendente;
  bibliotecaPdfRelatorioPendente = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const falhar = () => { script.remove(); bibliotecaPdfRelatorioPendente = null; reject(new Error('Não foi possível preparar o PDF. Tente novamente.')); };
    const timer = setTimeout(falhar, 30000);
    script.src = './vendor/pdf-lib.min.js';
    script.onload = () => { clearTimeout(timer); if (window.PDFLib) resolve(window.PDFLib); else falhar(); };
    script.onerror = () => { clearTimeout(timer); falhar(); };
    document.head.appendChild(script);
  });
  return bibliotecaPdfRelatorioPendente;
}

function prepararDadosPdfRelatorioCliente(clienteId, ano, agora = new Date()) {
  const dados = dadosRelatorioCliente(clienteId, ano);
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone:'America/Sao_Paulo', year:'numeric', month:'numeric' }).formatToParts(agora);
  const anoAtual = Number(partes.find(p => p.type === 'year').value);
  const mesFinal = ano === anoAtual ? Number(partes.find(p => p.type === 'month').value) - 1 : 11;
  const anterior = mesFinal < 11 ? dadosRelatorioCliente(clienteId, ano - 1) : null;
  const mesesPdf = Array.from({length:12}, (_,i) => {
    const deslocamento = mesFinal - 11 + i;
    const anoMes = deslocamento < 0 ? ano - 1 : ano;
    const mes = (deslocamento + 12) % 12;
    return { ...(anoMes === ano ? dados : anterior).meses[mes], ano:anoMes };
  });
  return { ...dados, mesesPdf };
}

async function carregarLogoPdfRelatorio() {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 15000);
  try {
    const resposta = await fetch('./assets/logo-avantalab-relatorio.png', {signal:controle.signal});
    if (!resposta.ok) throw new Error('Não foi possível carregar o logo do relatório.');
    return await resposta.arrayBuffer();
  } finally { clearTimeout(timer); }
}

async function gerarBytesPdfRelatorioCliente(dados, ano, biblioteca, logoBytes) {
  const { PDFDocument, StandardFonts, rgb } = biblioteca;
  const doc = await PDFDocument.create();
  const fonte = await doc.embedFont(StandardFonts.Helvetica);
  const negrito = await doc.embedFont(StandardFonts.HelveticaBold);
  const logo = await doc.embedPng(logoBytes);
  doc.setTitle(`Relatório do cliente - ${dados.cliente.nome} - ${ano}`);
  doc.setAuthor('AvantaLab');
  const hex = v => rgb(...v.match(/\w\w/g).map(n => parseInt(n,16)/255));
  const cores = {azul:hex('003E73'),texto:hex('102A4C'),suave:hex('65788D'),verde:hex('00BC89'),verdeEscuro:hex('00865F'),pista:hex('E5F1EC'),verdeClaro:hex('E8F8F2'),fundo:hex('F8FAFC'),setor:hex('EFF5FA'),linha:hex('DAE5EE'),branco:rgb(1,1,1)};
  const largura = 595.28, altura = 841.89, margem = 32, util = largura - margem*2;
  const meses = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const mensal = dados.mesesPdf || dados.meses.map(m => ({...m,ano}));
  const rotuloMes = m => `${meses[m.mes]}/${m.ano}`;
  const periodo = `${rotuloMes(mensal[0])} a ${rotuloMes(mensal[mensal.length-1])}`;
  let pagina, y, assunto = 'Visão financeira e evolução das compras';
  const seguro = v => Array.from(String(v ?? '').replace(/\s+/g,' ').trim()).map(c => { try { fonte.encodeText(c); return c; } catch { return '?'; } }).join('');
  const texto = (x,top,v,tamanho=10,cor=cores.texto,forte=false,direita=false) => {
    const f = forte ? negrito : fonte, s = seguro(v);
    pagina.drawText(s,{x:direita ? x-f.widthOfTextAtSize(s,tamanho) : x,y:altura-top-tamanho,size:tamanho,font:f,color:cor});
  };
  const caixa = (x,top,w,h,cor,raio=6,borda=null) => {
    // Retângulos com cantos arredondados vetoriais, sem rasterizar o relatório.
    const r = Math.min(raio,w/2,h/2), k = .5522847498;
    const caminho = `M ${r} 0 L ${w-r} 0 C ${w-r+k*r} 0 ${w} ${r-k*r} ${w} ${r} L ${w} ${h-r} C ${w} ${h-r+k*r} ${w-r+k*r} ${h} ${w-r} ${h} L ${r} ${h} C ${r-k*r} ${h} 0 ${h-r+k*r} 0 ${h-r} L 0 ${r} C 0 ${r-k*r} ${r-k*r} 0 ${r} 0 Z`;
    pagina.drawSvgPath(caminho,{x,y:altura-top,color:cor,borderColor:borda || cor,borderWidth:borda ? .7 : 0});
  };
  const quebrar = (v,w,tamanho=10,forte=false) => {
    const f = forte ? negrito : fonte, linhas = []; let linha = '';
    for (const palavra of seguro(v).split(' ')) {
      if (linha && f.widthOfTextAtSize(`${linha} ${palavra}`,tamanho) > w) { linhas.push(linha); linha=''; }
      for (const letra of palavra) {
        if (f.widthOfTextAtSize(linha+letra,tamanho) > w) { linhas.push(linha); linha=''; }
        linha += letra;
      }
      linha += ' ';
    }
    if (linha.trim()) linhas.push(linha.trim());
    return linhas.length ? linhas : ['-'];
  };
  const novaPagina = () => {
    pagina = doc.addPage(); y=126;
    caixa(0,0,largura,altura,cores.fundo,0);
    caixa(0,0,largura,104,cores.azul,0);
    pagina.drawImage(logo,{x:margem,y:altura-49,width:160,height:160*logo.height/logo.width});
    texto(largura-margem,24,'RELATÓRIO DO CLIENTE',10,cores.branco,true,true);
    texto(largura-margem,42,assunto,8,hex('C7E6F7'),false,true);
    const nome = seguro(dados.cliente.nome);
    const tamanho = Math.max(10,Math.min(19,util / Math.max(1,negrito.widthOfTextAtSize(nome,1))));
    const linhasNome = quebrar(nome,util,tamanho,true);
    // Nome completo, mesmo quando muito longo, continua em bloco próprio abaixo do cabeçalho.
    texto(margem,65,linhasNome[0],tamanho,cores.branco,true);
    texto(margem,89,`Ano selecionado: ${ano}  |  Últimos 12 meses: ${periodo}`,8,hex('D9E9F3'));
    if (linhasNome.length > 1) {
      linhasNome.slice(1).forEach(l => { texto(margem,y,l,10,cores.texto,true); y+=14; }); y+=10;
    }
  };
  const garantir = h => { if (y+h > altura-55) novaPagina(); };
  const paragrafo = (v,cor=cores.suave,x=margem) => quebrar(v,util-(x-margem)*2,8).forEach(l => { garantir(13); texto(x,y,l,8,cor); y+=13; });
  const secao = (numero,titulo,sub='') => {
    garantir(85); caixa(margem,y,util,28,cores.setor);
    texto(margem+12,y+8,numero,9,cores.azul,true);
    texto(margem+33,y+7,titulo,11,cores.azul,true); y+=38;
    if (sub) { paragrafo(sub); y+=6; }
  };
  const tabela = (cabecalhos,linhas,numero,titulo) => {
    const desenharTitulos = () => {
      cabecalhos.forEach(c => texto(c.x,y,c.nome,7.5,cores.suave,true,c.direita)); y+=23;
    };
    desenharTitulos();
    linhas.forEach((valores,indice) => {
      let colunas = valores.map((v,i) => quebrar(v,cabecalhos[i].w,9,i===0));
      const totalLinhas = Math.max(...colunas.map(v=>v.length));
      // Também pagina um único nome excepcionalmente longo, sem truncar os dados.
      for (let inicio=0;inicio<totalLinhas;inicio+=32) {
        const n = Math.min(32,totalLinhas-inicio), h=numero==='01' ? Math.max(24,n*13+8) : Math.max(numero==='03'?34:30,n*13+14);
        if (y+h > altura-55) { novaPagina(); secao(numero,`${titulo} (continuação)`); desenharTitulos(); }
        if (indice%2===0) caixa(margem,y-6,util,h,cores.branco,4);
        colunas.forEach((ls,j) => ls.slice(inicio,inicio+32).forEach((l,k) => texto(cabecalhos[j].x,y+3+k*13,l,9,j===valores.length-1 && numero==='01' ? cores.verdeEscuro : cores.texto,j===0,cabecalhos[j].direita)));
        if (numero==='03' && inicio===0) {
          const maiorQuantidade=Math.max(1,...dados.produtos.map(p=>p.quantidade));
          const proporcao=Number(valores[1])/maiorQuantidade;
          if (proporcao>0) caixa(44,y+h-12,220*proporcao,3,cores.verde,1);
        }
        y+=h;
      }
    }); y+=12;
  };
  novaPagina();
  texto(margem,y,'ÚLTIMOS 12 MESES',8,cores.suave,true); y+=22;
  const soma = campo => mensal.reduce((s,m)=>s+Number(m[campo]||0),0);
  const cards = [['TOTAL EM COMPRAS',moeda(soma('compras')/100)],['TOTAL EM PAGAMENTOS',moeda(soma('pagamentos')/100)],['PEDIDOS NO PERÍODO',`${soma('pedidos')} pedidos`]];
  const w=(util-16)/3;
  cards.forEach(([label,valor],i) => {
    const x=margem+i*(w+8); caixa(x,y,w,65,cores.branco,9,cores.linha);
    texto(x+12,y+12,label,7.4,cores.suave,true);
    const size=Math.min(16,(w-24)/negrito.widthOfTextAtSize(seguro(valor),1));
    texto(x+12,y+35,valor,size,cores.texto,true);
  }); y+=83;
  secao('01','Resumo por ano','Compras e pagamentos independentes, pela data de cada lançamento.');
  tabela([{nome:'ANO',x:44,w:90},{nome:'COMPRAS',x:342,w:150,direita:true},{nome:'PAGAMENTOS',x:largura-44,w:150,direita:true}],dados.anos.map(a=>[a.ano,moeda(a.compras/100),moeda(a.pagamentos/100)]),'01','Resumo por ano');
  garantir(390);
  secao('02','Compras nos últimos 12 meses','Barras proporcionais ao maior mês do período. Valores em reais.');
  const maior = Math.max(1,...mensal.map(m=>m.compras));
  const valorMax = Math.max(...mensal.map(m=>negrito.widthOfTextAtSize(seguro(moeda(m.compras/100)),9)));
  const inicioBarra = 97, pista = Math.max(60,largura-margem-inicioBarra-valorMax-12);
  mensal.forEach(m => {
    texto(margem,y,rotuloMes(m),9,cores.suave);
    caixa(inicioBarra,y+1,pista,11,cores.pista,5);
    const comprimento=Math.max(0,m.compras/maior*pista);
    if (comprimento>0) caixa(inicioBarra,y+1,comprimento,11,cores.verde,5);
    texto(inicioBarra+comprimento+9,y,moeda(m.compras/100),9,cores.texto,true); y+=24;
  });
  y+=8; caixa(margem,y,util,30,cores.verdeClaro);
  texto(44,y+9,'Total de compras no período',10,cores.texto,true);
  texto(largura-44,y+7,moeda(soma('compras')/100),12,cores.verdeEscuro,true,true);
  assunto = 'Produtos e bonificações'; novaPagina();
  secao('03',`Produtos mais comprados - ${ano}`,'Itens vendidos no ano selecionado. Bonificações não entram neste ranking.');
  const colunasProdutos = [{nome:'PRODUTO',x:44,w:305},{nome:'QTD.',x:425,w:55,direita:true},{nome:'VALOR DOS ITENS',x:largura-44,w:115,direita:true}];
  tabela(colunasProdutos,dados.produtos.map(p=>[p.nome,p.quantidade,moeda(p.valor/100)]),'03','Produtos mais comprados');
  if (!dados.produtos.length) paragrafo('Nenhum produto comprado neste ano.');
  paragrafo('Valores dos itens antes dos descontos gerais do pedido.'); y+=16;
  garantir(180); secao('04',`Bonificações no período - ${ano}`);
  caixa(margem,y,util,53,cores.verdeClaro,8);
  texto(46,y+10,'QUANTIDADE BONIFICADA',8,cores.verdeEscuro,true);
  texto(46,y+29,`${dados.bonificacoes.reduce((s,b)=>s+b.quantidade,0)} unidades`,16,cores.texto,true);
  texto(335,y+10,'VALOR DE REFERÊNCIA',8,cores.verdeEscuro,true);
  texto(335,y+29,moeda((dados.valorBonificado || 0)/100),16,cores.texto,true); y+=70;
  if (dados.referenciasAusentes) { paragrafo('Total parcial: há bonificações sem referência histórica registrada.'); y+=6; }
  tabela([{nome:'DATA',x:44,w:67},{nome:'PRODUTO',x:120,w:240},{nome:'QTD.',x:425,w:50,direita:true},{nome:'REFERÊNCIA',x:largura-44,w:105,direita:true}],dados.bonificacoes.map(b=>[dataBR(b.data),b.produto,b.quantidade,b.valor===null?'Não registrada':moeda(b.valor/100)]),'04','Bonificações');
  if (!dados.bonificacoes.length) paragrafo('Nenhuma bonificação neste ano.');
  y+=8; garantir(90); caixa(margem,y,util,80,cores.setor);
  texto(44,y+10,'SOBRE ESTE RELATÓRIO',8,cores.azul,true); y+=29;
  paragrafo('Bonificações, cancelamentos e consignados ativos não compõem as compras.',cores.suave,44);
  paragrafo('Pagamentos não incluem descontos como dinheiro. Bonificações usam referência histórica.',cores.suave,44);
  paragrafo('Resumo por ano: histórico disponível. Produtos e bonificações: ano selecionado.',cores.suave,44);
  doc.getPages().forEach((p,i) => {
    pagina=p;
    p.drawRectangle({x:margem,y:38,width:util,height:.7,color:cores.linha});
    texto(margem,altura-29,`AvantaLab | Relatório do cliente | ${ano}`,7,cores.suave);
    texto(largura-margem,altura-29,`${i+1} / ${doc.getPageCount()}`,8,cores.suave,false,true);
  });
  return doc.save();
}

async function imprimirRelatorioCliente(botao = null) {
  if (gerandoRelatorioPdf) return;
  const idCliente = relatorioClienteUI.id, ano = relatorioClienteUI.ano, contexto = relatorioClienteUI.contexto;
  const contaOrigem = `${state.usuario?.id || ''}:${state.contaVendasAtiva?.id || ''}`;
  const dados = prepararDadosPdfRelatorioCliente(idCliente, ano);
  if (!dados.cliente) return;
  gerandoRelatorioPdf = true;
  if (botao) { botao.disabled = true; botao.textContent = 'Gerando PDF…'; }
  try {
    const [lib,logoBytes] = await Promise.all([carregarBibliotecaPdfRelatorio(),carregarLogoPdfRelatorio()]);
    const bytes = await gerarBytesPdfRelatorioCliente(dados,ano,lib,logoBytes);
    if (relatorioClienteUI.id !== idCliente || relatorioClienteUI.ano !== ano || relatorioClienteUI.contexto !== contexto || contaOrigem !== `${state.usuario?.id || ''}:${state.contaVendasAtiva?.id || ''}`) return;
    const nome = `relatorio-${nomeSeguroArquivoVendas(dados.cliente.nome)}-${ano}.pdf`;
    const arquivo = new File([bytes],nome,{type:'application/pdf'});
    sheet(`<div class="sheet-header"><div><h2>PDF pronto</h2><p class="muted small">${escapeHtml(dados.cliente.nome)} · ${ano}</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar PDF">${svgIcon('x')}</button></div><p>O relatório foi gerado em PDF.</p><div class="actions"><button type="button" class="primary" onclick="compartilharPdfRelatorioCliente(this)">Compartilhar PDF</button><button type="button" class="secondary" onclick="baixarPdfRelatorioCliente()">Baixar PDF</button></div>`, 'sheet-backdrop-centered');
    document.getElementById('sheetBackdrop').__arquivoRelatorioPdf = arquivo;
  } catch { toast('Não foi possível gerar o PDF. Tente novamente.', {tipo:'erro'}); }
  finally { gerandoRelatorioPdf = false; if (botao?.isConnected) { botao.disabled = false; botao.textContent = 'Gerar PDF'; } }
}

async function compartilharPdfRelatorioCliente(botao) {
  const arquivo = document.getElementById('sheetBackdrop')?.__arquivoRelatorioPdf;
  if (!arquivo || botao.disabled) return;
  botao.disabled = true;
  try {
    if (typeof window.__avantavendasCompartilharArquivos === 'function') await window.__avantavendasCompartilharArquivos({arquivos:[arquivo],titulo:'Relatório do cliente',tituloDialogo:'Compartilhar PDF'});
    else if (navigator.share && (!navigator.canShare || navigator.canShare({files:[arquivo]}))) await navigator.share({files:[arquivo],title:'Relatório do cliente'});
    else toast('Use Baixar PDF para salvar o relatório neste navegador.',{tipo:'informacao'});
  } catch (error) { if (!compartilhamentoCanceladoDivulgacao(error)) toast('Não foi possível compartilhar o PDF. Tente baixar o arquivo.',{tipo:'erro'}); }
  finally { if (botao.isConnected) botao.disabled = false; }
}

function baixarPdfRelatorioCliente() {
  const arquivo = document.getElementById('sheetBackdrop')?.__arquivoRelatorioPdf;
  if (arquivo) baixarArquivoGeradoVendas(arquivo,arquivo.name);
}

let limparRolagemProdutosRelatorio = null;

function capturarRolagemProdutosRelatorio() {
  if (state.aba !== 'informacoes' || state.menuAberto) return null;
  const card = app.querySelector('.relatorio-produtos[open]');
  const contexto = card?.closest('[data-ranking-contexto]')?.dataset.rankingContexto;
  if (!contexto) return null;
  if (card.__rankingRestauracao) return card.__rankingRestauracao;
  return {
    contexto,
    rolagemPagina: posicaoRolagemPrincipalVendas(),
    rolagemLista: card.querySelector('.relatorio-conteudo').scrollTop,
    alinhar: card.__rankingAlinhar !== false,
  };
}

function prepararRolagemProdutosRelatorio(anterior) {
  limparRolagemProdutosRelatorio?.(); limparRolagemProdutosRelatorio = null;
  if (state.aba !== 'informacoes' || state.menuAberto) return;
  const card = app.querySelector('.relatorio-produtos');
  if (!card) return;
  const pagina = card.closest('[data-ranking-contexto]');
  const lista = card.querySelector('.relatorio-conteudo');
  const summary = card.querySelector('summary');
  const area = card.closest('.content-area');
  const controlador = new AbortController();
  const opcoes = { signal: controlador.signal };
  const scroller = () => elementoRolagemPrincipalVendas();
  const restaurar = anterior?.contexto === pagina.dataset.rankingContexto;
  if (restaurar) card.open = true;
  let aberto = card.open;
  let quadro = 0;
  let folga = 0;
  card.__rankingAlinhar = restaurar ? anterior.alinhar : null;
  card.__rankingRestauracao = restaurar ? anterior : null;
  const topo = () => {
    const header = document.querySelector('.system-header')?.getBoundingClientRect().bottom || 0;
    const teto = scroller() === area ? area.getBoundingClientRect().top : 0;
    return Math.max(header,teto) + 8;
  };
  const medir = () => {
    const altura = window.visualViewport?.height || window.innerHeight;
    const fundoArea = scroller() === area ? area.getBoundingClientRect().bottom : altura;
    const nav = document.querySelector('.vendas-bottom-nav')?.getBoundingClientRect();
    const fundo = nav && nav.top > topo() ? Math.min(altura,fundoArea,nav.top) : Math.min(altura,fundoArea);
    const espaco = fundo - topo();
    card.style.setProperty('--relatorio-produtos-altura', `${Math.max(summary.offsetHeight + 60, espaco - 12)}px`);
    card.style.setProperty('--relatorio-produtos-header', `${summary.offsetHeight}px`);
    // Mesmo um ranking curto, no fim da página, precisa alcançar o topo.
    const alturaRestante = pagina.getBoundingClientRect().bottom - card.getBoundingClientRect().top - folga;
    folga = card.open ? Math.max(0, Math.ceil(espaco - alturaRestante)) : 0;
    pagina.style.setProperty('--relatorio-produtos-folga', `${folga}px`);
  };
  const agendarAlinhamento = (retrato = null) => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      if (!card.isConnected || !card.open) return;
      medir();
      if (retrato) lista.scrollTop = retrato.rolagemLista;
      if (card.__rankingAlinhar) {
        const destino = posicaoRolagemPrincipalVendas() + card.getBoundingClientRect().top - topo();
        rolarConteudoPrincipalVendas(destino, 'instant');
      } else if (retrato) {
        rolarConteudoPrincipalVendas(retrato.rolagemPagina, 'instant');
      }
      card.__rankingAlinhar = false;
      card.__rankingRestauracao = null;
    });
  };
  const mover = delta => {
    const externo = scroller();
    if (!externo || !card.open) return false;
    const distancia = card.getBoundingClientRect().top - topo();
    if (delta > 0 && distancia > 1) { externo.scrollTop += Math.min(delta,distancia); return true; }
    if (delta < 0 && lista.scrollTop <= 0) { externo.scrollTop += delta; return true; }
    return false;
  };
  lista.addEventListener('wheel', e => { if (mover(e.deltaY)) e.preventDefault(); }, {...opcoes,passive:false});
  let toque = null;
  lista.addEventListener('touchstart', e => { toque = e.touches.length === 1 ? e.touches[0].clientY : null; }, {...opcoes,passive:true});
  lista.addEventListener('touchmove', e => { if (toque === null || e.touches.length !== 1) return; const y = e.touches[0].clientY,delta = toque - y; toque = y; if (mover(delta) && e.cancelable) e.preventDefault(); }, {...opcoes,passive:false});
  lista.addEventListener('touchend', () => { toque = null; }, opcoes);
  lista.addEventListener('keydown', e => { if (['ArrowDown','PageDown','End'].includes(e.key)) { const distancia = card.getBoundingClientRect().top - topo(); if (distancia > 1) { scroller().scrollTop += distancia; e.preventDefault(); } } }, opcoes);
  window.addEventListener('resize', medir, opcoes);
  window.visualViewport?.addEventListener('resize',medir,opcoes);
  card.addEventListener('toggle', () => {
    if (card.open === aberto) return;
    aberto = card.open;
    medir();
    card.__rankingAlinhar = aberto ? true : null;
    card.__rankingRestauracao = null;
    if (aberto) agendarAlinhamento();
    else cancelAnimationFrame(quadro);
  },opcoes);
  medir();
  if (restaurar) agendarAlinhamento(anterior);
  limparRolagemProdutosRelatorio = () => {
    controlador.abort();
    cancelAnimationFrame(quadro);
  };
}

function renderRelatorioCliente() {
  const contexto = `${state.usuario?.id || ''}:${state.contaVendasAtiva?.id || ''}`;
  if (relatorioClienteUI.contexto !== contexto) relatorioClienteUI = { id: null, ano: new Date().getFullYear(), mes: null, contexto };
  const ano = relatorioClienteUI.ano || new Date().getFullYear();
  const dados = dadosRelatorioCliente(relatorioClienteUI.id, ano);
  const resultados = clientesFiltrados();
  const opcoes = resultados.map(c => `<button type="button" class="relatorio-cliente-option" onclick="selecionarClienteRelatorio(${escapeAttr(JSON.stringify(c.id))})"><b>${escapeHtml(c.nome)}</b><span>${escapeHtml(c.telefone || '')}${c.ativo === false ? ' · Inativo' : ''}</span>${svgIcon('chevron-right')}</button>`).join('');
  const topo = `<div class="module-sticky-head"><div class="module-title"><div><h2>Relatório do cliente</h2></div></div>${renderBarraBuscaClientes()}</div>`;
  const seletor = `<div class="relatorio-seletor-campo${dados.cliente ? ' has-client' : ''}"><details class="relatorio-seletor" ${(!dados.cliente && !relatorioClienteUI.selecaoLimpa) || buscaAplicada !== relatorioClienteUI.pesquisaSelecionada ? 'open' : ''}><summary><span class="relatorio-seletor-icone" aria-hidden="true">${svgIcon('user')}</span><span class="relatorio-seletor-nome"><small>${dados.cliente ? 'Cliente selecionado' : 'Relatório individual'}</small><b>${dados.cliente ? escapeHtml(dados.cliente.nome) : 'Selecionar cliente'}</b></span>${svgIcon('chevron-down')}</summary><div class="relatorio-cliente-options">${opcoes || '<p class="muted">Nenhum cliente encontrado.</p>'}</div></details>${dados.cliente ? `<button type="button" class="relatorio-limpar-cliente" onclick="limparClienteRelatorio()" aria-label="Limpar cliente selecionado" title="Limpar cliente selecionado">${svgIcon('x')}</button>` : ''}</div>`;
  if (!dados.cliente) return `<section class="module-page relatorio-cliente-page">${topo}${seletor}<article class="publication-empty"><h3>Selecione um cliente</h3><p>Consulte compras, pagamentos e bonificações por ano.</p></article><button class="ghost" type="button" onclick="abrirInformacoesDoRelatorio()">Informações do aplicativo</button></section>`;
  const anos = [...new Set([new Date().getFullYear(), ano, ...dados.anos.map(a => a.ano)])].sort((a,b) => b - a);
  const mes = relatorioClienteUI.mes ?? (ano === new Date().getFullYear() ? new Date().getMonth() : 11);
  const nomes = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const maximo = Math.max(1, ...dados.meses.map(m => m.compras));
  const selecionado = dados.meses[mes];
  const bloco = (titulo, conteudo) => `<details class="dashboard-annual-report relatorio-bloco${titulo === 'Produtos mais comprados' ? ' relatorio-produtos' : ''}"${titulo === 'Produtos mais comprados' ? '' : ' open'}><summary>${titulo}${svgIcon('chevron-down')}</summary><div class="relatorio-conteudo" ${titulo === 'Produtos mais comprados' ? 'tabindex="0" role="region" aria-label="Lista de produtos mais comprados"' : ''}>${conteudo}</div></details>`;
  return `<section class="module-page relatorio-cliente-page" data-ranking-contexto="${escapeAttr(JSON.stringify([contexto, dados.cliente.id, ano]))}">${topo}${seletor}<label class="relatorio-ano">Ano do relatório<select onchange="selecionarAnoClienteRelatorio(this.value)">${anos.map(a => `<option ${a === ano ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
    <section class="dashboard-kpis">${kpi('Compras no ano', moeda(dados.compras / 100))}${kpi('Pagamentos no ano', moeda(dados.pagamentos / 100))}${kpi('Ticket médio', moeda(dados.pedidos ? dados.compras / 100 / dados.pedidos : 0))}${kpi('Produtos comprados', `${dados.unidades.toLocaleString('pt-BR')} un.`)}</section><p class="muted small">${dados.pedidos} pedidos · ${dados.numeroPagamentos} pagamentos no ano</p>
    <section class="dashboard-sales-evolution-card"><header><h3>Evolução das compras</h3><strong>${moeda(selecionado.compras / 100)}</strong></header><div class="dashboard-sales-evolution-bars">${dados.meses.map(m => `<button type="button" class="dashboard-sales-evolution-bar ${m.mes === mes ? 'is-selected' : ''}" onclick="selecionarMesClienteRelatorio(${m.mes})" aria-pressed="${m.mes === mes}" aria-label="${nomes[m.mes]}: ${escapeAttr(moeda(m.compras / 100))}"><span><i style="height:${m.compras ? Math.max(4, Math.round(m.compras / maximo * 100)) : 0}%"></i></span><b>${nomes[m.mes]}</b></button>`).join('')}</div><p class="relatorio-mes">${nomes[mes]} · ${selecionado.pedidos} pedidos · Pagamentos: ${moeda(selecionado.pagamentos / 100)}</p></section>
    ${bloco('Resumo por ano', `<table><thead><tr><th>Ano</th><th>Compras</th><th>Pagamentos</th></tr></thead><tbody>${dados.anos.map(a => `<tr><td>${a.ano}<small>${a.pedidos} pedidos</small></td><td>${moeda(a.compras / 100)}</td><td>${moeda(a.pagamentos / 100)}</td></tr>`).join('')}</tbody></table>`)}
    ${bloco('Bonificações', `<div class="relatorio-bonus-kpis"><button type="button" onclick="abrirBonificacoesClienteRelatorio()" aria-haspopup="dialog"><span>Itens bonificados</span><b>${dados.bonificacoes.reduce((s,b) => s + b.quantidade, 0).toLocaleString('pt-BR')} un.</b></button><button type="button" onclick="abrirBonificacoesClienteRelatorio()" aria-haspopup="dialog"><span>Valor de referência</span><b>${moeda(dados.valorBonificado / 100)}</b></button></div><p class="muted small">${dados.referenciasAusentes ? 'Há itens sem valor de referência registrado. ' : ''}Bonificações não entram nas compras.</p>`)}
    ${bloco('Produtos mais comprados', `<div class="relatorio-produtos-colunas" aria-hidden="true"><b>Produto</b><b>Quantidade</b></div><ul class="relatorio-produtos-lista">${dados.produtos.map(p => `<li><button type="button" class="relatorio-produto-linha" aria-haspopup="dialog" data-chave="${escapeAttr(p.chave)}" onclick="abrirHistoricoComprasProdutoRelatorio(this)"><span><b>${escapeHtml(p.nome)}</b><small>${moeda(p.valor / 100)} em itens, antes do desconto geral</small></span><span class="relatorio-produto-qtd">${p.quantidade.toLocaleString('pt-BR')} un.</span>${svgIcon('chevron-right')}</button></li>`).join('') || '<li class="muted">Nenhum produto comprado no ano.</li>'}</ul>`)}<button class="primary" type="button" onclick="imprimirRelatorioCliente(this)">Gerar PDF</button><button class="ghost" type="button" onclick="abrirInformacoesDoRelatorio()">Informações do aplicativo</button></section>`;
}

function renderModuloEmBreve() {
  if (state.aba === 'informacoes') return renderRelatorioCliente();
  if (state.aba === 'agenda') return renderAgenda();
  if (state.aba === 'novidades') return renderPublicacoes('novidades');
  if (state.aba === 'divulgacao') return renderDivulgacao();
  return renderPublicacoes('informacoes');
}

function renderAgenda() {
  const animacao = state.agendaAnimar;
  state.agendaAnimar = '';
  const ano = Number(state.agendaAno) || new Date().getFullYear();
  const mes = Number(state.agendaMes) || 0;
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const hoje = new Date();
  const selecionado = Number(state.agendaDiaSelecionado) || 0;
  const dias = Array.from({ length: primeiroDia }, () => '<span class="agenda-mobile-empty"></span>');
  for (let dia = 1; dia <= totalDias; dia += 1) {
    const data = new Date(ano, mes, dia);
    const domingo = data.getDay() === 0;
    const sabado = data.getDay() === 6;
    const itens = itensAgendaDoDiaVendas(ano, mes, dia);
    const classes = [
      'agenda-mobile-day',
      domingo ? 'sunday' : '', sabado ? 'saturday' : '',
      dia === selecionado ? 'selected' : '',
      dia === hoje.getDate() && mes === hoje.getMonth() && ano === hoje.getFullYear() ? 'today' : '',
    ].filter(Boolean).join(' ');
    dias.push(`<button type="button" class="${classes}" onclick="selecionarDiaAgenda(${dia})"><b>${String(dia).padStart(2, '0')}</b>${itens.length ? '<i></i>' : ''}</button>`);
  }
  const itensDia = selecionado ? itensAgendaDoDiaVendas(ano, mes, selecionado) : [];
  const titulo = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(ano, mes, 1));
  const proximosAniversarios = aniversariosProximosAgenda();
  const alertaAniversarios = !selecionado ? `<section class="agenda-birthday-alert"><header><div><small>Alertas de aniversário</small><b>${Number(state.agendaAlertaAniversarioDias || 0) === 0 ? 'Somente no dia' : `${Number(state.agendaAlertaAniversarioDias || 0)} dias antes`}</b></div><span><button type="button" onclick="ajustarAlertaAniversario(-1)" aria-label="Reduzir antecedência">−</button><button type="button" onclick="ajustarAlertaAniversario(1)" aria-label="Aumentar antecedência">+</button></span></header>${proximosAniversarios.length ? `<div>${proximosAniversarios.slice(0, 3).map((item) => `<button type="button" onclick="abrirClienteDashboard('${item.cliente.id}')"><b>${escapeHtml(item.cliente.nome)}</b><small>${item.dias === 0 ? 'Hoje' : item.dias === 1 ? 'Amanhã' : `Em ${item.dias} dias`} · ${dataCurtaBR(item.data.toISOString())}</small></button>`).join('')}${proximosAniversarios.length > 3 ? `<em>+${proximosAniversarios.length - 3}</em>` : ''}</div>` : '<p>Nenhum aniversário neste intervalo.</p>'}</section>` : '';
  const detalheDia = selecionado ? `<section class="agenda-mobile-detail ${state.agendaExpandida ? 'expanded' : ''}"><header><h3>Agenda de ${String(selecionado).padStart(2, '0')} de ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(ano, mes, 1))}</h3><div><button type="button" class="agenda-expand" onclick="alternarExpansaoAgenda()" aria-label="${state.agendaExpandida ? 'Recolher agenda' : 'Expandir agenda'}">${state.agendaExpandida ? '↙' : '↗'}</button><button type="button" class="close" onclick="fecharDiaAgenda()">×</button></div></header><div class="agenda-mobile-reminders"><div><h4>Clientes agendados</h4><button type="button" class="primary" onclick="abrirFormularioAgendaVendas()">Adicionar</button></div>${itensDia.length ? itensDia.map(renderItemAgendaVendas).join('') : '<p class="agenda-mobile-none">Nenhum cliente agendado neste dia.</p>'}</div></section>` : '';
  return `<section class="agenda-mobile-page ${state.agendaExpandida ? 'agenda-expanded' : ''}"><div class="agenda-mobile-month"><button type="button" onclick="moverMesAgendaVendas(-1)" aria-label="Mês anterior">‹</button><h2>${escapeHtml(titulo)}</h2><button type="button" onclick="moverMesAgendaVendas(1)" aria-label="Próximo mês">›</button></div>${alertaAniversarios}<section class="agenda-mobile-screen ${selecionado ? 'agenda-has-selection' : ''} ${animacao ? `agenda-anim-${animacao}` : ''}"><h2>AGENDA</h2><div class="agenda-mobile-week"><b>D</b><b>S</b><b>T</b><b>Q</b><b>Q</b><b>S</b><b>S</b></div><div class="agenda-mobile-grid">${dias.join('')}</div>${detalheDia}</section>${state.agendaFormAberto ? renderFormularioAgendaVendas() : ''}${state.agendaItemMovendo ? renderMoverAgendaVendas() : ''}</section>`;
}

function aniversariosProximosAgenda() {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const limite = Math.max(0, Math.min(30, Number(state.agendaAlertaAniversarioDias || 0)));
  return state.clientes.filter((cliente) => cliente.ativo !== false && /^\d{4}-\d{2}-\d{2}$/.test(String(cliente.data_nascimento || ''))).map((cliente) => {
    const [, mes, dia] = cliente.data_nascimento.split('-').map(Number);
    let data = new Date(hoje.getFullYear(), mes - 1, dia);
    if (data < hoje) data = new Date(hoje.getFullYear() + 1, mes - 1, dia);
    return { cliente, data, dias: Math.round((data - hoje) / 86400000) };
  }).filter((item) => item.dias <= limite).sort((a, b) => a.dias - b.dias || a.cliente.nome.localeCompare(b.cliente.nome, 'pt-BR'));
}

function aniversariosHojeVendas() {
  const hoje = new Date();
  const mes = hoje.getMonth() + 1;
  const dia = hoje.getDate();
  return state.clientes.filter((cliente) => {
    if (cliente.ativo === false || !/^\d{4}-\d{2}-\d{2}$/.test(String(cliente.data_nascimento || ''))) return false;
    const [, mesNascimento, diaNascimento] = cliente.data_nascimento.split('-').map(Number);
    return mesNascimento === mes && diaNascimento === dia;
  });
}

function abrirAgendaAniversariantes() {
  const hoje = new Date();
  state.agendaAno = hoje.getFullYear();
  state.agendaMes = hoje.getMonth();
  state.agendaDiaSelecionado = null;
  state.agendaExpandida = false;
  setAba('agenda');
}

function ajustarAlertaAniversario(delta) {
  state.agendaAlertaAniversarioDias = Math.max(0, Math.min(30, Number(state.agendaAlertaAniversarioDias || 0) + Number(delta || 0)));
  render();
}

function itensAgendaVendas() {
  const itensManuais = Array.isArray(state.agendaItens) && state.agendaItens.length ? state.agendaItens : (state.compromissos || []).map((item) => {
    const data = new Date(`${item.data || isoData(new Date())}T12:00:00`);
    return { id: item.id, titulo: item.cliente || 'Compromisso', tipo: item.tipo || 'Visita', descricao: item.observacao || '', ano: data.getFullYear(), mes: data.getMonth(), dia: data.getDate(), repetir: false, repeticao: '' };
  });
  const aniversarios = state.clientes.filter((cliente) => cliente.ativo !== false && /^\d{4}-\d{2}-\d{2}$/.test(String(cliente.data_nascimento || ''))).map((cliente) => {
    const [ano, mes, dia] = cliente.data_nascimento.split('-').map(Number);
    return { id: `aniversario_${cliente.id}`, clienteId: cliente.id, titulo: cliente.nome, tipo: 'Aniversário', descricao: `Aniversário de ${cliente.nome}`, ano, mes: mes - 1, dia, repetir: true, repeticao: 'anual', automatico: true };
  });
  return [...itensManuais, ...aniversarios];
}

function normalizarItemAgendaServidor(item) {
  const data = String(item?.data || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  const [ano, mes, dia] = data.split('-').map(Number);
  return {
    id: item.id,
    clienteId: item.cliente_id || null,
    titulo: item.cliente_nome || 'Compromisso',
    tipo: item.tipo || 'Visita',
    descricao: item.observacoes || '',
    horario: item.horario || '',
    ano, mes: mes - 1, dia,
    repetir: false, repeticao: '', criadoEm: item.criado_em || new Date().toISOString(),
  };
}

function normalizarAgendaItensServidor(itens) {
  return (Array.isArray(itens) ? itens : []).map(normalizarItemAgendaServidor).filter(Boolean);
}

function dadosAgendaParaServidor(item) {
  const data = `${String(item.ano).padStart(4, '0')}-${String(Number(item.mes) + 1).padStart(2, '0')}-${String(item.dia).padStart(2, '0')}`;
  const cliente = state.clientes.find((c) => String(c.nome || '').trim().toLocaleLowerCase('pt-BR') === String(item.titulo || '').trim().toLocaleLowerCase('pt-BR'));
  return {
    id: item.id,
    cliente_id: item.clienteId || cliente?.id || null,
    cliente_nome: item.titulo,
    tipo: item.tipo || 'Visita',
    data,
    horario: item.horario || null,
    observacoes: item.descricao || null,
    status: 'pendente',
  };
}

async function migrarAgendaLocalLegadaParaServidor(itens) {
  const migrados = [];
  for (const item of itens.filter((item) => !item?.automatico && item?.titulo)) {
    try {
      const salvo = await window.VendasDb.saveAgendaItem(dadosAgendaParaServidor(item));
      const normalizado = normalizarItemAgendaServidor(salvo);
      if (normalizado) migrados.push(normalizado);
    } catch (error) {
      console.warn('Não foi possível migrar um agendamento local para a Agenda oficial.', error);
    }
  }
  if (migrados.length) state.agendaItens = migrados;
}

function itensAgendaDoDiaVendas(ano, mes, dia) {
  const alvo = new Date(ano, mes, dia); alvo.setHours(0, 0, 0, 0);
  return itensAgendaVendas().filter((item) => {
    const inicio = new Date(Number(item.ano), Number(item.mes), Number(item.dia)); inicio.setHours(0, 0, 0, 0);
    const diferenca = Math.floor((alvo - inicio) / 86400000);
    if (diferenca < 0) return false;
    if (!item.repetir) return inicio.getTime() === alvo.getTime();
    if (item.repeticao === 'diaria') return true;
    if (item.repeticao === 'semanal') return diferenca % 7 === 0;
    if (item.repeticao === 'quinzenal') return diferenca % 14 === 0;
    if (item.repeticao === 'anual') return inicio.getMonth() === alvo.getMonth() && inicio.getDate() === alvo.getDate();
    return inicio.getDate() === alvo.getDate();
  });
}

function agendamentosHojeVendas() {
  const hoje = new Date();
  const itensHoje = itensAgendaDoDiaVendas(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return [...new Map(itensHoje.map((item) => [String(item.id), item])).values()];
}

function abrirAgendaHojeVendas() {
  const hoje = new Date();
  const agendaJaAberta = state.aba === 'agenda' && !state.menuAberto;
  state.agendaAno = hoje.getFullYear();
  state.agendaMes = hoje.getMonth();
  state.agendaDiaSelecionado = hoje.getDate();
  state.agendaFormAberto = false;
  state.agendaClientePreselecionado = '';
  state.agendaDataFormulario = '';
  state.agendaExpandida = false;
  state.agendaItemMovendo = null;
  if (agendaJaAberta) render();
  else setAba('agenda');
}

function renderItemAgendaVendas(item) {
  const etiqueta = item.tipo || 'Visita';
  const acoes = item.automatico
    ? `<button type="button" class="agenda-birthday-client" onclick="abrirClienteDashboard('${escapeAttr(item.clienteId)}')">Ver cliente</button>`
    : `<button type="button" class="agenda-mobile-move" onclick="abrirMoverAgendaVendas('${escapeAttr(item.id)}')" aria-label="Alterar data">↗</button><button type="button" class="agenda-mobile-delete" onclick="excluirItemAgendaVendas('${escapeAttr(item.id)}')" aria-label="Excluir agendamento">×</button>`;
  return `<article class="agenda-mobile-item ${item.automatico ? 'agenda-birthday-item' : ''}"><div><b>${escapeHtml(item.titulo)}</b><small class="agenda-tag ${String(etiqueta).toLowerCase()}">${escapeHtml(etiqueta)}${item.horario ? ` · ${escapeHtml(item.horario)}` : ''}</small>${state.agendaExpandida && item.descricao ? `<p>${escapeHtml(item.descricao)}</p>` : ''}</div><div class="agenda-mobile-item-actions">${acoes}</div></article>`;
}

function selecionarDiaAgenda(dia) { state.agendaDiaSelecionado = dia; state.agendaFormAberto = false; state.agendaClientePreselecionado = ''; state.agendaDataFormulario = ''; state.agendaExpandida = false; render(); }
function fecharDiaAgenda() { state.agendaDiaSelecionado = null; state.agendaFormAberto = false; state.agendaClientePreselecionado = ''; state.agendaDataFormulario = ''; state.agendaExpandida = false; render(); }
function alternarExpansaoAgenda() { state.agendaExpandida = !state.agendaExpandida; render(); }
function moverMesAgendaVendas(direcao) { const data = new Date(Number(state.agendaAno), Number(state.agendaMes) + direcao, 1); state.agendaAno = data.getFullYear(); state.agendaMes = data.getMonth(); state.agendaDiaSelecionado = null; state.agendaFormAberto = false; state.agendaClientePreselecionado = ''; state.agendaDataFormulario = ''; state.agendaExpandida = false; state.agendaAnimar = direcao > 0 ? 'prox' : 'prev'; render(); }
function dataFormularioAgenda() {
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(state.agendaDataFormulario || ''))) return state.agendaDataFormulario;
  const dia = Number(state.agendaDiaSelecionado) || new Date().getDate();
  return `${String(state.agendaAno).padStart(4, '0')}-${String(Number(state.agendaMes) + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}
function dataAgendaPorExtenso(data) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return `${String(dia).padStart(2, '0')} de ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(ano, mes - 1, 1))}`;
}
function formatarDataCurtaAgendaVendas(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data || ''))) return '';
  const [ano, mes, dia] = String(data).split('-');
  return `${dia}/${mes}/${ano.slice(-2)}`;
}
function deslocarDataAgendaVendas(data, dias) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data || ''))) return dataFormularioAgenda();
  const [ano, mes, dia] = String(data).split('-').map(Number);
  const destino = new Date(ano, mes - 1, dia, 12);
  destino.setDate(destino.getDate() + Number(dias || 0));
  return isoData(destino);
}
function sincronizarDataAgendaVendas(data) {
  const campo = document.getElementById('agendaDataVendas');
  const visual = document.getElementById('agendaDataVisualVendas');
  const valorData = String(data || campo?.value || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(valorData)) state.agendaDataFormulario = valorData;
  if (visual) visual.textContent = formatarDataCurtaAgendaVendas(valorData) || 'Selecionar data';
}
function ajustarDiaAgendaVendas(direcao) {
  const campo = document.getElementById('agendaDataVendas');
  if (!campo) return;
  campo.value = deslocarDataAgendaVendas(campo.value || dataFormularioAgenda(), direcao);
  sincronizarDataAgendaVendas(campo.value);
}
function abrirFormularioAgendaVendas() { state.agendaClientePreselecionado = ''; state.agendaDataFormulario = dataFormularioAgenda(); state.agendaFormAberto = true; render(); }
function cancelarFormularioAgendaVendas() { state.agendaFormAberto = false; state.agendaClientePreselecionado = ''; state.agendaDataFormulario = ''; render(); }
function renderFormularioAgendaVendas() {
  const data = dataFormularioAgenda();
  const vemDoCliente = Boolean(state.agendaClientePreselecionado);
  const campoData = vemDoCliente ? `<div class="agenda-date-row"><label class="agenda-date-field" for="agendaDataVendas"><span>Dia do agendamento</span><span class="agenda-date-input-shell"><span id="agendaDataVisualVendas" class="agenda-date-value" aria-hidden="true">${formatarDataCurtaAgendaVendas(data)}</span><input id="agendaDataVendas" type="date" value="${escapeAttr(data)}" aria-label="Data do agendamento" onchange="sincronizarDataAgendaVendas(this.value)"></span></label><div class="agenda-date-stepper" role="group" aria-label="Alterar dia do agendamento"><button type="button" class="agenda-date-step" onclick="ajustarDiaAgendaVendas(-1)" aria-label="Dia anterior">&lt;</button><button type="button" class="agenda-date-step" onclick="ajustarDiaAgendaVendas(1)" aria-label="Próximo dia">&gt;</button></div></div>` : '';
  return `<div class="agenda-form-overlay" onclick="if(event.target===this)cancelarFormularioAgendaVendas()"><section class="agenda-form-card"><header><div><small>Novo agendamento</small><h3>${vemDoCliente ? 'Agende para a data desejada' : dataAgendaPorExtenso(data)}</h3></div><button type="button" class="close" onclick="cancelarFormularioAgendaVendas()">×</button></header><div class="agenda-form-fields"><input id="agendaClienteVendas" placeholder="Nome do cliente" autocomplete="off" value="${escapeAttr(state.agendaClientePreselecionado)}">${campoData}<select id="agendaEtiquetaVendas"><option value="Visita">Visita</option><option value="Entrega">Entrega</option><option value="Recebimento">Recebimento</option><option value="Cobrar">Cobrar</option></select><textarea id="agendaDescricaoVendas" placeholder="Notas"></textarea><div><button type="button" class="ghost" onclick="cancelarFormularioAgendaVendas()">Cancelar</button><button type="button" class="primary" onclick="salvarItemAgendaVendas()">Salvar</button></div></div></section></div>`;
}
async function salvarItemAgendaVendas() {
  const titulo = valor('agendaClienteVendas').trim();
  if (!titulo) { toast('Informe o nome do cliente.'); return; }
  const data = state.agendaClientePreselecionado ? valor('agendaDataVendas') : dataFormularioAgenda();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { toast('Selecione um dia válido.'); return; }
  const [ano, mes, dia] = data.split('-').map(Number);
  const novo = { id: id('agenda'), titulo, tipo: valor('agendaEtiquetaVendas') || 'Visita', descricao: valor('agendaDescricaoVendas').trim(), ano, mes: mes - 1, dia, repetir: false, repeticao: '', criadoEm: new Date().toISOString() };
  try {
    if (backendAtivo && window.VendasDb?.saveAgendaItem) {
      const salvo = await window.VendasDb.saveAgendaItem(dadosAgendaParaServidor(novo));
      const normalizado = normalizarItemAgendaServidor(salvo);
      state.agendaItens = [...state.agendaItens.filter((item) => String(item.id) !== String(normalizado.id)), normalizado];
    } else state.agendaItens = [...itensAgendaVendas(), novo];
    state.agendaAno = ano; state.agendaMes = mes - 1; state.agendaDiaSelecionado = dia;
    state.agendaFormAberto = false; state.agendaClientePreselecionado = ''; state.agendaDataFormulario = '';
    salvarEstado(); render(); toast('Cliente agendado.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}
async function excluirItemAgendaVendas(itemId) {
  try {
    if (backendAtivo && window.VendasDb?.deleteAgendaItem) await window.VendasDb.deleteAgendaItem(itemId);
    state.agendaItens = itensAgendaVendas().filter((item) => String(item.id) !== String(itemId)); salvarEstado(); render(); toast('Lembrete excluído.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}
function abrirMoverAgendaVendas(itemId) { state.agendaItemMovendo = itensAgendaVendas().find((item) => String(item.id) === String(itemId)) || null; render(); }
function cancelarMoverAgendaVendas() { state.agendaItemMovendo = null; render(); }
function renderMoverAgendaVendas() { const item = state.agendaItemMovendo; if (!item) return ''; const data = `${String(item.ano).padStart(4, '0')}-${String(Number(item.mes) + 1).padStart(2, '0')}-${String(item.dia).padStart(2, '0')}`; return `<div class="agenda-form-overlay" onclick="if(event.target===this)cancelarMoverAgendaVendas()"><section class="agenda-form-card"><header><div><small>Reagendar cliente</small><h3>${escapeHtml(item.titulo)}</h3></div><button type="button" class="close" onclick="cancelarMoverAgendaVendas()">×</button></header><div class="agenda-form-fields"><input id="agendaNovaDataVendas" type="date" value="${data}"><div><button type="button" class="ghost" onclick="cancelarMoverAgendaVendas()">Cancelar</button><button type="button" class="primary" onclick="salvarNovaDataAgendaVendas()">Reagendar</button></div></div></section></div>`; }
async function salvarNovaDataAgendaVendas() { const data = valor('agendaNovaDataVendas'); if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { toast('Informe uma data válida.'); return; } const [ano, mes, dia] = data.split('-').map(Number); const idItem = state.agendaItemMovendo?.id; const atualizado = itensAgendaVendas().find((item) => String(item.id) === String(idItem)); if (!atualizado) return; try { const proximo = { ...atualizado, ano, mes: mes - 1, dia }; if (backendAtivo && window.VendasDb?.saveAgendaItem) { const salvo = await window.VendasDb.saveAgendaItem(dadosAgendaParaServidor(proximo)); const normalizado = normalizarItemAgendaServidor(salvo); state.agendaItens = state.agendaItens.map((item) => String(item.id) === String(idItem) ? normalizado : item); } else state.agendaItens = itensAgendaVendas().map((item) => String(item.id) === String(idItem) ? proximo : item); state.agendaAno = ano; state.agendaMes = mes - 1; state.agendaDiaSelecionado = dia; state.agendaItemMovendo = null; salvarEstado(); render(); toast('Agendamento reagendado.'); } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); } }

const CONTEUDOS_INICIAIS_VENDAS = [
  { id: 'local-i1', pagina: 'informacoes', tipo: 'versao', titulo: 'Vendas AvantaLab', descricao: 'Aplicativo web progressivo com atualização contínua. As novas versões são disponibilizadas sem necessidade de reinstalar o aplicativo.', criado_em: '2026-07-13T17:00:00-03:00' },
  { id: 'local-i2', pagina: 'informacoes', tipo: 'melhorias', titulo: 'Evolução permanente', descricao: 'Os módulos de clientes, produtos, pedidos, pagamentos, agenda e dashboard recebem ajustes graduais de desempenho, segurança e experiência de uso.', criado_em: '2026-07-13T16:00:00-03:00' },
  { id: 'local-i3', pagina: 'informacoes', tipo: 'atualizacoes', titulo: 'Como acompanhar mudanças', descricao: 'Consulte a página Novidades para ver lançamentos, eventos e comunicados publicados pela sua empresa.', criado_em: '2026-07-13T15:00:00-03:00' },
  { id: 'local-i4', pagina: 'informacoes', tipo: 'participe', titulo: 'Dicas e sugestões', descricao: 'Ajude a melhorar o aplicativo compartilhando sua experiência com nossa equipe.', criado_em: '2026-07-13T14:00:00-03:00' },
];

const NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026 = [
  ['saida-segura', 'Mais proteção ao sair de um lançamento', 'Ao fechar um pedido, consignado ou pagamento com alterações pendentes, o AvantaVendas pede confirmação antes de descartar o preenchimento.'],
  ['desconto-comprovante', 'Desconto em destaque no comprovante', 'Confira o desconto nos comprovantes de pedidos e pagamentos antes de compartilhar com o cliente.'],
  ['historico-produto', 'Histórico de compras por produto', 'Em Relatórios, toque em um item de Produtos mais comprados para ver datas, quantidades, preços, última compra e intervalo médio.'],
  ['recuperacao-acesso', 'Recuperação do acesso após queda de conexão', 'Se a tela já estiver aberta e a conexão falhar durante o acesso, use Tentar novamente quando a internet voltar.'],
  ['precos-consignado', 'Atualize os preços de um consignado ativo', 'Use Atualizar preços, revise as diferenças e salve o pedido. As quantidades e bonificações são preservadas.'],
  ['lancamentos-voz', 'Mais segurança nos lançamentos por voz', 'Confirme o produto ou o cliente quando houver dúvida. Se a conexão cair, o app tenta localizar o lançamento original.'],
  ['relatorio-cliente', 'Relatório do cliente em PDF', 'Consulte compras, pagamentos, produtos e bonificações. Use Gerar PDF para baixar ou compartilhar.'],
  ['clientes-consignado', 'Veja com quais clientes o produto está consignado', 'Em Estoque consignado, toque no produto para ver clientes e saldos. Toque no nome para abrir a ficha.'],
  ['recebido-pagamento', 'Total recebido por forma de pagamento', 'Toque em Total recebido para detalhar valores por forma de pagamento no período selecionado.'],
  ['painel-periodo', 'Filtre o painel pelo período que você escolher', 'Escolha as datas inicial e final. Consulte um único dia ou um intervalo de vários dias.'],
  ['busca-telefone', 'Encontre clientes pelo telefone', 'Digite o número completo ou parte dele, com ou sem pontuação.'],
  ['sku-unico', 'Evite cadastrar dois produtos com o mesmo SKU', 'O AvantaVendas avisa se o SKU já estiver em uso na conta durante cadastro, edição ou importação.'],
  ['divulgacao-rapida', 'Divulgação rápida de materiais', 'Selecione até 10 materiais em Divulgação, toque em Preparar envio e use Compartilhar para enviá-los de uma vez pelo WhatsApp ou por outro app disponível. Se fechar a janela de compartilhamento, o envio continua pronto para uma nova tentativa.'],
].map(([id, titulo, descricao]) => ({
  id: `avantavendas-2026-12-${id}`,
  pagina: 'novidades',
  tipo: id === 'divulgacao-rapida' ? 'lancamento' : 'atualizacao',
  titulo,
  descricao,
  criado_em: '2026-12-06T12:00:00-03:00',
}));

function apresentacaoTipoConteudoVendas(tipo) {
  const mapa = {
    inclusao: ['Inclusão', 'plus'], ajuste: ['Ajuste', 'settings'], correcao: ['Correção', 'settings'], melhoria: ['Melhoria', 'target'], aviso: ['Aviso', 'bell'], comunicado: ['Comunicado', 'megaphone'],
    versao: ['Versão', 'info'], melhorias: ['Melhorias', 'target'], atualizacao: ['Atualização', 'bell'], atualizacoes: ['Atualizações', 'bell'], participe: ['Participe', 'message-circle'], orientacao: ['Orientação', 'info'], seguranca: ['Segurança', 'lock'], dica: ['Dica', 'target'],
    lancamento: ['Lançamento', 'package'], evento: ['Evento', 'calendar'], campanha: ['Campanha', 'megaphone'], promocao: ['Promoção', 'dollar'],
  };
  const dados = mapa[tipo] || [String(tipo || 'Conteúdo'), 'info'];
  return { label: dados[0], icon: dados[1] };
}

function conteudosPaginaVendas(pagina) {
  const fonte = Array.isArray(state.conteudosVendas) ? state.conteudosVendas : CONTEUDOS_INICIAIS_VENDAS;
  const conteudos = fonte.filter((item) => item.pagina === pagina);
  if (pagina === 'novidades') {
    conteudos.push(...NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026);
    conteudos.sort((a, b) => (Date.parse(b.criado_em) || 0) - (Date.parse(a.criado_em) || 0));
  }
  return conteudos;
}

function leituraNovidades() {
  const usuario = state.usuario?.id;
  const perfil = contaVendasDoContextoAtual() || state.acessoVendas?.empresa_id;
  if (!usuario || !perfil) return null;
  const chave = `avantalab.vendas.novidades_vistas:${usuario}:${perfil}`;
  if (!novidadesVistasPorPerfil.has(chave)) {
    let ids = [];
    try {
      const salvos = JSON.parse(localStorage.getItem(chave) || '[]');
      if (Array.isArray(salvos)) ids = salvos;
    } catch { /* armazenamento indisponível */ }
    novidadesVistasPorPerfil.set(chave, new Set(ids));
  }
  const vistos = novidadesVistasPorPerfil.get(chave);
  const pendentes = [...new Set(conteudosPaginaVendas('novidades').map((item) => item.id).filter(Boolean))]
    .filter((id) => !vistos.has(id));
  return { chave, vistos, pendentes };
}

function urlPreviaContadorNovidades() {
  const url = new URL(window.location.href);
  if (['localhost', '127.0.0.1'].includes(url.hostname) && url.searchParams.get('rever-novidades') === '1') return url;
  return null;
}

function totalNovidadesNaoVistas() {
  if (urlPreviaContadorNovidades()) return NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026.length;
  return leituraNovidades()?.pendentes.length || 0;
}

function marcarNovidadesVistas() {
  if (!conteudosSecundariosCarregados && conteudosSecundariosCarregando) return;
  const previa = urlPreviaContadorNovidades();
  if (previa) {
    previa.searchParams.delete('rever-novidades');
    window.history.replaceState(window.history.state, '', previa);
  }
  const leitura = leituraNovidades();
  if (!leitura?.pendentes.length) return;
  leitura.pendentes.forEach((id) => leitura.vistos.add(id));
  try {
    localStorage.setItem(leitura.chave, JSON.stringify([...leitura.vistos]));
  } catch { /* mantém as leituras da sessão */ }
}

function textoContadorNovidades(total) {
  return total === 1 ? '1 novidade não lida' : `${total} novidades não lidas`;
}

function renderContadorNovidades(aba) {
  if (aba !== 'novidades') return '';
  const total = totalNovidadesNaoVistas();
  return `<span class="novidades-contador" data-novidades-contador ${total ? '' : 'hidden'} role="img" aria-label="${textoContadorNovidades(total)}">${total > 99 ? '99+' : total}</span>`;
}

function atualizarContadoresNovidades() {
  const contadores = app.querySelectorAll('[data-novidades-contador]');
  if (!contadores.length) return;
  const total = totalNovidadesNaoVistas();
  contadores.forEach((contador) => {
    contador.hidden = total === 0;
    contador.textContent = total > 99 ? '99+' : String(total);
    contador.setAttribute('aria-label', textoContadorNovidades(total));
  });
}

function renderPublicacoes(tipo) {
  if (tipo === 'informacoes') return renderInformacoesVendas();
  const cabecalho = '<div class="module-sticky-head"><div class="module-title"><h2>Novidades</h2></div></div>';
  if (!conteudosSecundariosCarregados && conteudosSecundariosCarregando) {
    return `<section class="module-page publicacoes-page novidades-page">${cabecalho}<article class="publication-empty material-local-loading" role="status"><span class="loader" aria-hidden="true"></span><h3>Carregando novidades</h3></article></section>`;
  }
  const cards = conteudosPaginaVendas('novidades').map((item) => {
    const apresentacao = apresentacaoTipoConteudoVendas(item.tipo);
    const data = item.criado_em && dataCurtaBR(item.criado_em);
    return `<article class="update-card"><header><small>${escapeHtml(apresentacao.label)}</small>${data ? `<time>${escapeHtml(data)}</time>` : ''}</header><h3>${escapeHtml(item.titulo)}</h3><p>${escapeHtml(item.descricao)}</p></article>`;
  }).join('');
  const vazio = '<article class="publication-empty"><span>' + svgIcon('bell') + '</span><h3>Nenhuma novidade publicada</h3><p>As próximas atualizações aparecerão aqui.</p></article>';
  return `<section class="module-page publicacoes-page novidades-page">${cabecalho}<div class="updates-feed">${cards || vazio}</div></section>`;
}

function renderInformacoesVendas() {
  const conteudos = conteudosPaginaVendas('informacoes');
  const cards = conteudos.filter((item) => item.tipo !== 'participe').map((item) => { const apresentacao = apresentacaoTipoConteudoVendas(item.tipo); return `<article class="information-card"><header><span>${svgIcon(apresentacao.icon)}</span><div><small>${escapeHtml(apresentacao.label)}</small><h3>${escapeHtml(item.titulo)}</h3></div></header><p>${escapeHtml(item.descricao)}</p></article>`; }).join('');
  const vazio = '<article class="publication-empty"><span>' + svgIcon('info') + '</span><h3>Nenhuma informação publicada</h3><p>As próximas informações do sistema aparecerão aqui.</p></article>';
  return `<section class="module-page publicacoes-page informacoes-page"><div class="module-sticky-head"><div class="module-title"><div><h2>Informações</h2><p>Versões, melhorias e orientações do aplicativo.</p></div></div></div><div class="information-grid">${cards || vazio}</div></section>`;
}

async function enviarSugestaoVendas(event) {
  event?.preventDefault();
  if (feedbackVendasEnviando) return;
  const mensagem = valor('sugestaoVendasMensagem').trim();
  if (!mensagem) { toast('Escreva sua mensagem antes de enviar.'); return; }
  if (!state.acessoVendas?.empresa_id) { toast('Não foi possível identificar a empresa para registrar sua mensagem.'); return; }
  if (!backendAtivo || !window.VendasDb?.saveFeedback) { toast('Não foi possível registrar sua mensagem neste momento.'); return; }
  feedbackVendasEnviando = true;
  const botao = document.getElementById('sugestaoVendasEnviar');
  if (botao) { botao.disabled = true; botao.textContent = 'Enviando...'; }
  try {
    await window.VendasDb.saveFeedback({
      empresaId: state.acessoVendas.empresa_id,
      nomeEmpresa: state.acessoVendas.empresa_nome || 'Empresa não informada',
      mensagem,
    });
    feedbackVendasEnviado = true;
    abrirSugestoesVendas();
    toast('Sugestão enviada com sucesso.');
  } catch (error) {
    toast(traduzErro(error) || 'Não foi possível registrar sua mensagem neste momento.', { tipo: 'erro' });
    if (botao) { botao.disabled = false; botao.innerHTML = `${svgIconEstavel('message-circle')} Enviar sugestão`; }
  } finally {
    feedbackVendasEnviando = false;
  }
}

function novaSugestaoVendas() {
  feedbackVendasEnviado = false;
  abrirSugestoesVendas();
}

function renderizarDivulgacaoPreservandoRolagem(posicao) {
  if (state.aba !== 'divulgacao' || state.menuAberto) return;
  render();
  requestAnimationFrame(() => rolarConteudoPrincipalVendas(posicao));
}

async function atualizarDivulgacao(origem = 'entrada') {
  if (divulgacaoAtualizando) return;
  if (!backendAtivo || !window.VendasDb?.carregarDivulgacao) {
    if (origem !== 'entrada') toast('Não foi possível atualizar os materiais neste momento.');
    if (origem === 'gesto') esconderIndicadorGestoDivulgacao();
    return;
  }
  if (!navigator.onLine) {
    if (origem !== 'entrada') toast('Conecte-se à internet para atualizar os materiais.');
    if (origem === 'gesto') esconderIndicadorGestoDivulgacao();
    return;
  }
  const posicaoAnterior = posicaoRolagemPrincipalVendas();
  const iniciadoEm = Date.now();
  const revisaoContaAoIniciar = revisaoContaVendasAtiva;
  const contaAoIniciar = contaVendasDoContextoAtual();
  const requisicaoAtual = ++requisicaoAtualizacaoDivulgacao;
  divulgacaoAtualizando = true;
  gestoAtualizacaoDivulgacao = null;
  sincronizarBotaoAtualizacaoDivulgacao();
  if (!conteudosSecundariosCarregados) renderizarDivulgacaoPreservandoRolagem(posicaoAnterior);
  if (origem === 'gesto') {
    atualizarIndicadorGestoDivulgacao(LIMIAR_ATUALIZACAO_DIVULGACAO, true);
    const camada = camadaAtualizacaoDivulgacao();
    camada.style.pointerEvents = 'auto';
  }
  try {
    const dados = await window.VendasDb.carregarDivulgacao();
    if (!contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) return;
    state.divulgacaoPastas = dados.divulgacaoPastas || [];
    state.divulgacaoMateriais = dados.divulgacaoMateriais || [];
    if (divulgacaoPastaAtualId && !state.divulgacaoPastas.some((pasta) => pasta.id === divulgacaoPastaAtualId)) {
      divulgacaoPastaAtualId = null;
    }
    await salvarCacheVendas();
    if (origem === 'atalho' || origem === 'botao') toast('Materiais atualizados.');
  } catch (error) {
    if (contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)) {
      console.warn('Não foi possível atualizar a Divulgação.', error);
      if (origem !== 'entrada') toast(`${traduzErro(error)} Os materiais anteriores continuam disponíveis.`);
    }
  } finally {
    if (
      requisicaoAtual !== requisicaoAtualizacaoDivulgacao
      || !contextoContaVendasPermaneceAtual(revisaoContaAoIniciar, contaAoIniciar)
    ) return;
    if (origem === 'gesto') {
      const espera = Math.max(0, 750 - (Date.now() - iniciadoEm));
      if (espera) await new Promise((resolve) => window.setTimeout(resolve, espera));
    }
    divulgacaoAtualizando = false;
    renderizarDivulgacaoPreservandoRolagem(posicaoAnterior);
    if (origem === 'gesto') esconderIndicadorGestoDivulgacao();
  }
}

function sincronizarBotaoAtualizacaoDivulgacao() {
  const botao = document.getElementById('divulgacaoAtualizar');
  if (!botao) return;
  botao.disabled = divulgacaoAtualizando;
  botao.setAttribute('aria-busy', String(divulgacaoAtualizando));
  botao.innerHTML = `${svgIconEstavel('rotate-ccw', divulgacaoAtualizando ? 'is-spinning' : '')}<span>${divulgacaoAtualizando ? 'Atualizando...' : 'Atualizar'}</span>`;
}

function posicionarIndicadorAtualizacaoDivulgacao() {
  if (!indicadorAtualizacaoDivulgacaoEl) return;
  const cabecalho = document.querySelector('.system-header');
  const topo = cabecalho ? Math.round(cabecalho.getBoundingClientRect().bottom + 64) : 72;
  indicadorAtualizacaoDivulgacaoEl.style.top = `${topo}px`;
}

function camadaAtualizacaoDivulgacao() {
  if (camadaAtualizacaoDivulgacaoEl) return camadaAtualizacaoDivulgacaoEl;
  camadaAtualizacaoDivulgacaoEl = document.createElement('div');
  camadaAtualizacaoDivulgacaoEl.id = 'divulgacao-pull-refresh-backdrop';
  camadaAtualizacaoDivulgacaoEl.style.cssText = 'position:fixed;inset:0;z-index:9998;pointer-events:none;background:#020617;opacity:0;will-change:opacity;';
  document.body.appendChild(camadaAtualizacaoDivulgacaoEl);
  return camadaAtualizacaoDivulgacaoEl;
}

function animarOpacidadeAtualizacaoDivulgacao(destino) {
  camadaAtualizacaoDivulgacao();
  opacidadeAtualizacaoDivulgacaoDestino = Math.max(0, Math.min(Number(destino) || 0, 0.86));
  if (frameOpacidadeAtualizacaoDivulgacao !== null) return;

  ultimoFrameOpacidadeAtualizacaoDivulgacao = 0;
  const renderizarFrame = (timestamp) => {
    const agora = Number(timestamp) || Date.now();
    const intervalo = ultimoFrameOpacidadeAtualizacaoDivulgacao
      ? Math.min(40, Math.max(1, agora - ultimoFrameOpacidadeAtualizacaoDivulgacao))
      : 16;
    ultimoFrameOpacidadeAtualizacaoDivulgacao = agora;
    const fator = 1 - Math.exp(-intervalo / 48);
    opacidadeAtualizacaoDivulgacaoAtual += (opacidadeAtualizacaoDivulgacaoDestino - opacidadeAtualizacaoDivulgacaoAtual) * fator;

    if (Math.abs(opacidadeAtualizacaoDivulgacaoDestino - opacidadeAtualizacaoDivulgacaoAtual) < 0.003) {
      opacidadeAtualizacaoDivulgacaoAtual = opacidadeAtualizacaoDivulgacaoDestino;
    }
    if (camadaAtualizacaoDivulgacaoEl) {
      camadaAtualizacaoDivulgacaoEl.style.opacity = opacidadeAtualizacaoDivulgacaoAtual.toFixed(3);
    }

    if (opacidadeAtualizacaoDivulgacaoAtual !== opacidadeAtualizacaoDivulgacaoDestino) {
      frameOpacidadeAtualizacaoDivulgacao = window.requestAnimationFrame(renderizarFrame);
    } else {
      frameOpacidadeAtualizacaoDivulgacao = null;
      ultimoFrameOpacidadeAtualizacaoDivulgacao = 0;
    }
  };

  frameOpacidadeAtualizacaoDivulgacao = window.requestAnimationFrame(renderizarFrame);
}

function indicadorAtualizacaoDivulgacao() {
  if (indicadorAtualizacaoDivulgacaoEl) return indicadorAtualizacaoDivulgacaoEl;
  indicadorAtualizacaoDivulgacaoEl = document.createElement('div');
  indicadorAtualizacaoDivulgacaoEl.id = 'divulgacao-pull-refresh-indicator';
  indicadorAtualizacaoDivulgacaoEl.setAttribute('role', 'status');
  indicadorAtualizacaoDivulgacaoEl.setAttribute('aria-live', 'polite');
  indicadorAtualizacaoDivulgacaoEl.style.cssText = 'position:fixed;left:50%;top:0;z-index:9999;display:flex;width:220px;flex-direction:column;align-items:center;pointer-events:none;opacity:0;transform:translateX(-50%);transform-origin:top center;transition:opacity .12s ease;';
  indicadorAtualizacaoDivulgacaoEl.innerHTML =
    '<span data-pull-ring style="position:relative;display:flex;width:88px;height:88px;align-items:center;justify-content:center;border-radius:999px;background:rgba(2,6,23,.58);box-shadow:0 12px 28px rgba(2,6,23,.26);backdrop-filter:blur(8px);transform:scale(.84);will-change:transform;">' +
      '<svg data-pull-svg width="88" height="88" viewBox="0 0 88 88" fill="none" style="position:absolute;inset:0;transform:rotate(-90deg);transform-origin:center;will-change:transform;">' +
        '<circle cx="44" cy="44" r="36" stroke="rgba(255,255,255,.22)" stroke-width="9"></circle>' +
        '<circle data-pull-progress cx="44" cy="44" r="36" stroke="#38bdf8" stroke-width="9" stroke-linecap="round" stroke-dasharray="226.2" stroke-dashoffset="226.2" style="will-change:stroke-dashoffset;"></circle>' +
      '</svg>' +
      '<span data-pull-symbol style="position:relative;color:#e0f2fe;font-size:33px;font-weight:900;line-height:1;will-change:transform;">&#8635;</span>' +
    '</span>' +
    '<span data-pull-text style="margin-top:12px;border:1px solid rgba(255,255,255,.24);border-radius:999px;background:rgba(2,6,23,.62);padding:8px 15px;color:#fff;font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 24px rgba(2,6,23,.22);opacity:0;white-space:nowrap;transition:opacity .12s ease;">Puxe para atualizar</span>';
  document.body.appendChild(indicadorAtualizacaoDivulgacaoEl);
  posicionarIndicadorAtualizacaoDivulgacao();
  return indicadorAtualizacaoDivulgacaoEl;
}

function atualizarIndicadorGestoDivulgacao(distancia, soltou = false) {
  const indicador = indicadorAtualizacaoDivulgacao();
  indicador.setAttribute('aria-hidden', 'false');
  const progresso = Math.max(0, Math.min(distancia / LIMIAR_ATUALIZACAO_DIVULGACAO, 1));
  const progressoAviso = Math.max(0, Math.min(
    (distancia - EXIBIR_ATUALIZACAO_DIVULGACAO_APOS)
      / (OPACIDADE_ATUALIZACAO_DIVULGACAO_EM - EXIBIR_ATUALIZACAO_DIVULGACAO_APOS),
    1,
  ));
  const progressoEscurecimentoRapido = Math.max(0, Math.min(
    distancia / OPACIDADE_ATUALIZACAO_DIVULGACAO_EM,
    1,
  ));
  const visivel = distancia >= EXIBIR_ATUALIZACAO_DIVULGACAO_APOS;
  const texto = indicador.querySelector('[data-pull-text]');
  const anel = indicador.querySelector('[data-pull-ring]');
  const svg = indicador.querySelector('[data-pull-svg]');
  const progressoCirculo = indicador.querySelector('[data-pull-progress]');
  const simbolo = indicador.querySelector('[data-pull-symbol]');
  const circunferencia = 226.2;

  posicionarIndicadorAtualizacaoDivulgacao();
  const opacidadeFundo = distancia > 0
    ? 0.16 + (0.42 * progressoEscurecimentoRapido) + (0.18 * progresso)
    : 0;
  animarOpacidadeAtualizacaoDivulgacao(soltou ? 0.84 : opacidadeFundo);
  indicador.style.opacity = distancia > 2 ? String(Math.max(0.28, Math.min(distancia / 36, 1))) : '0';
  indicador.style.transform = `translate(-50%, ${Math.round(96 * progresso)}px)`;
  if (texto) texto.textContent = soltou
    ? 'Recarregando...'
    : (distancia >= LIMIAR_ATUALIZACAO_DIVULGACAO ? 'Recarregar' : 'Puxe para atualizar');
  if (texto) texto.style.opacity = soltou ? '1' : (visivel ? String(Math.max(0.35, progressoAviso)) : '0');
  if (anel) {
    anel.style.transform = `scale(${(0.84 + (0.16 * progressoAviso)).toFixed(3)})`;
    anel.style.animation = !soltou && distancia >= LIMIAR_ATUALIZACAO_DIVULGACAO
      ? 'pullRefreshReady .8s ease-in-out infinite'
      : 'none';
  }
  if (progressoCirculo) {
    if (soltou) {
      progressoCirculo.setAttribute('stroke-dasharray', '63 163.2');
      progressoCirculo.setAttribute('stroke-dashoffset', '0');
    } else {
      progressoCirculo.setAttribute('stroke-dasharray', String(circunferencia));
      progressoCirculo.setAttribute('stroke-dashoffset', (circunferencia * (1 - progresso)).toFixed(2));
    }
  }
  if (svg) svg.style.animation = soltou ? 'pullRefreshSpin .72s linear infinite' : 'none';
  if (simbolo) simbolo.style.transform = `rotate(${Math.round(260 * progresso)}deg)`;
}

function esconderIndicadorGestoDivulgacao() {
  if (!indicadorAtualizacaoDivulgacaoEl && !camadaAtualizacaoDivulgacaoEl) return;
  if (indicadorAtualizacaoDivulgacaoEl) {
    indicadorAtualizacaoDivulgacaoEl.style.opacity = '0';
    indicadorAtualizacaoDivulgacaoEl.style.transform = 'translate(-50%, 0)';
    indicadorAtualizacaoDivulgacaoEl.setAttribute('aria-hidden', 'true');
  }
  if (camadaAtualizacaoDivulgacaoEl) camadaAtualizacaoDivulgacaoEl.style.pointerEvents = 'none';
  animarOpacidadeAtualizacaoDivulgacao(0);
}

function iniciarGestoAtualizacaoDivulgacao(evento) {
  if (
    state.aba !== 'divulgacao'
    || state.menuAberto
    || divulgacaoAtualizando
    || evento.touches?.length !== 1
    || document.getElementById('sheetBackdrop')
  ) return;
  const alvo = evento.target instanceof Element ? evento.target : null;
  if (!alvo?.closest('.divulgacao-page .module-sticky-head')) return;
  const toque = evento.touches[0];
  gestoAtualizacaoDivulgacao = {
    inicioX: toque.clientX,
    inicioY: toque.clientY,
    deslocamento: 0,
    cancelado: false,
  };
}

function moverGestoAtualizacaoDivulgacao(evento) {
  const gesto = gestoAtualizacaoDivulgacao;
  if (!gesto || gesto.cancelado || divulgacaoAtualizando || evento.touches?.length !== 1) return;
  const toque = evento.touches[0];
  const deltaX = toque.clientX - gesto.inicioX;
  const deltaY = toque.clientY - gesto.inicioY;
  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 8) {
    gesto.cancelado = true;
    esconderIndicadorGestoDivulgacao();
    return;
  }
  if (deltaY <= 0) {
    gesto.deslocamento = 0;
    esconderIndicadorGestoDivulgacao();
    return;
  }
  if (evento.cancelable) evento.preventDefault();
  gesto.deslocamento = deltaY;
  atualizarIndicadorGestoDivulgacao(gesto.deslocamento);
}

function concluirGestoAtualizacaoDivulgacao() {
  const deveAtualizar = Boolean(
    gestoAtualizacaoDivulgacao
    && !gestoAtualizacaoDivulgacao.cancelado
    && gestoAtualizacaoDivulgacao.deslocamento >= LIMIAR_ATUALIZACAO_DIVULGACAO
  );
  gestoAtualizacaoDivulgacao = null;
  if (deveAtualizar) {
    atualizarIndicadorGestoDivulgacao(LIMIAR_ATUALIZACAO_DIVULGACAO, true);
    void atualizarDivulgacao('gesto');
  } else {
    esconderIndicadorGestoDivulgacao();
  }
}

function cancelarGestoAtualizacaoDivulgacao() {
  gestoAtualizacaoDivulgacao = null;
  if (!divulgacaoAtualizando) esconderIndicadorGestoDivulgacao();
}

function chaveSelecaoEnvioDivulgacao() {
  return JSON.stringify([state.usuario?.id,state.contaVendasAtiva?.id,divulgacaoSelecaoPastaId,[...divulgacaoMateriaisSelecionados].sort().map(id=>{
    const m=(state.divulgacaoMateriais || []).find(m=>m.id===id);
    return [id,m?.arquivo_url,m?.mime_type,m?.titulo,m?.tipo];
  })]);
}

function invalidarPreparoEnvioDivulgacao() {
  divulgacaoCompartilhamentoAbortController?.abort();
  divulgacaoCompartilhamentoAbortController = null;
  divulgacaoCompartilhamentoMultiploEmAndamento = false;
  divulgacaoCompartilhamentoStatus = '';
  divulgacaoPreparoDemorado = false;
  divulgacaoEnvioPreparado?.nativo?.descartar();
  divulgacaoEnvioPreparado = null;
}

function cancelarPreparoEnvioDivulgacao() {
  if (divulgacaoAbrindoCompartilhamento) return;
  invalidarPreparoEnvioDivulgacao();
  render();
}

function continuarPreparoEnvioDivulgacao() {
  divulgacaoPreparoDemorado=false;
  atualizarBarraSelecaoDivulgacao();
}

function limparSelecaoMateriaisDivulgacao(renderizar = true) {
  invalidarPreparoEnvioDivulgacao();
  divulgacaoSelecaoAtiva = false;
  divulgacaoSelecaoPastaId = null;
  divulgacaoMateriaisSelecionados.clear();
  if (renderizar) render();
}

function ativarSelecaoMateriaisDivulgacao(materialId = '') {
  if (!divulgacaoPastaAtualId || divulgacaoCompartilhamentoMultiploEmAndamento) return;
  const materialInicial = materialId
    ? (state.divulgacaoMateriais || []).find((item) => item.id === materialId && item.pasta_id === divulgacaoPastaAtualId)
    : null;
  invalidarPreparoEnvioDivulgacao();
  divulgacaoSelecaoAtiva = true;
  divulgacaoSelecaoPastaId = divulgacaoPastaAtualId;
  divulgacaoMateriaisSelecionados.clear();
  if (materialInicial) divulgacaoMateriaisSelecionados.add(materialInicial.id);
  render();
}

function alternarSelecaoMaterialDivulgacao(materialId) {
  if (Date.now()<ignorarCliqueSelecaoDivulgacaoAte) return;
  if (!divulgacaoSelecaoAtiva || divulgacaoCompartilhamentoMultiploEmAndamento) return;
  const material = (state.divulgacaoMateriais || []).find((item) => item.id === materialId);
  if (!material || material.pasta_id !== divulgacaoSelecaoPastaId) return;
  if (divulgacaoMateriaisSelecionados.has(materialId)) {
    invalidarPreparoEnvioDivulgacao();
    divulgacaoMateriaisSelecionados.delete(materialId);
  } else if (divulgacaoMateriaisSelecionados.size >= LIMITE_SELECAO_MATERIAIS_DIVULGACAO) {
    toast(`Selecione no máximo ${LIMITE_SELECAO_MATERIAIS_DIVULGACAO} arquivos por vez.`);
    return;
  } else {
    invalidarPreparoEnvioDivulgacao();
    divulgacaoMateriaisSelecionados.add(materialId);
  }
  render();
}

function selecionarLoteMateriaisDivulgacao() {
  if (!divulgacaoSelecaoAtiva || divulgacaoCompartilhamentoMultiploEmAndamento) return;
  invalidarPreparoEnvioDivulgacao();
  const visiveis=[...app.querySelectorAll('.material-thumb[data-material-id]')].map(el=>el.dataset.materialId);
  for (const id of visiveis) { if (divulgacaoMateriaisSelecionados.size>=LIMITE_SELECAO_MATERIAIS_DIVULGACAO) break; divulgacaoMateriaisSelecionados.add(id); }
  render();
}

function atualizarBarraSelecaoDivulgacao() {
  const barra=app.querySelector('.material-selection-bar');
  if (barra) barra.outerHTML=renderBarraSelecaoMateriaisDivulgacao();
  atualizarReservaBarraSelecaoDivulgacao();
}

function atualizarReservaBarraSelecaoDivulgacao() {
  const pagina=app.querySelector('.divulgacao-page');
  const barra=app.querySelector('.material-selection-bar');
  if (pagina && barra) pagina.style.setProperty('--material-selection-reserva',`${barra.offsetHeight+24}px`);
}

function prepararArrasteSelecaoDivulgacao() {
  atualizarReservaBarraSelecaoDivulgacao();
  if (!divulgacaoSelecaoAtiva || divulgacaoCompartilhamentoMultiploEmAndamento) return;
  const grade=app.querySelector('.material-page-content');
  if (!grade) return;
  const cards=[...grade.querySelectorAll('.material-thumb[data-material-id]')];
  const controlador=new AbortController(),opcoes={signal:controlador.signal};
  let gesto=null,frame=null,pressao=null;
  const encerrar=()=>{
    if (gesto?.ativo) ignorarCliqueSelecaoDivulgacaoAte=Date.now()+400;
    gesto=null; clearTimeout(pressao); cancelAnimationFrame(frame); frame=null;
    grade.classList.remove('is-drag-selecting');
  };
  const aplicar=(x,y)=>{
    const alvo=document.elementFromPoint(x,y)?.closest('.material-thumb[data-material-id]');
    const fim=cards.indexOf(alvo); if (!gesto || fim<0) return;
    const proxima=new Set(gesto.base);
    for(let i=Math.min(gesto.inicio,fim);i<=Math.max(gesto.inicio,fim);i++) {
      const id=cards[i].dataset.materialId;
      if (!gesto.marcar) proxima.delete(id);
      else if (proxima.size<LIMITE_SELECAO_MATERIAIS_DIVULGACAO) proxima.add(id);
    }
    if (JSON.stringify([...proxima].sort())===JSON.stringify([...divulgacaoMateriaisSelecionados].sort())) return;
    invalidarPreparoEnvioDivulgacao();
    divulgacaoMateriaisSelecionados.clear(); proxima.forEach(id=>divulgacaoMateriaisSelecionados.add(id));
    cards.forEach(card=>{
      const marcado=proxima.has(card.dataset.materialId);
      card.classList.toggle('is-selected',marcado); card.setAttribute('aria-pressed',String(marcado));
      card.setAttribute('aria-label',(card.getAttribute('aria-label') || '').replace(/^(Selecionar|Remover)/,marcado?'Remover':'Selecionar'));
      card.querySelector('.material-selection-marker').innerHTML=marcado?svgIcon('check-circle'):'';
    });
    atualizarBarraSelecaoDivulgacao();
  };
  const rolar=()=>{
    if (!gesto?.ativo) return;
    const area=grade.closest('.content-area') || app.querySelector('.content-area');
    const externo=area && area.scrollHeight>area.clientHeight ? area : document.scrollingElement;
    const topo=Math.max(grade.getBoundingClientRect().top,app.querySelector('.module-sticky-head')?.getBoundingClientRect().bottom || 0);
    const fundo=Math.min(window.innerHeight,app.querySelector('.material-selection-bar')?.getBoundingClientRect().top || window.innerHeight);
    const delta=gesto.y<topo+52 ? -12 : gesto.y>fundo-52 ? 12 : 0;
    if (delta && externo) { externo.scrollTop+=delta; aplicar(gesto.x,Math.max(topo+4,Math.min(fundo-4,gesto.y))); }
    frame=requestAnimationFrame(rolar);
  };
  const ativar=()=>{
    if (!gesto || gesto.ativo) return;
    gesto.ativo=true; grade.classList.add('is-drag-selecting');
    aplicar(gesto.x,gesto.y); frame=requestAnimationFrame(rolar);
  };
  grade.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    const card=e.target.closest('.material-thumb[data-material-id]');
    if (!card || !grade.contains(card)) return;
    gesto={inicio:cards.indexOf(card),x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,base:new Set(divulgacaoMateriaisSelecionados),marcar:!divulgacaoMateriaisSelecionados.has(card.dataset.materialId),ativo:false};
    pressao=setTimeout(ativar,280);
  },opcoes);
  const mover=(e,x,y)=>{
    if (!gesto) return;
    gesto.x=x; gesto.y=y;
    const dx=Math.abs(x-gesto.x0),dy=Math.abs(y-gesto.y0);
    if (!gesto.ativo && dy>10 && dy>dx) { encerrar(); return; }
    if (!gesto.ativo && dx>8 && dx>=dy) ativar();
    if (gesto?.ativo) { if(e.cancelable)e.preventDefault(); aplicar(x,y); }
  };
  window.addEventListener('pointermove',e=>mover(e,e.clientX,e.clientY),{...opcoes,passive:false});
  grade.addEventListener('touchmove',e=>{
    if (e.touches.length!==1) { encerrar(); return; }
    mover(e,e.touches[0].clientX,e.touches[0].clientY);
  },{...opcoes,passive:false});
  window.addEventListener('pointerup',encerrar,opcoes);
  window.addEventListener('pointercancel',encerrar,opcoes);
  window.addEventListener('blur',encerrar,opcoes);
  window.addEventListener('resize',atualizarReservaBarraSelecaoDivulgacao,opcoes);
  grade.addEventListener('contextmenu',e=>{if(gesto?.ativo)e.preventDefault();},opcoes);
  limparArrasteSelecaoDivulgacao=()=>{encerrar();controlador.abort();};
}

function renderBarraSelecaoMateriaisDivulgacao() {
  if (!divulgacaoSelecaoAtiva) return '';
  const quantidade = divulgacaoMateriaisSelecionados.size;
  const pronto=divulgacaoEnvioPreparado?.chave===chaveSelecaoEnvioDivulgacao();
  const ocupado = divulgacaoCompartilhamentoMultiploEmAndamento;
  const downloadProvisorio = usarDownloadProvisorioAndroidDivulgacao();
  const prontoParaCompartilhar = quantidade > 0 && pronto && !ocupado && !downloadProvisorio && !divulgacaoEnvioPreparado.download;
  const status = divulgacaoCompartilhamentoMultiploEmAndamento
    ? divulgacaoCompartilhamentoStatus || 'Preparando arquivos...'
    : pronto ? `Envio pronto · ${quantidade} ${quantidade===1?'arquivo':'arquivos'}` : `${quantidade} de ${LIMITE_SELECAO_MATERIAIS_DIVULGACAO} selecionados`;
  const rotuloCancelar = divulgacaoCompartilhamentoMultiploEmAndamento ? 'Cancelar preparo' : 'Cancelar';
  const rotuloCompartilhar = divulgacaoCompartilhamentoMultiploEmAndamento
    ? 'Preparando...'
    : downloadProvisorio ? 'Baixar arquivos' : pronto ? (divulgacaoEnvioPreparado.download ? (quantidade>1?'Baixar pacote':'Baixar arquivo') : `Compartilhar ${quantidade}`) : 'Preparar envio';
  const aviso=divulgacaoPreparoDemorado ? '<div class="material-preparo-aviso"><p class="material-preparo-demora">A preparação está demorando mais que o normal. Continue aguardando ou cancele e selecione menos arquivos.</p><button type="button" class="ghost" onclick="continuarPreparoEnvioDivulgacao()">Continuar aguardando</button></div>' : '';
  const visiveis=(state.divulgacaoMateriais || []).filter(m=>m.pasta_id===divulgacaoSelecaoPastaId && (!buscaAplicada || normalizar(m.titulo).includes(normalizar(buscaAplicada)))).length;
  const limite = LIMITE_SELECAO_MATERIAIS_DIVULGACAO;
  const lote = visiveis > limite ? `Selecionar ${limite}` : 'Selecionar todos';
  return `<aside class="material-selection-bar${ocupado ? ' is-busy' : ''}" aria-label="Seleção de materiais"><div class="material-selection-summary"><b id="materialSelectionStatus" role="status">${escapeHtml(status)}</b>${!ocupado && !pronto ? `<button type="button" class="material-select-batch" onclick="selecionarLoteMateriaisDivulgacao()" ${quantidade>=limite?'disabled':''}>${lote}</button>`:''}</div>${aviso}<div class="material-selection-actions"><button type="button" class="ghost" onclick="${ocupado?'cancelarPreparoEnvioDivulgacao':'limparSelecaoMateriaisDivulgacao'}()"><span class="material-selection-face">${escapeHtml(rotuloCancelar)}</span></button><button id="materialSelectionShare" type="button" class="primary${prontoParaCompartilhar ? ' is-ready' : ''}" onclick="${pronto?'compartilharMateriaisSelecionadosDivulgacao':'prepararEnvioMateriaisDivulgacao'}()" ${!quantidade || ocupado ? 'disabled' : ''}><span class="material-selection-face">${svgIcon('save')} ${escapeHtml(rotuloCompartilhar)}</span></button></div></aside>`;
}

function renderDivulgacao() {
  const pesquisa = normalizar(buscaAplicada);
  const pastaAtual = (state.divulgacaoPastas || []).find((pasta) => pasta.id === divulgacaoPastaAtualId) || null;
  if (divulgacaoPastaAtualId && !pastaAtual) divulgacaoPastaAtualId = null;
  const pastaPaiId = pastaAtual?.id || null;
  const ordenarTexto = (a, b) => ordemAlfabetica === 'asc'
    ? String(a.nome || a.titulo || '').localeCompare(String(b.nome || b.titulo || ''), 'pt-BR', { sensitivity: 'base' })
    : String(b.nome || b.titulo || '').localeCompare(String(a.nome || a.titulo || ''), 'pt-BR', { sensitivity: 'base' });
  const pastas = (state.divulgacaoPastas || [])
    .filter((pasta) => (pasta.pasta_pai_id || null) === pastaPaiId)
    .filter((pasta) => !pesquisa || [pasta.nome, pasta.descricao].some((valor) => normalizar(valor).includes(pesquisa)))
    .sort(ordenarTexto);
  const materiaisDaPasta = pastaAtual ? (state.divulgacaoMateriais || [])
    .filter((material) => material.pasta_id === pastaAtual.id) : [];
  const materiais = materiaisDaPasta
    .filter((material) => !pesquisa || normalizar(material.titulo).includes(pesquisa))
    .sort(ordenarTexto);
  if (divulgacaoSelecaoAtiva && divulgacaoSelecaoPastaId !== pastaAtual?.id) {
    limparSelecaoMateriaisDivulgacao(false);
  }
  const idsMateriaisPasta = new Set((state.divulgacaoMateriais || [])
    .filter((material) => material.pasta_id === pastaAtual?.id)
    .map((material) => material.id));
  [...divulgacaoMateriaisSelecionados].forEach((id) => {
    if (!idsMateriaisPasta.has(id)) divulgacaoMateriaisSelecionados.delete(id);
  });
  const contarMateriaisDaPasta = (pastaId) => {
    const visitadas = new Set([pastaId]);
    const pendentes = [pastaId];
    while (pendentes.length) {
      const atual = pendentes.pop();
      (state.divulgacaoPastas || []).forEach((pasta) => {
        if (pasta.pasta_pai_id !== atual || visitadas.has(pasta.id)) return;
        visitadas.add(pasta.id);
        pendentes.push(pasta.id);
      });
    }
    return (state.divulgacaoMateriais || []).filter((item) => visitadas.has(item.pasta_id)).length;
  };
  const rotuloMaterial = (material) => material.tipo === 'video' ? 'Vídeo' : material.tipo === 'pdf' ? 'PDF' : 'Imagem';
  const capaMaterial = (material, contexto = 'material') => {
    if (material?.miniatura_url) return `<img src="${escapeAttr(material.miniatura_url)}" alt="">`;
    if (material?.tipo === 'video') return `<span class="material-cover-processing">${svgIcon('video')}<small>${material.miniatura_status === 'erro' ? 'Capa indisponível' : 'Preparando capa'}</small></span>`;
    if (material?.tipo === 'pdf') return `<span class="material-cover-pdf" aria-label="Documento PDF"><b>PDF</b><small>${contexto === 'pasta' ? 'Documento' : 'Abrir documento'}</small></span>`;
    return contexto === 'pasta' ? svgIcon('folder') : svgIcon('package');
  };
  const cardsPastas = pastas.map((pasta) => {
    const materiais = (state.divulgacaoMateriais || []).filter((item) => item.pasta_id === pasta.id);
    const totalMateriais = contarMateriaisDaPasta(pasta.id);
    const capaEscolhida = (state.divulgacaoMateriais || []).find((item) => item.id === pasta.capa_material_id && item.tipo === 'imagem');
    const capaExterna = pasta.capa_arquivo_url ? { tipo: 'imagem', arquivo_url: pasta.capa_arquivo_url, miniatura_url: pasta.capa_arquivo_url } : null;
    const capa = capaExterna || capaEscolhida || materiais.find((item) => item.miniatura_url) || materiais[0];
    const subpastas = (state.divulgacaoPastas || []).filter((item) => item.pasta_pai_id === pasta.id).length;
    const resumo = pasta.descricao || `${subpastas ? `${subpastas} ${subpastas === 1 ? 'subpasta' : 'subpastas'} · ` : ''}${totalMateriais} ${totalMateriais === 1 ? 'material' : 'materiais'}`;
    return `<button type="button" class="material-folder-card" onclick="abrirPastaDivulgacao('${pasta.id}')"><span class="material-folder-cover">${capaMaterial(capa, 'pasta')}</span><span class="material-folder-info"><b>${escapeHtml(pasta.nome)}</b><small>${escapeHtml(resumo)}</small><em>${totalMateriais}</em></span></button>`;
  }).join('');
  const cardsMateriais = materiais.map((item, indiceMaterial) => {
    const selecionado = divulgacaoMateriaisSelecionados.has(item.id);
    const rotulo = rotuloMaterial(item);
    const posicao = `${indiceMaterial + 1} de ${materiais.length}`;
    const nomeCatalogo = item.tipo === 'pdf' ? String(item.titulo || 'Catálogo') : '';
    const identificacaoAcessivel = nomeCatalogo || `${rotulo} ${posicao}`;
    const acao = divulgacaoSelecaoAtiva
      ? `alternarSelecaoMaterialDivulgacao('${item.id}')`
      : `abrirMaterialDivulgacao('${item.id}')`;
    const atributosSelecao = divulgacaoSelecaoAtiva
      ? ` aria-pressed="${selecionado}" aria-label="${selecionado ? 'Remover' : 'Selecionar'} ${escapeAttr(identificacaoAcessivel)}"`
      : ` aria-label="Abrir ${escapeAttr(identificacaoAcessivel)}"`;
    return `<button type="button" data-material-id="${escapeAttr(item.id)}" class="material-thumb${divulgacaoSelecaoAtiva ? ' is-selectable' : ''}${selecionado ? ' is-selected' : ''}" onclick="${acao}"${atributosSelecao}>${divulgacaoSelecaoAtiva ? `<i class="material-selection-marker" aria-hidden="true">${selecionado ? svgIcon('check-circle') : ''}</i>` : ''}<span>${capaMaterial(item)}</span>${nomeCatalogo ? `<b title="${escapeAttr(nomeCatalogo)}">${escapeHtml(nomeCatalogo)}</b>` : ''}<small>${rotulo}</small></button>`;
  }).join('');
  const acaoSelecao = pastaAtual && materiaisDaPasta.length > 1
    ? `<button type="button" class="secondary material-select-mode${divulgacaoSelecaoAtiva ? ' is-active' : ''}" onclick="${divulgacaoSelecaoAtiva ? 'limparSelecaoMateriaisDivulgacao()' : 'ativarSelecaoMateriaisDivulgacao()'}" ${divulgacaoCompartilhamentoMultiploEmAndamento ? 'disabled' : ''}>${svgIcon('check-circle')} ${divulgacaoSelecaoAtiva ? 'Cancelar' : 'Selecionar'}</button>`
    : '';
  const voltarId = pastaAtual?.pasta_pai_id || '';
  const navegacao = pastaAtual ? `<div class="material-page-location"><button type="button" class="material-page-back" onclick="voltarPastaDivulgacao('${voltarId}')">${svgIcon('chevron-left')} Voltar</button><p>Pasta atual: <b>${escapeHtml(pastaAtual.nome)}</b></p>${acaoSelecao}</div>` : '';
  const aguardandoPrimeiraCarga = !conteudosSecundariosCarregados
    && (conteudosSecundariosCarregando || divulgacaoAtualizando);
  const conteudo = aguardandoPrimeiraCarga
    ? `<article class="publication-empty material-local-loading" role="status" aria-live="polite"><span class="loader" aria-hidden="true"></span><h3>Carregando materiais</h3><p>As pastas aparecerão juntas assim que a atualização terminar.</p></article>`
    : cardsPastas || cardsMateriais
    ? `${cardsPastas ? `<section class="material-page-section"><h3>${pastaAtual ? 'Subpastas' : 'Pastas'}</h3><div class="materials-grid">${cardsPastas}</div></section>` : ''}${cardsMateriais ? `<section class="material-page-section"><h3>Materiais</h3><div class="material-page-files">${cardsMateriais}</div></section>` : ''}`
    : `<article class="publication-empty"><span>${svgIcon(pastaAtual ? 'package' : 'folder')}</span><h3>${pesquisa ? 'Nenhum material encontrado' : pastaAtual ? 'Esta pasta está vazia' : 'Nenhum material publicado'}</h3><p>${pesquisa ? 'Revise a pesquisa e tente novamente.' : pastaAtual ? 'Não há subpastas, fotos ou vídeos nesta pasta.' : 'Quando sua empresa publicar fotos ou vídeos, as pastas aparecerão aqui.'}</p></article>`;
  const botaoAtualizar = `<button id="divulgacaoAtualizar" type="button" class="divulgacao-refresh-button" onclick="atualizarDivulgacao('botao')" aria-busy="${divulgacaoAtualizando}" ${divulgacaoAtualizando ? 'disabled' : ''}>${svgIconEstavel('rotate-ccw', divulgacaoAtualizando ? 'is-spinning' : '')}<span>${divulgacaoAtualizando ? 'Atualizando...' : 'Atualizar'}</span></button>`;
  return `<section class="module-page materials-page divulgacao-page${divulgacaoSelecaoAtiva ? ' is-selecting' : ''}"><div class="module-sticky-head"><div class="module-title"><div><h2>Divulgação</h2></div>${botaoAtualizar}</div>${renderBarraBuscaClientes(true)}${navegacao}</div><div class="material-page-content">${conteudo}</div>${renderBarraSelecaoMateriaisDivulgacao()}</section>`;
}

function abrirPastaDivulgacao(pastaId) {
  if (!(state.divulgacaoPastas || []).some((item) => item.id === pastaId)) return;
  limparSelecaoMateriaisDivulgacao(false);
  divulgacaoPastaAtualId = pastaId;
  state.busca = '';
  buscaAplicada = '';
  render();
  rolarConteudoPrincipalVendas(0, 'smooth');
}

function voltarPastaDivulgacao(pastaId = '') {
  limparSelecaoMateriaisDivulgacao(false);
  divulgacaoPastaAtualId = pastaId || null;
  state.busca = '';
  buscaAplicada = '';
  render();
  rolarConteudoPrincipalVendas(0, 'smooth');
}

function listarMateriaisVisiveisDivulgacao() {
  const pesquisa = normalizar(buscaAplicada);
  const ordenarTexto = (a, b) => ordemAlfabetica === 'asc'
    ? String(a.titulo || '').localeCompare(String(b.titulo || ''), 'pt-BR', { sensitivity: 'base' })
    : String(b.titulo || '').localeCompare(String(a.titulo || ''), 'pt-BR', { sensitivity: 'base' });
  return (state.divulgacaoMateriais || [])
    .filter((material) => material.pasta_id === divulgacaoPastaAtualId)
    .filter((material) => !pesquisa || normalizar(material.titulo).includes(pesquisa))
    .sort(ordenarTexto);
}

function conteudoVisualizadorMaterialDivulgacao(materialId) {
  const materiais = listarMateriaisVisiveisDivulgacao();
  const indice = materiais.findIndex((item) => item.id === materialId);
  if (indice < 0) return '';
  const material = materiais[indice];
  const anterior = materiais[indice - 1] || null;
  const proximo = materiais[indice + 1] || null;
  const rotulo = material.tipo === 'video' ? 'Vídeo' : material.tipo === 'pdf' ? 'PDF' : 'Imagem';
  const nomeCatalogo = material.tipo === 'pdf' ? String(material.titulo || 'Catálogo') : '';
  const tituloCabecalho = nomeCatalogo || rotulo;
  const descricaoAcessivel = nomeCatalogo ? `PDF ${nomeCatalogo}` : `${rotulo} ${indice + 1} de ${materiais.length}`;
  const visualizacao = material.tipo === 'video'
    ? `<video src="${escapeAttr(material.arquivo_url)}" controls playsinline preload="metadata" aria-label="${escapeAttr(descricaoAcessivel)}"></video>`
    : material.tipo === 'pdf'
      ? `<div class="material-preview-pdf" data-pdf-url="${escapeAttr(material.arquivo_url)}" aria-label="${escapeAttr(descricaoAcessivel)}"><span class="material-preview-pdf-status">Preparando documento...</span></div>`
      : `<img src="${escapeAttr(material.arquivo_url)}" alt="${escapeAttr(descricaoAcessivel)}" draggable="false">`;
  const instrucao = material.tipo === 'pdf' ? 'documento para leitura' : 'toque para ampliar';
  const acaoVisualizacao = material.tipo === 'pdf' ? '' : ' onclick="alternarMaterialExpandido(event)"';
  const preVisualizacao = material.tipo === 'pdf'
    ? `<div class="material-preview material-preview-document" role="document">${visualizacao}</div>`
    : `<button type="button" class="material-preview"${acaoVisualizacao} aria-label="Ampliar material">${visualizacao}</button>`;
  const acoesPdf = material.tipo === 'pdf'
    ? `<button type="button" class="material-pdf-fullscreen-toggle" onclick="alternarPdfTelaCheia()" aria-label="Visualizar PDF em tela cheia"><span class="material-pdf-enter-icon">${svgIconEstavel('maximize')}</span><span class="material-pdf-exit-label">${svgIcon('chevron-left')} Voltar</span></button><button type="button" class="primary material-share material-pdf-fullscreen-share" onclick="compartilharMaterialDivulgacao('${material.id}')" aria-busy="true" disabled>${svgIcon('save')}<span>Preparando...</span></button>`
    : '';
  return `<div class="sheet-header${material.tipo === 'pdf' ? ' material-pdf-header' : ''}"><div><h2 title="${escapeAttr(tituloCabecalho)}">${escapeHtml(tituloCabecalho)}</h2><p class="muted small"><span class="material-preview-summary">${material.tipo === 'pdf' ? 'PDF · ' : ''}${indice + 1} de ${materiais.length} · ${instrucao}</span>${material.tipo === 'pdf' ? '<span id="materialPdfPageStatus" class="material-pdf-page-status" aria-live="polite">Preparando páginas...</span>' : ''}</p></div><div class="material-preview-header-actions">${acoesPdf}<button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar visualização">×</button></div></div><div class="material-preview-stage" onpointerdown="iniciarGestoMaterialDivulgacao(event)" onpointerup="concluirGestoMaterialDivulgacao(event)" onpointercancel="cancelarGestoMaterialDivulgacao(event)">${anterior ? `<button type="button" class="material-preview-nav material-preview-nav-prev" onclick="navegarMaterialDivulgacao(-1)" aria-label="Visualizar material anterior">${svgIconEstavel('chevron-left')}</button>` : ''}${preVisualizacao}${proximo ? `<button type="button" class="material-preview-nav material-preview-nav-next" onclick="navegarMaterialDivulgacao(1)" aria-label="Visualizar próximo material">${svgIconEstavel('chevron-right')}</button>` : ''}</div><div class="material-share-actions"><button type="button" class="secondary" onclick="fecharSheet();ativarSelecaoMateriaisDivulgacao('${material.id}')">${svgIcon('check-circle')} Selecionar mais</button><button type="button" class="primary material-share" onclick="compartilharMaterialDivulgacao('${material.id}')" aria-busy="true" disabled>${svgIcon('save')}<span>Preparando material...</span></button></div>`;
}

function encerrarRenderizacaoPdfMaterial(container = document.querySelector('.material-preview-pdf')) {
  renderizacaoPdfMaterialAtual += 1;
  container?.__controladorPdf?.abort?.();
  container?.__observadorPaginasPdf?.disconnect?.();
  const tarefa = container?.__documentoPdf || container?.__tarefaPdf;
  if (container) {
    container.__documentoPdf = null;
    container.__tarefaPdf = null;
  }
  if (tarefa) void Promise.resolve(tarefa.destroy()).catch(() => {});
}

function criarLinkPaginaPdf(anotacao, viewport, aoAtivarDestino) {
  const endereco = String(anotacao?.url || anotacao?.unsafeUrl || '');
  const enderecoPermitido = /^(https?:|mailto:|tel:|sms:|whatsapp:)/i.test(endereco);
  const possuiDestinoInterno = Boolean(anotacao?.dest || anotacao?.action);
  if ((!enderecoPermitido && !possuiDestinoInterno) || !Array.isArray(anotacao.rect)) return null;
  const retangulo = viewport.convertToViewportRectangle(anotacao.rect);
  const esquerda = Math.min(retangulo[0], retangulo[2]);
  const topo = Math.min(retangulo[1], retangulo[3]);
  const link = document.createElement(enderecoPermitido ? 'a' : 'button');
  link.className = 'material-preview-pdf-link';
  if (enderecoPermitido) {
    link.href = endereco;
    link.setAttribute('aria-label', 'Abrir link do documento');
    if (/^https?:/i.test(endereco)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  } else {
    link.type = 'button';
    link.setAttribute('aria-label', 'Ir para outra página do documento');
    link.addEventListener('click', () => void aoAtivarDestino(anotacao));
  }
  link.style.left = `${esquerda}px`;
  link.style.top = `${topo}px`;
  link.style.width = `${Math.abs(retangulo[2] - retangulo[0])}px`;
  link.style.height = `${Math.abs(retangulo[3] - retangulo[1])}px`;
  return link;
}

async function numeroPaginaDestinoPdf(documento, anotacao, paginaAtual, totalPaginas) {
  const acoes = {
    FirstPage: 1,
    LastPage: totalPaginas,
    NextPage: Math.min(totalPaginas, paginaAtual + 1),
    PrevPage: Math.max(1, paginaAtual - 1),
  };
  if (acoes[anotacao?.action]) return acoes[anotacao.action];
  const destino = anotacao?.dest;
  if (!destino) return null;
  const destinoExplicito = typeof destino === 'string' ? await documento.getDestination(destino) : destino;
  if (!Array.isArray(destinoExplicito) || destinoExplicito[0] == null) return null;
  const referencia = destinoExplicito[0];
  const indicePagina = Number.isInteger(referencia)
    ? referencia
    : await documento.getPageIndex(referencia);
  return Number.isInteger(indicePagina)
    ? Math.min(totalPaginas, Math.max(1, indicePagina + 1))
    : null;
}

function atualizarIndicadorPaginaPdf(container, numero, total) {
  container.__paginaPdfAtiva = numero;
  const indicador = document.getElementById('materialPdfPageStatus');
  if (indicador) indicador.textContent = `Página ${numero} de ${total}`;
}

function reconstruirVisualizacaoPdfMaterial(container, paginaInicial = 1) {
  if (!container) return;
  container.dataset.paginaInicial = String(Math.max(1, Number(paginaInicial) || 1));
  encerrarRenderizacaoPdfMaterial(container);
  container.innerHTML = '<span class="material-preview-pdf-status">Preparando documento...</span>';
  requestAnimationFrame(() => void carregarPdfMaterialDivulgacao());
}

function alternarPdfTelaCheia(ativar = null) {
  const backdrop = document.querySelector('#sheetBackdrop.material-preview-backdrop');
  const container = backdrop?.querySelector('.material-preview-pdf');
  if (!backdrop || !container) return;
  const entrar = ativar == null ? !backdrop.classList.contains('material-pdf-fullscreen') : Boolean(ativar);
  const paginaAtual = Number(container.__paginaPdfAtiva || 1);
  backdrop.classList.toggle('material-pdf-fullscreen', entrar);
  const botao = backdrop.querySelector('.material-pdf-fullscreen-toggle');
  if (botao) botao.setAttribute('aria-label', entrar ? 'Voltar à pré-visualização do PDF' : 'Visualizar PDF em tela cheia');
  reconstruirVisualizacaoPdfMaterial(container, paginaAtual);
  requestAnimationFrame(() => botao?.focus());
}

function agendarReconstrucaoPdfMaterial() {
  clearTimeout(temporizadorRedimensionamentoPdfMaterial);
  temporizadorRedimensionamentoPdfMaterial = setTimeout(() => {
    const container = document.querySelector('#sheetBackdrop.material-preview-backdrop .material-preview-pdf');
    if (!container) return;
    reconstruirVisualizacaoPdfMaterial(container, Number(container.__paginaPdfAtiva || 1));
  }, 180);
}

async function aguardarEtapaPdfMaterial(promessa, signal, mensagem) {
  let rejeitar;
  const interrupcao = new Promise((_, reject) => { rejeitar = reject; });
  const cancelar = () => rejeitar(Object.assign(new Error('Visualização cancelada.'), { name: 'AbortError' }));
  const limite = setTimeout(() => rejeitar(Object.assign(new Error(mensagem), { code: 'AVANTA_TIMEOUT' })), LIMITE_PREPARO_MATERIAL_MS);
  signal.addEventListener('abort', cancelar, { once: true });
  try {
    if (signal.aborted) cancelar();
    return await Promise.race([promessa, interrupcao]);
  } finally {
    clearTimeout(limite);
    signal.removeEventListener('abort', cancelar);
  }
}

async function carregarPdfMaterialDivulgacao() {
  const container = document.querySelector('#sheetBackdrop.material-preview-backdrop .material-preview-pdf');
  if (!container) return;
  const endereco = String(container.dataset.pdfUrl || '');
  const controlador = new AbortController();
  container.__controladorPdf = controlador;
  const identificador = ++renderizacaoPdfMaterialAtual;
  const estaAtivo = () => identificador === renderizacaoPdfMaterialAtual && container.isConnected && !controlador.signal.aborted;
  try {
    if (typeof window.__avantalabCarregarPdfJs !== 'function') {
      throw new Error('Visualizador de PDF indisponível.');
    }
    const material = (state.divulgacaoMateriais || []).find((item) => item.id === divulgacaoMaterialAtualId && item.arquivo_url === endereco);
    if (!material) throw new Error('Material não está mais disponível nesta visualização.');
    const [pdfJs, arquivo] = await aguardarEtapaPdfMaterial(Promise.all([
      window.__avantalabCarregarPdfJs(),
      obterArquivoVisualizacaoMaterialDivulgacao(material),
    ]), controlador.signal, 'A preparação da visualização demorou. Tente novamente.');
    if (!estaAtivo()) return;
    // PDF.js pode transferir estes bytes ao worker. O File original continua
    // intacto para compartilhar, sem fazer outro download do catálogo.
    const dados = new Uint8Array(await arquivo.arrayBuffer());
    if (!estaAtivo()) return;
    const tarefa = pdfJs.getDocument({ data: dados });
    container.__tarefaPdf = tarefa;
    const documento = await aguardarEtapaPdfMaterial(tarefa.promise, controlador.signal, 'A leitura do PDF demorou. Tente novamente.');
    if (!estaAtivo()) {
      await documento.destroy();
      return;
    }
    container.__documentoPdf = documento;
    const paginas = document.createElement('div');
    paginas.className = 'material-preview-pdf-pages';
    const fragmento = document.createDocumentFragment();
    for (let numero = 1; numero <= documento.numPages; numero += 1) {
      const pagina = document.createElement('section');
      pagina.className = 'material-preview-pdf-page';
      pagina.dataset.numeroPagina = String(numero);
      pagina.dataset.estado = 'pendente';
      pagina.setAttribute('aria-label', `Página ${numero} de ${documento.numPages}`);
      pagina.innerHTML = `<span class="material-preview-pdf-status">Página ${numero}</span>`;
      fragmento.appendChild(pagina);
    }
    paginas.appendChild(fragmento);
    container.replaceChildren(paginas);

    let navegarParaAnotacao = () => undefined;
    const renderizarPagina = async (paginaContainer) => {
      if (!estaAtivo() || paginaContainer.dataset.estado !== 'pendente') return;
      paginaContainer.dataset.estado = 'carregando';
      const numero = Number(paginaContainer.dataset.numeroPagina);
      try {
        const pagina = await documento.getPage(numero);
        if (!estaAtivo()) return;
        const viewportBase = pagina.getViewport({ scale: 1 });
        const larguraDisponivel = Math.max(1, container.clientWidth - 32);
        const alturaDisponivel = Math.max(1, container.clientHeight - 32);
        const escalaCss = Math.min(
          larguraDisponivel / viewportBase.width,
          alturaDisponivel / viewportBase.height,
        );
        const viewportCss = pagina.getViewport({ scale: escalaCss });
        const densidade = Math.min(Number(window.devicePixelRatio || 1), 1.5);
        const viewportRender = pagina.getViewport({ scale: escalaCss * densidade });
        const conteudoPagina = document.createElement('div');
        conteudoPagina.className = 'material-preview-pdf-page-content';
        conteudoPagina.style.width = `${viewportCss.width}px`;
        conteudoPagina.style.height = `${viewportCss.height}px`;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewportRender.width));
        canvas.height = Math.max(1, Math.floor(viewportRender.height));
        canvas.style.width = `${viewportCss.width}px`;
        canvas.style.height = `${viewportCss.height}px`;
        canvas.setAttribute('aria-label', `Página ${numero} de ${documento.numPages}`);
        conteudoPagina.appendChild(canvas);
        paginaContainer.replaceChildren(conteudoPagina);
        const contexto = canvas.getContext('2d', { alpha: false });
        if (!contexto) throw new Error('Canvas indisponível.');
        await pagina.render({ canvasContext: contexto, viewport: viewportRender }).promise;
        if (!estaAtivo()) return;
        const anotacoes = await pagina.getAnnotations({ intent: 'display' });
        anotacoes.forEach((anotacao) => {
          const link = criarLinkPaginaPdf(anotacao, viewportCss, navegarParaAnotacao);
          if (link) conteudoPagina.appendChild(link);
        });
        paginaContainer.dataset.estado = 'pronto';
      } catch {
        if (estaAtivo()) {
          paginaContainer.dataset.estado = 'erro';
          paginaContainer.innerHTML = '<span class="material-preview-pdf-status">Não foi possível exibir esta página.</span>';
        }
      }
    };

    const containersPaginas = [...paginas.querySelectorAll('.material-preview-pdf-page')];
    const totalPaginas = containersPaginas.length;
    const paginaInicial = Math.min(totalPaginas, Math.max(1, Number(container.dataset.paginaInicial) || 1));
    navegarParaAnotacao = async (anotacao) => {
      try {
        const destino = await numeroPaginaDestinoPdf(
          documento,
          anotacao,
          Number(container.__paginaPdfAtiva || 1),
          totalPaginas,
        );
        const paginaDestino = destino ? containersPaginas[destino - 1] : null;
        if (!paginaDestino || !estaAtivo()) return;
        await renderizarPagina(paginaDestino);
        if (!estaAtivo()) return;
        container.scrollTo({
          top: paginaDestino.offsetTop,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
        atualizarIndicadorPaginaPdf(container, destino, totalPaginas);
      } catch {
        // Uma anotação incompatível não impede a leitura das demais páginas.
      }
    };

    await renderizarPagina(containersPaginas[paginaInicial - 1]);
    if (!estaAtivo()) return;
    container.scrollTop = containersPaginas[paginaInicial - 1]?.offsetTop || 0;
    atualizarIndicadorPaginaPdf(container, paginaInicial, totalPaginas);

    let quadroIndicador = 0;
    const atualizarPaginaPeloScroll = () => {
      quadroIndicador = 0;
      if (!estaAtivo()) return;
      const centroContainer = container.getBoundingClientRect().top + container.clientHeight / 2;
      const paginaVisivel = containersPaginas.reduce((melhor, pagina) => {
        const limites = pagina.getBoundingClientRect();
        const distancia = Math.abs(limites.top + limites.height / 2 - centroContainer);
        return !melhor || distancia < melhor.distancia ? { pagina, distancia } : melhor;
      }, null)?.pagina;
      const numero = Number(paginaVisivel?.dataset.numeroPagina || 1);
      atualizarIndicadorPaginaPdf(container, numero, totalPaginas);
    };
    container.addEventListener('scroll', () => {
      if (quadroIndicador) return;
      quadroIndicador = requestAnimationFrame(atualizarPaginaPeloScroll);
    }, { passive: true, signal: controlador.signal });

    if (containersPaginas.length < 2) return;
    if ('IntersectionObserver' in window) {
      const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) void renderizarPagina(entrada.target);
        });
      }, { root: container, rootMargin: '100% 0px', threshold: 0.01 });
      container.__observadorPaginasPdf = observador;
      containersPaginas.forEach((pagina, indice) => {
        if (indice !== paginaInicial - 1) observador.observe(pagina);
      });
    } else {
      for (const pagina of containersPaginas) await renderizarPagina(pagina);
    }
  } catch {
    if (!estaAtivo()) return;
    const tarefaPendente = container.__documentoPdf || container.__tarefaPdf;
    container.__documentoPdf = null;
    container.__tarefaPdf = null;
    if (tarefaPendente) void Promise.resolve(tarefaPendente.destroy()).catch(() => {});
    const indicador = document.getElementById('materialPdfPageStatus');
    if (indicador) indicador.textContent = 'Visualização indisponível';
    container.innerHTML = `<div class="material-preview-pdf-error"><span>Não foi possível preparar a visualização centralizada.</span><a href="${escapeAttr(endereco)}" target="_blank" rel="noopener noreferrer">Abrir PDF</a></div>`;
  }
}

function abrirMaterialDivulgacao(materialId) {
  const conteudo = conteudoVisualizadorMaterialDivulgacao(materialId);
  if (!conteudo) return;
  divulgacaoMaterialAtualId = materialId;
  sheet(conteudo, 'sheet-backdrop-centered material-preview-backdrop');
  void carregarPdfMaterialDivulgacao();
  void prepararCompartilhamentoMaterialDivulgacao(materialId);
}

function navegarMaterialDivulgacao(direcao) {
  const materiais = listarMateriaisVisiveisDivulgacao();
  const indiceAtual = materiais.findIndex((item) => item.id === divulgacaoMaterialAtualId);
  const destino = materiais[indiceAtual + direcao];
  if (!destino) return;
  const conteudo = conteudoVisualizadorMaterialDivulgacao(destino.id);
  const backdrop = document.querySelector('#sheetBackdrop.material-preview-backdrop');
  const painel = backdrop?.querySelector('.sheet');
  if (!conteudo || !painel) return;
  const expandido = backdrop.classList.contains('material-expanded') || backdrop.classList.contains('material-pdf-fullscreen');
  encerrarRenderizacaoPdfMaterial();
  encerrarPreparoArquivoMaterialDivulgacao();
  divulgacaoMaterialAtualId = destino.id;
  painel.innerHTML = conteudo;
  // Manter a ampliação ao passar entre tipos sem esconder o retorno do PDF.
  backdrop.classList.toggle('material-expanded', expandido && destino.tipo !== 'pdf');
  backdrop.classList.toggle('material-pdf-fullscreen', expandido && destino.tipo === 'pdf');
  void carregarPdfMaterialDivulgacao();
  void prepararCompartilhamentoMaterialDivulgacao(destino.id);
}

function iniciarGestoMaterialDivulgacao(evento) {
  if (!evento.isPrimary || (evento.pointerType === 'mouse' && evento.button !== 0)) return;
  if (document.getElementById('sheetBackdrop')?.classList.contains('material-pdf-fullscreen')) return;
  const video = evento.target instanceof Element ? evento.target.closest('video') : null;
  if (video) {
    const limites = video.getBoundingClientRect();
    if (evento.clientY >= limites.bottom - 64) return;
  }
  gestoMaterialDivulgacao = { x: evento.clientX, y: evento.clientY, pointerId: evento.pointerId };
  evento.currentTarget?.setPointerCapture?.(evento.pointerId);
}

function concluirGestoMaterialDivulgacao(evento) {
  const inicio = gestoMaterialDivulgacao;
  gestoMaterialDivulgacao = null;
  if (!inicio || inicio.pointerId !== evento.pointerId) return;
  const deslocamentoX = evento.clientX - inicio.x;
  const deslocamentoY = evento.clientY - inicio.y;
  if (Math.abs(deslocamentoX) < 56 || Math.abs(deslocamentoX) <= Math.abs(deslocamentoY)) return;
  ignorarCliqueMaterialDivulgacaoAte = Date.now() + 350;
  navegarMaterialDivulgacao(deslocamentoX < 0 ? 1 : -1);
}

function cancelarGestoMaterialDivulgacao(evento) {
  if (!gestoMaterialDivulgacao || gestoMaterialDivulgacao.pointerId === evento.pointerId) {
    gestoMaterialDivulgacao = null;
  }
}

function alternarMaterialExpandido(evento = null) {
  if (Date.now() < ignorarCliqueMaterialDivulgacaoAte) {
    evento?.preventDefault?.();
    return;
  }
  document.getElementById('sheetBackdrop')?.classList.toggle('material-expanded');
}

function tipoMidiaDivulgacaoRapida(material) {
  const tipo = String(material?.tipo || '').trim().toLowerCase();
  const mime = String(material?.mime_type || '').split(';')[0].trim().toLowerCase();
  const url = String(material?.arquivo_url || '').trim();
  const extensao = url.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  if (!material?.id || !/^https?:\/\//i.test(url) || tipo === 'pdf' || mime === 'application/pdf' || extensao === 'pdf') return '';
  const foto = tipo === 'imagem' || mime.startsWith('image/') || ['gif', 'jpeg', 'jpg', 'png', 'webp'].includes(extensao);
  const video = tipo === 'video' || mime.startsWith('video/') || ['mov', 'mp4', 'webm'].includes(extensao);
  return foto === video ? '' : foto ? 'foto' : 'video';
}

function organizarCatalogoDivulgacaoRapida(dados) {
  const porId = new Map((dados.divulgacaoPastas || []).map(pasta => [pasta.id, pasta]));
  const porPastaPrincipal = new Map();
  const ids = new Set();
  for (const material of dados.divulgacaoMateriais || []) {
    if (!tipoMidiaDivulgacaoRapida(material) || ids.has(material.id)) continue;
    let pasta = porId.get(material.pasta_id);
    const visitadas = new Set();
    while (pasta?.pasta_pai_id) {
      const pai = porId.get(pasta.pasta_pai_id);
      if (visitadas.has(pasta.id) || !pai || pai.empresa_id !== pasta.empresa_id) { pasta = null; break; }
      visitadas.add(pasta.id);
      pasta = pai;
    }
    if (!pasta) continue;
    ids.add(material.id);
    if (!porPastaPrincipal.has(pasta.id)) porPastaPrincipal.set(pasta.id, { id: pasta.id, nome: pasta.nome, materiais: [] });
    porPastaPrincipal.get(pasta.id).materiais.push(material);
  }
  return [...porPastaPrincipal.values()].sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' }));
}

function listarMidiasDivulgacaoRapida(catalogo, produto, tipo) {
  const materiais = produto
    ? catalogo.find(pasta => pasta.id === produto)?.materiais || []
    : catalogo.flatMap(pasta => pasta.materiais);
  return tipo === 'ambos' ? materiais : materiais.filter(material => tipoMidiaDivulgacaoRapida(material) === tipo);
}

function sortearMidiasDivulgacaoRapida(materiais, quantidade, tipo, sorteio = Math.random) {
  const arquivos = materiais.slice();
  const limite = Math.min(quantidade, arquivos.length);
  for (let i = 0; i < limite; i += 1) {
    const j = i + Math.floor(sorteio() * (arquivos.length - i));
    [arquivos[i], arquivos[j]] = [arquivos[j], arquivos[i]];
  }
  if (tipo === 'ambos' && limite > 1) {
    const primeiroTipo = tipoMidiaDivulgacaoRapida(arquivos[0]);
    if (arquivos.slice(0, limite).every(item => tipoMidiaDivulgacaoRapida(item) === primeiroTipo)) {
      const oposto = arquivos.findIndex(item => tipoMidiaDivulgacaoRapida(item) !== primeiroTipo);
      if (oposto >= limite) arquivos[limite - 1] = arquivos[oposto];
    }
  }
  return arquivos.slice(0, limite);
}

function prepararFocoAtalhoSala(wrap, titulo, origem) {
  const card = wrap.querySelector('.sheet');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', titulo);
  wrap.__origemAtalhoSala = origem;
  wrap.addEventListener('keydown', event => {
    if (event.key === 'Escape') { fecharSheet(event); return; }
    if (event.key !== 'Tab') return;
    const focaveis = [...card.querySelectorAll('button, select, textarea, input:not([type="radio"]), input[type="radio"]:checked')]
      .filter(campo => !campo.matches(':disabled') && campo.getClientRects().length);
    const primeiro = focaveis[0], ultimo = focaveis.at(-1);
    if ((event.shiftKey && document.activeElement === primeiro) || (!event.shiftKey && document.activeElement === ultimo)) {
      event.preventDefault();
      (event.shiftKey ? ultimo : primeiro)?.focus({ preventScroll: true });
    }
  });
  card.querySelector('.close')?.focus({ preventScroll: true });
}

function renderFormularioDivulgacaoRapida() {
  const opcoes = (nome, valores) => valores.map(([valor, rotulo], indice) =>
    `<label><input type="radio" name="${nome}" value="${valor}" ${indice === 0 ? 'checked' : ''}><span>${rotulo}</span></label>`).join('');
  return `<div class="sheet-header"><div><h2 id="divulgacaoRapidaTitulo">Divulgação rápida</h2><p class="muted small">Somente fotos e vídeos.</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar Divulgação rápida">×</button></div>
    <div class="divulgacao-rapida-form">
      <div class="field"><label for="divulgacaoRapidaProduto">Produto</label><select id="divulgacaoRapidaProduto" disabled><option value="">Aleatório</option></select></div>
      <fieldset disabled><legend>Tipo de material</legend><div class="divulgacao-rapida-opcoes tipo">${opcoes('tipo', [['ambos', 'Fotos e vídeos'], ['foto', 'Só fotos'], ['video', 'Só vídeos']])}</div></fieldset>
      <fieldset disabled><legend>Quantidade de materiais</legend><div class="divulgacao-rapida-opcoes">${opcoes('quantidade', [['3', '3'], ['5', '5'], ['10', '10']])}</div></fieldset>
      <p class="divulgacao-rapida-status" role="status" aria-live="polite">Carregando materiais…</p>
      <button type="button" class="primary" data-divulgacao-rapida-acao disabled>Preparar e compartilhar</button>
    </div>`;
}

function abrirDivulgacaoRapida(origem) {
  if (!state.autenticado) return;
  const revisao = revisaoContaVendasAtiva;
  const conta = contaVendasDoContextoAtual();
  const usuario = state.usuario?.id;
  sheet(renderFormularioDivulgacaoRapida(), 'sheet-backdrop-centered divulgacao-rapida-backdrop');
  const wrap = document.getElementById('sheetBackdrop');
  const card = wrap.querySelector('.sheet');
  const form = card.querySelector('.divulgacao-rapida-form');
  const produto = form.querySelector('select');
  const status = form.querySelector('[role="status"]');
  const acao = form.querySelector('[data-divulgacao-rapida-acao]');
  const fechar = card.querySelector('.close');
  const campos = [produto, ...form.querySelectorAll('fieldset')];
  const controlador = new AbortController();
  const valido = () => wrap.isConnected && !controlador.signal.aborted
    && state.autenticado && state.usuario?.id === usuario && contextoContaVendasPermaneceAtual(revisao, conta);
  let catalogo = null;
  let envio = null;
  let ocupado = false;
  let erroCatalogo = false;
  const avisar = (mensagem, erro = false) => {
    status.textContent = mensagem;
    status.hidden = !mensagem;
    status.classList.toggle('is-error', erro);
  };
  const configurar = (bloqueado) => {
    campos.forEach(campo => { campo.disabled = bloqueado; });
    acao.disabled = bloqueado;
    form.setAttribute('aria-busy', String(bloqueado));
  };
  const escolha = (nome) => form.querySelector(`input[name="${nome}"]:checked`).value;
  const selecao = () => listarMidiasDivulgacaoRapida(catalogo || [], produto.value, escolha('tipo'));
  const quantidade = () => Number(escolha('quantidade'));
  const nomeTipo = (tipo, n) => tipo === 'foto' ? (n === 1 ? 'foto' : 'fotos') : tipo === 'video' ? (n === 1 ? 'vídeo' : 'vídeos') : (n === 1 ? 'material' : 'materiais');
  const rotuloPronto = () => envio.baixar ? 'Baixar arquivos' : 'Compartilhar agora';
  const revisar = () => {
    if (!catalogo || ocupado) return;
    envio?.nativo?.descartar();
    envio = null;
    const disponiveis = selecao().length;
    const tipo = escolha('tipo');
    acao.disabled = !disponiveis;
    acao.textContent = disponiveis && disponiveis < quantidade()
      ? `Compartilhar ${disponiveis} ${nomeTipo(tipo, disponiveis)}` : 'Preparar e compartilhar';
    avisar(!disponiveis ? `Não há ${tipo === 'ambos' ? 'fotos ou vídeos' : nomeTipo(tipo, 0)} nesta seleção.`
      : disponiveis < quantidade() ? `Disponível nesta seleção: ${disponiveis} ${nomeTipo(tipo, disponiveis)}.` : '');
  };
  async function carregar() {
    if (!valido() || ocupado) return;
    ocupado = true;
    erroCatalogo = false;
    configurar(true);
    acao.textContent = 'Preparar e compartilhar';
    avisar('Carregando materiais…');
    try {
      if (estaSemRedeVendas()) throw new Error('Conecte-se à internet para carregar os materiais.');
      if (!backendAtivo || !window.VendasDb?.carregarDivulgacao) throw new Error('Não foi possível acessar os materiais desta conta.');
      const dados = await comLimiteDeTempo(window.VendasDb.carregarDivulgacao(), 'Os materiais demoraram a carregar. Tente novamente.');
      if (!valido()) return;
      catalogo = organizarCatalogoDivulgacaoRapida(dados);
      produto.replaceChildren(new Option('Aleatório', ''), ...catalogo.map(pasta => new Option(pasta.nome, pasta.id)));
      configurar(false);
    } catch (erro) {
      if (!valido()) return;
      erroCatalogo = true;
      form.setAttribute('aria-busy', 'false');
      acao.disabled = false;
      acao.textContent = 'Tentar carregar novamente';
      avisar(traduzErro(erro), true);
    } finally {
      ocupado = false;
      if (valido() && catalogo) revisar();
    }
  }
  async function compartilhar() {
    if (!valido() || ocupado || !envio) return;
    const preparado = envio;
    ocupado = true;
    configurar(true);
    avisar('Abrindo opções de compartilhamento…');
    try {
      if (preparado.baixar === 'android') {
        abrirDownloadsMateriaisAndroidDivulgacao(preparado.materiais, { revisao, conta, usuario });
        return;
      }
      if (preparado.baixar === 'arquivo') {
        baixarArquivoGeradoVendas(preparado.arquivo, preparado.nome);
      } else {
        const pedido = preparado.nativo ? preparado.nativo.compartilhar()
          : solicitarCompartilhamentoNativoDivulgacao(preparado.arquivos, { tituloDialogo: 'Compartilhar materiais' });
        if (!await (pedido || tentarCompartilharArquivosWebDivulgacao(preparado.arquivos))) {
          throw new Error('Este aparelho não abriu o compartilhamento dos arquivos selecionados.');
        }
      }
      if (valido()) fecharSheet();
    } catch (erro) {
      if (valido()) {
        const cancelado = compartilhamentoCanceladoDivulgacao(erro);
        const mensagem = erro?.name === 'NotAllowedError' && !preparado.nativo
          ? 'Toque em Compartilhar agora para abrir o menu do aparelho.'
          : traduzErroCompartilhamento(erro) || 'Não foi possível abrir as opções de compartilhamento.';
        avisar(cancelado ? 'Os arquivos continuam prontos para compartilhar.' : mensagem, !cancelado);
      }
    } finally {
      ocupado = false;
      if (valido()) { configurar(false); acao.textContent = rotuloPronto(); acao.focus({ preventScroll: true }); }
    }
  }
  async function preparar() {
    if (!valido() || ocupado) return;
    const materiais = sortearMidiasDivulgacaoRapida(selecao(), quantidade(), escolha('tipo'));
    if (!materiais.length) return;
    ocupado = true;
    configurar(true);
    fechar.focus({ preventScroll: true });
    acao.textContent = 'Preparando e verificando arquivos…';
    let nativo = null;
    let falha = '';
    try {
      const arquivos = [];
      const nomesUsados = new Map();
      for (const [indice, material] of materiais.entries()) {
        if (!valido()) return;
        avisar(`Preparando arquivo ${indice + 1} de ${materiais.length}…`);
        arquivos.push(await prepararArquivoMaterialDivulgacao(material, {
          signal: controlador.signal, nomesUsados, tipoMidia: tipoMidiaDivulgacaoRapida(material),
        }));
      }
      if (!valido()) return;
      if (typeof window.__avantavendasPrepararCompartilhamentoArquivos === 'function') {
        nativo = await window.__avantavendasPrepararCompartilhamentoArquivos({ arquivos, tituloDialogo: 'Compartilhar materiais', signal: controlador.signal });
      }
      if (!valido()) { nativo?.descartar(); return; }
      let descarga = {};
      if (usarDownloadProvisorioAndroidDivulgacao()) {
        descarga = { baixar: 'android', materiais };
      } else if (!nativo && typeof window.__avantavendasCompartilharArquivos !== 'function' && !podeCompartilharArquivosDivulgacao(arquivos)) {
        if (arquivos.length === 1) {
          descarga = { baixar: 'arquivo', arquivo: arquivos[0], nome: arquivos[0].name };
        } else {
          const JSZip = await carregarBibliotecaZip();
          const zip = new JSZip();
          arquivos.forEach(arquivo => zip.file(arquivo.name, arquivo));
          descarga = { baixar: 'arquivo', arquivo: await zip.generateAsync({ type: 'blob', compression: 'STORE' }), nome: 'materiais-avantalab.zip' };
        }
      }
      if (!valido()) { nativo?.descartar(); return; }
      envio = { arquivos, nativo, ...descarga };
    } catch (erro) {
      nativo?.descartar();
      falha = traduzErroCompartilhamento(erro) || 'Não foi possível preparar os arquivos. Tente novamente.';
    } finally {
      ocupado = false;
      if (valido()) {
        configurar(false);
        if (!envio) { acao.textContent = 'Tentar preparar novamente'; avisar(falha, true); }
        else {
          acao.textContent = rotuloPronto();
          avisar(envio.baixar ? 'Este aparelho precisa baixar os arquivos antes de compartilhar.' : 'Os arquivos estão prontos para compartilhar.');
        }
      }
    }
    if (!valido() || !envio) return;
    if (!envio.baixar && (envio.nativo || typeof window.__avantavendasCompartilharArquivos === 'function'
      || navigator.userActivation?.isActive === true)) {
      await compartilhar();
    } else {
      acao.focus({ preventScroll: true });
    }
  }
  wrap.__aoFecharDivulgacaoRapida = () => { controlador.abort(); envio?.nativo?.descartar(); };
  prepararFocoAtalhoSala(wrap, 'divulgacaoRapidaTitulo', origem);
  form.addEventListener('change', revisar);
  acao.addEventListener('click', () => { if (erroCatalogo) void carregar(); else if (envio) void compartilhar(); else void preparar(); });
  void carregar();
}

async function conferirArquivoDivulgacaoRapida(material, blob, tipoMidia) {
  const recebido = String(blob.type || '').split(';')[0].trim().toLowerCase();
  const inicio = await blob.slice(0, 1024).text();
  if (!blob.size || inicio.includes('%PDF-') || (recebido && recebido !== 'application/octet-stream'
    && !recebido.startsWith(tipoMidia === 'video' ? 'video/' : 'image/'))) {
    throw new Error(`“${material.titulo || 'Material'}” não corresponde ao tipo selecionado. Tente novamente.`);
  }
  const tipo = tipoMimeMaterialDivulgacao(
    recebido && recebido !== 'application/octet-stream' ? { ...material, mime_type: '' } : material,
    blob,
  );
  if (!tipo.startsWith(tipoMidia === 'video' ? 'video/' : 'image/')
    || (recebido && recebido !== 'application/octet-stream' && recebido !== tipo)) {
    throw new Error('O arquivo recebido não é uma foto ou um vídeo compatível.');
  }
  return tipo;
}

function tipoMimeMaterialDivulgacao(material, blob) {
  const tiposAceitos = new Set([
    'application/pdf',
    'image/gif',
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/quicktime',
    'video/webm',
  ]);
  const declarado = String(material?.mime_type || '').split(';')[0].trim().toLowerCase();
  const recebido = String(blob?.type || '').split(';')[0].trim().toLowerCase();
  const extensao = String(material?.arquivo_url || '').split(/[?#]/)[0].split('.').pop()?.toLowerCase();
  const tiposPorExtensao = {
    gif: 'image/gif',
    jpeg: 'image/jpeg',
    jpg: 'image/jpeg',
    mov: 'video/quicktime',
    mp4: 'video/mp4',
    pdf: 'application/pdf',
    png: 'image/png',
    webm: 'video/webm',
    webp: 'image/webp',
  };
  if (tiposAceitos.has(declarado)) return declarado;
  if (tiposAceitos.has(recebido)) return recebido;
  if (tiposPorExtensao[extensao]) return tiposPorExtensao[extensao];
  if (material?.tipo === 'pdf') return 'application/pdf';
  if (material?.tipo === 'video') return 'video/mp4';
  return 'image/jpeg';
}

function extensaoMaterialDivulgacao(tipoMime) {
  const extensoes = {
    'application/pdf': 'pdf',
    'image/gif': 'gif',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/quicktime': 'mov',
    'video/webm': 'webm',
  };
  return extensoes[tipoMime] || 'bin';
}

function nomeArquivoMaterialDivulgacao(material, tipoMime, nomesUsados = null) {
  const extensao = extensaoMaterialDivulgacao(tipoMime);
  const base = String(material.titulo || 'material')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'material';
  if (!nomesUsados) return `${base}.${extensao}`;
  const chave = `${base.toLowerCase()}.${extensao}`;
  const ocorrencia = (nomesUsados.get(chave) || 0) + 1;
  nomesUsados.set(chave, ocorrencia);
  return `${base}${ocorrencia > 1 ? `-${ocorrencia}` : ''}.${extensao}`;
}

async function baixarBlobMaterialDivulgacao(material, signal) {
  const controlador = new AbortController();
  let rejeitar;
  const interrompido = new Promise((_, reject) => { rejeitar = reject; });
  const cancelar = () => {
    rejeitar(Object.assign(new Error('Preparo do material cancelado.'), { name: 'AbortError' }));
    controlador.abort();
  };
  // O limite novo é do catálogo PDF. Vídeos grandes mantêm a espera e o
  // cancelamento explícito já existentes no preparo de envio em lote.
  const limite = material.tipo === 'pdf' ? setTimeout(() => {
    rejeitar(Object.assign(new Error('O download do material demorou. Confira sua conexão e tente preparar novamente.'), { code: 'AVANTA_TIMEOUT' }));
    controlador.abort();
  }, LIMITE_PREPARO_MATERIAL_MS) : null;
  signal?.addEventListener('abort', cancelar, { once: true });
  try {
    if (signal?.aborted) cancelar();
    const download = async () => {
      if (controlador.signal.aborted) throw Object.assign(new Error('Preparo cancelado.'), { name: 'AbortError' });
      const resposta = await fetch(material.arquivo_url, { signal: controlador.signal });
      if (!resposta.ok) throw new Error(`Não foi possível baixar “${material.titulo || 'material'}”.`);
      const blob = await resposta.blob();
      if (!blob.size) throw new Error('O arquivo do material está vazio. Tente novamente.');
      return blob;
    };
    // A corrida também encerra a espera se a implementação de rede não
    // responder ao abort, inclusive durante a leitura do corpo da resposta.
    return await Promise.race([download(), interrompido]);
  } finally {
    clearTimeout(limite);
    signal?.removeEventListener('abort', cancelar);
  }
}

function encerrarPreparoArquivoMaterialDivulgacao() {
  const anterior = preparoArquivoVisualizacaoMaterial;
  preparoArquivoVisualizacaoMaterial = null;
  arquivoMaterialDivulgacaoPreparado = null;
  revisaoPreparacaoArquivoMaterialDivulgacao += 1;
  anterior?.controlador.abort();
}

function obterArquivoVisualizacaoMaterialDivulgacao(material) {
  const chave = JSON.stringify([revisaoContaVendasAtiva, material.id, material.arquivo_url]);
  if (preparoArquivoVisualizacaoMaterial?.chave === chave) return preparoArquivoVisualizacaoMaterial.promessa;
  encerrarPreparoArquivoMaterialDivulgacao();
  const preparo = { chave, controlador: new AbortController(), promessa: null };
  preparoArquivoVisualizacaoMaterial = preparo;
  preparo.promessa = prepararArquivoMaterialDivulgacao(material, { signal: preparo.controlador.signal }).catch((erro) => {
    if (preparoArquivoVisualizacaoMaterial === preparo) preparoArquivoVisualizacaoMaterial = null;
    throw erro;
  });
  return preparo.promessa;
}

async function prepararArquivoMaterialDivulgacao(material, opcoes = {}) {
  const blobRecebido = await baixarBlobMaterialDivulgacao(material, opcoes.signal);
  const tipoMime = opcoes.tipoMidia
    ? await conferirArquivoDivulgacaoRapida(material, blobRecebido, opcoes.tipoMidia)
    : tipoMimeMaterialDivulgacao(material, blobRecebido);
  const blob = blobRecebido.type === tipoMime
    ? blobRecebido
    : new Blob([blobRecebido], { type: tipoMime });
  return new File(
    [blob],
    nomeArquivoMaterialDivulgacao(material, tipoMime, opcoes.nomesUsados),
    { type: tipoMime },
  );
}

function atualizarBotoesCompartilharMaterial({ desabilitado, ocupado, icone = 'save', rotulo }) {
  document.querySelectorAll('.material-share').forEach((botao) => {
    botao.disabled = desabilitado;
    botao.setAttribute('aria-busy', String(ocupado));
    botao.innerHTML = `${svgIcon(icone)}<span>${escapeHtml(rotulo)}</span>`;
  });
}

async function prepararCompartilhamentoMaterialDivulgacao(materialId) {
  const material = (state.divulgacaoMateriais || []).find((item) => item.id === materialId);
  if (!material) return;
  // A criação do preparo compartilhado invalida o anterior antes de capturar
  // a revisão. Os dois consumidores do mesmo material não se cancelam.
  arquivoMaterialDivulgacaoPreparado = null;
  if (usarDownloadProvisorioAndroidDivulgacao()) {
    atualizarBotoesCompartilharMaterial({ desabilitado: false, ocupado: false, rotulo: 'Compartilhar material' });
    return;
  }
  atualizarBotoesCompartilharMaterial({ desabilitado: true, ocupado: true, rotulo: 'Preparando material...' });
  const promessa = obterArquivoVisualizacaoMaterialDivulgacao(material);
  const revisao = ++revisaoPreparacaoArquivoMaterialDivulgacao;
  try {
    const arquivo = await promessa;
    if (revisao !== revisaoPreparacaoArquivoMaterialDivulgacao || divulgacaoMaterialAtualId !== materialId) return;
    arquivoMaterialDivulgacaoPreparado = { materialId, arquivo };
    atualizarBotoesCompartilharMaterial({ desabilitado: false, ocupado: false, rotulo: 'Compartilhar material' });
  } catch (error) {
    if (revisao !== revisaoPreparacaoArquivoMaterialDivulgacao || divulgacaoMaterialAtualId !== materialId) return;
    atualizarBotoesCompartilharMaterial({ desabilitado: false, ocupado: false, icone: 'rotate-ccw', rotulo: 'Tentar preparar novamente' });
    const mensagem = traduzErroCompartilhamento(error);
    if (mensagem) toast(mensagem, { tipo: 'erro', titulo: 'Não foi possível enviar o arquivo' });
  }
}

function podeCompartilharArquivosDivulgacao(arquivos) {
  if (!navigator.share) return false;
  try {
    return !navigator.canShare || navigator.canShare({ files: arquivos });
  } catch {
    return false;
  }
}

function navegadorAndroidDivulgacao() {
  return /Android/i.test(navigator.userAgent || '');
}

function compartilhamentoCanceladoDivulgacao(error) {
  return error?.name === 'AbortError' || /cancel|canceled|cancelled|cancelado/i.test(String(error?.message || ''));
}

async function tentarCompartilharArquivosWebDivulgacao(arquivos) {
  if (!navigator.share) return false;
  const suporteConfirmado = podeCompartilharArquivosDivulgacao(arquivos);
  if (!suporteConfirmado && !navegadorAndroidDivulgacao()) return false;
  try {
    await navigator.share({ files: arquivos });
    return true;
  } catch (error) {
    if (compartilhamentoCanceladoDivulgacao(error)) throw error;
    const incompatibilidade = error?.name === 'TypeError'
      || error?.name === 'DataError'
      || error?.name === 'NotSupportedError';
    if (!suporteConfirmado || incompatibilidade) return false;
    throw error;
  }
}

function solicitarCompartilhamentoNativoDivulgacao(arquivos, opcoes = {}) {
  const compartilhar = window.__avantavendasCompartilharArquivos;
  if (typeof compartilhar !== 'function') return null;
  return compartilhar({
    arquivos,
    titulo: opcoes.titulo || 'Material AvantaLab',
    tituloDialogo: opcoes.tituloDialogo || 'Compartilhar material',
  });
}

function podeCompartilharEnderecoMaterialDivulgacao(material) {
  return Boolean(navigator.share && String(material?.arquivo_url || '').trim());
}

function usarDownloadProvisorioAndroidDivulgacao() {
  return ehAplicativoNativoVendas()
    && (window.Capacitor?.getPlatform?.() === 'android' || navegadorAndroidDivulgacao())
    && typeof window.__avantavendasCompartilharArquivos !== 'function';
}

function enderecoDownloadMaterialAndroid(material) {
  const url = new URL(material.arquivo_url);
  const origemStorage = new URL(window.VENDAS_MOBILE_CONFIG.supabaseUrl).origin;
  if (url.protocol !== 'https:' || url.origin !== origemStorage || url.username || url.password
    || !url.pathname.startsWith('/storage/v1/object/public/vendas-divulgacao/')) {
    throw new Error('Não foi possível iniciar o download deste material.');
  }
  url.hash = '';
  url.searchParams.set('download', nomeArquivoMaterialDivulgacao(material, tipoMimeMaterialDivulgacao(material)));
  return url.href;
}

async function baixarMaterialDivulgacaoAndroid(materialId, botao = null) {
  const lote = botao?.closest?.('.sheet-backdrop')?.__loteDownloadDivulgacao;
  if (lote && (!state.autenticado || state.usuario?.id !== lote.usuario
    || !contextoContaVendasPermaneceAtual(lote.revisao, lote.conta))) {
    fecharSheet();
    return;
  }
  if (downloadMaterialAndroidEmAndamento) return;
  const material = (lote?.materiais || state.divulgacaoMateriais || []).find((item) => item.id === materialId);
  if (!material || !usarDownloadProvisorioAndroidDivulgacao()) return;
  downloadMaterialAndroidEmAndamento = true;
  if (botao) botao.disabled = true;
  try {
    const abrirDownload = window.__avantavendasAbrirDownloadAndroid;
    if (typeof abrirDownload !== 'function') throw new Error('Não foi possível iniciar o download. Tente novamente.');
    await abrirDownload(enderecoDownloadMaterialAndroid(material));
    const destino = material.tipo === 'pdf' ? 'pela pasta Downloads' : 'pela galeria ou pela pasta Downloads';
    // Browser.open confirma a abertura do navegador, não o término do download.
    toast(`Download iniciado. Após concluir, compartilhe o arquivo ${destino}.`, { tipo: 'informacao', titulo: 'Baixar para compartilhar' });
  } catch (error) {
    const mensagem = traduzErroCompartilhamento(error);
    if (mensagem) toast(mensagem, { tipo: 'erro', titulo: 'Não foi possível baixar o arquivo' });
  } finally {
    downloadMaterialAndroidEmAndamento = false;
    if (botao) botao.disabled = false;
  }
}

function abrirDownloadsMateriaisAndroidDivulgacao(materiais, contexto = null) {
  const botoes = materiais.map((material, indice) => {
    const rotulo = material.tipo === 'pdf' ? material.titulo || 'PDF' : `${material.tipo === 'video' ? 'Vídeo' : 'Imagem'} ${indice + 1}`;
    return `<button type="button" class="secondary" onclick="baixarMaterialDivulgacaoAndroid('${escapeAttr(material.id)}', this)">${svgIcon('download')} ${escapeHtml(rotulo)}</button>`;
  }).join('');
  sheet(`<div class="sheet-header"><div><h2>Baixar materiais</h2><p class="muted small">Baixe cada arquivo e compartilhe pela galeria ou Downloads.</p></div><button type="button" class="close" onclick="fecharSheet()" aria-label="Fechar downloads">×</button></div><div class="grid">${botoes}</div>`, 'sheet-backdrop-centered');
  if (contexto) document.getElementById('sheetBackdrop').__loteDownloadDivulgacao = { ...contexto, materiais };
}

function atualizarStatusCompartilhamentoMultiploDivulgacao(mensagem) {
  divulgacaoCompartilhamentoStatus = mensagem;
  const status = document.getElementById('materialSelectionStatus');
  if (status) status.textContent = mensagem;
}

async function prepararEnvioMateriaisDivulgacao() {
  if (divulgacaoCompartilhamentoMultiploEmAndamento) return;
  const materiais = [...divulgacaoMateriaisSelecionados]
    .map((id) => (state.divulgacaoMateriais || []).find((item) => item.id === id))
    .filter((item) => item && item.pasta_id === divulgacaoSelecaoPastaId)
    .slice(0, LIMITE_SELECAO_MATERIAIS_DIVULGACAO);
  if (!materiais.length) {
    toast('Selecione pelo menos um arquivo para compartilhar.');
    return;
  }

  if (usarDownloadProvisorioAndroidDivulgacao()) {
    if (materiais.length === 1) await baixarMaterialDivulgacaoAndroid(materiais[0].id);
    else abrirDownloadsMateriaisAndroidDivulgacao(materiais);
    return;
  }

  divulgacaoCompartilhamentoMultiploEmAndamento = true;
  divulgacaoCompartilhamentoStatus = `Preparando arquivo 1 de ${materiais.length}...`;
  const controlador = new AbortController();
  const chave=chaveSelecaoEnvioDivulgacao();
  divulgacaoCompartilhamentoAbortController = controlador;
  const demora=setTimeout(()=>{
    if (divulgacaoCompartilhamentoAbortController===controlador) { divulgacaoPreparoDemorado=true; atualizarBarraSelecaoDivulgacao(); }
  },12000);
  render();
  try {
    const arquivos = [];
    const nomesUsados = new Map();
    for (let indice = 0; indice < materiais.length; indice += 1) {
      if (controlador.signal.aborted || divulgacaoCompartilhamentoAbortController!==controlador) return;
      atualizarStatusCompartilhamentoMultiploDivulgacao(`Preparando arquivo ${indice + 1} de ${materiais.length}...`);
      arquivos.push(await prepararArquivoMaterialDivulgacao(materiais[indice], {
        signal: controlador.signal,
        nomesUsados,
      }));
    }

    if (controlador.signal.aborted || chave!==chaveSelecaoEnvioDivulgacao()) return;
    const nativo=typeof window.__avantavendasPrepararCompartilhamentoArquivos==='function'
      ? await window.__avantavendasPrepararCompartilhamentoArquivos({arquivos,titulo:'Materiais AvantaLab',tituloDialogo:'Compartilhar materiais',signal:controlador.signal}) : null;
    if (controlador.signal.aborted || divulgacaoCompartilhamentoAbortController!==controlador || chave!==chaveSelecaoEnvioDivulgacao()) { nativo?.descartar(); return; }
    let download=null;
    if (!nativo && typeof window.__avantavendasCompartilharArquivos!=='function' && !podeCompartilharArquivosDivulgacao(arquivos)) {
      if (arquivos.length===1) download={arquivo:arquivos[0],nome:arquivos[0].name};
      else {
        const JSZip=await carregarBibliotecaZip(),zip=new JSZip();
        arquivos.forEach(arquivo=>zip.file(arquivo.name,arquivo));
        download={arquivo:await zip.generateAsync({type:'blob',compression:'STORE'}),nome:'materiais-avantalab.zip'};
      }
    }
    if (controlador.signal.aborted || divulgacaoCompartilhamentoAbortController!==controlador || chave!==chaveSelecaoEnvioDivulgacao()) { nativo?.descartar(); return; }
    divulgacaoEnvioPreparado?.nativo?.descartar();
    divulgacaoEnvioPreparado={chave,arquivos,nativo,download};
  } catch (error) {
    const mensagem = traduzErroCompartilhamento(error);
    if (mensagem && divulgacaoCompartilhamentoAbortController===controlador) toast(mensagem, { tipo: 'erro', titulo: 'Não foi possível preparar o envio' });
  } finally {
    clearTimeout(demora);
    if (divulgacaoCompartilhamentoAbortController===controlador) {
      divulgacaoCompartilhamentoAbortController = null;
      divulgacaoCompartilhamentoMultiploEmAndamento = false;
      divulgacaoCompartilhamentoStatus = '';
      divulgacaoPreparoDemorado=false;
      render();
    }
  }
}

async function compartilharMateriaisSelecionadosDivulgacao() {
  if (divulgacaoCompartilhamentoMultiploEmAndamento) return;
  const envio=divulgacaoEnvioPreparado;
  if (!envio || envio.chave!==chaveSelecaoEnvioDivulgacao()) { invalidarPreparoEnvioDivulgacao(); render(); return; }
  divulgacaoCompartilhamentoMultiploEmAndamento=true;
  divulgacaoAbrindoCompartilhamento=true;
  divulgacaoCompartilhamentoStatus='Abrindo opções de compartilhamento...';
  atualizarBarraSelecaoDivulgacao();
  try {
    if (envio.download) baixarArquivoGeradoVendas(envio.download.arquivo,envio.download.nome);
    else {
      // Abertura ligada diretamente ao novo toque: nenhum download ou escrita aqui.
      const pedido=envio.nativo ? envio.nativo.compartilhar() : solicitarCompartilhamentoNativoDivulgacao(envio.arquivos);
      if (pedido) await pedido;
      else if (!await tentarCompartilharArquivosWebDivulgacao(envio.arquivos)) throw new Error('Não foi possível abrir o compartilhamento neste aparelho. Tente novamente.');
    }
    if (divulgacaoEnvioPreparado===envio) limparSelecaoMateriaisDivulgacao(false);
  } catch (erro) {
    if (!compartilhamentoCanceladoDivulgacao(erro) && divulgacaoEnvioPreparado===envio) {
      const mensagem=traduzErroCompartilhamento(erro);
      if (mensagem) toast(mensagem,{tipo:'erro',titulo:'Não foi possível compartilhar'});
    }
  } finally {
    divulgacaoAbrindoCompartilhamento=false;
    if (divulgacaoEnvioPreparado===envio || !divulgacaoSelecaoAtiva) {
      divulgacaoCompartilhamentoMultiploEmAndamento=false; divulgacaoCompartilhamentoStatus=''; render();
    }
  }
}

async function compartilharMaterialDivulgacao(materialId) {
  const material = (state.divulgacaoMateriais || []).find((item) => item.id === materialId);
  if (!material) return;
  if (usarDownloadProvisorioAndroidDivulgacao()) {
    atualizarBotoesCompartilharMaterial({ desabilitado: true, ocupado: true, rotulo: 'Iniciando download...' });
    try {
      await baixarMaterialDivulgacaoAndroid(materialId);
    } finally {
      atualizarBotoesCompartilharMaterial({ desabilitado: false, ocupado: false, rotulo: 'Compartilhar material' });
    }
    return;
  }
  const preparado = arquivoMaterialDivulgacaoPreparado?.materialId === materialId
    ? arquivoMaterialDivulgacaoPreparado.arquivo
    : null;
  if (!preparado) {
    void prepararCompartilhamentoMaterialDivulgacao(materialId);
    const container = document.querySelector('#sheetBackdrop.material-preview-backdrop .material-preview-pdf');
    if (material.tipo === 'pdf' && container?.querySelector('.material-preview-pdf-error')) reconstruirVisualizacaoPdfMaterial(container);
    return;
  }
  atualizarBotoesCompartilharMaterial({ desabilitado: true, ocupado: true, rotulo: 'Abrindo compartilhamento...' });
  try {
    const arquivo = preparado;
    const compartilhamentoNativo = solicitarCompartilhamentoNativoDivulgacao([arquivo]);
    if (compartilhamentoNativo) {
      await compartilhamentoNativo;
      return;
    }
    if (await tentarCompartilharArquivosWebDivulgacao([arquivo])) return;
    if (podeCompartilharEnderecoMaterialDivulgacao(material)) {
      await navigator.share({ url: material.arquivo_url });
      return;
    }
    baixarArquivoGeradoVendas(arquivo, arquivo.name);
    toast('Seu navegador não abriu o compartilhamento. O material foi salvo para envio manual.', { tipo: "erro" });
  } catch (error) {
    const mensagem = traduzErroCompartilhamento(error);
    if (mensagem) toast(mensagem, { tipo: 'erro', titulo: 'Não foi possível enviar o arquivo' });
  } finally {
    atualizarBotoesCompartilharMaterial({ desabilitado: false, ocupado: false, rotulo: 'Compartilhar material' });
  }
}

const CONFIGURACOES_CARD_ID_POR_TITULO = new Map([
  ['Conta de vendas', 'conta-vendas'],
  ['Dados do usuário', 'dados-usuario'],
  ['Dados e segurança', 'dados-seguranca'],
  ['Aparência', 'aparencia'],
  ['Notificações', 'notificacoes'],
  ['Funções', 'funcoes'],
  ['Meta do período', 'meta-periodo'],
  ['Integração com Gestão', 'integracao-gestao'],
  ['Empresas e conteúdos', 'empresas-conteudos'],
  ['Senha da conta AvantaLab', 'senha-conta'],
  ['Catálogo de produtos', 'catalogo-produtos'],
  ['Controle de estoque', 'controle-estoque'],
  ['Aplicativo Web (PWA)', 'aplicativo-web'],
  ['Resetar perfil de vendas', 'resetar-perfil'],
  ['Excluir conta do Vendas', 'excluir-conta'],
]);

function prepararKanbanCardsConfiguracoes(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  const pagina = template.content.firstElementChild;
  const grid = pagina?.querySelector('.settings-grid');
  if (!pagina || !grid) return markup;

  const cards = [...pagina.querySelectorAll('.settings-card')];
  const cardsPorId = new Map();
  cards.forEach((card) => {
    const titulo = card.querySelector(':scope > h3')?.textContent?.trim() || '';
    const id = CONFIGURACOES_CARD_ID_POR_TITULO.get(titulo);
    if (!id) return;
    card.dataset.settingsCard = id;
    card.dataset.settingsCardLabel = titulo;
    cardsPorId.set(id, card);
  });
  const ordem = [
    ...(Array.isArray(state.ordemCardsConfiguracoes) ? state.ordemCardsConfiguracoes : []),
    ...cardsPorId.keys(),
  ].filter((id, indice, lista) => cardsPorId.has(id) && lista.indexOf(id) === indice);
  grid.classList.add('settings-cards-kanban');
  grid.setAttribute('role', 'list');
  grid.setAttribute('aria-label', 'Cards de configurações');
  ordem.forEach((id) => grid.appendChild(cardsPorId.get(id)));

  cardsPorId.forEach((card, id) => {
    const titulo = card.dataset.settingsCardLabel || 'Configuração';
    const cabecalhoCard = card.querySelector(':scope > h3');
    if (!cabecalhoCard) return;
    card.classList.add('is-organizable');
    card.setAttribute('role', 'listitem');
    const puxador = document.createElement('button');
    puxador.type = 'button';
    puxador.className = 'settings-card-drag-handle';
    puxador.setAttribute('aria-label', `Mover card ${titulo}`);
    puxador.setAttribute('aria-roledescription', 'item reordenável');
    puxador.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown');
    puxador.setAttribute('title', 'Segure e arraste para reorganizar');
    puxador.setAttribute('onpointerdown', `iniciarArrasteCardsConfiguracoes(event,'${id}')`);
    puxador.setAttribute('onpointermove', 'moverArrasteCardsConfiguracoes(event)');
    puxador.setAttribute('onpointerup', 'finalizarArrasteCardsConfiguracoes(event)');
    puxador.setAttribute('onpointercancel', 'finalizarArrasteCardsConfiguracoes(event)');
    puxador.setAttribute('onkeydown', `moverCardsConfiguracoesTeclado(event,'${id}')`);
    puxador.innerHTML = '<span aria-hidden="true"><i></i><i></i><i></i></span>';
    cabecalhoCard.appendChild(puxador);
  });
  return template.innerHTML;
}

function criarFlutuanteCardsConfiguracoes(card, retangulo) {
  const flutuante = document.createElement('div');
  const copia = card.cloneNode(true);
  flutuante.className = 'settings-kanban-overlay';
  flutuante.setAttribute('aria-hidden', 'true');
  copia.classList.remove('is-dragging');
  copia.classList.add('settings-kanban-overlay-card');
  copia.removeAttribute('data-settings-card');
  copia.removeAttribute('tabindex');
  copia.removeAttribute('role');
  [copia, ...copia.querySelectorAll('*')].forEach((elemento) => {
    elemento.removeAttribute?.('id');
    [...(elemento.attributes || [])].forEach((atributo) => {
      if (atributo.name.startsWith('on')) elemento.removeAttribute(atributo.name);
    });
  });
  flutuante.style.width = `${retangulo.width}px`;
  flutuante.style.height = `${retangulo.height}px`;
  flutuante.appendChild(copia);
  document.body.appendChild(flutuante);
  return flutuante;
}

function ordemVisualCardsConfiguracoes(arraste, destinoIndice = arraste.destinoIndice) {
  return ordemMovidaSalaBotoes(arraste.ordemInicial, arraste.origemIndice, destinoIndice);
}

function aplicarDeslocamentoCardsConfiguracoes(arraste) {
  const ordemVisual = ordemVisualCardsConfiguracoes(arraste);
  ordemVisual.forEach((id, indiceVisual) => {
    const card = arraste.cards.get(id);
    if (!card || id === arraste.id) return;
    const indiceOriginal = arraste.ordemInicial.indexOf(id);
    const origem = arraste.posicoes[indiceOriginal];
    const destino = arraste.posicoes[indiceVisual];
    transformarCardSalaBotoes(card, destino.left - origem.left, destino.top - origem.top);
  });
}

function deslocamentoRolagemCardsConfiguracoes(arraste) {
  return posicaoRolagemPrincipalVendas(arraste.rolagemElemento) - arraste.rolagemInicial;
}

function limitesRolagemAutomaticaCardsConfiguracoes(elemento) {
  const alturaJanela = window.innerHeight || document.documentElement.clientHeight || 0;
  if (!elemento || elemento === document.documentElement || elemento === document.body) {
    return { top: 0, bottom: alturaJanela };
  }
  const retangulo = elemento.getBoundingClientRect();
  return {
    top: Math.max(0, retangulo.top),
    bottom: Math.min(alturaJanela, retangulo.bottom),
  };
}

function velocidadeRolagemAutomaticaCardsConfiguracoes(arraste) {
  const limites = limitesRolagemAutomaticaCardsConfiguracoes(arraste.rolagemElemento);
  const alturaVisivel = Math.max(0, limites.bottom - limites.top);
  const faixa = Math.min(FAIXA_ROLAGEM_AUTOMATICA_CONFIGURACOES, alturaVisivel / 3);
  if (!faixa) return 0;
  if (arraste.ponteiroY < limites.top + faixa) {
    const intensidade = Math.min(1, (limites.top + faixa - arraste.ponteiroY) / faixa);
    return -VELOCIDADE_MAXIMA_ROLAGEM_CONFIGURACOES * intensidade * intensidade;
  }
  if (arraste.ponteiroY > limites.bottom - faixa) {
    const intensidade = Math.min(1, (arraste.ponteiroY - (limites.bottom - faixa)) / faixa);
    return VELOCIDADE_MAXIMA_ROLAGEM_CONFIGURACOES * intensidade * intensidade;
  }
  return 0;
}

function atualizarPosicaoArrasteCardsConfiguracoes(arraste) {
  const esquerda = arraste.ponteiroX - arraste.deslocamentoX;
  const topo = arraste.ponteiroY - arraste.deslocamentoY;
  posicionarFlutuanteSalaBotoes(arraste, esquerda, topo);
  const centroY = topo + arraste.altura / 2 + deslocamentoRolagemCardsConfiguracoes(arraste);
  const destinoIndice = indiceMaisProximoSalaBotoes(arraste, esquerda + arraste.largura / 2, centroY);
  if (destinoIndice === arraste.destinoIndice) return;
  arraste.destinoIndice = destinoIndice;
  aplicarDeslocamentoCardsConfiguracoes(arraste);
}

function pararRolagemAutomaticaCardsConfiguracoes(arraste) {
  if (arraste?.quadroRolagem) cancelAnimationFrame(arraste.quadroRolagem);
  if (arraste) {
    arraste.quadroRolagem = 0;
    arraste.ultimoFrameRolagem = 0;
  }
}

function avancarRolagemAutomaticaCardsConfiguracoes(tempo) {
  const arraste = arrasteCardsConfiguracoes;
  if (!arraste || arraste.encerrando) return;
  arraste.quadroRolagem = 0;
  const velocidade = velocidadeRolagemAutomaticaCardsConfiguracoes(arraste);
  if (!velocidade) {
    arraste.ultimoFrameRolagem = 0;
    return;
  }
  const intervalo = arraste.ultimoFrameRolagem ? Math.min(34, tempo - arraste.ultimoFrameRolagem) : 16;
  arraste.ultimoFrameRolagem = tempo;
  const antes = posicaoRolagemPrincipalVendas(arraste.rolagemElemento);
  const passo = velocidade * intervalo / 1000;
  if (!arraste.rolagemElemento || arraste.rolagemElemento === document.documentElement || arraste.rolagemElemento === document.body) {
    window.scrollBy({ top: passo, left: 0, behavior: 'auto' });
  } else {
    arraste.rolagemElemento.scrollTop += passo;
  }
  const depois = posicaoRolagemPrincipalVendas(arraste.rolagemElemento);
  if (Math.abs(depois - antes) < .1) {
    arraste.ultimoFrameRolagem = 0;
    return;
  }
  atualizarPosicaoArrasteCardsConfiguracoes(arraste);
  arraste.quadroRolagem = requestAnimationFrame(avancarRolagemAutomaticaCardsConfiguracoes);
}

function agendarRolagemAutomaticaCardsConfiguracoes(arraste) {
  if (arraste.quadroRolagem || !velocidadeRolagemAutomaticaCardsConfiguracoes(arraste)) return;
  arraste.quadroRolagem = requestAnimationFrame(avancarRolagemAutomaticaCardsConfiguracoes);
}

function concluirVisualArrasteCardsConfiguracoes(arraste, ordemFinal = null) {
  window.clearTimeout(arraste.tempoConclusao);
  pararRolagemAutomaticaCardsConfiguracoes(arraste);
  if (ordemFinal?.length && arraste.grid?.isConnected) {
    ordemFinal.forEach((id) => {
      const card = arraste.cards.get(id);
      if (card) arraste.grid.appendChild(card);
    });
  }
  arraste.cards.forEach((card) => {
    limparTransformacaoCardSalaBotoes(card);
    card.classList.remove('is-dragging');
  });
  arraste.flutuante?.remove();
  document.body.classList.remove('settings-kanban-arrastando');
  if (arrasteCardsConfiguracoes === arraste) arrasteCardsConfiguracoes = null;
  requestAnimationFrame(() => arraste.handle?.focus?.({ preventScroll: true }));
}

function cancelarArrasteCardsConfiguracoes(imediato = false) {
  const arraste = arrasteCardsConfiguracoes;
  if (!arraste) return;
  window.clearTimeout(arraste.tempoConclusao);
  pararRolagemAutomaticaCardsConfiguracoes(arraste);
  if (!imediato && arraste.flutuante && arraste.posicoes[arraste.origemIndice]) {
    const origem = arraste.posicoes[arraste.origemIndice];
    arraste.flutuante.style.transition = reduzirMovimentoSalaBotoes() ? 'none' : 'transform 170ms cubic-bezier(.2,.8,.2,1)';
    posicionarFlutuanteSalaBotoes(arraste, origem.left, origem.top - deslocamentoRolagemCardsConfiguracoes(arraste), 1);
    arraste.tempoConclusao = window.setTimeout(() => concluirVisualArrasteCardsConfiguracoes(arraste), reduzirMovimentoSalaBotoes() ? 0 : 175);
    return;
  }
  concluirVisualArrasteCardsConfiguracoes(arraste, arraste.ordemFinal);
}

function iniciarArrasteCardsConfiguracoes(event, id) {
  if (arrasteCardsConfiguracoes || (Number.isFinite(event.button) && event.button !== 0)) return;
  event.preventDefault();
  const handle = event.currentTarget;
  const card = handle?.closest('[data-settings-card]');
  const grid = card?.closest('.settings-cards-kanban');
  if (!handle || !card || !grid) return;
  const cardsLista = [...grid.querySelectorAll(':scope > [data-settings-card]')];
  const ordemInicial = cardsLista.map((item) => item.dataset.settingsCard || '');
  const origemIndice = ordemInicial.indexOf(id);
  if (origemIndice < 0) return;
  const posicoes = cardsLista.map((item) => item.getBoundingClientRect());
  const retangulo = posicoes[origemIndice];
  const cards = new Map(cardsLista.map((item) => [item.dataset.settingsCard || '', item]));
  const flutuante = criarFlutuanteCardsConfiguracoes(card, retangulo);
  const rolagemElemento = elementoRolagemPrincipalVendas();
  arrasteCardsConfiguracoes = {
    id,
    pointerId: event.pointerId,
    handle,
    card,
    grid,
    cards,
    ordemInicial,
    origemIndice,
    destinoIndice: origemIndice,
    posicoes,
    largura: retangulo.width,
    altura: retangulo.height,
    deslocamentoX: event.clientX - retangulo.left,
    deslocamentoY: event.clientY - retangulo.top,
    ponteiroX: event.clientX,
    ponteiroY: event.clientY,
    rolagemElemento,
    rolagemInicial: posicaoRolagemPrincipalVendas(rolagemElemento),
    quadroRolagem: 0,
    ultimoFrameRolagem: 0,
    flutuante,
    encerrando: false,
    ordemFinal: null,
    tempoConclusao: 0,
  };
  posicionarFlutuanteSalaBotoes(arrasteCardsConfiguracoes, retangulo.left, retangulo.top);
  document.body.classList.add('settings-kanban-arrastando');
  handle.setPointerCapture?.(event.pointerId);
  card.classList.add('is-dragging');
  try { navigator.vibrate?.(12); } catch { /* vibração indisponível */ }
}

function moverArrasteCardsConfiguracoes(event) {
  const arraste = arrasteCardsConfiguracoes;
  if (!arraste || arraste.encerrando || event.pointerId !== arraste.pointerId) return;
  event.preventDefault();
  arraste.ponteiroX = event.clientX;
  arraste.ponteiroY = event.clientY;
  atualizarPosicaoArrasteCardsConfiguracoes(arraste);
  agendarRolagemAutomaticaCardsConfiguracoes(arraste);
}

function finalizarArrasteCardsConfiguracoes(event) {
  const arraste = arrasteCardsConfiguracoes;
  if (!arraste || arraste.encerrando || event.pointerId !== arraste.pointerId) return;
  event.preventDefault();
  arraste.encerrando = true;
  pararRolagemAutomaticaCardsConfiguracoes(arraste);
  if (arraste.handle?.hasPointerCapture?.(event.pointerId)) arraste.handle.releasePointerCapture(event.pointerId);
  if (event.type === 'pointercancel') {
    cancelarArrasteCardsConfiguracoes();
    return;
  }
  const ordemFinal = ordemVisualCardsConfiguracoes(arraste);
  arraste.ordemFinal = ordemFinal;
  if (arraste.origemIndice !== arraste.destinoIndice) {
    state.ordemCardsConfiguracoes = ordemFinal;
    salvarEstado();
  }
  const destino = arraste.posicoes[arraste.destinoIndice];
  arraste.flutuante.style.transition = reduzirMovimentoSalaBotoes() ? 'none' : 'transform 170ms cubic-bezier(.2,.8,.2,1)';
  posicionarFlutuanteSalaBotoes(arraste, destino.left, destino.top - deslocamentoRolagemCardsConfiguracoes(arraste), 1);
  arraste.tempoConclusao = window.setTimeout(
    () => concluirVisualArrasteCardsConfiguracoes(arraste, ordemFinal),
    reduzirMovimentoSalaBotoes() ? 0 : 175,
  );
}

function moverCardsConfiguracoesTeclado(event, id) {
  if (arrasteCardsConfiguracoes) return;
  const grid = event.currentTarget?.closest('.settings-cards-kanban');
  if (!grid) return;
  const colunas = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
  const deslocamento = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' ? -colunas : event.key === 'ArrowDown' ? colunas : 0;
  if (!deslocamento) return;
  const ordem = [...grid.querySelectorAll(':scope > [data-settings-card]')].map((card) => card.dataset.settingsCard || '');
  const origemIndice = ordem.indexOf(id);
  const destinoIndice = Math.max(0, Math.min(ordem.length - 1, origemIndice + deslocamento));
  if (origemIndice < 0 || origemIndice === destinoIndice) return;
  event.preventDefault();
  const posicoesAnteriores = new Map([...grid.querySelectorAll(':scope > [data-settings-card]')].map((card) => [card.dataset.settingsCard || '', card.getBoundingClientRect()]));
  const ordemFinal = ordemMovidaSalaBotoes(ordem, origemIndice, destinoIndice);
  ordemFinal.forEach((cardId) => {
    const card = grid.querySelector(`[data-settings-card="${cardId}"]`);
    if (card) grid.appendChild(card);
  });
  [...grid.querySelectorAll(':scope > [data-settings-card]')].forEach((card) => {
    const anterior = posicoesAnteriores.get(card.dataset.settingsCard || '');
    const atual = card.getBoundingClientRect();
    if (!anterior) return;
    transformarCardSalaBotoes(card, anterior.left - atual.left, anterior.top - atual.top, false);
    requestAnimationFrame(() => requestAnimationFrame(() => transformarCardSalaBotoes(card, 0, 0)));
    window.setTimeout(() => limparTransformacaoCardSalaBotoes(card), reduzirMovimentoSalaBotoes() ? 0 : 180);
  });
  state.ordemCardsConfiguracoes = ordemFinal;
  salvarEstado();
  requestAnimationFrame(() => grid.querySelector(`[data-settings-card="${id}"] .settings-card-drag-handle`)?.focus?.({ preventScroll: true }));
}

function conteudoMetaPeriodo(totalVendas, idCampo) {
  const progresso = state.metaMensal > 0 ? Math.min(100, totalVendas / state.metaMensal * 100) : 0;
  const metaAtingida = state.metaMensal > 0 && totalVendas >= state.metaMensal;
  return `<div class="settings-goal-summary"><div><span>Meta mensal</span><b>${moeda(state.metaMensal)}</b></div><div><span>Vendas mensais</span><b>${moeda(totalVendas)}</b></div></div><div class="progress"><i style="width:${Math.max(2, progresso)}%"></i></div><p class="settings-goal-status">${metaAtingida ? '<b>Meta atingida, parabéns!</b>' : `Faltam <b>${moeda(Math.max(0, state.metaMensal - totalVendas))}</b> para atingir sua meta.`}</p><form class="settings-form settings-goals-form" onsubmit="salvarMeta(event)"><label for="${idCampo}"><span>Definir meta mensal</span><input id="${idCampo}" name="metaMensal" type="text" inputmode="numeric" value="${numeroParaCampoMoeda(state.metaMensal)}" onfocus="posicionarCursorNoFimDoCampoVendas(event)" oninput="formatarCampoMoeda(this)" placeholder="0,00"></label><button type="submit" class="primary">${svgIcon('save')} Salvar meta</button></form>`;
}

function renderConfiguracoes() {
  const t = totaisPeriodo();
  const telefone = String(state.usuario?.telefone || '');
  const empresa = String(state.vinculoComercialAtivo?.empresa_nome || state.acessoVendas?.empresa_nome || 'Não informada');
  const integracao = state.integracaoGestao || { base_receita: 'recebidos', pode_configurar: false };
  const vinculos = state.vinculosComerciais || [];
  const perfilFinanceiroAtual = (state.perfisFinanceiros || []).find((perfil) => perfil.empresa_id === integracao.empresa_id);
  const perfilFinanceiroAgendado = (state.perfisFinanceiros || []).find((perfil) => perfil.empresa_id === integracao.proxima_empresa_id);
  const dataTrocaFinanceira = integracao.vigente_desde
    ? new Date(`${integracao.vigente_desde}T12:00:00`).toLocaleDateString('pt-BR')
    : '';
  const resumoDestinoFinanceiro = perfilFinanceiroAtual?.empresa_nome || 'Nenhum perfil vinculado';
  const avisoTrocaFinanceira = integracao.troca_pendente && perfilFinanceiroAgendado
    ? `<small class="settings-financial-schedule">Troca agendada para ${escapeHtml(perfilFinanceiroAgendado.empresa_nome)} em ${escapeHtml(dataTrocaFinanceira)}.</small>`
    : '';
  const renderRecurso = (vinculo, chave, titulo) => {
    const campoAtivo = { novidades: 'novidades_ativas', divulgacao: 'divulgacao_ativa', catalogo: 'catalogo_ativo' }[chave];
    const ativo = Boolean(vinculo[campoAtivo]);
    return `<button type="button" class="${ativo ? 'is-on' : ''}" onclick="alternarRecursoVinculoComercial('${vinculo.empresa_id}','${chave}',${!ativo})">${titulo}</button>`;
  };
  const renderVinculo = (vinculo) => `<div class="commercial-link ${vinculo.ativo ? 'is-current' : ''}"><header><b>${escapeHtml(vinculo.empresa_nome || 'Empresa')}</b><span>${vinculo.ativo ? 'Ativa' : 'Histórico'}</span></header><div class="commercial-link-resources">${renderRecurso(vinculo, 'novidades', 'Notícias')}${renderRecurso(vinculo, 'divulgacao', 'Divulgação')}${renderRecurso(vinculo, 'catalogo', 'Catálogo')}</div></div>`;
  const contaAtiva = state.contaVendasAtiva;
  const contas = state.contasVendas || [];
  const podeGerirDadosConta = ['proprietario', 'administrador'].includes(contaAtiva?.papel);
  const podeRestaurarDadosConta = contaAtiva?.papel === 'proprietario';
  const markup = `<section class="module-page settings-page">
    <div class="module-sticky-head"><div class="module-title"><div><h2>Configurações</h2><p>Preferências, segurança e recursos do Vendas.</p></div><button type="button" class="danger settings-header-exit" onclick="abrirConfirmacaoSair()">${svgIcon('log-out')} Sair</button></div></div>
    <div class="settings-grid">
      <article class="settings-card settings-profile-card settings-sales-account-card"><h3>${svgIcon('users')} Conta de vendas</h3><p>Clientes, pedidos, pagamentos, agenda e permissões são separados por conta.</p><div class="settings-sales-account-field"><label for="contaVendasAtiva">Conta ativa:</label><select id="contaVendasAtiva" onchange="trocarContaVendas(this.value)">${contas.map((conta) => `<option value="${escapeAttr(conta.id)}" ${conta.id === contaAtiva?.id ? 'selected' : ''}>${escapeHtml(conta.nome)}${conta.empresa_nome ? ` · ${escapeHtml(conta.empresa_nome)}` : ''}</option>`).join('')}</select></div><div class="settings-receipt-name-field"><label for="nomeEmpresaComprovantes">Nome nos comprovantes:</label><div><input id="nomeEmpresaComprovantes" maxlength="80" autocomplete="organization" value="${escapeAttr(state.nomeEmpresaComprovantes || '')}" placeholder="${escapeAttr(contaAtiva?.nome || 'Nome da empresa')}" ${podeGerirDadosConta ? '' : 'disabled'}><button type="button" class="primary" onclick="salvarNomeEmpresaComprovantes()" ${podeGerirDadosConta ? '' : 'disabled'}>${svgIcon('save')} Salvar</button></div><small>Usado somente nos comprovantes deste perfil.</small></div><div class="settings-sales-account-role">${contaAtiva?.papel === 'proprietario' ? 'Você é o proprietário desta conta.' : `Seu acesso: ${escapeHtml(contaAtiva?.papel || 'vendedor')}.`}</div><div class="actions"><button class="secondary" onclick="abrirContasVendas()">${svgIcon('users')} Gerenciar contas</button></div></article>
      <article class="settings-card settings-profile-card"><h3>${svgIcon('user')} Dados do usuário</h3><dl><dt>Nome completo</dt><dd>${escapeHtml(state.usuario.nome)}</dd><dt>Celular confirmado</dt><dd>${telefone ? escapeHtml(mascararTelefone(telefone)) : 'Não informado'}</dd><dt>Empresa vinculada</dt><dd>${escapeHtml(empresa)}</dd></dl><div class="actions"><button class="secondary" onclick="abrirAtualizarTelefone()">${svgIcon('phone')} ${telefone ? 'Alterar celular' : 'Cadastrar celular'}</button></div></article>
      ${podeGerirDadosConta ? `<article class="settings-card settings-data-security-card"><h3>${svgIconEstavel('database')} Dados e segurança</h3><p>Backups e pontos de restauração pertencem somente ao perfil <b>${escapeHtml(contaAtiva?.nome || 'ativo')}</b>.</p><div class="settings-data-security-actions"><button class="primary" type="button" onclick="baixarBackupContaVendas()">${svgIconEstavel('download')} Fazer backup</button><button class="secondary" type="button" onclick="selecionarBackupContaVendas()" ${podeRestaurarDadosConta ? '' : 'disabled'}>${svgIconEstavel('rotate-ccw')} Restaurar backup</button><button class="secondary" type="button" onclick="abrirPontosRestauracaoVendas()">${svgIconEstavel('clock')} Pontos de restauração</button></div>${podeRestaurarDadosConta ? '<small>Uma cópia de segurança é criada automaticamente antes de cada restauração.</small>' : '<small>Administradores podem criar backups e pontos. A restauração é exclusiva do proprietário.</small>'}</article>` : ''}
    <article class="settings-card"><h3>${svgIcon('settings')} Aparência</h3>
      <label class="switch-line"><span>Modo escuro</span><input type="checkbox" ${state.temaEscuro ? 'checked' : ''} onchange="alternarTema(this.checked)"><i></i></label>
      <p>Alterne o tema da aplicação para maior conforto visual.</p>
      <label class="switch-line settings-haptics-toggle"><span><b>Vibração do menu</b><small>Toque leve ao clicar, nos aparelhos compatíveis.</small></span><input type="checkbox" ${vibracaoMenuVendasAtiva() ? 'checked' : ''} onchange="alternarVibracaoMenuVendas(this.checked)"><i></i></label>
      <div class="actions settings-shortcuts-actions"><button class="secondary" onclick="abrirOrganizarAtalhosVendas()">${svgIcon('settings')} Organizar atalhos</button></div>
    </article>
    <article class="settings-card settings-functions-card"><h3>${svgIcon('inbox')} Notificações</h3><label class="switch-line"><span><b>Receber avisos neste aparelho</b><small>Novidades e lembretes do AvantaVendas.</small></span><input type="checkbox" ${state.notificacoesAtivas ? 'checked' : ''} onchange="alternarNotificacoesVendas(this.checked,this)"><i></i></label><p>O navegador ou o sistema do aparelho solicitará sua autorização.</p></article>
    <article class="settings-card settings-functions-card"><h3>${svgIconEstavel('mic')} Funções</h3><label class="switch-line"><span><b>Solicitação por Voz</b><small>Mostra o botão de comandos por voz na Sala de Botões.</small></span><input type="checkbox" ${state.solicitacaoVozAtiva ? 'checked' : ''} onchange="alternarSolicitacaoVozVendas(this.checked,this)"><i></i></label><p>Recurso experimental. Toda inclusão exige sua confirmação e utiliza somente a conta de vendas ativa.</p></article>
    </div>
    <article class="settings-card settings-goal"><h3>${svgIcon('target')} Meta do período</h3>${conteudoMetaPeriodo(t.total, 'metaConfig')}</article>
    <article class="settings-card"><h3>${svgIcon('settings')} Integração com Gestão</h3><p>O vínculo financeiro é opcional. Sem ele, clientes, pedidos, pagamentos e todo o histórico continuam funcionando normalmente apenas no Vendas.</p><div class="settings-integration"><span>Destino financeiro</span><button class="secondary" onclick="abrirPerfilFinanceiroVendas()">${svgIcon('settings')} ${escapeHtml(resumoDestinoFinanceiro)}</button><span>Enviar para o Gestão</span><div class="settings-segmented ${integracao.pode_configurar ? '' : 'is-disabled'}" role="group" aria-label="Base de receita enviada ao Gestão"><button type="button" class="${integracao.base_receita === 'recebidos' ? 'is-selected' : ''}" onclick="salvarIntegracaoGestao('recebidos')" ${integracao.pode_configurar ? '' : 'disabled'}>Recebidos</button><button type="button" class="${integracao.base_receita === 'vendidos' ? 'is-selected' : ''}" onclick="salvarIntegracaoGestao('vendidos')" ${integracao.pode_configurar ? '' : 'disabled'}>Vendidos</button></div></div>${avisoTrocaFinanceira}${integracao.vinculado ? '<div class="actions settings-financial-unlink"><button class="danger" onclick="abrirDesvincularPerfilFinanceiroVendas()">Desvincular perfil financeiro</button></div>' : '<small>Vincule apenas se quiser enviar seus resultados para um perfil da Gestão.</small>'}<small>Lançamentos sincronizados ficam protegidos. Se o perfil for desvinculado e o histórico mantido, eles voltam a ser editáveis e podem ser excluídos.</small></article>
    <article class="settings-card settings-commercial-links"><h3>${svgIcon('package')} Empresas e conteúdos</h3><p>O código da empresa solicita somente acesso ao conteúdo reservado da equipe. Ele nunca cria ou altera vínculo financeiro.</p><div class="commercial-links-hint">Após a aprovação do gestor, escolha o que deseja receber: Notícias, Divulgação ou Catálogo.</div><div class="commercial-links-list">${vinculos.length ? vinculos.map(renderVinculo).join('') : '<small>Nenhuma empresa de conteúdo vinculada.</small>'}</div><div class="actions"><button class="secondary" onclick="abrirNovoVinculoComercial()">${svgIcon('plus')} Vincular conteúdo de outra empresa</button></div><small>Clientes, pedidos, pagamentos e resultados permanecem particulares da sua conta do Vendas.</small></article>
    <article class="settings-card"><h3>${svgIcon('lock')} Senha da conta AvantaLab</h3><p>Esta senha pertence à sua conta principal. Ao alterá-la aqui, a nova senha passa a valer para o acesso ao Gestão e ao Vendas.</p><div class="password-form"><label>Nova senha (mín. 8 caracteres)<div class="password-control"><input id="senhaNova" type="password" autocomplete="new-password" minlength="8"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('senhaNova',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><label>Confirme a nova senha<div class="password-control"><input id="senhaConfirma" type="password" autocomplete="new-password" minlength="8"><button type="button" class="password-toggle" onclick="alternarSenhaCampoVendas('senhaConfirma',this)" aria-label="Exibir senha">${svgIcon('eye')}</button></div></label><button class="password-button" onclick="alterarSenha()">${svgIcon('lock')} Atualizar senha da conta</button></div></article>
    <article class="settings-card settings-catalog-card"><h3>${svgIcon('package')} Catálogo de produtos</h3><p>Os novos produtos da empresa chegam automaticamente. Se recebeu um pacote, importe o arquivo ZIP completo.</p><div class="actions"><button class="primary" onclick="abrirImportacaoPacoteZip()">${svgIcon('package')} Importar pacote ZIP</button><button class="secondary" onclick="mostrarSincronizacaoCatalogo()">${svgIcon('save')} Situação da sincronização</button></div></article>
    <article class="settings-card settings-stock-card"><h3>${svgIcon('package')} Controle de estoque</h3><p>${state.produtos.filter((produto) => produto.estoque_controlado).length} produto(s) com estoque acompanhado neste aparelho.</p><div class="actions"><button class="primary" onclick="abrirAtualizarEstoque()">${svgIcon('plus')} Atualizar estoque</button></div><small>Entrada soma ao saldo atual. Ajuste define o saldo físico contado.</small></article>
    <article class="settings-card settings-pwa-card"><h3>${svgIcon('save')} Aplicativo Web (PWA)</h3><p>Instale o aplicativo na tela inicial para acesso rápido, como um app nativo.</p><button class="install-button" onclick="instalarPWA()">Adicionar à Área de Trabalho</button><small>Se o botão não aparecer, use “Adicionar à tela inicial” no menu do navegador.</small></article>
    ${podeRestaurarDadosConta ? `<article class="settings-card settings-reset-card"><h3>${svgIconEstavel('rotate-ccw')} Resetar perfil de vendas</h3><p>Cria um ponto de segurança e apaga lançamentos, clientes, agenda e produtos somente do perfil ativo.</p><button class="danger" onclick="abrirResetSistemaVendas()">${svgIconEstavel('rotate-ccw')} Resetar perfil ativo</button></article>` : ''}
    <article class="settings-card settings-delete-account-card"><h3>${svgIconEstavel('user-x')} Excluir conta do Vendas</h3><p>Remove definitivamente sua conta e os dados deste aplicativo. Outros serviços AvantaLab, quando utilizados separadamente, não serão alterados.</p><button class="danger" onclick="abrirExclusaoContaVendas()">${svgIconEstavel('user-x')} Excluir conta do Vendas</button></article>
  </section>`;
  return prepararKanbanCardsConfiguracoes(markup);
}

function salvarMeta(evento) {
  evento.preventDefault();
  const campo = evento.currentTarget.elements.namedItem('metaMensal');
  if (!campo) return;
  const noDashboard = campo.id === 'dashboardMetaConfig';
  if (noDashboard && state.aba !== 'dashboard') return;
  state.metaMensal = Math.max(0, numeroCampoMoeda(campo.value));
  if (noDashboard) fecharSheet(null, true);
  render();
  if (noDashboard) requestAnimationFrame(() => {
    if (!document.getElementById('sheetBackdrop')) document.getElementById('dashboardMetaAbrir')?.focus({ preventScroll: true });
  });
  toast('Meta mensal salva.');
}

async function alternarNotificacoesVendas(ativar, campo) {
  if (campo) campo.disabled = true;
  try {
    state.notificacoesAtivas = ativar
      ? await window.VendasDb.ativarNotificacoes()
      : await window.VendasDb.desativarNotificacoes();
    marcarPromptNotificacoesVendas(state.notificacoesAtivas ? 'ativado' : 'desativado');
    render();
    toast(state.notificacoesAtivas ? 'Notificações ativadas neste aparelho.' : 'Notificações desativadas neste aparelho.');
  } catch (error) {
    state.notificacoesAtivas = !ativar;
    if (campo) campo.checked = state.notificacoesAtivas;
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    if (campo) campo.disabled = false;
  }
}

function chavePromptNotificacoesVendas() {
  return state.usuario?.id ? `${PREFIXO_PROMPT_NOTIFICACOES_VENDAS}${state.usuario.id}` : '';
}

function marcarPromptNotificacoesVendas(situacao) {
  const chave = chavePromptNotificacoesVendas();
  try {
    if (chave) localStorage.setItem(chave, situacao || 'visto');
    if (situacao === 'ativado' && state.usuario?.id) {
      localStorage.removeItem(`${PREFIXO_PROMPT_NOTIFICACOES_VENDAS_ANTERIOR}${state.usuario.id}`);
    }
  } catch { /* armazenamento indisponível */ }
}

function notificacoesDesativadasExplicitamenteVendas() {
  if (!state.usuario?.id) return false;
  try {
    const valorAtual = localStorage.getItem(`${PREFIXO_PROMPT_NOTIFICACOES_VENDAS}${state.usuario.id}`) || '';
    const valorAnterior = localStorage.getItem(`${PREFIXO_PROMPT_NOTIFICACOES_VENDAS_ANTERIOR}${state.usuario.id}`) || '';
    return valorAtual ? valorAtual === 'desativado' : valorAnterior === 'desativado';
  } catch { return false; }
}

function permiteSincronizarNotificacoesVendas() {
  const chave = chavePromptNotificacoesVendas();
  if (!chave) return false;
  return !notificacoesDesativadasExplicitamenteVendas();
}

function avaliarPromptNotificacoesVendas() {
  if (!state.autenticado || !state.usuario?.id) return;
  if (state.notificacoesAtivas) {
    marcarPromptNotificacoesVendas('ativado');
    return;
  }
  if (notificacoesDesativadasExplicitamenteVendas()) return;
  const suporteNativo = typeof window.__avantavendasAtivarPushNativo === 'function';
  const suporteWeb = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  if (!suporteNativo && !suporteWeb) return;
  if (!suporteNativo && Notification.permission === 'denied') {
    marcarPromptNotificacoesVendas('negado-sistema');
    return;
  }
  const chave = chavePromptNotificacoesVendas();
  try { if (!chave || localStorage.getItem(chave)) return; } catch { return; }
  window.setTimeout(() => {
    const chaveAtual = chavePromptNotificacoesVendas();
    if (!state.autenticado || state.notificacoesAtivas || !chaveAtual || document.getElementById('sheetBackdrop')) return;
    try { if (localStorage.getItem(chaveAtual)) return; } catch { return; }
    sheet(`<div class="sheet-header"><div><h2>Ativar notificações?</h2><p class="muted small">Primeiro acesso neste aparelho</p></div><button class="close" type="button" aria-label="Agora não" onclick="adiarNotificacoesPrimeiroAcessoVendas()">×</button></div><p>Receba lembretes e avisos importantes das suas vendas, mesmo com o app fechado.</p><div class="actions"><button id="ativarNotificacoesPrimeiroAcessoVendas" type="button" class="primary" onclick="confirmarNotificacoesPrimeiroAcessoVendas(this)">Ativar notificações</button><button type="button" class="ghost" onclick="adiarNotificacoesPrimeiroAcessoVendas()">Agora não</button></div>`, 'sheet-backdrop-centered');
  }, 900);
}

async function confirmarNotificacoesPrimeiroAcessoVendas(botao) {
  if (botao) botao.disabled = true;
  try {
    const ativas = await window.VendasDb.ativarNotificacoes();
    state.notificacoesAtivas = Boolean(ativas);
    if (!state.notificacoesAtivas) return;
    marcarPromptNotificacoesVendas('ativado');
    fecharSheet();
    render();
    toast('Notificações ativadas neste aparelho.');
  } catch (error) {
    if (/permiss[aã]o|permission/i.test(String(error?.message || ''))) marcarPromptNotificacoesVendas('negado');
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    if (botao && document.body.contains(botao)) botao.disabled = false;
  }
}

function adiarNotificacoesPrimeiroAcessoVendas() {
  marcarPromptNotificacoesVendas('adiado');
  fecharSheet();
}

function nomeEmpresaParaComprovantes() {
  return String(state.nomeEmpresaComprovantes || state.contaVendasAtiva?.nome || state.acessoVendas?.empresa_nome || 'AvantaLab').trim();
}

function prepararTrocaContaVendas(contaId) {
  fecharSheet(null, true);
  fecharCamadasAgenda();
  const contaSelecionada = (state.contasVendas || []).find((conta) => conta.id === contaId) || { id: contaId };
  revisaoContaVendasAtiva += 1;
  revisaoNavegacaoManual += 1;
  state.aba = 'dashboard';
  state.menuAberto = true;
  state.busca = '';
  buscaAplicada = '';
  assinaturaSalaRenderizada = '';
  rolagemPorAba = {};
  try { sessionStorage.removeItem('avantalab.vendas_mobile.rolagem_abas'); } catch { /* armazenamento indisponível */ }
  rolarConteudoPrincipalVendas(0);
  requisicaoConteudosSecundariosVendas += 1;
  requisicaoAtualizacaoDivulgacao += 1;
  divulgacaoAtualizando = false;
  conteudosSecundariosCarregando = false;
  conteudosSecundariosCarregados = false;
  cancelarGestoAtualizacaoDivulgacao();
  limparSelecaoMateriaisDivulgacao(false);
  divulgacaoPastaAtualId = null;
  divulgacaoMaterialAtualId = null;
  encerrarPreparoArquivoMaterialDivulgacao();
  state.produtos = [];
  state.pacotesProdutos = [];
  state.clientes = [];
  state.vendas = [];
  state.pagamentos = [];
  state.agendaItens = [];
  state.conteudosVendas = [];
  state.divulgacaoPastas = [];
  state.divulgacaoMateriais = [];
  state.acessoVendas = null;
  state.solicitacaoAcesso = null;
  state.sincronizacaoCatalogo = { adicionados: 0, ja_recebidos: 0, sem_preco: 0 };
  state.integracaoGestao = { base_receita: 'recebidos', pode_configurar: false };
  state.vinculosComerciais = [];
  state.vinculoComercialAtivo = null;
  state.perfisFinanceiros = [];
  state.nomeEmpresaComprovantes = '';
  state.contaVendasAtiva = contaSelecionada;
  preferenciasServidorCarregadas = false;
  assinaturaPreferenciasServidor = '';
  assinaturaPreferenciasAgendada = '';
  if (timerPreferenciasServidor) {
    window.clearTimeout(timerPreferenciasServidor);
    timerPreferenciasServidor = null;
  }
}

function salvarNomeEmpresaComprovantes() {
  if (!['proprietario', 'administrador'].includes(state.contaVendasAtiva?.papel)) {
    toast('Somente proprietário ou administrador pode alterar este nome.');
    return;
  }
  state.nomeEmpresaComprovantes = valor('nomeEmpresaComprovantes').trim().slice(0, 80);
  salvarEstado();
  render();
  toast(state.nomeEmpresaComprovantes ? 'Nome dos comprovantes salvo.' : 'Os comprovantes usarão o nome do perfil.');
}

async function trocarContaVendas(contaId) {
  if (!contaId || contaId === state.contaVendasAtiva?.id) return;
  trocaContaVendasEmCurso = null;
  window.VendasDb.definirContaAtiva(contaId);
  prepararTrocaContaVendas(contaId);
  requisicaoCarregamentoBackendVendas += 1;
  carregandoBackend = false;
  const troca = { contaId, revisao: revisaoContaVendasAtiva, fase: 'carregando', executando: false };
  trocaContaVendasEmCurso = troca;
  await carregarContaSelecionadaVendas(troca);
}

async function carregarContaSelecionadaVendas(troca = trocaContaVendasEmCurso) {
  const atual = () => trocaContaVendasEmCurso === troca && state.autenticado
    && contextoContaVendasPermaneceAtual(troca.revisao, troca.contaId);
  if (!troca || troca.executando || trocaContaVendasEmCurso !== troca || !state.autenticado
      || troca.revisao !== revisaoContaVendasAtiva || state.contaVendasAtiva?.id !== troca.contaId) return;
  // Entre tentativas, outra aba pode ter alterado a seleção persistida.
  if (!atual()) window.VendasDb.definirContaAtiva(troca.contaId);
  troca.executando = true;
  troca.fase = 'carregando';
  render();
  try {
    const esperas = [0, 750, 1600];
    for (const espera of esperas) {
      if (espera) await new Promise((resolve) => window.setTimeout(resolve, espera));
      if (!atual()) return;
      if (navigator.onLine === false) break;
      try {
        const carregou = await carregarDadosBackend(false, false, true, false, troca);
        if (!atual()) return;
        if (!carregou) break;
        trocaContaVendasEmCurso = null;
        render();
        if (!state.premiumVendasBloqueado && state.moduloVendasAtivo !== false) {
          void carregarConteudosSecundariosVendas(false).catch(() => {});
        }
        return;
      } catch (erro) {
        if (!atual()) return;
        if (Number(erro?.status) === 401 || erroSessaoExpiradaVendas(erro)) {
          trocaContaVendasEmCurso = null;
          invalidarSessaoRetomadaVendas();
          return;
        }
        const status = Number(erro?.status);
        if (status === 403 || !(erroTemporarioPersistencia(erro) || status === 429 || status >= 500)) break;
      }
    }
    if (!atual()) return;
    troca.fase = 'erro';
    render();
  } finally {
    troca.executando = false;
    if (trocaContaVendasEmCurso === troca && state.autenticado && troca.fase === 'carregando' && !atual()) {
      troca.fase = 'erro';
      render();
    }
  }
}

function renderCarregamentoTrocaContaVendas() {
  if (trocaContaVendasEmCurso?.fase !== 'carregando') return '';
  return `<div class="troca-conta-loading" role="status" aria-live="polite">
    <div class="troca-conta-loading-card">
      ${renderLoadingPreparacaoVendas()}
      <p>Carregando conta…</p>
    </div>
  </div>`;
}

function renderErroTrocaContaVendas() {
  if (trocaContaVendasEmCurso?.fase !== 'erro') return '';
  const outroPerfil = (state.contasVendas || []).some((conta) => conta.id !== trocaContaVendasEmCurso.contaId);
  return `<dialog id="erroTrocaContaVendas" class="troca-conta-dialog" aria-labelledby="erroTrocaContaTitulo" oncancel="event.preventDefault()">
    <span class="troca-conta-dialog-icon">${svgIconEstavel('alert-circle')}</span>
    <h2 id="erroTrocaContaTitulo">Não foi possível carregar esta conta</h2>
    <button type="button" class="primary" autofocus onclick="carregarContaSelecionadaVendas()">Tentar novamente</button>
    ${outroPerfil ? '<button type="button" class="ghost" onclick="abrirSeletorRecuperacaoVendas()">Trocar de perfil</button>' : ''}
  </dialog>`;
}

function mostrarErroTrocaContaVendas() {
  const dialogo = document.getElementById('erroTrocaContaVendas');
  if (dialogo && !dialogo.open && !document.getElementById('sheetBackdrop')) dialogo.showModal();
}

function abrirSeletorRecuperacaoVendas() {
  if (!(state.contasVendas || []).some((conta) => conta.id !== trocaContaVendasEmCurso?.contaId)) return;
  document.getElementById('erroTrocaContaVendas')?.close();
  abrirContasVendas();
}

function abrirContasVendas() {
  const contas = state.contasVendas || [];
  const ativa = state.contaVendasAtiva;
  const papeis = { proprietario: 'Proprietário', administrador: 'Administrador', vendedor: 'Vendedor' };
  const linhas = contas.map(conta => {
    const emUso = conta.id === ativa?.id;
    const papel = papeis[conta.papel] || conta.papel || 'Vendedor';
    const acao = emUso ? 'fecharSheet()' : `trocarContaVendas('${escapeAttr(conta.id)}')`;
    return `<button type="button" class="sales-account-choice${emUso ? ' is-selected' : ''}" ${emUso ? 'aria-current="true"' : ''} onclick="${acao}">
      <span class="sales-account-choice-label"><b>${escapeHtml(conta.nome)}</b><small>${escapeHtml(conta.empresa_nome || 'Conta independente')} · ${escapeHtml(papel)}</small></span>
      ${emUso ? '<span class="sales-account-current">Em uso</span>' : svgIcon('chevron-right')}
    </button>`;
  }).join('');
  const podeAdicionar = ['proprietario','administrador'].includes(ativa?.papel);
  sheet(`<div class="sheet-header"><div><h2>Perfis de vendas</h2><p class="muted small">Selecione um perfil para trocar de conta.</p></div>
    <button class="close" aria-label="Fechar" onclick="fecharSheet()">×</button></div>
    <div class="sales-account-choice-list">${linhas}</div>
    <footer class="client-transaction-footer order-new-footer sales-account-actions">
      <button type="button" class="primary transaction-confirm-button" onclick="abrirCriarContaVendas()">${svgIcon('plus')} Criar perfil</button>
      ${podeAdicionar ? `<button type="button" class="ghost" onclick="abrirCompartilharContaVendas()">${svgIcon('users')} Adicionar usuário</button>` : ''}
    </footer>`, 'sheet-backdrop-centered sales-account-backdrop');
}

function abrirCriarContaVendas() {
  const vinculos = (state.vinculosComerciais || []).filter((v) => v.ativo);
  sheet(`<div class="sheet-header"><div><h2>Novo perfil de vendas</h2><p class="muted small">Cada perfil mantém dados e backups próprios.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid create-sales-profile-form"><div class="field"><label for="novaContaVendasNome">Nome do perfil:</label><input id="novaContaVendasNome" autocomplete="organization" placeholder="Ex.: Nome da empresa"></div><div class="field"><label for="novaContaVendasEmpresa">Empresa vinculada (opcional):</label><select id="novaContaVendasEmpresa"><option value="">Conta independente</option>${vinculos.map((v) => `<option value="${escapeAttr(v.empresa_id)}">${escapeHtml(v.empresa_nome)}</option>`).join('')}</select></div><div class="create-sales-profile-help">Para vincular uma nova empresa, solicite primeiro o acesso pelo código da empresa e aguarde a aprovação.</div><button class="primary" onclick="criarContaVendas()">Criar perfil</button></div>`, 'sheet-backdrop-centered');
}

async function criarContaVendas() {
  const nome = valor('novaContaVendasNome').trim();
  const empresaId = valor('novaContaVendasEmpresa');
  if (nome.length < 2) { abrirAvisoSobreSheetVendas('Nome do perfil necessário', 'Informe o nome do perfil de vendas.', 'novaContaVendasNome'); return; }
  try {
    const conta = await window.VendasDb.criarContaVendas(nome, empresaId || null);
    if (!state.contasVendas.some((perfil) => perfil.id === conta.id)) state.contasVendas = [...state.contasVendas, conta];
    await trocarContaVendas(conta.id);
  } catch (error) { abrirAvisoSobreSheetVendas('Não foi possível criar o perfil', traduzErro(error), 'novaContaVendasNome'); }
}

function abrirCompartilharContaVendas() {
  const conta = state.contaVendasAtiva;
  if (!conta) return;
  sheet(`<div class="sheet-header"><div><h2>Adicionar usuário</h2><p class="muted small">Conta: ${escapeHtml(conta.nome)}</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid create-sales-profile-form share-sales-account-form"><div class="field"><label for="contaVendasUsuarioEmail">E-mail do usuário:</label><input id="contaVendasUsuarioEmail" type="email" autocomplete="email" inputmode="email" placeholder="nome@empresa.com" oninput="this.value=this.value.toLowerCase()"></div><div class="field"><label for="contaVendasUsuarioPapel">Permissão:</label><select id="contaVendasUsuarioPapel"><option value="vendedor">Vendedor</option><option value="consulta">Consulta</option><option value="administrador">Administrador</option></select></div><div class="create-sales-profile-help">O usuário passará a ver esta conta no mesmo login, sem acesso às suas outras contas.</div><button class="primary" onclick="adicionarUsuarioContaVendas()">Adicionar acesso</button></div>`, 'sheet-backdrop-centered');
}

function abrirAvisoUsuarioContaVendasNaoEncontrado() {
  abrirAvisoSobreSheetVendas('Usuário não encontrado', 'Confira o email/usuário e tente novamente.', 'contaVendasUsuarioEmail');
}

function abrirAvisoSobreSheetVendas(titulo, mensagem, campoId = '', opcoes = {}) {
  if (document.getElementById('salesSheetAlertBackdrop')) return;
  const wrap = document.createElement('div');
  wrap.id = 'salesSheetAlertBackdrop';
  wrap.className = 'account-user-alert-backdrop';
  wrap.__campoRetorno = campoId;
  wrap.__focoRetorno = opcoes.focoRetorno || document.activeElement;
  wrap.innerHTML = `<section class="sheet account-user-alert-card"><div class="access-validation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="salesSheetAlertTitle" aria-describedby="salesSheetAlertMessage"><div class="access-validation-icon" aria-hidden="true">${svgIcon('warning')}</div><h2 id="salesSheetAlertTitle">${escapeHtml(titulo)}</h2><p id="salesSheetAlertMessage" class="account-user-alert-instruction">${escapeHtml(mensagem)}</p><button id="salesSheetAlertBack" type="button" class="primary" onclick="fecharAvisoSobreSheetVendas()">Voltar</button></div></section>`;
  document.body.appendChild(wrap);
  if (opcoes.confirmar) {
    wrap.classList.add('consignment-price-confirmation');
    const voltar = wrap.querySelector('#salesSheetAlertBack');
    voltar.textContent = 'Cancelar';
    const confirmar = document.createElement('button');
    confirmar.type = 'button';
    confirmar.className = 'primary';
    confirmar.textContent = 'Atualizar preços';
    confirmar.addEventListener('click', () => {
      fecharAvisoSobreSheetVendas();
      opcoes.confirmar();
    });
    voltar.before(confirmar);
  }
  if (opcoes.icone) {
    wrap.querySelector('.access-validation-icon').innerHTML = svgIconEstavel(opcoes.icone);
    if (opcoes.icone === 'rotate-ccw') wrap.classList.add('consignment-price-confirmation');
  }
  if (opcoes.saidaPedido || opcoes.saidaPagamento) {
    const { consignado, descartar, finalizar, textoFinalizar } = opcoes.saidaPedido || opcoes.saidaPagamento;
    wrap.classList.add('order-exit-confirmation');
    wrap.classList.toggle('order-exit-consignment', Boolean(consignado));
    wrap.querySelector('.access-validation-icon').remove();
    const continuar = wrap.querySelector('#salesSheetAlertBack');
    continuar.textContent = 'Continuar editando';
    const acoes = document.createElement('div');
    acoes.className = 'order-exit-actions';
    continuar.before(acoes);
    acoes.append(continuar);
    const adicionarAcao = (texto, classe, acao) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = classe;
      botao.textContent = texto;
      botao.addEventListener('click', () => {
        fecharAvisoSobreSheetVendas();
        acao();
      });
      acoes.append(botao);
    };
    adicionarAcao('Sair sem salvar', 'danger', descartar);
    if (finalizar) adicionarAcao(textoFinalizar, 'ghost order-exit-finish', finalizar);
  }
  wrap.__sheetOrigem = document.getElementById('sheetBackdrop');
  wrap.__inertAnterior = wrap.__sheetOrigem?.inert || false;
  if (wrap.__sheetOrigem) wrap.__sheetOrigem.inert = true;
  wrap.addEventListener('click', (event) => { if (event.target === wrap) fecharAvisoSobreSheetVendas(); });
  wrap.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); fecharAvisoSobreSheetVendas(); }
    if (event.key === 'Tab') {
      const botoes = [...wrap.querySelectorAll('button:not(:disabled)')];
      const indice = botoes.indexOf(document.activeElement);
      event.preventDefault();
      botoes[(indice + (event.shiftKey ? -1 : 1) + botoes.length) % botoes.length]?.focus();
    }
  });
  document.getElementById('salesSheetAlertBack')?.focus();
}

function fecharAvisoUsuarioContaVendasNaoEncontrado() {
  fecharAvisoSobreSheetVendas();
}

function fecharAvisoSobreSheetVendas() {
  const aviso = document.getElementById('salesSheetAlertBackdrop');
  const campoId = aviso?.__campoRetorno || '';
  if (aviso?.__sheetOrigem?.isConnected) aviso.__sheetOrigem.inert = aviso.__inertAnterior;
  const foco = aviso?.__focoRetorno;
  aviso?.remove();
  if (!campoId) { if (foco?.isConnected) foco.focus({ preventScroll: true }); return; }
  document.getElementById(campoId)?.focus({ preventScroll: true });
}

async function adicionarUsuarioContaVendas() {
  const email = valor('contaVendasUsuarioEmail').trim();
  const papel = valor('contaVendasUsuarioPapel');
  if (!email) { abrirAvisoSobreSheetVendas('E-mail necessário', 'Informe o e-mail do usuário.', 'contaVendasUsuarioEmail'); return; }
  try {
    await window.VendasDb.adicionarUsuarioContaVendas(state.contaVendasAtiva.id, email, papel);
    fecharSheet();
    toast('Acesso concedido. A conta aparecerá para este usuário no próximo carregamento.');
  } catch (error) {
    const mensagem = traduzErro(error);
    if (/Nenhuma conta AvantaLab foi encontrada para este e-mail/i.test(mensagem)) {
      abrirAvisoUsuarioContaVendasNaoEncontrado();
      return;
    }
    abrirAvisoSobreSheetVendas('Não foi possível adicionar o usuário', mensagem, 'contaVendasUsuarioEmail');
  }
}

async function salvarIntegracaoGestao(base) {
  base = base === 'vendidos' ? 'vendidos' : 'recebidos';
  const anterior = state.integracaoGestao?.base_receita || 'recebidos';
  if (base === anterior) return;
  state.integracaoGestao = { ...state.integracaoGestao, base_receita: base };
  render();
  try {
    const resposta = await window.VendasDb.configurarIntegracaoGestao(base);
    state.integracaoGestao = { ...state.integracaoGestao, ...(resposta || {}), base_receita: base };
    render();
    toast(`Integração atualizada para ${base === 'vendidos' ? 'valores vendidos' : 'valores recebidos'}.`);
  } catch (error) { state.integracaoGestao = { ...state.integracaoGestao, base_receita: anterior }; render(); toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirPerfilFinanceiroVendas() {
  const perfis = state.perfisFinanceiros || [];
  if (!perfis.length) { toast('Nenhum perfil financeiro disponível. Você precisa ser gestor ou administrador de um perfil no Gestão.'); return; }
  const atualId = state.integracaoGestao?.empresa_id || '';
  sheet(`<div class="sheet-header"><div><h2>Destino financeiro</h2><p class="muted small">Catálogo, conteúdos e resultados financeiros permanecem independentes.</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Escolha manualmente o perfil que poderá receber os resultados do Vendas.</p><div class="grid">${perfis.map((perfil) => `<button class="secondary ${perfil.empresa_id === atualId ? 'is-selected' : ''}" onclick="selecionarPerfilFinanceiroVendas('${perfil.empresa_id}')">${escapeHtml(perfil.empresa_nome)}${perfil.empresa_id === atualId ? ' · Atual' : ''}</button>`).join('')}</div>`, 'sheet-backdrop-centered');
}

function nomePerfilFinanceiroVendas(empresaId) {
  return (state.perfisFinanceiros || []).find((perfil) => perfil.empresa_id === empresaId)?.empresa_nome || 'Perfil financeiro';
}

function selecionarPerfilFinanceiroVendas(empresaId) {
  const empresaNome = nomePerfilFinanceiroVendas(empresaId);
  const integracao = state.integracaoGestao || {};
  if (integracao.empresa_id === empresaId && !integracao.troca_pendente) {
    toast('Este já é o destino financeiro atual.');
    return;
  }
  if (!integracao.vinculado) {
    abrirPeriodoNovoPerfilFinanceiroVendas(empresaId);
    return;
  }
  abrirPeriodoTrocaPerfilFinanceiroVendas(empresaId);
}

function abrirPeriodoNovoPerfilFinanceiroVendas(empresaId) {
  const empresaNome = nomePerfilFinanceiroVendas(empresaId);
  sheet(`<div class="sheet-header"><div><h2>Quando começar a enviar?</h2><p class="muted small">Destino: ${escapeHtml(empresaNome)}</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Escolha o período que esta conta de vendas deve enviar à Gestão. Nenhum lançamento é transferido até sua confirmação.</p><div class="grid"><button class="secondary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','todo_historico','${state.integracaoGestao?.base_receita === 'vendidos' ? 'vendidos' : 'recebidos'}','novo')"><b>Todo o histórico</b><small>Transfere os meses já existentes e os próximos.</small></button><button class="secondary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','mes_atual','${state.integracaoGestao?.base_receita === 'vendidos' ? 'vendidos' : 'recebidos'}','novo')"><b>A partir do mês vigente</b><small>Os meses anteriores não entram no novo vínculo.</small></button><button class="primary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','mes_seguinte','${state.integracaoGestao?.base_receita === 'vendidos' ? 'vendidos' : 'recebidos'}','novo')"><b>A partir do mês seguinte</b><small>Os dados passam a ser enviados no próximo mês.</small></button><button class="ghost" onclick="abrirPerfilFinanceiroVendas()">Voltar</button></div>`, 'sheet-backdrop-centered');
}

function abrirPeriodoTrocaPerfilFinanceiroVendas(empresaId) {
  const empresaNome = nomePerfilFinanceiroVendas(empresaId);
  const baseReceita = state.integracaoGestao?.base_receita === 'vendidos' ? 'vendidos' : 'recebidos';
  sheet(`<div class="sheet-header"><div><h2>Quando iniciar a troca?</h2><p class="muted small">Novo destino: ${escapeHtml(empresaNome)}</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Escolha quais competências serão enviadas ao novo perfil financeiro.</p><div class="grid"><button class="secondary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','todo_historico','${baseReceita}','troca')"><b>Todo o histórico</b><small>Todos os meses existentes e os próximos.</small></button><button class="secondary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','mes_atual','${baseReceita}','troca')"><b>A partir do mês vigente</b><small>O mês atual e todos os próximos.</small></button><button class="secondary financial-flow-option" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','mes_seguinte','${baseReceita}','troca')"><b>A partir do mês seguinte</b><small>O perfil atual permanece ativo até o fim deste mês.</small></button><button class="ghost" onclick="abrirPerfilFinanceiroVendas()">Voltar</button></div>`, 'sheet-backdrop-centered');
}

function rotuloPeriodoFinanceiroVendas(periodo) {
  if (periodo === 'mes_atual') return 'a partir do mês vigente';
  if (periodo === 'mes_seguinte') return 'a partir do mês seguinte';
  return 'com todo o histórico';
}

function abrirDestinoHistoricoAnteriorVendas(empresaId, periodo, baseReceita = 'recebidos', origemFluxo = 'troca') {
  const periodoRotulo = rotuloPeriodoFinanceiroVendas(periodo);
  const base = baseReceita === 'vendidos' ? 'vendidos' : 'recebidos';
  const voltar = origemFluxo === 'novo'
    ? `abrirPeriodoNovoPerfilFinanceiroVendas('${empresaId}')`
    : `abrirPeriodoTrocaPerfilFinanceiroVendas('${empresaId}')`;
  sheet(`<div class="sheet-header"><div><h2>Como vincular os lançamentos?</h2><p class="muted small">Envio ${escapeHtml(periodoRotulo)}.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid financial-link-confirmation"><span class="financial-link-label">Valor enviado para a Gestão</span><div class="settings-segmented" role="group" aria-label="Valor financeiro enviado ao Gestão"><button type="button" class="${base === 'recebidos' ? 'is-selected' : ''}" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','${periodo}','recebidos','${origemFluxo}')">Recebidos</button><button type="button" class="${base === 'vendidos' ? 'is-selected' : ''}" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','${periodo}','vendidos','${origemFluxo}')">Vendidos</button></div><p>Se já existirem lançamentos desta conta em outro perfil da Gestão, escolha o que deve acontecer com eles.</p><button class="primary financial-flow-option" onclick="salvarPerfilFinanceiroVendas('${empresaId}','${periodo}','manter','${base}')"><b>Somente adicionar os dados do vínculo</b><small>Mantém os lançamentos existentes e acrescenta os valores selecionados no novo destino.</small></button><button class="danger financial-flow-option" onclick="confirmarExclusaoHistoricoTrocaVendas('${empresaId}','${periodo}','${base}','${origemFluxo}')"><b>Apagar o histórico anterior</b><small>Remove da Gestão os lançamentos anteriores originados por esta conta antes de recalcular.</small></button><button class="ghost" onclick="${voltar}">Voltar</button></div>`, 'sheet-backdrop-centered');
}

function confirmarExclusaoHistoricoTrocaVendas(empresaId, periodo, baseReceita = 'recebidos', origemFluxo = 'troca') {
  const empresaNome = nomePerfilFinanceiroVendas(empresaId);
  const periodoRotulo = rotuloPeriodoFinanceiroVendas(periodo);
  const base = baseReceita === 'vendidos' ? 'vendidos' : 'recebidos';
  sheet(`<div class="sheet-header"><div><h2>Apagar histórico anterior?</h2><p class="muted small">Ação destrutiva somente na Gestão.</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Serão removidos da Gestão apenas os lançamentos financeiros anteriores originados por esta conta do Vendas. Clientes, pedidos, pagamentos e produtos continuarão preservados no Vendas. Depois, os valores <b>${base === 'vendidos' ? 'vendidos' : 'recebidos'}</b> ${escapeHtml(periodoRotulo)} serão enviados para <b>${escapeHtml(empresaNome)}</b>.</p><div class="grid"><button class="secondary" onclick="abrirDestinoHistoricoAnteriorVendas('${empresaId}','${periodo}','${base}','${origemFluxo}')">Voltar sem apagar</button><button class="danger" onclick="salvarPerfilFinanceiroVendas('${empresaId}','${periodo}','apagar','${base}')">Apagar e concluir vínculo</button></div>`, 'sheet-backdrop-centered');
}

function mostrarProcessandoVinculoFinanceiroVendas(titulo, mensagem) {
  sheet(`<div class="backup-processing financial-link-processing" role="status" aria-live="polite" aria-busy="true"><span class="local-loader" aria-hidden="true"></span><h2>${escapeHtml(titulo)}</h2><p>${escapeHtml(mensagem)}</p></div>`, 'sheet-backdrop-centered sheet-backdrop-static financial-link-processing-backdrop');
}

async function salvarPerfilFinanceiroVendas(empresaId, periodo, historicoAnterior, baseReceita = 'recebidos') {
  if (alterandoPerfilFinanceiroVendas) return;
  alterandoPerfilFinanceiroVendas = true;
  const base = baseReceita === 'vendidos' ? 'vendidos' : 'recebidos';
  const origemFluxo = state.integracaoGestao?.vinculado ? 'troca' : 'novo';
  const acaoHistorico = historicoAnterior === 'apagar'
    ? 'Removendo o histórico anterior'
    : 'Mantendo o histórico anterior';
  mostrarProcessandoVinculoFinanceiroVendas(
    'Atualizando vínculo financeiro',
    `${acaoHistorico} e sincronizando os valores ${base}. Aguarde a conclusão.`,
  );
  try {
    const resposta = await window.VendasDb.definirPerfilFinanceiro(empresaId, periodo, historicoAnterior, base);
    await carregarDadosBackend(false);
    fecharSheet();
    toast(resposta?.troca_pendente
      ? 'Troca agendada para o mês seguinte.'
      : `Destino atualizado com os valores ${base === 'vendidos' ? 'vendidos' : 'recebidos'}.`);
  } catch (error) {
    const mensagemErro = traduzErro(error);
    abrirDestinoHistoricoAnteriorVendas(empresaId, periodo, base, origemFluxo);
    toast(mensagemErro, { tipo: 'erro' });
  } finally {
    alterandoPerfilFinanceiroVendas = false;
  }
}

function abrirDesvincularPerfilFinanceiroVendas() {
  sheet(`<div class="sheet-header"><div><h2>Desvincular perfil financeiro</h2><p class="muted small">O Vendas continuará funcionando normalmente.</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Escolha o que deve acontecer com todos os lançamentos já enviados ao perfil atual.</p><div class="grid"><button class="secondary financial-flow-option" onclick="desvincularPerfilFinanceiroVendas('manter')"><b>Manter lançamentos existentes</b><small>Eles perdem a proteção e poderão ser editados ou excluídos na Gestão.</small></button><button class="danger financial-flow-option" onclick="confirmarExclusaoDesvinculoFinanceiroVendas()"><b>Apagar do perfil</b><small>Remove todos os lançamentos originados pelo Vendas daquele perfil.</small></button><button class="ghost" onclick="fecharSheet()">Cancelar</button></div>`, 'sheet-backdrop-centered');
}

function confirmarExclusaoDesvinculoFinanceiroVendas() {
  sheet(`<div class="sheet-header"><div><h2>Apagar lançamentos?</h2><p class="muted small">O histórico original continuará no Vendas.</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Esta ação remove definitivamente da Gestão todos os lançamentos originados pelo Vendas no perfil atual.</p><div class="grid"><button class="secondary" onclick="abrirDesvincularPerfilFinanceiroVendas()">Voltar sem apagar</button><button class="danger" onclick="desvincularPerfilFinanceiroVendas('apagar')">Apagar e desvincular</button></div>`, 'sheet-backdrop-centered');
}

async function desvincularPerfilFinanceiroVendas(historicoAnterior) {
  if (alterandoPerfilFinanceiroVendas) return;
  alterandoPerfilFinanceiroVendas = true;
  mostrarProcessandoVinculoFinanceiroVendas(
    'Desvinculando perfil financeiro',
    historicoAnterior === 'apagar'
      ? 'Removendo os lançamentos financeiros da Gestão e concluindo o desligamento. Aguarde.'
      : 'Mantendo os lançamentos existentes na Gestão e concluindo o desligamento. Aguarde.',
  );
  try {
    await window.VendasDb.desvincularPerfilFinanceiro(historicoAnterior);
    await carregarDadosBackend(false);
    fecharSheet();
    toast(historicoAnterior === 'apagar'
      ? 'Perfil desvinculado e lançamentos removidos da Gestão.'
      : 'Perfil desvinculado. Os lançamentos mantidos agora podem ser editados.');
  } catch (error) {
    const mensagemErro = traduzErro(error);
    abrirDesvincularPerfilFinanceiroVendas();
    toast(mensagemErro, { tipo: 'erro' });
  } finally {
    alterandoPerfilFinanceiroVendas = false;
  }
}

async function alternarRecursoVinculoComercial(empresaId, recurso, ativar) {
  const vinculo = (state.vinculosComerciais || []).find((item) => item.empresa_id === empresaId);
  if (!vinculo) return;
  if (recurso === 'catalogo' && !ativar) {
    sheet(`<div class="sheet-header"><div><h2>Desligar catálogo</h2><p class="muted small">Os pedidos e resultados anteriores não serão alterados.</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>O que deseja fazer com os produtos recebidos de <b>${escapeHtml(vinculo.empresa_nome)}</b>?</p><div class="grid"><button class="secondary" onclick="confirmarRecursoVinculoComercial('${empresaId}','catalogo',false,false)">Manter produtos no meu catálogo</button><button class="danger" onclick="confirmarRecursoVinculoComercial('${empresaId}','catalogo',false,true)">Remover produtos recebidos</button></div>`, 'sheet-backdrop-centered');
    return;
  }
  await confirmarRecursoVinculoComercial(empresaId, recurso, ativar, false);
}

async function confirmarRecursoVinculoComercial(empresaId, recurso, ativar, removerCatalogo) {
  try {
    const vinculos = await window.VendasDb.atualizarRecursoVinculoComercial(empresaId, recurso, ativar, removerCatalogo);
    state.vinculosComerciais = vinculos;
    state.vinculoComercialAtivo = vinculos.find((item) => item.ativo) || null;
    fecharSheet();
    render();
    toast(`${recurso === 'novidades' ? 'Notícias' : recurso === 'divulgacao' ? 'Divulgação' : 'Catálogo'} ${ativar ? 'mantido' : 'desligado'}.`);
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirNovoVinculoComercial() {
  sheet(`
    <div class="sheet-header">
      <div>
        <h2>Vincular conteúdo de uma empresa</h2>
        <p class="muted small">O gestor precisa aprovar o acesso a Novidades, Divulgação e produtos publicados.</p>
      </div>
      <button class="close" aria-label="Fechar" onclick="fecharSheet()">×</button>
    </div>
    <div class="grid commercial-link-request-form">
      <div class="field">
        <label for="novoCodigoVinculo">Código da empresa</label>
        <input id="novoCodigoVinculo" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="AVA-XXXXXXXX">
      </div>
      <div class="field">
        <label for="novoCodigoVinculoConfirma">Digite o código novamente</label>
        <input id="novoCodigoVinculoConfirma" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Repita o código da empresa">
      </div>
      <div class="field">
        <label for="novoVinculoNome">Nome completo para a solicitação</label>
        <input id="novoVinculoNome" autocomplete="name" placeholder="Nome completo" value="${escapeAttr(state.usuario?.nome || '')}">
      </div>
      <small>Este código não concede acesso ao perfil financeiro da empresa.</small>
      <button class="primary" onclick="solicitarNovoVinculoComercial()">Solicitar acesso ao conteúdo</button>
    </div>
  `, 'sheet-backdrop-centered commercial-link-request-backdrop');
}

async function solicitarNovoVinculoComercial() {
  const codigo = valor('novoCodigoVinculo').trim().toUpperCase();
  const confirma = valor('novoCodigoVinculoConfirma').trim().toUpperCase();
  const nome = valor('novoVinculoNome').trim();
  if (!codigo || codigo !== confirma) { toast('Confirme o mesmo código da empresa duas vezes.'); return; }
  if (!nomeCompletoValido(nome)) { toast('Informe seu nome completo, com nome e sobrenome.'); return; }
  try {
    const resposta = await window.VendasDb.solicitarAcesso({ codigo, nome, telefone: state.usuario?.telefone || '' });
    fecharSheet();
    if (resposta?.status === 'ja_adicionada') {
      await atualizarVinculoAprovadoComSincronizacaoForcada();
      toast(`A empresa ${resposta.empresa_nome || ''} já está adicionada a esta conta.`.trim());
    } else if (resposta?.status === 'aprovada') {
      await atualizarVinculoAprovadoComSincronizacaoForcada();
      toast(`Empresa ${resposta.empresa_nome || ''} vinculada e conteúdos liberados.`.trim());
    } else {
      toast('Solicitação enviada. Após a aprovação, os conteúdos da empresa ficarão disponíveis.');
    }
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

let backupContaVendasPendente = null;

async function requisicaoDadosContaVendas(caminho, opcoes = {}) {
  const token = await comLimiteDeTempo(
    window.VendasDb.getAccessToken(),
    'Sua sessão demorou para responder. Atualize a página e tente novamente.',
    10000,
  );
  if (!token) throw new Error('Sua sessão expirou. Entre novamente.');
  const resposta = await comLimiteDeTempo(fetch(caminho, {
    ...opcoes,
    headers: {
      ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
      ...(opcoes.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  }), 'A operação demorou mais que o esperado. Tente novamente.', 45000);
  const resultado = await resposta.json().catch(() => ({}));
  if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Não foi possível concluir a operação.');
  return resultado;
}

function nomeSeguroArquivoVendas(nome) {
  return String(nome || 'conta-vendas').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'conta-vendas';
}

function baixarArquivoGeradoVendas(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mostrarProcessandoDadosVendas(titulo, mensagem) {
  sheet(`<div class="backup-processing" role="status" aria-live="polite"><span class="local-loader" aria-hidden="true"></span><h2>${escapeHtml(titulo)}</h2><p>${escapeHtml(mensagem)}</p></div>`, 'sheet-backdrop-centered sheet-backdrop-static backup-processing-backdrop');
}

function resumoSnapshotVendas(snapshot) {
  const dados = snapshot?.dados || {};
  return [
    ['Perfil de vendas', dados.conta ? [dados.conta] : []],
    ['Usuários e permissões', dados.conta_usuarios],
    ['Configuração do catálogo', dados.recursos_conta ? [dados.recursos_conta] : []],
    ['Preferências do perfil', dados.preferencias_conta ? [dados.preferencias_conta] : []],
    ['Vínculos dos produtos', dados.catalogo_recebimentos],
    ['Clientes', dados.clientes],
    ['Produtos', dados.produtos],
    ['Pedidos', dados.pedidos],
    ['Itens dos pedidos', dados.pedido_itens],
    ['Pagamentos', dados.pagamentos],
    ['Agenda', dados.agenda],
    ['Movimentos de estoque', dados.estoque_movimentos],
  ].map(([tipo, registros]) => ({ Tipo: tipo, Registros: Array.isArray(registros) ? registros.length : 0 }));
}

async function baixarBackupContaVendas() {
  const conta = state.contaVendasAtiva;
  if (!conta?.id) return;
  mostrarProcessandoDadosVendas('Preparando backup', `Reunindo os dados de ${conta.nome || 'sua conta'} com segurança.`);
  try {
    const [pacote] = await Promise.all([
      requisicaoDadosContaVendas(`/api/vendas/backup?contaId=${encodeURIComponent(conta.id)}`),
      carregarBibliotecaZip(),
      carregarBibliotecaExcel(),
    ]);
    const zip = new window.JSZip();
    zip.file('manifest.json', JSON.stringify(pacote.manifest, null, 2));
    zip.file('dados.json', JSON.stringify(pacote.snapshot));
    const livro = window.XLSX.utils.book_new();
    const aba = window.XLSX.utils.json_to_sheet(resumoSnapshotVendas(pacote.snapshot));
    aba['!cols'] = [{ wch: 28 }, { wch: 14 }];
    window.XLSX.utils.book_append_sheet(livro, aba, 'Resumo');
    zip.file('resumo.xlsx', window.XLSX.write(livro, { bookType: 'xlsx', type: 'array' }));
    const arquivo = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    const data = new Date().toISOString().slice(0, 10);
    baixarArquivoGeradoVendas(arquivo, `${nomeSeguroArquivoVendas(conta.nome)}-${data}.avantavendas`);
    fecharSheet();
    toast('Backup da conta gerado com sucesso.');
    return true;
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível fazer o backup', traduzErro(error));
    return false;
  }
}

function selecionarBackupContaVendas() {
  if (state.contaVendasAtiva?.papel !== 'proprietario') {
    abrirAvisoSobreSheetVendas('Restauração protegida', 'Somente o proprietário da conta pode restaurar um backup.');
    return;
  }
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.avantavendas,.zip';
  input.hidden = true;
  input.addEventListener('change', () => {
    const arquivo = input.files?.[0];
    input.remove();
    if (arquivo) lerBackupContaVendas(arquivo);
  }, { once: true });
  document.body.appendChild(input);
  input.click();
}

async function lerBackupContaVendas(arquivo) {
  mostrarProcessandoDadosVendas('Verificando backup', 'Conferindo o arquivo antes de liberar a restauração.');
  try {
    const JSZip = await carregarBibliotecaZip();
    const zip = await JSZip.loadAsync(arquivo);
    const manifestArquivo = zip.file('manifest.json');
    const dadosArquivo = zip.file('dados.json');
    if (!manifestArquivo || !dadosArquivo) throw new Error('Este arquivo não é um backup válido do AvantaVendas.');
    const manifest = JSON.parse(await manifestArquivo.async('string'));
    const snapshot = JSON.parse(await dadosArquivo.async('string'));
    if (manifest.formato !== 'avantavendas-backup' || snapshot.produto !== 'AvantaVendas' || ![1, 2].includes(Number(snapshot.schema_versao))) {
      throw new Error('Este backup é inválido ou pertence a uma versão incompatível.');
    }
    if (String(snapshot.conta_origem?.id || '') !== String(state.contaVendasAtiva?.id || '')) {
      throw new Error('Este backup pertence a outra conta de vendas.');
    }
    backupContaVendasPendente = { manifest, snapshot, nomeArquivo: arquivo.name };
    const totais = resumoSnapshotVendas(snapshot);
    const totalRegistros = totais.reduce((soma, item) => soma + Number(item.Registros || 0), 0);
    sheet(`<div class="sheet-header"><div><h2>Restaurar backup</h2><p class="muted small">Perfil: ${escapeHtml(state.contaVendasAtiva?.nome || 'Conta ativa')}</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="backup-restore-preview"><div class="backup-file-summary"><b>${escapeHtml(arquivo.name)}</b><span>${totalRegistros} registro${totalRegistros === 1 ? '' : 's'} no pacote</span><small>Gerado em ${escapeHtml(dataBackup(manifest.gerado_em))}</small></div><p>Os dados atuais desta conta serão substituídos. Antes disso, criaremos automaticamente um ponto de segurança para desfazer a operação.</p><label for="confirmacaoRestaurarBackupVendas">Digite <b>SUBSTITUIR</b> para confirmar:</label><input id="confirmacaoRestaurarBackupVendas" autocomplete="off" autocapitalize="characters" spellcheck="false" oninput="atualizarConfirmacaoRestaurarBackupVendas(this.value)"><div class="actions"><button class="secondary" type="button" onclick="fecharSheet()">Cancelar</button><button id="confirmarRestaurarBackupVendas" class="danger" type="button" onclick="confirmarRestauracaoBackupVendas()" disabled>Restaurar backup</button></div></div>`, 'sheet-backdrop-centered backup-restore-backdrop');
  } catch (error) {
    backupContaVendasPendente = null;
    fecharSheet();
    abrirAvisoSobreSheetVendas('Backup não reconhecido', traduzErro(error));
  }
}

function atualizarConfirmacaoRestaurarBackupVendas(confirmacao) {
  const botao = document.getElementById('confirmarRestaurarBackupVendas');
  if (botao) botao.disabled = String(confirmacao || '').trim().toUpperCase() !== 'SUBSTITUIR';
}

async function confirmarRestauracaoBackupVendas() {
  const pacote = backupContaVendasPendente;
  const contaId = state.contaVendasAtiva?.id;
  if (!pacote || !contaId) return;
  if (valor('confirmacaoRestaurarBackupVendas').trim().toUpperCase() !== 'SUBSTITUIR') return;
  mostrarProcessandoDadosVendas('Restaurando dados', 'Mantenha esta tela aberta. Seus dados serão recarregados ao concluir.');
  try {
    await requisicaoDadosContaVendas('/api/vendas/backup', {
      method: 'POST',
      body: JSON.stringify({ contaId, snapshot: pacote.snapshot, checksum: pacote.manifest.checksum_sha256, confirmacao: 'SUBSTITUIR' }),
    });
    backupContaVendasPendente = null;
    await carregarDadosBackend(true, false, true);
    fecharSheet();
    render();
    toast('Backup restaurado. A conta já foi atualizada.');
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível restaurar', traduzErro(error));
  }
}

function formatarTamanhoBackupVendas(bytes) {
  const tamanho = Number(bytes || 0);
  if (tamanho < 1024) return `${tamanho} B`;
  if (tamanho < 1024 * 1024) return `${(tamanho / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(tamanho / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

function rotuloOrigemPontoVendas(origem) {
  return ({ manual: 'Manual', automatico_diario: 'Automático', pre_restauracao: 'Antes de restaurar', pre_reset: 'Antes de resetar' })[origem] || 'Segurança';
}

async function abrirPontosRestauracaoVendas() {
  const conta = state.contaVendasAtiva;
  if (!conta?.id) return;
  mostrarProcessandoDadosVendas('Pontos de restauração', 'Carregando o histórico desta conta.');
  try {
    const resultado = await requisicaoDadosContaVendas(`/api/vendas/pontos-restauracao?contaId=${encodeURIComponent(conta.id)}`);
    const proprietario = resultado.papel === 'proprietario';
    const linhas = (resultado.pontos || []).map((ponto) => `<article class="restore-point-item"><div><b>${escapeHtml(ponto.nome || rotuloOrigemPontoVendas(ponto.origem))}</b><span>${escapeHtml(new Date(ponto.criado_em).toLocaleString('pt-BR'))} · ${formatarTamanhoBackupVendas(ponto.tamanho_bytes)}</span><small>${escapeHtml(rotuloOrigemPontoVendas(ponto.origem))}</small></div>${proprietario ? `<div class="restore-point-actions"><button class="secondary" type="button" onclick="confirmarPontoRestauracaoVendas('${ponto.id}')">Restaurar</button><button class="ghost" type="button" onclick="confirmarExclusaoPontoVendas('${ponto.id}')" aria-label="Excluir ponto">${svgIconEstavel('user-x')}</button></div>` : ''}</article>`).join('');
    sheet(`<div class="sheet-header"><div><h2>Pontos de restauração</h2><p class="muted small">Conta: ${escapeHtml(conta.nome || 'Conta ativa')}</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="restore-points-toolbar"><p>O sistema mantém pontos automáticos quando existem alterações. Você também pode criar um ponto agora.</p><button class="primary" type="button" onclick="criarPontoRestauracaoVendas()">${svgIcon('plus')} Criar ponto agora</button></div><div class="restore-points-list">${linhas || '<div class="empty">Nenhum ponto criado até o momento.</div>'}</div>`, 'sheet-backdrop-centered restore-points-backdrop');
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível carregar os pontos', traduzErro(error));
  }
}

async function criarPontoRestauracaoVendas() {
  const contaId = state.contaVendasAtiva?.id;
  if (!contaId) return;
  mostrarProcessandoDadosVendas('Criando ponto', 'Salvando o estado atual desta conta.');
  try {
    await requisicaoDadosContaVendas('/api/vendas/pontos-restauracao', {
      method: 'POST', body: JSON.stringify({ acao: 'criar', contaId, nome: 'Ponto manual' }),
    });
    toast('Ponto de restauração criado.');
    await abrirPontosRestauracaoVendas();
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível criar o ponto', traduzErro(error));
  }
}

function confirmarPontoRestauracaoVendas(pontoId) {
  sheet(`<div class="sheet-header"><div><h2>Restaurar este ponto?</h2><p class="muted small">Somente a conta ativa será alterada.</p></div><button class="close" onclick="abrirPontosRestauracaoVendas()">×</button></div><div class="backup-restore-preview"><p>Os dados atuais serão substituídos. Um novo ponto de segurança será criado antes da restauração.</p><label for="confirmacaoPontoRestauracaoVendas">Digite <b>RESTAURAR</b> para confirmar:</label><input id="confirmacaoPontoRestauracaoVendas" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="actions"><button class="secondary" type="button" onclick="abrirPontosRestauracaoVendas()">Voltar</button><button class="danger" type="button" onclick="restaurarPontoVendas('${pontoId}')">Restaurar</button></div></div>`, 'sheet-backdrop-centered backup-restore-backdrop');
}

async function restaurarPontoVendas(pontoId) {
  if (valor('confirmacaoPontoRestauracaoVendas').trim().toUpperCase() !== 'RESTAURAR') {
    abrirAvisoSobreSheetVendas('Confirmação necessária', 'Digite RESTAURAR para continuar.', 'confirmacaoPontoRestauracaoVendas');
    return;
  }
  const contaId = state.contaVendasAtiva?.id;
  mostrarProcessandoDadosVendas('Restaurando ponto', 'Mantenha esta tela aberta durante a recuperação dos dados.');
  try {
    await requisicaoDadosContaVendas('/api/vendas/pontos-restauracao', {
      method: 'POST', body: JSON.stringify({ acao: 'restaurar', contaId, pontoId, confirmacao: 'RESTAURAR' }),
    });
    await carregarDadosBackend(true, false, true);
    fecharSheet();
    render();
    toast('Ponto restaurado. A conta já foi atualizada.');
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível restaurar o ponto', traduzErro(error));
  }
}

function confirmarExclusaoPontoVendas(pontoId) {
  sheet(`<div class="sheet-header"><div><h2>Excluir ponto?</h2><p class="muted small">Os dados atuais da conta não serão alterados.</p></div><button class="close" onclick="abrirPontosRestauracaoVendas()">×</button></div><p>Este ponto de restauração será removido definitivamente.</p><div class="actions"><button class="secondary" type="button" onclick="abrirPontosRestauracaoVendas()">Cancelar</button><button class="danger" type="button" onclick="excluirPontoRestauracaoVendas('${pontoId}')">Excluir ponto</button></div>`, 'sheet-backdrop-centered');
}

async function excluirPontoRestauracaoVendas(pontoId) {
  const contaId = state.contaVendasAtiva?.id;
  try {
    await requisicaoDadosContaVendas(`/api/vendas/pontos-restauracao?contaId=${encodeURIComponent(contaId)}&pontoId=${encodeURIComponent(pontoId)}`, { method: 'DELETE' });
    toast('Ponto de restauração excluído.');
    await abrirPontosRestauracaoVendas();
  } catch (error) {
    fecharSheet();
    abrirAvisoSobreSheetVendas('Não foi possível excluir o ponto', traduzErro(error));
  }
}

function abrirResetSistemaVendas() {
  sheet(`<div class="sheet-header"><div><h2>Resetar perfil de vendas</h2><p class="muted small">Perfil: ${escapeHtml(state.contaVendasAtiva?.nome || 'Conta ativa')}</p></div><button class="close" onclick="fecharSheet()">×</button></div><p>Antes de apagar, o sistema cria um ponto de segurança e também baixa uma cópia. As outras contas deste login não serão alteradas. Digite <b>RESETAR</b> para confirmar.</p><label>Confirmação<input id="confirmacaoResetVendas" autocomplete="off" autocapitalize="characters"></label><div class="grid"><button class="secondary" onclick="fecharSheet()">Cancelar</button><button class="danger" onclick="confirmarResetSistemaVendas()">Resetar perfil ativo</button></div>`, 'sheet-backdrop-centered');
}

async function confirmarResetSistemaVendas() {
  if (valor('confirmacaoResetVendas').trim().toUpperCase() !== 'RESETAR') { toast('Digite RESETAR para confirmar.'); return; }
  let sincronizacaoPreferenciasSuspensa = false;
  try {
    const backupGerado = await baixarBackupContaVendas();
    if (!backupGerado) return;
    sincronizacaoPreferenciasSuspensa = await suspenderSincronizacaoPreferenciasVendas();
    await window.VendasDb.resetarSistemaVendas();
    await limparTodosCachesVendasUsuario();
    localStorage.removeItem(STORAGE_KEY);
    aplicarPreferenciasVendas(estadoInicial);
    fecharSheet();
    await carregarDadosBackend(false);
    toast('Sistema resetado. O backup foi gerado antes da limpeza.');
  } catch (error) {
    if (sincronizacaoPreferenciasSuspensa) preferenciasServidorCarregadas = true;
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  }
}

function abrirExclusaoContaVendas() {
  sheet(`<div class="sheet-header"><div><h2>Excluir conta do Vendas?</h2><p class="muted small">Esta ação é permanente e não pode ser desfeita.</p></div><button class="close" aria-label="Fechar" onclick="fecharSheet()">×</button></div><div class="delete-sales-account-warning"><p>Todos os dados da sua conta no AvantaVendas serão excluídos permanentemente. Outros serviços AvantaLab não serão afetados. Se voltar a usar o Vendas, você começará com uma nova conta vazia; os dados excluídos não poderão ser recuperados.</p><label for="confirmacaoExcluirContaVendas">Digite <b>EXCLUIR</b> para confirmar:</label><input id="confirmacaoExcluirContaVendas" autocomplete="off" autocapitalize="characters" spellcheck="false" oninput="atualizarConfirmacaoExclusaoContaVendas(this.value)"><div class="actions"><button type="button" class="secondary" onclick="fecharSheet()">Cancelar</button><button id="confirmarExclusaoContaVendas" type="button" class="danger" onclick="confirmarExclusaoContaVendas()" disabled>Excluir definitivamente</button></div></div>`, 'sheet-backdrop-centered delete-sales-account-backdrop');
  requestAnimationFrame(() => document.getElementById('confirmacaoExcluirContaVendas')?.focus());
}

function atualizarConfirmacaoExclusaoContaVendas(valorConfirmacao) {
  const botao = document.getElementById('confirmarExclusaoContaVendas');
  if (botao) botao.disabled = String(valorConfirmacao || '').trim().toUpperCase() !== 'EXCLUIR';
}

async function confirmarExclusaoContaVendas() {
  const confirmacao = valor('confirmacaoExcluirContaVendas').trim().toUpperCase();
  const botao = document.getElementById('confirmarExclusaoContaVendas');
  if (confirmacao !== 'EXCLUIR' || botao?.disabled) return;
  botao.disabled = true;
  botao.textContent = 'Excluindo com segurança...';
  let sincronizacaoPreferenciasSuspensa = false;
  try {
    sincronizacaoPreferenciasSuspensa = await suspenderSincronizacaoPreferenciasVendas();
    await window.VendasDb.excluirContaVendas();
    await limparTodosCachesVendasUsuario();
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('avantalab.vendas_mobile.solicitacao_pendente');
    cadastroPendente = null;
    limparRascunhoCadastroVendas();
    fecharSheet();
    await sairSistema(`/avantavendas?${AVISO_EXCLUSAO_CONCLUIDA_PARAM}=1`);
  } catch (error) {
    if (sincronizacaoPreferenciasSuspensa) preferenciasServidorCarregadas = true;
    if (botao) { botao.disabled = false; botao.textContent = 'Excluir definitivamente'; }
    abrirAvisoAcessoVendas('Não foi possível excluir a conta', traduzErro(error), 'confirmacaoExcluirContaVendas');
  }
}

function alternarTema(ativo) {
  state.temaEscuro = Boolean(ativo);
  document.documentElement.classList.toggle('dark-theme', state.temaEscuro);
  // O tema altera apenas tokens visuais; preservar o DOM mantém a grade e a
  // ancoragem do menu inferior durante a interação em navegadores móveis.
  salvarEstado();
}

async function alternarSolicitacaoVozVendas(ativo, campo) {
  const valorAnterior = state.solicitacaoVozAtiva;
  state.solicitacaoVozAtiva = Boolean(ativo);
  if (campo) campo.disabled = true;
  try {
    if (preferenciasServidorCarregadas && backendAtivo && window.VendasDb?.salvarPreferencias) {
      if (timerPreferenciasServidor) {
        window.clearTimeout(timerPreferenciasServidor);
        timerPreferenciasServidor = null;
      }
      if (salvamentoPreferenciasServidor) await salvamentoPreferenciasServidor;
      const preferencias = extrairPreferenciasVendas();
      salvamentoPreferenciasServidor = window.VendasDb.salvarPreferencias(preferencias, PREFERENCIAS_VENDAS_VERSAO);
      await salvamentoPreferenciasServidor;
      assinaturaPreferenciasServidor = assinaturaPreferenciasVendas(preferencias);
      assinaturaPreferenciasAgendada = '';
      salvamentoPreferenciasServidor = null;
    }
    salvarEstado();
    render();
    toast(state.solicitacaoVozAtiva
      ? 'Solicitação por Voz ativada na Sala de Botões.'
      : 'Solicitação por Voz removida da Sala de Botões.');
  } catch (error) {
    salvamentoPreferenciasServidor = null;
    state.solicitacaoVozAtiva = valorAnterior;
    salvarEstado();
    render();
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  }
}

async function alterarSenha() {
  const nova = valor('senhaNova');
  const confirma = valor('senhaConfirma');
  if (nova.length < 8 || nova !== confirma) {
    toast('Confirme uma senha com pelo menos 8 caracteres.');
    return;
  }
  try {
    await window.VendasDb.updatePassword(nova);
    document.getElementById('senhaNova').value = '';
    document.getElementById('senhaConfirma').value = '';
    toast('Senha da conta atualizada para o Gestão e o Vendas.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirAtualizarTelefone() {
  telefonePerfilPendente = null;
  telefonePerfilSalvando = false;
  renderAtualizarTelefone();
}

function renderAtualizarTelefone() {
  const conteudo = telefonePerfilPendente
    ? `<p class="muted small">Enviamos um código para <b>${escapeHtml(mascararTelefone(telefonePerfilPendente))}</b>. Confirme-o para salvar seu celular.</p><div class="grid">${campo('perfilTelefoneCodigo', 'Código recebido', '', 'text')}<button class="primary" onclick="confirmarAtualizarTelefone()" ${telefonePerfilSalvando ? 'disabled' : ''}>${telefonePerfilSalvando ? 'Validando e salvando...' : 'Confirmar celular'}</button><button class="forgot-link" type="button" onclick="abrirAtualizarTelefone()" ${telefonePerfilSalvando ? 'disabled' : ''}>Alterar número</button></div>`
    : `<p class="muted small">Seu número será vinculado à conta atual e validado por SMS. Seus acessos permanecem os mesmos.</p><div class="grid">${campoTelefone('perfilTelefone', 'Celular', state.usuario?.telefone || '')}<button class="primary" onclick="enviarCodigoAtualizarTelefone()">Enviar código por SMS</button></div>`;
  sheet(`<div class="sheet-header"><div><h2>Celular da conta</h2><p class="muted small">Confirmação segura por SMS.</p></div><button class="close" onclick="fecharSheet()">×</button></div>${conteudo}`);
}

async function enviarCodigoAtualizarTelefone() {
  const ddi = valor('perfilTelefoneDdi').replace(/\D/g, '') || '55';
  const numero = valor('perfilTelefone').replace(/\D/g, '');
  const ehBrasil = ddi === '55';
  if (!numero || (ehBrasil ? numero.length < 10 || numero.length > 11 : numero.length < 6 || numero.length > 15)) {
    toast(ehBrasil ? 'Informe um celular válido com DDD.' : 'Informe um número de celular válido.');
    return;
  }
  try {
    telefonePerfilPendente = `+${ddi}${numero}`;
    await enviarSmsCadastro(telefonePerfilPendente);
    renderAtualizarTelefone();
    toast('Código enviado por SMS.');
  } catch (error) { telefonePerfilPendente = null; toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

async function confirmarAtualizarTelefone() {
  const codigo = valor('perfilTelefoneCodigo').trim();
  if (!telefonePerfilPendente || !codigo || telefonePerfilSalvando) { if (!codigo) toast('Digite o código recebido por SMS.'); return; }
  const telefoneConfirmado = telefonePerfilPendente;
  telefonePerfilSalvando = true;
  renderAtualizarTelefone();
  try {
    const token = await comLimiteDeTempo(window.VendasDb.getAccessToken(), 'Sua sessão demorou para responder. Atualize a página e tente novamente.', 10000);
    if (!token) throw new Error('Sua sessão expirou. Entre novamente para confirmar o celular.');
    const resposta = await comLimiteDeTempo(fetch('/api/vendas/telefone/confirmar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ telefone: telefoneConfirmado, codigo }),
    }), 'A confirmação do celular demorou mais que o esperado.', 20000);
    const resultado = await resposta.json().catch(() => ({}));
    if (!resposta.ok || resultado.erro) throw new Error(resultado.mensagem || 'Código inválido ou expirado.');
    state.usuario.telefone = resultado.telefone || telefoneConfirmado;
    telefonePerfilPendente = null;
    telefonePerfilSalvando = false;
    fecharSheet();
    render();
    toast('Celular confirmado com sucesso.');
  } catch (error) {
    telefonePerfilSalvando = false;
    renderAtualizarTelefone();
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  }
}

function instalarPWA() {
  toast('Use a opção “Adicionar à tela inicial” do navegador.');
}

function linhaInfo(titulo, detalhe) {
  return `
    <div class="row">
      <div class="row-main">
        <p class="row-title">${escapeHtml(titulo)}</p>
        <p class="row-sub">${escapeHtml(detalhe)}</p>
      </div>
    </div>
  `;
}

function renderBusca(placeholder) {
  return `
    <div class="field">
      <input value="${escapeAttr(state.busca)}" placeholder="${placeholder}" oninput="state.busca = this.value" onkeydown="if(event.key==='Enter') aplicarBusca()" />
    </div>
  `;
}

function renderBarraBusca(placeholder, filtro = 'Ordem Alfabética', acoesSempreVisiveis = false) {
  const temBusca = Boolean(String(state.busca || '').trim());
  const filtroAlfabetico = normalizar(filtro).includes('ordem alfabetica');
  const rotuloFiltro = filtroAlfabetico ? `Ordem ${ordemAlfabetica === 'asc' ? 'A/Z' : 'Z/A'}` : filtro;
  return `<article class="tridium-search-card${acoesSempreVisiveis ? ' search-compact-always' : ''}"><div class="search-input-wrap">${svgIcon('search')}<input value="${escapeAttr(state.busca)}" placeholder="${escapeAttr(placeholder)}" oninput="atualizarBusca(this.value)" onkeydown="if(event.key==='Enter') aplicarBusca()"><button type="button" class="search-clear${temBusca ? '' : ' is-hidden'}" onclick="limparBusca()" aria-label="Limpar pesquisa">×</button></div><div class="search-actions${acoesSempreVisiveis ? ' always-visible' : temBusca ? '' : ' is-hidden'}"><button type="button" class="search-filter" ${filtroAlfabetico ? 'onclick="alternarOrdemAlfabetica()"' : ''}>${svgIcon('filter')}${escapeHtml(rotuloFiltro)}${filtroAlfabetico ? svgIcon('chevron-down') : ''}</button><button class="primary search-submit" onclick="aplicarBusca()">${svgIcon('search')} Buscar</button></div></article>`;
}

function alternarOrdemAlfabetica() {
  ordemAlfabetica = ordemAlfabetica === 'asc' ? 'desc' : 'asc';
  render();
}

function atualizarBusca(valor) {
  state.busca = valor;
  const temBusca = Boolean(String(valor || '').trim());
  app.querySelectorAll('.search-clear, .divulgacao-search-toolbar .client-search-clear').forEach((botao) => botao.classList.toggle('is-hidden', !temBusca));
  app.querySelectorAll('.search-actions:not(.always-visible)').forEach((acoes) => acoes.classList.toggle('is-hidden', !temBusca));
  app.querySelector('.clientes-page, .produtos-page, .pedidos-page, .pagamentos-page, .publicacoes-page, .divulgacao-page')?.classList.toggle('is-searching', temBusca);
  if (!temBusca && buscaAplicada) {
    buscaAplicada = '';
    render();
  }
}

function limparBusca() {
  state.busca = '';
  buscaAplicada = '';
  if (state.aba === 'vendas') limitePedidos = 10;
  if (state.aba === 'vender') limiteClientesPagamentos = 10;
  render();
}

function renderBarraBuscaPagamentos() {
  const temBusca = Boolean(String(state.busca || '').trim());
  return `<div class="payment-search-toolbar"><div class="client-search-input-wrap">${svgIcon('search')}<input value="${escapeAttr(state.busca)}" placeholder="Pesquisar clientes" oninput="atualizarBuscaPagamentos(this.value)" onkeydown="if(event.key==='Enter') aplicarBusca()"><button type="button" class="client-search-clear${temBusca ? '' : ' is-hidden'}" onclick="limparBuscaPagamentos()" aria-label="Limpar pesquisa">×</button></div><button type="button" class="primary payment-search-submit" onclick="aplicarBusca()">Buscar</button></div>`;
}

function renderBarraBuscaPedidos() {
  const temBusca = Boolean(String(state.busca || '').trim());
  return `<div class="payment-search-toolbar order-search-toolbar"><div class="client-search-input-wrap">${svgIcon('search')}<input value="${escapeAttr(state.busca)}" placeholder="Pesquisar pedidos" oninput="atualizarBuscaPedidos(this.value)" onkeydown="if(event.key==='Enter') aplicarBusca()"><button type="button" class="client-search-clear${temBusca ? '' : ' is-hidden'}" onclick="limparBuscaPedidos()" aria-label="Limpar pesquisa">×</button></div><button type="button" class="primary payment-search-submit" onclick="aplicarBusca()">Buscar</button></div>`;
}

function atualizarBuscaPedidos(valor) {
  state.busca = valor;
  const temBusca = Boolean(String(valor || '').trim());
  app.querySelector('.pedidos-page .client-search-clear')?.classList.toggle('is-hidden', !temBusca);
  if (!temBusca && buscaAplicada) {
    buscaAplicada = '';
    limitePedidos = 10;
    render();
    requestAnimationFrame(() => app.querySelector('.pedidos-page .client-search-input-wrap input')?.focus());
  }
}

function limparBuscaPedidos() {
  state.busca = '';
  buscaAplicada = '';
  limitePedidos = 10;
  render();
  requestAnimationFrame(() => app.querySelector('.pedidos-page .client-search-input-wrap input')?.focus());
}

function atualizarBuscaPagamentos(valor) {
  state.busca = valor;
  const temBusca = Boolean(String(valor || '').trim());
  app.querySelector('.pagamentos-page .client-search-clear')?.classList.toggle('is-hidden', !temBusca);
  if (!temBusca && buscaAplicada) {
    buscaAplicada = '';
    limiteClientesPagamentos = 10;
    render();
    requestAnimationFrame(() => app.querySelector('.pagamentos-page .client-search-input-wrap input')?.focus());
  }
}

function limparBuscaPagamentos() {
  state.busca = '';
  buscaAplicada = '';
  limiteClientesPagamentos = 10;
  render();
  requestAnimationFrame(() => app.querySelector('.pagamentos-page .client-search-input-wrap input')?.focus());
}

function opcoesDdi(selected = '55') {
  return PAISES_DDI.map(([nome, ddi, flag]) => `<option value="${ddi}" ${ddi === selected ? 'selected' : ''}>${flag} +${ddi}</option>`).join('');
}

function separarTelefone(telefone = '') {
  const valorTelefone = String(telefone || '').trim();
  const numeros = valorTelefone.replace(/\D/g, '');
  if (!valorTelefone.startsWith('+')) return { ddi: '55', numero: numeros };
  const pais = [...PAISES_DDI].sort((a, b) => b[1].length - a[1].length).find(([, ddi]) => numeros.startsWith(ddi));
  return pais ? { ddi: pais[1], numero: numeros.slice(pais[1].length) } : { ddi: '55', numero: numeros };
}

function campoTelefone(idCampo, label, telefone = '') {
  const dados = separarTelefone(telefone);
  const numero = dados.numero;
  const formatado = dados.ddi === '55' && numero ? `(${numero.slice(0, 2)}) ${numero.slice(2, 7)}${numero.length > 6 ? `-${numero.slice(7, 11)}` : ''}`.trim() : numero;
  return `<div class="field"><label>${label}</label><div class="phone-system-field"><select id="${idCampo}Ddi" data-phone-ddi data-phone-target="${idCampo}" aria-label="DDI">${opcoesDdi(dados.ddi)}</select><input id="${idCampo}" data-phone-field data-ddi-target="${idCampo}Ddi" type="tel" inputmode="tel" autocomplete="tel-national" value="${escapeAttr(formatado)}" placeholder="(11) 99999-9999" /></div></div>`;
}

function campoCepCliente(cep = '') {
  const numeros = String(cep || '').replace(/\D/g, '').slice(0, 8);
  const formatado = numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros;
  return `<div class="field"><label>CEP</label><div class="cep-system-field"><input id="cliCep" inputmode="numeric" autocomplete="postal-code" value="${escapeAttr(formatado)}" maxlength="9" placeholder="00000-000" oninput="this.value=this.value.replace(/\\D/g,'').replace(/(\\d{5})(\\d)/,'$1-$2')"><button type="button" class="secondary" onclick="buscarCepCliente()">${svgIcon('search')} Buscar</button><button type="button" class="danger client-address-clear-button" onclick="confirmarLimpezaEnderecoCliente()" aria-label="Apagar todos os campos de endereço">${svgIcon('x')} Apagar</button></div></div>`;
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

async function buscarCepCliente() {
  const cep = valor('cliCep').replace(/\D/g, '');
  if (cep.length !== 8) { toast('Informe um CEP com 8 dígitos.'); return; }
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const dados = await resposta.json();
    if (!resposta.ok || dados.erro) throw new Error('CEP não encontrado.');
    document.getElementById('cliEndereco').value = [dados.logradouro, dados.bairro].filter(Boolean).join(' - ');
    document.getElementById('cliCidade').value = dados.localidade || '';
    document.getElementById('cliEstado').value = dados.uf || '';
    document.getElementById('cliCep').value = `${cep.slice(0, 5)}-${cep.slice(5)}`;
    document.getElementById('cliNumero')?.focus();
  } catch (error) { toast('Não foi possível localizar esse CEP.'); }
}

function preencherEnderecoPorLocalizacao() {
  if (!navigator.geolocation) { toast('A localização não é suportada neste aparelho.'); return; }
  const botao = document.getElementById('cliBuscarLocalizacao');
  if (botao) { botao.disabled = true; botao.classList.add('is-loading'); botao.querySelector('span').textContent = 'Localizando…'; }
  const finalizar = () => {
    if (!botao) return;
    botao.disabled = false;
    botao.classList.remove('is-loading');
    botao.querySelector('span').textContent = 'Localização';
  };
  navigator.geolocation.getCurrentPosition(async (posicao) => {
    try {
      const { latitude, longitude } = posicao.coords;
      const resposta = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`, { headers: { Accept: 'application/json' } });
      const dados = await resposta.json();
      if (!resposta.ok || !dados?.address) throw new Error('Endereço não encontrado.');
      const endereco = dados.address;
      const logradouro = endereco.road || endereco.pedestrian || endereco.footway || endereco.cycleway || '';
      const bairro = endereco.suburb || endereco.neighbourhood || endereco.quarter || '';
      const textoEndereco = [logradouro, bairro].filter(Boolean).join(' - ') || String(dados.display_name || '').split(',').slice(0, 2).join(',').trim();
      if (!textoEndereco) throw new Error('Endereço não encontrado.');
      document.getElementById('cliEndereco').value = textoEndereco;
      if (endereco.house_number && !valor('cliNumero').trim()) document.getElementById('cliNumero').value = endereco.house_number;
      if (endereco.city || endereco.town || endereco.village || endereco.municipality) document.getElementById('cliCidade').value = endereco.city || endereco.town || endereco.village || endereco.municipality;
      if (endereco.state) document.getElementById('cliEstado').value = String(endereco.state_code || endereco.state || '').replace(/^BR-/, '').slice(0, 2).toUpperCase();
      if (endereco.postcode) document.getElementById('cliCep').value = String(endereco.postcode).replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 9);
      toast('Endereço preenchido. Revise antes de salvar.');
      document.getElementById('cliEndereco')?.focus();
    } catch (error) { toast('Não foi possível localizar o endereço. Preencha manualmente.'); }
    finally { finalizar(); }
  }, (erro) => {
    finalizar();
    toast(erro.code === 1 ? 'Permita a localização para preencher o endereço.' : 'Não foi possível obter sua localização.');
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}

function confirmarLimpezaEnderecoCliente() {
  const campos = ['cliCep', 'cliEndereco', 'cliNumero', 'cliComplemento', 'cliCidade', 'cliEstado'];
  if (!campos.some((campoId) => valor(campoId).trim())) {
    toast('Não há endereço para apagar.');
    return;
  }
  document.getElementById('clientAddressClearWarning')?.remove();
  const sheetAtual = document.querySelector('#sheetBackdrop .sheet');
  if (!sheetAtual) return;
  const aviso = document.createElement('div');
  aviso.id = 'clientAddressClearWarning';
  aviso.className = 'client-incomplete-warning client-address-clear-warning';
  aviso.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="clientAddressClearTitle" aria-describedby="clientAddressClearMessage"><span aria-hidden="true">${svgIcon('x')}</span><h3 id="clientAddressClearTitle">Apagar endereço?</h3><p id="clientAddressClearMessage">CEP, endereço, número, complemento, cidade e UF serão limpos. Você poderá inserir um novo endereço antes de salvar.</p><div><button type="button" class="ghost" onclick="fecharConfirmacaoLimpezaEnderecoCliente()">Voltar</button><button id="clientAddressClearConfirm" type="button" class="danger" onclick="limparEnderecoCliente()">Apagar endereço</button></div></section>`;
  sheetAtual.appendChild(aviso);
  requestAnimationFrame(() => document.getElementById('clientAddressClearConfirm')?.focus());
}

function fecharConfirmacaoLimpezaEnderecoCliente() {
  document.getElementById('clientAddressClearWarning')?.remove();
  document.getElementById('cliCep')?.focus();
}

function limparEnderecoCliente() {
  ['cliCep', 'cliEndereco', 'cliNumero', 'cliComplemento', 'cliCidade', 'cliEstado'].forEach((campoId) => {
    const campo = document.getElementById(campoId);
    if (campo) campo.value = '';
  });
  document.getElementById('clientAddressClearWarning')?.remove();
  document.getElementById('cliCep')?.focus();
  toast('Endereço apagado.');
}

async function buscarEnderecoPorGeolocalizacao(posicao) {
  const { latitude, longitude } = posicao.coords;
  const resposta = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`, { headers: { Accept: 'application/json' } });
  const dados = await resposta.json();
  if (!resposta.ok || !dados?.address) throw new Error('Endereço não encontrado.');
  const endereco = dados.address;
  const logradouro = endereco.road || endereco.pedestrian || endereco.footway || endereco.cycleway || '';
  const bairro = endereco.suburb || endereco.neighbourhood || endereco.quarter || '';
  const textoEndereco = [logradouro, bairro].filter(Boolean).join(' - ') || String(dados.display_name || '').split(',').slice(0, 2).join(',').trim();
  if (!textoEndereco) throw new Error('Endereço não encontrado.');
  return {
    endereco: textoEndereco,
    numero: endereco.house_number || '',
    cidade: endereco.city || endereco.town || endereco.village || endereco.municipality || '',
    estado: endereco.state ? String(endereco.state_code || endereco.state || '').replace(/^BR-/, '').slice(0, 2).toUpperCase() : '',
    cep: endereco.postcode ? String(endereco.postcode).replace(/\D/g, '').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 9) : '',
  };
}

function preencherEnderecoClientePorLocalizacao(clienteId, botao) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  if (!navigator.geolocation) { toast('A localização não é suportada neste aparelho.'); return; }
  const rotulo = botao?.querySelector('span');
  if (botao) { botao.disabled = true; botao.classList.add('is-loading'); }
  if (rotulo) rotulo.textContent = 'Localizando…';
  const finalizar = () => {
    if (botao) { botao.disabled = false; botao.classList.remove('is-loading'); }
    if (rotulo) rotulo.textContent = 'Localização';
  };
  navigator.geolocation.getCurrentPosition(async (posicao) => {
    try {
      const endereco = await buscarEnderecoPorGeolocalizacao(posicao);
      const dados = {
        ...cliente,
        endereco: endereco.endereco,
        numero: cliente.numero || endereco.numero,
        cidade: cliente.cidade || endereco.cidade,
        estado: cliente.estado || endereco.estado,
        cep: cliente.cep || endereco.cep,
      };
      iniciarMutacaoDadosVendas();
      try {
        const salvo = backendAtivo
          ? await executarMutacaoGarantidaVendas('cliente_salvar', dados.id, dados, () => window.VendasDb.saveClient(dados))
          : { ...dados, atualizado_em: new Date().toISOString() };
        state.clientes = state.clientes.map((item) => item.id === clienteId ? salvo : item);
        await confirmarMutacaoDadosVendas();
        render();
        toast('Endereço inserido pela localização.');
      } finally {
        finalizarMutacaoDadosVendas();
      }
    } catch (erro) {
      toast('Não foi possível localizar o endereço.');
    } finally {
      finalizar();
    }
  }, (erro) => {
    finalizar();
    toast(erro.code === 1 ? 'Permita a localização para inserir o endereço.' : 'Não foi possível obter sua localização.');
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}

function aplicarBusca() {
  buscaAplicada = state.busca;
  if (state.aba === 'informacoes') relatorioClienteUI.selecaoLimpa = false;
  if (state.aba === 'clientes') memorizarPesquisaClientes();
  if (state.aba === 'vendas') limitePedidos = 10;
  if (state.aba === 'vender') limiteClientesPagamentos = 10;
  render();
}

function renderProdutos() {
  const totalDiferencas = produtosComPrecoDiferente().length;
  const totalPacotes = state.pacotesProdutos.length;
  const rotuloPacotes = `${totalPacotes} ${totalPacotes === 1 ? 'pacote' : 'pacotes'}`;
  const produtos = produtosFiltrados();
  const temBusca = Boolean(String(state.busca || '').trim());
  const botaoAtualizar = `<span class="product-refresh-status${produtosAtualizando ? ' is-loading' : ''}"${produtosAtualizando ? ' role="status" aria-live="polite"' : ''}><span class="product-refresh-label">Atualizando</span><button id="produtosAtualizar" type="button" class="product-refresh-button" onclick="atualizarProdutos()" aria-label="Atualizar produtos" title="${produtosAtualizando ? 'Atualizando produtos' : 'Atualizar produtos'}" aria-busy="${produtosAtualizando}" ${produtosAtualizando ? 'disabled' : ''}>${svgIconEstavel('rotate-ccw', produtosAtualizando ? 'is-spinning' : '')}</button></span>`;
  return `
    <section class="module-page produtos-page${temBusca ? ' is-searching' : ''}">
      <div class="module-sticky-head"><div class="module-title"><div><h2>Produtos</h2><p>Catálogo, custos e preços de venda.</p></div><div class="product-title-actions">${botaoAtualizar}<button class="primary product-new-button" onclick="this.blur();abrirProduto()">＋ Novo produto</button></div></div>${renderBarraBusca('Pesquisar produtos', 'Ordem alfabética')}
        <div class="module-stats product-package-stats${totalPacotes ? ' has-packages' : ''}${totalDiferencas ? ' has-price-differences' : ''}">
          <span><b>${state.produtos.length}</b> ${totalPacotes ? (state.produtos.length === 1 ? 'produto' : 'produtos') : (state.produtos.length === 1 ? 'produto cadastrado' : 'produtos cadastrados')}</span>
          ${totalDiferencas ? `<button type="button" class="product-price-diff" aria-haspopup="dialog" onclick="abrirDiferencasPrecos()">${totalDiferencas} ${totalDiferencas === 1 ? 'preço diferente' : 'preços diferentes'} ${svgIcon('chevron-right')}</button>` : ''}
          ${totalPacotes ? `<button type="button" class="package-manage-link" aria-haspopup="dialog" aria-label="Gerenciar pacotes, ${rotuloPacotes}" onclick="abrirGerenciarPacotes()">${svgIcon('package')} ${rotuloPacotes}</button>` : ''}
        </div>
      </div>
      <section class="product-grid module-product-grid">
      ${produtos.length ? produtos.map(renderProduto).join('') : empty('Nenhum produto cadastrado.')}
    </section>
    </section>
  `;
}

function produtosComPrecoDiferente() {
  // A publicação do catálogo grava o preço de divulgação em revenda, separado do custo.
  return state.produtos.filter((produto) => {
    const referencia = Number(produto.metadados?.precos_empresa?.revenda);
    if (produto.ativo === false || !Number.isFinite(referencia) || referencia <= 0) return false;
    if (produto.preco == null || String(produto.preco).trim() === '') return false;
    const preco = Number(produto.preco);
    return Number.isFinite(preco) && Math.round(preco * 100) !== Math.round(referencia * 100);
  });
}

function abrirDiferencasPrecos() {
  const produtos = produtosComPrecoDiferente().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  if (!produtos.length) return;
  sheet(`<div class="sheet-header"><div><h2>Preços diferentes</h2><p class="muted small">Preços de venda comparados com o Conteúdo AvantaVendas</p></div>
    <button type="button" class="close" aria-label="Fechar" onclick="fecharSheet()">×</button></div>
    <div class="price-comp-selection"><label><input type="checkbox" data-todos-precos> Selecionar todos</label><output aria-live="polite"></output></div>
    <div class="price-comparison-list">${produtos.map((produto, indice) => `<article>
      <label class="price-comp-row"><input type="checkbox" data-indice-preco="${indice}" aria-label="Selecionar ${escapeAttr(produto.nome)}">
      <span class="price-comp-product"><strong>${escapeHtml(produto.nome)}</strong>${produto.sku ? `<small class="muted">SKU ${escapeHtml(produto.sku)}</small>` : ''}
      <span class="price-comp-values"><span>Meu perfil <b>${moeda(produto.preco)}</b></span>
      <span>AvantaVendas <b>${moeda(produto.metadados.precos_empresa.revenda)}</b></span></span></span></label>
    </article>`).join('')}</div>
    <footer class="client-transaction-footer order-new-footer price-comp-footer"><button type="button" class="ghost" onclick="fecharSheet()">Cancelar</button>
    <button type="button" class="primary transaction-confirm-button" data-atualizar-precos disabled>Atualizar selecionados</button></footer>`, 'sheet-backdrop-centered price-comparison-backdrop');

  const janela = document.getElementById('sheetBackdrop');
  const painel = janela.querySelector('.sheet');
  painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-modal', 'true');
  painel.setAttribute('aria-label', 'Preços diferentes');
  const todos = janela.querySelector('[data-todos-precos]');
  const itens = Array.from(janela.querySelectorAll('[data-indice-preco]'));
  const atualizar = janela.querySelector('[data-atualizar-precos]');
  const atualizarSelecao = () => {
    const quantidade = itens.filter(item => item.checked).length;
    todos.checked = quantidade === itens.length;
    todos.indeterminate = quantidade > 0 && !todos.checked;
    atualizar.disabled = quantidade === 0;
    janela.querySelector('output').textContent = `${quantidade} ${quantidade === 1 ? 'selecionado' : 'selecionados'}`;
  };
  janela.addEventListener('change', evento => {
    if (evento.target === todos) itens.forEach(item => { item.checked = todos.checked; });
    atualizarSelecao();
  });
  atualizar.addEventListener('click', () => aplicarPrecosConteudo(
    janela, itens.filter(item => item.checked).map(item => produtos[Number(item.dataset.indicePreco)]),
  ));
  janela.addEventListener('keydown', evento => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      if (janela.getAttribute('aria-busy') !== 'true') fecharSheet();
    }
    if (evento.key !== 'Tab') return;
    const controles = Array.from(janela.querySelectorAll('button:not(:disabled), input:not(:disabled)'));
    const limite = evento.shiftKey ? controles.at(0) : controles.at(-1);
    if (!limite || limite === document.activeElement) {
      evento.preventDefault();
      (evento.shiftKey ? controles.at(-1) : controles.at(0))?.focus();
    }
  });
  atualizarSelecao();
  todos.focus({ preventScroll: true });
}

async function aplicarPrecosConteudo(janela, selecionados) {
  if (!selecionados.length || janela.getAttribute('aria-busy') === 'true') return;
  if (backendAtivo && estaSemRedeVendas()) {
    toast('Conecte-se à internet para atualizar os preços.', { tipo: 'erro' });
    return;
  }
  const conta = contaVendasDoContextoAtual();
  const revisao = revisaoContaVendasAtiva;
  const divergencias = new Map(produtosComPrecoDiferente().map(produto => [produto.id, produto]));
  janela.setAttribute('aria-busy', 'true');
  janela.classList.add('sheet-backdrop-static');
  janela.querySelectorAll('button, input').forEach(controle => { controle.disabled = true; });
  janela.querySelector('[data-atualizar-precos]').textContent = 'Atualizando…';
  let salvos = 0;
  iniciarMutacaoDadosVendas();
  try {
    for (const anterior of selecionados) {
      if (!contextoContaVendasPermaneceAtual(revisao, conta)) break;
      const atual = divergencias.get(anterior.id);
      const referencia = anterior.metadados.precos_empresa.revenda;
      if (!atual || atual.preco !== anterior.preco || atual.metadados.precos_empresa.revenda !== referencia) continue;
      try {
        const preco = Number(referencia);
        const salvo = backendAtivo
          ? await window.VendasDb.atualizarPrecoDoConteudo(conta, anterior, referencia)
          : { preco };
        if (!salvo || !contextoContaVendasPermaneceAtual(revisao, conta)) continue;
        state.produtos = state.produtos.map(produto => produto.id === atual.id ? { ...produto, ...salvo } : produto);
        salvos++;
      } catch (erro) {
        console.error('Falha ao atualizar o preço do produto.', erro);
      }
    }
    if (!contextoContaVendasPermaneceAtual(revisao, conta)) return;
    if (salvos) await confirmarMutacaoDadosVendas();
  } finally {
    finalizarMutacaoDadosVendas();
    if (contextoContaVendasPermaneceAtual(revisao, conta)) {
      const janelaAberta = document.getElementById('sheetBackdrop') === janela;
      if (janelaAberta) fecharSheet();
      render();
      if (janelaAberta && produtosComPrecoDiferente().length) abrirDiferencasPrecos();
      const pendentes = selecionados.length - salvos;
      toast(pendentes
        ? `${salvos} de ${selecionados.length} preços atualizados. Revise as diferenças e tente novamente.`
        : salvos === 1 ? '1 preço atualizado.' : `${salvos} preços atualizados.`,
      pendentes ? { tipo: 'erro' } : undefined);
    }
  }
}

function renderProduto(p) {
  const preco = p.preco;
  const pacote = state.pacotesProdutos.find((item) => item.id === p.pacote_origem_id);
  return `
    <article class="product-card">
      <div class="product-image-wrap" onclick="abrirProduto('${p.id}')">
        ${p.imagem_url ? `<img class="product-image" src="${escapeAttr(p.imagem_url)}" alt="${escapeAttr(p.nome)}" />` : '<div class="product-placeholder">🛍️</div>'}
        <span class="product-badge">${escapeHtml(p.categoria || 'Geral')}</span>${pacote ? `<small class="product-package-badge">${escapeHtml(pacote.numero || pacote.nome)}</small>` : ''}
      </div>
      <div class="product-content">
        <h3>${escapeHtml(p.nome)}</h3>
        <p class="row-sub">${escapeHtml(p.marca || 'Tridium')} · ${escapeHtml(p.sku || 'sem SKU')}</p>
        <div class="product-price-line"><p class="product-price"><small>Venda</small>${moeda(preco)}</p><p class="product-cost"><small>Custo</small>${moeda(p.preco_custo || 0)}</p></div>
        <div class="product-actions">
          <button class="ghost" onclick="abrirProduto('${p.id}')">Ver / editar</button>
        </div>
      </div>
    </article>
  `;
}

function resumosFinanceirosListaClientes() {
  const resumos = new Map();
  const obterResumo = (clienteId) => {
    if (!resumos.has(clienteId)) {
      resumos.set(clienteId, {
        totalDebitos: 0,
        consignado: 0,
        abatimentos: 0,
        ultimaVenda: null,
        ultimaVendaTempo: 0,
      });
    }
    return resumos.get(clienteId);
  };
  (state.vendas || []).forEach((venda) => {
    if (!venda.cliente_id || venda.status === 'cancelada') return;
    const resumo = obterResumo(venda.cliente_id);
    if (pedidoEhConsignado(venda)) {
      if (pedidoConsignadoAtivo(venda)) resumo.consignado += Number(venda.total || 0);
      return;
    }
    if (pedidoGeraDebito(venda)) resumo.totalDebitos += Number(venda.total || 0);
    if (pedidoSomenteBonificado(venda)) return;
    const tempoVenda = Date.parse(venda.criado_em || '') || 0;
    if (!resumo.ultimaVenda || tempoVenda >= resumo.ultimaVendaTempo) {
      resumo.ultimaVenda = venda;
      resumo.ultimaVendaTempo = tempoVenda;
    }
  });
  const pagamentosUnicos = new Map();
  (state.pagamentos || []).forEach((pagamento) => {
    if (pagamento.cliente_id && pagamento.id) pagamentosUnicos.set(`${pagamento.cliente_id}:${pagamento.id}`, pagamento);
  });
  pagamentosUnicos.forEach((pagamento) => {
    const resumo = obterResumo(pagamento.cliente_id);
    resumo.abatimentos += Number(pagamento.valor || 0) + Number(pagamento.desconto || 0);
  });
  resumos.forEach((resumo) => {
    resumo.debito = Math.max(0, resumo.totalDebitos - resumo.abatimentos);
    resumo.credito = Math.max(0, resumo.abatimentos - resumo.totalDebitos);
  });
  return resumos;
}

function renderClientes() {
  const clientes = clientesFiltrados();
  const resumos = resumosFinanceirosListaClientes();
  const aniversariantesHoje = new Set(aniversariosHojeVendas().map((cliente) => cliente.id));
  return `
    <section class="module-page clientes-page">
      <div class="module-sticky-head"><div class="module-title"><div><h2>Clientes</h2></div><div class="client-title-actions"><button class="primary" onclick="this.blur();abrirCliente()">＋ Novo cliente</button></div></div>${renderBarraBuscaClientes()}</div>
      ${clientes.length ? `<section class="client-card-grid">${clientes.map((cliente) => renderCliente(cliente, resumos.get(cliente.id), aniversariantesHoje.has(cliente.id))).join('')}</section>` : `<article class="empty-module"><h3>Nenhum cliente cadastrado</h3><p>Cadastre o primeiro cliente para iniciar suas vendas.</p></article>`}
    </section>
  `;
}

function memorizarPesquisaClientes() {
  buscaClientesMemorizada = state.busca || '';
  buscaClientesAplicadaMemorizada = buscaAplicada || '';
}

function contextoPesquisaClientesParaLancamento() {
  if (state.aba !== 'clientes') return null;
  memorizarPesquisaClientes();
  return {
    busca: buscaClientesMemorizada,
    buscaAplicada: buscaClientesAplicadaMemorizada,
  };
}

function restaurarPesquisaClientesDoLancamento(contexto) {
  if (!contexto) return;
  state.busca = contexto.busca || '';
  buscaAplicada = contexto.buscaAplicada || '';
  memorizarPesquisaClientes();
}

function restaurarPesquisaClientes() {
  state.busca = buscaClientesMemorizada;
  buscaAplicada = buscaClientesAplicadaMemorizada;
}

function renderBarraBuscaClientes(paraDivulgacao = false) {
  const temBusca = Boolean(String(state.busca || '').trim());
  const rotuloOrdem = `Ordem ${ordemAlfabetica === 'asc' ? 'A/Z' : 'Z/A'}`;
  return `<div class="client-search-toolbar is-open${paraDivulgacao ? ' divulgacao-search-toolbar' : ''}"><div class="client-search-input-wrap">${svgIcon('search')}<input value="${escapeAttr(state.busca)}" placeholder="${paraDivulgacao ? 'Pesquisar materiais' : 'Pesquisar clientes'}" ${paraDivulgacao ? 'aria-label="Pesquisar pastas ou materiais" oninput="atualizarBusca(this.value)"' : 'onclick="prepararNovaBuscaClientes(this)" oninput="atualizarBuscaClientes(this.value)"'} onkeydown="if(event.key==='Enter') aplicarBusca()"><button type="button" class="client-search-clear${temBusca ? '' : ' is-hidden'}" onclick="${paraDivulgacao ? 'limparBusca()' : 'limparBuscaClientes()'}" aria-label="Limpar pesquisa">×</button></div><button type="button" class="client-order-button" onclick="alternarOrdemAlfabetica()">${svgIcon('filter')}${rotuloOrdem}${svgIcon('chevron-down')}</button><button type="button" class="primary client-search-submit" onclick="aplicarBusca()">Buscar</button></div>`;
}

function atualizarBuscaClientes(valor) {
  state.busca = valor;
  memorizarPesquisaClientes();
  const temBusca = Boolean(String(valor || '').trim());
  app.querySelector('.client-search-clear')?.classList.toggle('is-hidden', !temBusca);
  if (!temBusca && buscaAplicada) {
    buscaAplicada = '';
    render();
    requestAnimationFrame(() => app.querySelector('.clientes-page .client-search-input-wrap input')?.focus());
  }
}

function prepararNovaBuscaClientes(campo) {
  if (state.aba !== 'clientes' || (!state.busca && !buscaAplicada)) return;
  state.busca = '';
  buscaAplicada = '';
  memorizarPesquisaClientes();
  campo.value = '';
  app.querySelector('.clientes-page .client-search-clear')?.classList.add('is-hidden');
}

function limparBuscaClientes() {
  state.busca = '';
  buscaAplicada = '';
  memorizarPesquisaClientes();
  render();
  requestAnimationFrame(() => app.querySelector('.clientes-page .client-search-input-wrap input')?.focus());
}

function pedidoGeraDebito(venda) {
  const forma = normalizar(venda.forma_pagamento);
  return !pedidoEhConsignado(venda) && (forma === '' || forma === 'venda' || forma.includes('a prazo'));
}

function pagamentosDoCliente(clienteId) {
  const unicos = new Map();
  (state.pagamentos || []).forEach((pagamento) => {
    if (pagamento.cliente_id === clienteId && pagamento.id) unicos.set(pagamento.id, pagamento);
  });
  return [...unicos.values()]
    .sort((a, b) => String(b.data_pagamento || b.criado_em || '').localeCompare(String(a.data_pagamento || a.criado_em || '')));
}

function saldoFinanceiroCliente(clienteId, pedidoIgnoradoId = '') {
  const pedidos = pedidosDoCliente(clienteId).filter((venda) => venda.status !== 'cancelada' && venda.id !== pedidoIgnoradoId);
  const totalDebitos = pedidos.filter(pedidoGeraDebito).reduce((soma, venda) => soma + Number(venda.total || 0), 0);
  const consignado = pedidos.filter(pedidoConsignadoAtivo).reduce((soma, venda) => soma + Number(venda.total || 0), 0);
  const abatimentos = pagamentosDoCliente(clienteId).reduce((soma, pagamento) => soma + Number(pagamento.valor || 0) + Number(pagamento.desconto || 0), 0);
  return {
    totalDebitos,
    consignado,
    abatimentos,
    debito: Math.max(0, totalDebitos - abatimentos),
    credito: Math.max(0, abatimentos - totalDebitos),
  };
}

function enderecoPrincipalCliente(cliente) {
  const endereco = cliente?.endereco;
  if (endereco && typeof endereco === 'object') {
    return String(endereco.endereco || endereco.logradouro || '').trim();
  }
  return String(endereco || cliente?.logradouro || '').trim();
}

function enderecoResumidoCliente(cliente, enderecoPrincipal) {
  const partes = String(enderecoPrincipal || '').split(/\s+-\s+/).map((parte) => parte.trim()).filter(Boolean);
  const rua = partes.shift() || '';
  const bairro = String(cliente?.bairro || partes.join(' - ') || '').trim();
  const ruaComNumero = [rua, cliente?.numero].filter(Boolean).join(', ');
  return [ruaComNumero, bairro].filter(Boolean).join(' - ');
}

function renderCliente(c, resumoFinanceiro = null, aniversarianteHoje = false) {
  const resumo = resumoFinanceiro || {};
  const ultimaVenda = resumo.ultimaVenda || null;
  const debito = Number(resumo.debito || 0);
  const consignado = Number(resumo.consignado || 0);
  const credito = Number(resumo.credito || 0);
  const iniciais = String(c.nome || 'C').split(/\s+/).slice(0, 2).map((parte) => parte[0] || '').join('').toUpperCase();
  const enderecoPrincipal = enderecoPrincipalCliente(c);
  const temEndereco = Boolean(enderecoPrincipal);
  const local = enderecoResumidoCliente(c, enderecoPrincipal);
  const temTelefone = Boolean(String(c.telefone || '').replace(/\D/g, ''));
  const estadoContato = temTelefone ? '' : 'disabled title="Telefone não informado"';
  return `
    <article class="client-card ${c.ativo === false ? 'inactive' : ''} ${aniversarianteHoje ? 'client-birthday-today' : ''}" data-cliente-id="${escapeAttr(c.id)}">
      <header class="client-card-header">
        <div class="client-avatar">${escapeHtml(iniciais)}</div>
        <div class="client-identity"><h3>${escapeHtml(c.nome)}</h3></div>
        ${c.ativo === false ? '<span class="client-inactive">Inativo</span>' : ''}
        <button class="client-more" aria-label="Opções do cliente" onclick="abrirMenuCliente('${c.id}')">⋮</button>
      </header>
      <div class="client-contact-list">
        <div class="client-contact-actions">
          <button type="button" ${estadoContato} onclick="ligarCliente('${c.id}')" aria-label="Ligar para ${escapeAttr(c.nome)}">${svgIcon('phone')} Ligar</button>
          <button type="button" ${estadoContato} onclick="abrirWhatsappCliente('${c.id}')" aria-label="Chamar ${escapeAttr(c.nome)} no WhatsApp">${iconeAcaoCliente('whatsapp')} WhatsApp</button>
        </div>
        ${temEndereco
          ? `<button type="button" class="client-address-link" onclick="abrirMapasCliente('${c.id}')" aria-label="Abrir endereço de ${escapeAttr(c.nome)} no Waze ou mapas">${svgIcon('map-pin')}<span>${escapeHtml(local)}</span><span class="client-address-arrow" aria-hidden="true">›</span></button>`
          : `<div class="client-address-link client-address-empty">${svgIcon('map-pin')}<span>Adicione o endereço.</span><button type="button" class="secondary client-address-insert" onclick="preencherEnderecoClientePorLocalizacao('${c.id}', this)" aria-label="Usar minha localização para preencher o endereço de ${escapeAttr(c.nome)}">${svgIcon('map-pin')}<span>Localização</span></button></div>`}
      </div>
      <div class="client-values">
        <div class="client-debt-highlight"><span>Débito Atual</span><b class="${debito > 0 ? 'negative' : 'positive'}">${moeda(debito)}</b></div>
        <div class="consigned"><span>Consignado</span><b>${moeda(consignado)}</b></div>
        <div class="credit"><span>Crédito</span><b>${moeda(credito)}</b></div>
        <div><span>Última Compra</span><strong><b>${moeda(ultimaVenda?.total || 0)}</b><small>${ultimaVenda ? dataBR(ultimaVenda.criado_em) : 'Sem compras'}</small></strong></div>
      </div>
      <div class="client-actions">
        <button class="client-details" onclick="abrirDetalhesCliente('${c.id}')">Ver Detalhes</button>
        <div><button class="client-payment" onclick="abrirPagamentoCliente('${c.id}')">${svgIcon('dollar')} Pagamento</button><button class="client-order" onclick="abrirNovoPedidoCliente('${c.id}')">${svgIcon('shopping-bag')} Pedido</button></div>
      </div>
    </article>
  `;
}

function produtosDisponiveisPedido() {
  return state.produtos
    .filter((produto) => produto.ativo !== false)
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' }));
}

function produtosFiltradosPedido(termo = '') {
  const palavras = normalizar(termo).trim().split(/\s+/).filter(Boolean);
  const produtos = produtosDisponiveisPedido();
  if (!palavras.length) return produtos;
  return produtos.filter((produto) => {
    const textoProduto = normalizar([
      produto.nome,
      produto.sku,
      produto.marca,
      produto.categoria,
    ].filter(Boolean).join(' '));
    return palavras.every((palavra) => textoProduto.includes(palavra));
  });
}

function clientesDisponiveisPedido() {
  return state.clientes
    .filter((cliente) => cliente.ativo !== false)
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' }));
}

function clientesFiltradosLancamento(termo = '') {
  const palavras = normalizar(termo).trim().split(/\s+/).filter(Boolean);
  const clientes = clientesDisponiveisPedido();
  if (!palavras.length) return clientes;
  return clientes.filter((cliente) => {
    if (telefoneCorrespondeBusca(cliente.telefone, termo)) return true;
    const textoCliente = normalizar([
      cliente.nome,
      cliente.telefone,
      String(cliente.telefone || '').replace(/\D/g, ''),
      cliente.email,
      cliente.cidade,
    ].filter(Boolean).join(' '));
    return palavras.every((palavra) => textoCliente.includes(palavra));
  });
}

function campoBuscaClienteLancamento(tipo, clienteId, busca = '') {
  const prefixo = tipo === 'pagamento' ? 'pagamentoCliente' : 'pedidoCliente';
  const cliente = state.clientes.find((item) => item.id === clienteId);
  const valorBusca = cliente?.nome || busca || '';
  return `<div class="transaction-field transaction-client-select transaction-client-search-field"><span>Cliente</span><div class="transaction-client-combobox"><input id="${prefixo}Busca" type="text" value="${escapeAttr(valorBusca)}" placeholder="Digite o nome do cliente" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Buscar cliente" aria-autocomplete="list" aria-controls="${prefixo}Opcoes" aria-expanded="false" onfocus="abrirBuscaClienteLancamento('${tipo}')" oninput="filtrarClientesLancamento('${tipo}',this.value)" onkeydown="if(event.key==='Escape'){fecharBuscaClienteLancamento('${tipo}');this.blur();}"><div id="${prefixo}Opcoes" class="transaction-client-options" role="listbox" hidden></div></div></div>`;
}

function totaisPedidoClienteRascunho() {
  const subtotal = (pedidoClienteRascunho?.itens || []).reduce((soma, item) => soma + (item.bonificado ? 0 : Number(item.quantidade || 0) * Number(item.preco || 0)), 0);
  const percentual = Math.max(0, Math.min(100, Number(pedidoClienteRascunho?.descontoPercentual || 0)));
  const descontoCalculado = pedidoClienteRascunho?.descontoTipo === 'percentual' ? subtotal * percentual / 100 : Number(pedidoClienteRascunho?.desconto || 0);
  const desconto = Math.min(subtotal, Math.max(0, Math.round(descontoCalculado * 100) / 100));
  return { subtotal, desconto, total: Math.max(0, subtotal - desconto) };
}

function abrirNovoPedidoGeral() {
  if (!clientesDisponiveisPedido().length) { fecharSheet(); toast('Cadastre um cliente antes de criar o pedido.'); return; }
  abrirNovoPedidoCliente('', true);
}

function abrirNovoPedidoCliente(clienteId, permitirSelecao = false, dadosVoz = null) {
  const cliente = state.clientes.find((item) => item.id === clienteId) || (permitirSelecao ? clientesDisponiveisPedido()[0] : null);
  if (!cliente) return;
  const dataInicial = isoData(new Date());
  pedidoClienteRascunho = {
    idPersistencia: uuidPersistenciaVendas(),
    clienteId: permitirSelecao ? '' : clienteId,
    clienteBusca: '',
    permitirSelecaoCliente: Boolean(permitirSelecao),
    tipo: dadosVoz?.tipo || 'venda',
    data: dataInicial,
    dataInicial,
    produtoId: '',
    produtoBusca: '',
    quantidade: 1,
    preco: 0,
    bonificado: false,
    desconto: Number(dadosVoz?.desconto || 0),
    descontoTipo: dadosVoz?.descontoPercentual == null ? 'valor' : 'percentual',
    descontoPercentual: Number(dadosVoz?.descontoPercentual || 0),
    pesquisaClientesRetorno: contextoPesquisaClientesParaLancamento(),
    itens: dadosVoz?.itens || [],
  };
  mostrarCardPedidoCliente();
}

function textoFinalizarPedidoCliente(rascunho) {
  if (rascunho.editandoId) return 'Salvar pedido';
  return rascunho.tipo === 'consignado' ? 'Finalizar consignado' : 'Finalizar pedido';
}

function novoPedidoTemPreenchimento(rascunho) {
  return Boolean(rascunho.itens.length || rascunho.produtoId || rascunho.produtoBusca?.trim()
    || rascunho.preco || rascunho.bonificado || rascunho.quantidade !== 1
    || rascunho.desconto || rascunho.descontoPercentual || rascunho.descontoTipo !== 'valor'
    || (rascunho.permitirSelecaoCliente && (rascunho.clienteId || rascunho.clienteBusca?.trim()))
    || rascunho.tipo !== 'venda' || rascunho.data !== rascunho.dataInicial);
}

function solicitarSaidaNovoPedidoCliente(botaoOrigem) {
  const rascunho = pedidoClienteRascunho;
  const origem = document.getElementById('sheetBackdrop');
  if (!rascunho || rascunho.editandoId || pedidoClienteSalvando || !origem?.classList.contains('order-new-backdrop')) return;
  const mesmoFormulario = () => pedidoClienteRascunho === rascunho && origem === document.getElementById('sheetBackdrop');
  const descartar = () => {
    if (!mesmoFormulario() || pedidoClienteSalvando) return;
    pedidoClienteRascunho = null;
    fecharSheet();
  };
  if (!novoPedidoTemPreenchimento(rascunho)) { descartar(); return; }
  const podeFinalizar = rascunho.itens.length > 0
    && state.clientes.some((cliente) => cliente.id === rascunho.clienteId)
    && /^\d{4}-\d{2}-\d{2}$/.test(valor('pedidoClienteData') || rascunho.data)
    && !rascunho.produtoId && !rascunho.produtoBusca?.trim();
  abrirAvisoSobreSheetVendas('Sair sem finalizar?', 'Se sair sem salvar, você perderá o que preencheu.', '', {
    focoRetorno: botaoOrigem,
    saidaPedido: {
      consignado: rascunho.tipo === 'consignado',
      descartar,
      textoFinalizar: textoFinalizarPedidoCliente(rascunho),
      finalizar: podeFinalizar ? () => { if (mesmoFormulario()) void finalizarPedidoCliente(); } : null,
    },
  });
}

function mostrarCardPedidoCliente() {
  const rascunho = pedidoClienteRascunho;
  const cliente = state.clientes.find((item) => item.id === rascunho?.clienteId);
  if (!rascunho || (!cliente && !rascunho.permitirSelecaoCliente)) return;
  const produtos = produtosDisponiveisPedido();
  const totais = totaisPedidoClienteRascunho();
  const acaoFechar = rascunho.editandoId ? `cancelarEdicaoPedido('${rascunho.editandoId}')` : 'solicitarSaidaNovoPedidoCliente(this)';
  const produtoSelecionado = produtos.find((produto) => produto.id === rascunho.produtoId);
  const produtoBusca = produtoSelecionado?.nome || rascunho.produtoBusca || '';
  const itensHtml = rascunho.itens.length
    ? rascunho.itens.map((item, indice) => `<article id="pedidoItemRascunho${indice}" class="order-draft-item ${item.bonificado ? 'order-draft-bonus' : ''}"><div class="order-draft-copy"><b>${escapeHtml(item.produto_nome)}</b><small><span id="pedidoItemResumo${indice}">${item.quantidade} × ${moeda(item.preco)}</span> ${item.bonificado ? '<em>Bonificado</em>' : ''}</small></div><div class="order-draft-quantity"><button type="button" onclick="ajustarItemPedidoCliente(${indice},-1)" aria-label="Diminuir quantidade de ${escapeAttr(item.produto_nome)}">−</button><strong id="pedidoItemQuantidade${indice}">${item.quantidade}</strong><button type="button" onclick="ajustarItemPedidoCliente(${indice},1)" aria-label="Aumentar quantidade de ${escapeAttr(item.produto_nome)}">+</button></div><strong class="order-draft-total" id="pedidoItemTotal${indice}">${item.bonificado ? moeda(0) : moeda(item.quantidade * item.preco)}</strong><button type="button" class="order-draft-remove" onclick="removerItemPedidoCliente(${indice})" aria-label="Excluir ${escapeAttr(item.produto_nome)}">×</button></article>`).join('')
    : '<p class="transaction-empty">Nenhum item inserido.</p>';
  sheet(`
    <div class="sheet-header"><div><h2>${rascunho.editandoId ? 'Editar pedido' : 'Novo pedido'}</h2><p class="muted small">${rascunho.permitirSelecaoCliente ? 'Selecione o cliente' : escapeHtml(cliente.nome)}</p></div>${podeAtualizarPrecosConsignado(rascunho) ? `<button id="atualizarPrecosConsignadoBotao" type="button" class="consignment-price-refresh" onclick="atualizarPrecosConsignado()">${svgIconEstavel('rotate-ccw')}<span>Atualizar preços</span></button>` : ''}<button type="button" class="close" aria-label="Fechar pedido" ${rascunho.editandoId ? '' : 'data-saida-novo-pedido'} onclick="${acaoFechar}">×</button></div>
    <div class="order-transaction-layout">
      <div class="order-transaction-fixed">
        ${rascunho.permitirSelecaoCliente ? campoBuscaClienteLancamento('pedido', rascunho.clienteId, rascunho.clienteBusca) : ''}
        <div class="transaction-type-switch"><button type="button" class="${rascunho.tipo === 'venda' ? 'active' : ''}" onclick="selecionarTipoPedidoCliente('venda')">Venda</button><button type="button" class="${rascunho.tipo === 'consignado' ? 'active' : ''}" onclick="selecionarTipoPedidoCliente('consignado')">Consignado</button></div>
        ${campoDataCentralizado('pedidoClienteData', rascunho.data, 'Data do pedido')}
      <article class="order-product-entry">
        ${produtos.length ? `<div class="transaction-field order-product-search-field"><span>Produto</span><div class="order-product-combobox"><input id="pedidoClienteProdutoBusca" type="text" value="${escapeAttr(produtoBusca)}" placeholder="Digite o nome ou código do produto" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Buscar produto" aria-autocomplete="list" aria-controls="pedidoClienteProdutoOpcoes" aria-expanded="false" onfocus="abrirBuscaProdutoPedidoCliente()" oninput="filtrarProdutosPedidoCliente(this.value)" onkeydown="if(event.key==='Escape'){fecharBuscaProdutoPedidoCliente();this.blur();}"><div id="pedidoClienteProdutoOpcoes" class="order-product-options" role="listbox" hidden></div></div></div>
        <div class="order-item-fields"><label class="transaction-field"><span>Quantidade</span><div class="quantity-stepper"><button type="button" onclick="ajustarQuantidadePedidoCliente(-1)">−</button><input id="pedidoClienteQuantidade" type="number" min="1" step="1" inputmode="numeric" value="${escapeAttr(rascunho.quantidade)}" onfocus="if(this.value==='1')this.value=''" oninput="sincronizarQuantidadePedidoCliente(this.value)" onblur="normalizarQuantidadePedidoCliente()"><button type="button" onclick="ajustarQuantidadePedidoCliente(1)">+</button></div></label><label class="transaction-field"><span>Preço</span><input id="pedidoClientePreco" type="text" inputmode="numeric" value="${numeroParaCampoMoeda(rascunho.preco)}" onfocus="this.select()" oninput="pedidoClienteRascunho.preco=formatarCampoMoeda(this)"></label></div>
        <div class="order-product-action-row">
          <label class="order-bonus-toggle"><input type="checkbox" ${rascunho.bonificado ? 'checked' : ''} onchange="pedidoClienteRascunho.bonificado=this.checked"><span></span><span class="order-bonus-copy"><b>Bonificado</b><small>O item entra no pedido sem valor.</small></span></label>
          <button type="button" class="primary order-insert-item" onclick="inserirItemPedidoCliente()">Inserir item</button>
        </div>` : '<p class="transaction-empty">Cadastre produtos antes de criar um pedido.</p>'}
      </article>
      </div>
      <section class="order-draft-scroll"><div class="order-draft-items"><header class="order-draft-heading"><h3>Itens adicionados</h3><span>${rascunho.itens.length} ${rascunho.itens.length === 1 ? 'produto' : 'produtos'}</span></header>${itensHtml}</div></section>
      <section class="transaction-totals">
        <div><span>Subtotal</span><b id="pedidoClienteSubtotal">${moeda(totais.subtotal)}</b></div>
        <label class="transaction-discount"><span>Desconto <span class="discount-mode"><button type="button" class="${rascunho.descontoTipo !== 'percentual' ? 'active' : ''}" onclick="selecionarTipoDescontoPedido('valor')">R$</button><button type="button" class="${rascunho.descontoTipo === 'percentual' ? 'active' : ''}" onclick="selecionarTipoDescontoPedido('percentual')">%</button></span></span><input id="pedidoClienteDesconto" type="text" inputmode="decimal" value="${rascunho.descontoTipo === 'percentual' ? Number(rascunho.descontoPercentual || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : numeroParaCampoMoeda(totais.desconto)}" onfocus="this.select()" oninput="atualizarDescontoPedidoCliente(this)"><small id="pedidoClienteDescontoCalculado">${rascunho.descontoTipo === 'percentual' ? `${Number(rascunho.descontoPercentual || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% = ${moeda(totais.desconto)}` : 'Informe o valor que será abatido.'}</small></label>
        <div class="total"><span>Total final</span><b id="pedidoClienteTotal">${moeda(totais.total)}</b></div>
      </section>
    </div>
    <footer class="client-transaction-footer ${rascunho.editandoId ? 'order-edit-footer' : 'order-new-footer'}">${rascunho.editandoId ? `<button type="button" class="ghost" onclick="cancelarEdicaoPedido('${rascunho.editandoId}')">Cancelar</button><button type="button" class="danger" onclick="confirmarExclusaoPedido('${rascunho.editandoId}')">Excluir</button>` : `<button type="button" class="ghost" data-saida-novo-pedido onclick="${acaoFechar}">Cancelar</button>`}<button id="finalizarPedidoClienteBotao" type="button" class="primary transaction-confirm-button" onclick="finalizarPedidoCliente()">${textoFinalizarPedidoCliente(rascunho)}${rascunho.editandoId ? ` <b id="pedidoClienteBotaoTotal">(${moeda(totais.total)})</b>` : ''}</button></footer>
  `, `sheet-backdrop-centered client-transaction-backdrop order-transaction-backdrop${rascunho.tipo === 'consignado' ? ' consignment-transaction-backdrop' : ''}${rascunho.editandoId ? ' order-editing-backdrop' : ' order-new-backdrop sheet-backdrop-static'}`);
  if (rascunho.permitirSelecaoCliente && !rascunho.clienteId) focarBuscaClienteLancamento('pedido');
}

function podeAtualizarPrecosConsignado(rascunho) {
  if (!rascunho) return false;
  const original = state.vendas.find((pedido) => pedido.id === rascunho?.editandoId && pedido.cliente_id === rascunho.clienteId);
  return Boolean(rascunho?.tipo === 'consignado' && original && pedidoConsignadoAtivo(original));
}

// Compara sem alterar itens, cadastro ou histórico. ID é prioritário; substitutos
// só são aceitos por SKU único, ou nome único quando não existe SKU no item.
function compararPrecosConsignado(itens, produtos, contaId) {
  const ativos = produtos.filter((produto) => produto.ativo !== false && (!produto.conta_id || String(produto.conta_id) === contaId));
  const chave = (valor) => normalizar(String(valor || '')).trim().replace(/\s+/g, ' ');
  const alteracoes = [], pendentes = [];
  itens.forEach((item, indice) => {
    if (item.bonificado) return;
    let candidatos = item.produto_id ? ativos.filter((produto) => produto.id === item.produto_id) : [];
    if (!candidatos.length) {
      const sku = chave(item.produto_sku);
      const nome = chave(item.produto_nome);
      candidatos = sku ? ativos.filter((produto) => chave(produto.sku) === sku)
        : nome ? ativos.filter((produto) => chave(produto.nome) === nome) : [];
    }
    const produto = candidatos.length === 1 ? candidatos[0] : null;
    const preco = produto?.preco;
    if (preco == null || preco === '' || !Number.isFinite(Number(preco)) || Number(preco) < 0) {
      pendentes.push(item.produto_nome || 'Produto sem identificação');
      return;
    }
    const novoPreco = Math.round(Number(preco) * 100) / 100;
    if (Math.round(Number(item.preco) * 100) !== Math.round(novoPreco * 100)) alteracoes.push({ indice, preco: novoPreco });
  });
  return { alteracoes, pendentes };
}

async function atualizarPrecosConsignado() {
  const rascunho = pedidoClienteRascunho;
  if (!podeAtualizarPrecosConsignado(rascunho) || pedidoClienteSalvando || rascunho.atualizandoPrecos) return;
  const botao = document.getElementById('atualizarPrecosConsignadoBotao');
  const sheetOrigem = document.getElementById('sheetBackdrop');
  const revisao = revisaoContaVendasAtiva;
  const contaId = contaVendasDoContextoAtual();
  const itensAntes = JSON.stringify(rascunho.itens);
  const contextoValido = () => pedidoClienteRascunho === rascunho && sheetOrigem?.isConnected
    && contextoContaVendasPermaneceAtual(revisao, contaId) && podeAtualizarPrecosConsignado(rascunho)
    && JSON.stringify(rascunho.itens) === itensAntes && !pedidoClienteSalvando;
  rascunho.atualizandoPrecos = true;
  if (botao) { botao.disabled = true; botao.setAttribute('aria-busy', 'true'); botao.querySelector('span').textContent = 'Conferindo…'; }
  try {
    if (!backendAtivo || !navigator.onLine || !window.VendasDb?.listarCatalogoVendas) throw new Error('Conecte-se à internet para consultar os preços atuais.');
    const catalogo = await comLimiteDeTempo(window.VendasDb.listarCatalogoVendas(), 'Não foi possível consultar os preços atuais. Tente novamente.');
    if (!contextoValido()) return;
    if (!Array.isArray(catalogo?.produtos)) throw new Error('A tabela de preços não pôde ser conferida. Tente novamente.');
    const plano = compararPrecosConsignado(rascunho.itens, catalogo.produtos, contaId);
    const pendencias = plano.pendentes.length ? ` Produtos sem correspondência única ou sem preço válido mantêm o valor anterior: ${plano.pendentes.join(', ')}.` : '';
    if (!plano.alteracoes.length) {
      abrirAvisoSobreSheetVendas('Sem preços para atualizar', `Nenhum preço diferente foi encontrado nos produtos conferidos.${pendencias}`, 'atualizarPrecosConsignadoBotao', { icone: 'rotate-ccw' });
      return;
    }
    abrirAvisoSobreSheetVendas('Confirma a atualização de preços?', `Atualizar os preços deste consignado para a tabela atual? ${plano.alteracoes.length} produto(s) com preços diferentes. As alterações só serão gravadas em Salvar pedido.${pendencias}`, 'atualizarPrecosConsignadoBotao', {
      icone: 'rotate-ccw',
      confirmar: () => {
        if (!contextoValido()) return;
        plano.alteracoes.forEach(({ indice, preco }) => { rascunho.itens[indice].preco = preco; });
        // Mantém data, quantidades, bonificações e desconto do formulário.
        rascunho.data = valor('pedidoClienteData') || rascunho.data;
        const scroll = sheetOrigem.querySelector('.order-draft-scroll')?.scrollTop || 0;
        mostrarCardPedidoCliente();
        const lista = document.querySelector('#sheetBackdrop .order-draft-scroll');
        if (lista) lista.scrollTop = scroll;
        document.getElementById('atualizarPrecosConsignadoBotao')?.focus({ preventScroll: true });
      },
    });
  } catch (error) {
    if (contextoValido()) abrirAvisoSobreSheetVendas('Não foi possível consultar os preços', traduzErro(error), 'atualizarPrecosConsignadoBotao');
  } finally {
    rascunho.atualizandoPrecos = false;
    if (botao?.isConnected) { botao.disabled = false; botao.removeAttribute('aria-busy'); botao.querySelector('span').textContent = 'Atualizar preços'; }
  }
}

function selecionarTipoPedidoCliente(tipo) {
  if (!pedidoClienteRascunho) return;
  pedidoClienteRascunho.tipo = tipo === 'consignado' ? 'consignado' : 'venda';
  mostrarCardPedidoCliente();
}

function selecionarClientePedido(clienteId) {
  if (!pedidoClienteRascunho || !clientesDisponiveisPedido().some((cliente) => cliente.id === clienteId)) return;
  pedidoClienteRascunho.clienteId = clienteId;
}

function contextoBuscaClienteLancamento(tipo) {
  if (tipo === 'pagamento') {
    return {
      rascunho: pagamentoClienteRascunho,
      prefixo: 'pagamentoCliente',
    };
  }
  return {
    rascunho: pedidoClienteRascunho,
    prefixo: 'pedidoCliente',
  };
}

function renderizarOpcoesClienteLancamento(tipo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  const lista = document.getElementById(`${contexto.prefixo}Opcoes`);
  if (!contexto.rascunho || !campo || !lista) return;
  const clientes = clientesFiltradosLancamento(campo.value);
  const limite = 30;
  const clientesVisiveis = clientes.slice(0, limite);
  lista.innerHTML = clientesVisiveis.length
    ? `${clientesVisiveis.map((cliente) => `<button type="button" role="option" data-cliente-id="${escapeAttr(cliente.id)}" class="${cliente.id === contexto.rascunho.clienteId ? 'selected' : ''}" onclick="selecionarClienteLancamento('${tipo}',this.dataset.clienteId)"><span><b>${escapeHtml(cliente.nome)}</b></span></button>`).join('')}${clientes.length > limite ? `<p class="transaction-client-options-status">Mostrando os primeiros ${limite} clientes. Continue digitando para refinar.</p>` : ''}`
    : '<p class="transaction-client-options-empty">Nenhum cliente encontrado.</p>';
}

function abrirBuscaClienteLancamento(tipo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  const lista = document.getElementById(`${contexto.prefixo}Opcoes`);
  if (!campo || !lista) return;
  renderizarOpcoesClienteLancamento(tipo);
  lista.hidden = false;
  campo.setAttribute('aria-expanded', 'true');
  campo.select();
}

function fecharBuscaClienteLancamento(tipo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  const lista = document.getElementById(`${contexto.prefixo}Opcoes`);
  if (lista) lista.hidden = true;
  if (campo) campo.setAttribute('aria-expanded', 'false');
}

function focarBuscaClienteLancamento(tipo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  if (!campo) return;
  campo.focus({ preventScroll: true });
  campo.select();
  abrirBuscaClienteLancamento(tipo);
}

function limparClienteSelecionadoLancamento(tipo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  if (!contexto.rascunho) return;
  contexto.rascunho.clienteId = '';
  if (tipo !== 'pagamento') return;
  contexto.rascunho.saldoAnterior = 0;
  const saldoAnterior = document.getElementById('pagamentoClienteSaldoAnterior');
  if (saldoAnterior) saldoAnterior.textContent = moeda(0);
  atualizarResumoPagamentoCliente();
}

function filtrarClientesLancamento(tipo, termo) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  if (!contexto.rascunho) return;
  const clienteSelecionado = state.clientes.find((cliente) => cliente.id === contexto.rascunho.clienteId);
  contexto.rascunho.clienteBusca = termo;
  if (clienteSelecionado && normalizar(termo).trim() !== normalizar(clienteSelecionado.nome).trim()) {
    limparClienteSelecionadoLancamento(tipo);
  }
  renderizarOpcoesClienteLancamento(tipo);
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  const lista = document.getElementById(`${contexto.prefixo}Opcoes`);
  if (lista) lista.hidden = false;
  if (campo) campo.setAttribute('aria-expanded', 'true');
}

function selecionarClienteLancamento(tipo, clienteId) {
  const contexto = contextoBuscaClienteLancamento(tipo);
  const cliente = clientesDisponiveisPedido().find((item) => item.id === clienteId);
  if (!contexto.rascunho || !cliente) return;
  contexto.rascunho.clienteId = cliente.id;
  contexto.rascunho.clienteBusca = cliente.nome || '';
  const campo = document.getElementById(`${contexto.prefixo}Busca`);
  if (campo) campo.value = cliente.nome || '';
  fecharBuscaClienteLancamento(tipo);
  campo?.blur();
  if (tipo === 'pedido') {
    selecionarClientePedido(cliente.id);
    return;
  }
  selecionarClientePagamento(cliente.id);
}

function renderizarOpcoesProdutoPedidoCliente() {
  const campo = document.getElementById('pedidoClienteProdutoBusca');
  const lista = document.getElementById('pedidoClienteProdutoOpcoes');
  if (!pedidoClienteRascunho || !campo || !lista) return;
  const produtos = produtosFiltradosPedido(campo.value);
  const limite = 30;
  const produtosVisiveis = produtos.slice(0, limite);
  lista.innerHTML = produtosVisiveis.length
    ? `${produtosVisiveis.map((produto) => {
      const detalhes = [produto.sku, produto.marca, produto.categoria].filter(Boolean).join(' · ');
      return `<button type="button" role="option" data-produto-id="${escapeAttr(produto.id)}" class="${produto.id === pedidoClienteRascunho.produtoId ? 'selected' : ''}" onclick="selecionarProdutoPedidoCliente(this.dataset.produtoId)"><span><b>${escapeHtml(produto.nome)}</b>${detalhes ? `<small>${escapeHtml(detalhes)}</small>` : ''}</span><strong>${moeda(produto.preco || 0)}</strong></button>`;
    }).join('')}${produtos.length > limite ? `<p class="order-product-options-status">Mostrando os primeiros ${limite} produtos. Continue digitando para refinar.</p>` : ''}`
    : '<p class="order-product-options-empty">Nenhum produto encontrado.</p>';
}

function abrirBuscaProdutoPedidoCliente() {
  const campo = document.getElementById('pedidoClienteProdutoBusca');
  const lista = document.getElementById('pedidoClienteProdutoOpcoes');
  if (!campo || !lista) return;
  renderizarOpcoesProdutoPedidoCliente();
  lista.hidden = false;
  campo.setAttribute('aria-expanded', 'true');
  campo.select();
}

function fecharBuscaProdutoPedidoCliente() {
  const campo = document.getElementById('pedidoClienteProdutoBusca');
  const lista = document.getElementById('pedidoClienteProdutoOpcoes');
  if (lista) lista.hidden = true;
  if (campo) campo.setAttribute('aria-expanded', 'false');
}

function filtrarProdutosPedidoCliente(termo) {
  if (!pedidoClienteRascunho) return;
  const produtoSelecionado = state.produtos.find((produto) => produto.id === pedidoClienteRascunho.produtoId);
  pedidoClienteRascunho.produtoBusca = termo;
  if (produtoSelecionado && normalizar(termo).trim() !== normalizar(produtoSelecionado.nome).trim()) {
    pedidoClienteRascunho.produtoId = '';
    pedidoClienteRascunho.preco = 0;
    const campoPreco = document.getElementById('pedidoClientePreco');
    if (campoPreco) campoPreco.value = numeroParaCampoMoeda(0);
  }
  renderizarOpcoesProdutoPedidoCliente();
  const lista = document.getElementById('pedidoClienteProdutoOpcoes');
  const campo = document.getElementById('pedidoClienteProdutoBusca');
  if (lista) lista.hidden = false;
  if (campo) campo.setAttribute('aria-expanded', 'true');
}

function selecionarProdutoPedidoCliente(produtoId) {
  if (!pedidoClienteRascunho) return;
  const produto = state.produtos.find((item) => item.id === produtoId);
  if (!produto) return;
  pedidoClienteRascunho.produtoId = produto.id;
  pedidoClienteRascunho.produtoBusca = produto.nome || '';
  pedidoClienteRascunho.preco = Number(produto?.preco || 0);
  const campoProduto = document.getElementById('pedidoClienteProdutoBusca');
  const campoPreco = document.getElementById('pedidoClientePreco');
  if (campoProduto) campoProduto.value = produto.nome || '';
  if (campoPreco) campoPreco.value = numeroParaCampoMoeda(pedidoClienteRascunho.preco);
  fecharBuscaProdutoPedidoCliente();
  campoProduto?.blur();
}

function sincronizarQuantidadePedidoCliente(valorQuantidade) {
  const quantidade = Math.floor(Number(valorQuantidade));
  if (pedidoClienteRascunho && quantidade >= 1) pedidoClienteRascunho.quantidade = quantidade;
}

function normalizarQuantidadePedidoCliente() {
  if (!pedidoClienteRascunho) return;
  const campo = document.getElementById('pedidoClienteQuantidade');
  const quantidade = Math.max(1, Math.floor(Number(campo?.value || pedidoClienteRascunho.quantidade || 1)));
  pedidoClienteRascunho.quantidade = quantidade;
  if (campo) campo.value = String(quantidade);
}

function ajustarQuantidadePedidoCliente(delta) {
  if (!pedidoClienteRascunho) return;
  const campo = document.getElementById('pedidoClienteQuantidade');
  const atual = Math.max(1, Math.floor(Number(campo?.value || pedidoClienteRascunho.quantidade || 1)));
  const quantidade = Math.max(1, atual + Number(delta || 0));
  pedidoClienteRascunho.quantidade = quantidade;
  if (campo) campo.value = String(quantidade);
}

function inserirItemPedidoCliente() {
  if (!pedidoClienteRascunho) return;
  normalizarQuantidadePedidoCliente();
  const produto = state.produtos.find((item) => item.id === pedidoClienteRascunho.produtoId);
  const quantidade = Math.max(1, Number(pedidoClienteRascunho.quantidade || 1));
  const preco = lerCampoMoeda('pedidoClientePreco');
  if (!produto) { toast('Selecione um produto.'); return; }
  if (preco < 0) { toast('Informe um preço válido.'); return; }
  pedidoClienteRascunho.itens.push({ produto_id: produto.id, produto_nome: produto.nome, produto_sku: produto.sku || null, quantidade, preco, preco_custo: Number(produto.preco_custo ?? produto.metadados?.preco_custo ?? 0), bonificado: Boolean(pedidoClienteRascunho.bonificado) });
  pedidoClienteRascunho.produtoId = '';
  pedidoClienteRascunho.produtoBusca = '';
  pedidoClienteRascunho.quantidade = 1;
  pedidoClienteRascunho.preco = 0;
  pedidoClienteRascunho.bonificado = false;
  mostrarCardPedidoCliente();
}

function removerItemPedidoCliente(indice) {
  if (!pedidoClienteRascunho) return;
  pedidoClienteRascunho.itens.splice(indice, 1);
  mostrarCardPedidoCliente();
}

function ajustarItemPedidoCliente(indice, delta) {
  const item = pedidoClienteRascunho?.itens?.[indice];
  if (!item) return;
  item.quantidade = Math.max(1, Number(item.quantidade || 1) + Number(delta || 0));
  const quantidade = document.getElementById(`pedidoItemQuantidade${indice}`);
  const resumo = document.getElementById(`pedidoItemResumo${indice}`);
  const totalItem = document.getElementById(`pedidoItemTotal${indice}`);
  if (quantidade) quantidade.textContent = String(item.quantidade);
  if (resumo) resumo.textContent = `${item.quantidade} × ${moeda(item.preco)}`;
  if (totalItem) totalItem.textContent = item.bonificado ? moeda(0) : moeda(item.quantidade * item.preco);
  atualizarTotaisPedidoClienteNoDom();
}

function selecionarTipoDescontoPedido(tipo) {
  if (!pedidoClienteRascunho) return;
  const totaisAtuais = totaisPedidoClienteRascunho();
  if (tipo === 'percentual') {
    pedidoClienteRascunho.descontoTipo = 'percentual';
    pedidoClienteRascunho.descontoPercentual = totaisAtuais.subtotal > 0 ? Math.min(100, totaisAtuais.desconto / totaisAtuais.subtotal * 100) : 0;
  } else {
    pedidoClienteRascunho.descontoTipo = 'valor';
    pedidoClienteRascunho.desconto = totaisAtuais.desconto;
    pedidoClienteRascunho.descontoPercentual = 0;
  }
  mostrarCardPedidoCliente();
}

function atualizarDescontoPedidoCliente(inputDesconto) {
  if (!pedidoClienteRascunho) return;
  if (pedidoClienteRascunho.descontoTipo === 'percentual') {
    const percentual = Math.max(0, Math.min(100, numeroCampoMoeda(inputDesconto.value)));
    pedidoClienteRascunho.descontoPercentual = percentual;
  } else {
    pedidoClienteRascunho.descontoPercentual = 0;
    pedidoClienteRascunho.desconto = Math.max(0, formatarCampoMoeda(inputDesconto));
  }
  atualizarTotaisPedidoClienteNoDom();
}

function atualizarTotaisPedidoClienteNoDom() {
  if (!pedidoClienteRascunho) return;
  const totais = totaisPedidoClienteRascunho();
  const subtotal = document.getElementById('pedidoClienteSubtotal');
  const total = document.getElementById('pedidoClienteTotal');
  const totalBotao = document.getElementById('pedidoClienteBotaoTotal');
  const descontoCalculado = document.getElementById('pedidoClienteDescontoCalculado');
  if (subtotal) subtotal.textContent = moeda(totais.subtotal);
  if (total) total.textContent = moeda(totais.total);
  if (totalBotao) totalBotao.textContent = `(${moeda(totais.total)})`;
  if (descontoCalculado) descontoCalculado.textContent = pedidoClienteRascunho.descontoTipo === 'percentual' ? `${Number(pedidoClienteRascunho.descontoPercentual || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% = ${moeda(totais.desconto)}` : 'Informe o valor que será abatido.';
}

async function finalizarPedidoCliente() {
  const rascunho = pedidoClienteRascunho;
  if (!rascunho || pedidoClienteSalvando) return;
  if (rascunho.atualizandoPrecos) return;
  if (!state.clientes.some((cliente) => cliente.id === rascunho?.clienteId)) { toast('Selecione o cliente do pedido.'); return; }
  if (!rascunho?.itens.length) { toast('Insira ao menos um item no pedido.'); return; }
  const totais = totaisPedidoClienteRascunho();
  const dataPedido = valor('pedidoClienteData') || rascunho.data;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataPedido)) { toast('Informe uma data válida.'); return; }
  pedidoClienteSalvando = true;
  const botoesSaida = document.getElementById('sheetBackdrop')?.querySelectorAll('[data-saida-novo-pedido]') || [];
  botoesSaida.forEach((botao) => { botao.disabled = true; });
  const botaoFinalizar = document.getElementById('finalizarPedidoClienteBotao');
  if (botaoFinalizar) {
    botaoFinalizar.disabled = true;
    botaoFinalizar.classList.add('is-confirming');
    botaoFinalizar.setAttribute('aria-busy', 'true');
    botaoFinalizar.textContent = 'Confirmando...';
  }
  let mutacaoIniciada = false;
  try {
    const pedidoPersistenciaId = rascunho.editandoId || rascunho.idPersistencia || '';
    let financeiroAnterior = saldoFinanceiroCliente(rascunho.clienteId, pedidoPersistenciaId);
    if (backendAtivo && navigator.onLine) {
      try {
        financeiroAnterior = await saldoFinanceiroConfirmadoCliente(rascunho.clienteId, pedidoPersistenciaId);
      } catch (error) {
        if (!erroTemporarioPersistencia(error)) {
          toast(erroSessaoExpiradaVendas(error)
            ? 'Sua sessão expirou. Entre novamente para continuar. O pedido preenchido foi preservado.'
            : 'Não foi possível confirmar o saldo atual da cliente no servidor. Tente novamente.');
          return;
        }
      }
    }
    // Editar ou reenviar não transforma vendas posteriores em dívida anterior.
    // Usar o retrato confirmado do próprio pedido, nunca o saldo atual da cliente.
    const pedidoPersistido = pedidoPersistenciaId && state.vendas.find((item) => item.id === pedidoPersistenciaId && item.cliente_id === rascunho.clienteId);
    const metadadosPersistidos = metadadosPedido(pedidoPersistido);
    if (pedidoPersistido && !pedidoEhConsignado(pedidoPersistido)
      && Object.hasOwn(metadadosPersistidos, 'saldo_anterior') && Object.hasOwn(metadadosPersistidos, 'saldo_final')) {
      const original = resumoComprovantePedido(pedidoPersistido);
      financeiroAnterior = { debito: original.saldoAnterior, credito: original.creditoAnterior };
    }
    const saldoLiquidoAnterior = financeiroAnterior.debito - financeiroAnterior.credito;
    let saldoAtual = rascunho.tipo === 'consignado'
      ? financeiroAnterior.debito
      : Math.max(0, saldoLiquidoAnterior + totais.total);
    const creditoLegadoIndeterminado = pedidoPersistido && !pedidoEhConsignado(pedidoPersistido) && rascunho.tipo !== 'consignado'
      && !Object.hasOwn(metadadosPersistidos, 'credito_anterior')
      && metadadosPersistidos.saldo_anterior === 0 && metadadosPersistidos.saldo_final === 0
      && Number(pedidoPersistido.total) > 0;
    if (creditoLegadoIndeterminado) {
      if (Math.round(Number(pedidoPersistido.total) * 100) !== Math.round(totais.total * 100)) {
        toast('O crédito original deste pedido antigo precisa ser conferido antes de alterar seu valor.');
        return;
      }
      saldoAtual = 0;
    }
    const custoTotalPedido = rascunho.itens.reduce((soma, item) => {
      const produto = state.produtos.find((registro) => registro.id === item.produto_id);
      return soma + Number(item.quantidade || 0) * Number(item.preco_custo ?? produto?.preco_custo ?? produto?.metadados?.preco_custo ?? 0);
    }, 0);
    const venda = {
      id: rascunho.editandoId || rascunho.idPersistencia || uuidPersistenciaVendas(),
      ...(pedidoPersistido?.registrado_em ? { registrado_em: pedidoPersistido.registrado_em } : {}),
      cliente_id: rascunho.clienteId,
      status: rascunho.status || 'concluida',
      subtotal: totais.subtotal,
      desconto: totais.desconto,
      total: totais.total,
      forma_pagamento: rascunho.tipo === 'consignado' ? 'Consignado' : 'Venda',
      observacoes: JSON.stringify({
        avantalab_pedido: true,
        tipo: rascunho.tipo,
        descricao: rascunho.tipo === 'consignado' ? 'Pedido consignado' : 'Pedido de venda',
        tem_bonificacao: rascunho.itens.some((item) => item.bonificado),
        custo_total: custoTotalPedido,
        desconto_tipo: rascunho.descontoTipo || 'valor',
        desconto_percentual: rascunho.descontoTipo === 'percentual' ? Number(rascunho.descontoPercentual || 0) : 0,
        // Consignação não gera débito: não gravar um retrato financeiro de
        // outras vendas como se ele pertencesse a este consignado.
        ...(rascunho.tipo === 'consignado' ? {} : {
          saldo_anterior: financeiroAnterior.debito,
          ...(creditoLegadoIndeterminado ? {} : { credito_anterior: financeiroAnterior.credito }),
          saldo_final: saldoAtual,
        }),
      }),
      itens: rascunho.itens.map((item) => {
        const produto = state.produtos.find((registro) => registro.id === item.produto_id);
        return { ...item, preco_custo: Number(item.preco_custo ?? produto?.preco_custo ?? produto?.metadados?.preco_custo ?? 0), desconto: item.bonificado ? item.quantidade * item.preco : 0, total: item.bonificado ? 0 : item.quantidade * item.preco };
      }),
      criado_em: new Date(`${dataPedido}T12:00:00`).toISOString(),
    };
    iniciarMutacaoDadosVendas();
    mutacaoIniciada = true;
    const salvo = backendAtivo
      ? await executarMutacaoGarantidaVendas(
          'pedido_salvar',
          venda.id,
          { novo: !rascunho.editandoId, pedido: venda },
          () => rascunho.editandoId ? window.VendasDb.updateOrder(venda) : window.VendasDb.saveOrder(venda),
        )
      : venda;
    aplicarEstoquesConfirmadosPedido(salvo);
    state.vendas = state.vendas.some((item) => item.id === salvo.id)
      ? state.vendas.map((item) => item.id === salvo.id ? salvo : item)
      : [salvo, ...state.vendas];
    if (backendAtivo && !mutacaoPendenteOfflineVendas(salvo)) {
      await reconciliarFinanceiroCliente(salvo.cliente_id, { pedido: salvo });
      const confirmado = (state.vendas || []).find((item) => item.id === salvo.id);
      if (!confirmado || !valoresMonetariosConferem(confirmado.total, venda.total)) {
        throw new Error('O pedido foi enviado, mas a conferência financeira não foi concluída.');
      }
    }
    pedidoClienteRascunho = null;
    if (!rascunho.editandoId) {
      restaurarPesquisaClientesDoLancamento(rascunho.pesquisaClientesRetorno);
      state.aba = 'clientes';
      state.menuAberto = false;
    }
    await confirmarMutacaoDadosVendas();
    await atualizarDashboardAposLancamento();
    render();
    abrirPedidoCliente(salvo.id);
    if (mutacaoPendenteOfflineVendas(salvo)) toast('Pedido salvo neste aparelho. Ele será enviado automaticamente quando a conexão voltar.');
    else if (rascunho.editandoId) toast('Pedido atualizado.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    pedidoClienteSalvando = false;
    botoesSaida.forEach((botao) => { botao.disabled = false; });
    const botaoAtual = document.getElementById('finalizarPedidoClienteBotao');
    if (botaoAtual) {
      botaoAtual.disabled = false;
      botaoAtual.classList.remove('is-confirming');
      botaoAtual.removeAttribute('aria-busy');
      botaoAtual.innerHTML = `${textoFinalizarPedidoCliente(rascunho)}${rascunho.editandoId ? ` <b id="pedidoClienteBotaoTotal">(${moeda(totaisPedidoClienteRascunho().total)})</b>` : ''}`;
    }
    if (mutacaoIniciada) finalizarMutacaoDadosVendas();
  }
}

function abrirEditarPedido(pedidoId) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  if (!venda) return;
  const metadados = metadadosPedido(venda);
  pedidoClienteRascunho = {
    editandoId: venda.id,
    clienteId: venda.cliente_id,
    permitirSelecaoCliente: false,
    tipo: pedidoEhConsignado(venda) ? 'consignado' : 'venda',
    status: venda.status || 'concluida',
    data: String(venda.criado_em || '').slice(0, 10) || isoData(new Date()),
    produtoId: '',
    produtoBusca: '',
    quantidade: 1,
    preco: 0,
    bonificado: false,
    desconto: Number(venda.desconto || 0),
    descontoTipo: metadados.desconto_tipo === 'percentual' ? 'percentual' : 'valor',
    descontoPercentual: Number(metadados.desconto_percentual || 0),
    pesquisaClientesRetorno: contextoPesquisaClientesParaLancamento(),
    itens: (venda.itens || []).map((item) => ({
      produto_id: item.produto_id,
      produto_nome: item.produto_nome,
      produto_sku: item.produto_sku || null,
      quantidade: Number(item.quantidade || 1),
      preco: Number(item.preco ?? item.preco_unitario ?? 0),
      preco_custo: item.preco_custo == null ? null : Number(item.preco_custo),
      bonificado: itemPedidoBonificado(item),
    })),
  };
  mostrarCardPedidoCliente();
}

function cancelarEdicaoPedido(pedidoId) {
  pedidoClienteRascunho = null;
  abrirPedidoCliente(pedidoId);
}

function abrirPagamentoCliente(clienteId) {
  abrirPagamentoClienteComSelecao(clienteId, false);
}

function focarValorPagamentoCliente() {
  const campoValorPago = document.getElementById('pagamentoClienteValor');
  if (!campoValorPago || !document.getElementById('sheetBackdrop')?.contains(campoValorPago)) return;
  campoValorPago.focus({ preventScroll: true });
  campoValorPago.select();
}

function abrirNovoPagamentoGeral() {
  if (!clientesDisponiveisPedido().length) { fecharSheet(); toast('Cadastre um cliente antes de registrar um pagamento.'); return; }
  abrirPagamentoClienteComSelecao('', true);
}

function solicitarSaidaNovoPagamentoCliente(botaoOrigem) {
  const rascunho = pagamentoClienteRascunho;
  const origem = document.getElementById('sheetBackdrop');
  if (!rascunho || pagamentoClienteSalvando || !origem?.classList.contains('payment-new-backdrop')) return;
  const descartar = () => {
    if (pagamentoClienteSalvando || pagamentoClienteRascunho !== rascunho || document.getElementById('sheetBackdrop') !== origem) return;
    pagamentoClienteRascunho = null;
    fecharSheet();
  };
  const temPreenchimento = resumoPagamentoCliente().abatimento > 0
    || valor('pagamentoClienteData') !== rascunho.dataInicial
    || valor('pagamentoClienteForma') !== 'Pix'
    || Boolean(rascunho.permitirSelecaoCliente && (rascunho.clienteId || rascunho.clienteBusca?.trim()));
  if (!temPreenchimento) { descartar(); return; }
  abrirAvisoSobreSheetVendas('Sair sem salvar o pagamento?', 'Se sair sem salvar, você perderá o que preencheu.', '', {
    focoRetorno: botaoOrigem,
    saidaPagamento: { descartar },
  });
}

function abrirPagamentoClienteComSelecao(clienteId, permitirSelecao = false, dadosVoz = null) {
  const cliente = state.clientes.find((item) => item.id === clienteId) || (permitirSelecao ? clientesDisponiveisPedido()[0] : null);
  if (!cliente) return;
  const clienteSelecionadoId = permitirSelecao ? '' : clienteId;
  const saldo = clienteSelecionadoId ? saldoFinanceiroCliente(clienteSelecionadoId) : { debito: 0 };
  const saldoAnterior = dadosVoz && dadosVoz.expectedBalance != null ? Number(dadosVoz.expectedBalance) : saldo.debito;
  const valorPago = Number(dadosVoz?.amount || 0);
  const desconto = Number(dadosVoz?.discountAmount || 0);
  const forma = dadosVoz?.paymentMethod || 'Pix';
  const formas = ['Pix', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Cheque', 'Boleto'];
  if (dadosVoz && !formas.includes(forma)) formas.push(forma);
  const dataInicial = dadosVoz?.paymentDate || isoData(new Date());
  pagamentoClienteRascunho = {
    idPersistencia: uuidPersistenciaVendas(),
    clienteId: clienteSelecionadoId,
    clienteBusca: '',
    saldoAnterior,
    dataInicial,
    permitirSelecaoCliente: Boolean(permitirSelecao),
    // O comprovante fecha na tela que abriu o lançamento: Pagamentos ou Clientes.
    abaOrigem: state.aba === 'vender' ? 'vender' : 'clientes',
    pesquisaClientesRetorno: contextoPesquisaClientesParaLancamento(),
  };
  sheet(`
    <div class="sheet-header"><div><h2 id="registrarPagamentoTitulo">Registrar pagamento</h2><p class="muted small">${permitirSelecao ? 'Selecione o cliente' : escapeHtml(cliente.nome)}</p></div><button type="button" class="close" data-saida-novo-pagamento onclick="solicitarSaidaNovoPagamentoCliente(this)" aria-label="Fechar registro de pagamento">×</button></div>
    <div class="client-transaction-scroll payment-entry-form">
      ${permitirSelecao ? campoBuscaClienteLancamento('pagamento', '', '') : ''}
      <div class="payment-entry-row">
        <label class="transaction-field"><span id="pagamentoClienteValorRotulo">Valor pago</span><span class="payment-entry-money"><span aria-hidden="true">R$</span><input id="pagamentoClienteValor" aria-labelledby="pagamentoClienteValorRotulo" type="text" inputmode="numeric" value="${numeroParaCampoMoeda(valorPago)}" onfocus="this.select()" oninput="formatarCampoMoeda(this);atualizarResumoPagamentoCliente()"></span></label>
        <label class="transaction-field"><span id="pagamentoClienteDescontoRotulo">Desconto</span><span class="payment-entry-money"><span aria-hidden="true">R$</span><input id="pagamentoClienteDesconto" aria-labelledby="pagamentoClienteDescontoRotulo" type="text" inputmode="numeric" value="${numeroParaCampoMoeda(desconto)}" onfocus="this.select()" oninput="formatarCampoMoeda(this);atualizarResumoPagamentoCliente()"></span></label>
      </div>
      <div class="payment-entry-row payment-entry-context">
        ${campoDataCentralizado('pagamentoClienteData', dataInicial, 'Data do pagamento')}
        <label class="transaction-field"><span>Forma de pagamento</span><select id="pagamentoClienteForma">${formas.map(opcao => `<option${opcao === forma ? ' selected' : ''}>${escapeHtml(opcao)}</option>`).join('')}</select></label>
      </div>
      <section class="payment-balance-summary" aria-labelledby="pagamentoClienteResumoTitulo">
        <h3 id="pagamentoClienteResumoTitulo">Resumo do recebimento</h3>
        <div><span>Valor total da dívida</span><b id="pagamentoClienteSaldoAnterior">${moeda(saldoAnterior)}</b></div>
        <div><span>Valor pago + desconto</span><b id="pagamentoClienteAbatimento">${moeda(valorPago + desconto)}</b></div>
        <div class="final"><span>Saldo após pagamento</span><b id="pagamentoClienteSaldoFinal">${moeda(Math.max(0, saldoAnterior - valorPago - desconto))}</b></div>
      </section>
    </div>
    <footer class="client-transaction-footer payment-new-footer"><button type="button" class="ghost" data-saida-novo-pagamento onclick="solicitarSaidaNovoPagamentoCliente(this)">Cancelar</button><button id="confirmarPagamentoClienteBotao" type="button" class="primary transaction-confirm-button" onclick="confirmarPagamentoCliente()">Confirmar recebimento</button></footer>
  `, 'sheet-backdrop-centered client-transaction-backdrop payment-transaction-backdrop payment-new-backdrop sheet-backdrop-static');
  const card = document.getElementById('sheetBackdrop')?.querySelector('.sheet');
  card?.setAttribute('role', 'dialog');
  card?.setAttribute('aria-modal', 'true');
  card?.setAttribute('aria-labelledby', 'registrarPagamentoTitulo');
  if (permitirSelecao) {
    focarBuscaClienteLancamento('pagamento');
  } else {
    focarValorPagamentoCliente();
  }
}

function selecionarClientePagamento(clienteId) {
  if (!pagamentoClienteRascunho) return;
  const cliente = clientesDisponiveisPedido().find((item) => item.id === clienteId);
  if (!cliente) return;
  const saldo = saldoFinanceiroCliente(cliente.id);
  pagamentoClienteRascunho.clienteId = cliente.id;
  pagamentoClienteRascunho.clienteBusca = cliente.nome || '';
  pagamentoClienteRascunho.saldoAnterior = saldo.debito;
  const saldoAnterior = document.getElementById('pagamentoClienteSaldoAnterior');
  if (saldoAnterior) saldoAnterior.textContent = moeda(saldo.debito);
  atualizarResumoPagamentoCliente();
  focarValorPagamentoCliente();
}

function resumoPagamentoCliente() {
  const saldoAnterior = Number(pagamentoClienteRascunho?.saldoAnterior || 0);
  const valorPago = Math.max(0, lerCampoMoeda('pagamentoClienteValor'));
  const desconto = Math.max(0, lerCampoMoeda('pagamentoClienteDesconto'));
  return { saldoAnterior, valorPago, desconto, abatimento: valorPago + desconto, saldoFinal: Math.max(0, saldoAnterior - valorPago - desconto) };
}

function atualizarResumoPagamentoCliente() {
  const resumo = resumoPagamentoCliente();
  const abatimento = document.getElementById('pagamentoClienteAbatimento');
  const saldoFinal = document.getElementById('pagamentoClienteSaldoFinal');
  if (abatimento) abatimento.textContent = moeda(resumo.abatimento);
  if (saldoFinal) saldoFinal.textContent = moeda(resumo.saldoFinal);
}

async function confirmarPagamentoCliente() {
  const rascunho = pagamentoClienteRascunho;
  if (!rascunho || pagamentoClienteSalvando) return;
  if (!state.clientes.some((cliente) => cliente.id === rascunho.clienteId)) { toast('Selecione o cliente do pagamento.'); return; }
  let resumo = resumoPagamentoCliente();
  const dataPagamento = valor('pagamentoClienteData');
  if (resumo.abatimento <= 0) { toast('Informe o valor pago ou o desconto.'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataPagamento)) { toast('Informe uma data válida.'); return; }
  if (dataEhFutura(dataPagamento)) { toast('Pagamento não pode ter data futura.'); return; }
  pagamentoClienteSalvando = true;
  const botaoConfirmar = document.getElementById('confirmarPagamentoClienteBotao');
  const saidas = document.querySelectorAll('#sheetBackdrop.payment-new-backdrop [data-saida-novo-pagamento]');
  saidas.forEach(botao => { botao.disabled = true; });
  if (botaoConfirmar) {
    botaoConfirmar.disabled = true;
    botaoConfirmar.classList.add('is-confirming');
    botaoConfirmar.setAttribute('aria-busy', 'true');
    botaoConfirmar.textContent = 'Confirmando...';
  }
  let mutacaoIniciada = false;
  try {
    if (backendAtivo && navigator.onLine) {
      try {
        const saldoConfirmado = await saldoFinanceiroConfirmadoCliente(rascunho.clienteId);
        rascunho.saldoAnterior = saldoConfirmado.debito;
        resumo = resumoPagamentoCliente();
      } catch (error) {
        if (!erroTemporarioPersistencia(error)) {
          toast(erroSessaoExpiradaVendas(error)
            ? 'Sua sessão expirou. Entre novamente para continuar. O pagamento preenchido foi preservado.'
            : 'Não foi possível confirmar o saldo atual da cliente no servidor. Tente novamente.');
          return;
        }
      }
    }
    const pagamento = {
      id: rascunho.idPersistencia || uuidPersistenciaVendas(),
      cliente_id: rascunho.clienteId,
      valor: resumo.valorPago,
      desconto: resumo.desconto,
      saldo_anterior: resumo.saldoAnterior,
      saldo_final: resumo.saldoFinal,
      data_pagamento: dataPagamento,
      forma_pagamento: valor('pagamentoClienteForma') || 'Pix',
      criado_em: new Date().toISOString(),
    };
    iniciarMutacaoDadosVendas();
    mutacaoIniciada = true;
    const salvo = backendAtivo
      ? await executarMutacaoGarantidaVendas('pagamento_salvar', pagamento.id, pagamento, () => window.VendasDb.savePayment(pagamento))
      : pagamento;
    state.pagamentos = atualizarRegistroPersistido(state.pagamentos, salvo);
    if (backendAtivo && !mutacaoPendenteOfflineVendas(salvo)) {
      await reconciliarFinanceiroCliente(pagamento.cliente_id, { pagamento: salvo });
      const confirmado = (state.pagamentos || []).find((item) => item.id === salvo.id);
      if (!confirmado || !valoresMonetariosConferem(confirmado.valor, pagamento.valor)) {
        throw new Error('O pagamento foi enviado, mas a conferência do saldo não foi concluída.');
      }
    }
    pagamentoClienteRascunho = null;
    const abaRetorno = rascunho.abaOrigem === 'vender' ? 'vender' : 'clientes';
    if (abaRetorno === 'clientes') restaurarPesquisaClientesDoLancamento(rascunho.pesquisaClientesRetorno);
    state.aba = abaRetorno;
    state.menuAberto = false;
    await confirmarMutacaoDadosVendas();
    await atualizarDashboardAposLancamento();
    render();
    abrirPagamentoClienteDetalhe(salvo.id);
    if (mutacaoPendenteOfflineVendas(salvo)) toast('Pagamento salvo neste aparelho. Ele será enviado automaticamente quando a conexão voltar.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    pagamentoClienteSalvando = false;
    saidas.forEach(botao => { if (botao.isConnected) botao.disabled = false; });
    const botaoAtual = document.getElementById('confirmarPagamentoClienteBotao');
    if (botaoAtual) {
      botaoAtual.disabled = false;
      botaoAtual.classList.remove('is-confirming');
      botaoAtual.removeAttribute('aria-busy');
      botaoAtual.textContent = 'Confirmar recebimento';
    }
    if (mutacaoIniciada) finalizarMutacaoDadosVendas();
  }
}

function listaPagamentosPaginaHtml(clienteId, pagina = 0) {
  const pagamentos = pagamentosDoCliente(clienteId);
  const limite = (pagina + 1) * ITENS_POR_LOTE_HISTORICO;
  const itens = pagamentos.slice(0, limite);
  if (!itens.length) return '<div class="payment-client-empty">Nenhum pagamento registrado para este cliente.</div>';
  const quantidadeProximoLote = Math.min(ITENS_POR_LOTE_HISTORICO, pagamentos.length - limite);
  return `<p class="history-visible-count">Exibindo ${itens.length} de ${pagamentos.length} pagamentos</p><div class="payment-client-list">${itens.map((pagamento) => `<button type="button" onclick="abrirEditarPagamentoCliente('${pagamento.id}', ${pagina})"><span><b>${dataBR(`${pagamento.data_pagamento}T12:00:00`)}</b><small>${escapeHtml(pagamento.forma_pagamento || 'Não informado')}${Number(pagamento.desconto || 0) > 0 ? ` · desconto ${moeda(pagamento.desconto)}` : ''}</small></span><strong>${moeda(pagamento.valor)}</strong>${svgIcon('chevron-right')}</button>`).join('')}</div>${pagamentos.length > limite ? `<button type="button" class="ghost payment-client-more" onclick="carregarMaisPagamentosCliente('${clienteId}', ${pagina})">Carregar mais ${quantidadeProximoLote} pagamentos</button>` : ''}`;
}

function abrirPagamentosCliente(clienteId, pagina = 0, rolagemConteudo = null) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  const pagamentos = pagamentosDoCliente(clienteId);
  sheet(`<div class="sheet-header"><div><h2>Pagamentos</h2><p class="muted small">${escapeHtml(cliente.nome)} · ${pagamentos.length} registro${pagamentos.length === 1 ? '' : 's'}</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="payment-client-history">${listaPagamentosPaginaHtml(clienteId, pagina)}</div>`, 'sheet-backdrop-centered payment-history-backdrop');
  if (Number.isFinite(rolagemConteudo)) {
    requestAnimationFrame(() => {
      const painel = document.querySelector('.payment-client-history');
      if (painel) painel.scrollTop = Number(rolagemConteudo);
    });
  }
}

function carregarMaisPagamentosCliente(clienteId, paginaAtual = 0) {
  const painel = document.querySelector('.payment-client-history');
  abrirPagamentosCliente(clienteId, Number(paginaAtual) + 1, painel?.scrollTop || 0);
}

function saldoClienteComPagamentoAlterado(pagamento, novoValor) {
  const totalDebitos = pedidosDoCliente(pagamento.cliente_id)
    .filter((venda) => venda.status !== 'cancelada' && pedidoGeraDebito(venda))
    .reduce((soma, venda) => soma + Number(venda.total || 0), 0);
  const abatimentos = (state.pagamentos || [])
    .filter((item) => item.cliente_id === pagamento.cliente_id && item.id !== pagamento.id)
    .reduce((soma, item) => soma + Number(item.valor || 0) + Number(item.desconto || 0), 0);
  const totalAtualizado = abatimentos + Number(novoValor || 0) + Number(pagamento.desconto || 0);
  return {
    debito: Math.max(0, totalDebitos - totalAtualizado),
    credito: Math.max(0, totalAtualizado - totalDebitos),
  };
}

function abrirEditarPagamentoCliente(pagamentoId, pagina = 0, retornoClienteId = '', retornoAba = '') {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return;
  const cliente = state.clientes.find((item) => item.id === pagamento.cliente_id);
  const saldoAtual = saldoFinanceiroCliente(pagamento.cliente_id);
  const valorFormatado = Number(pagamento.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formaAtual = String(pagamento.forma_pagamento || 'Pix');
  const formasPagamento = [...new Set([formaAtual, 'Pix', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Cheque', 'Boleto'])];
  const opcoesFormaPagamento = formasPagamento.map((forma) => `<option value="${escapeAttr(forma)}" ${forma === formaAtual ? 'selected' : ''}>${escapeHtml(forma)}</option>`).join('');
  sheet(`
    <div class="sheet-header"><div><h2>Editar pagamento</h2><p class="muted small">${escapeHtml(cliente?.nome || 'Cliente não informado')}</p></div><button class="close" onclick="voltarEdicaoPagamento('${pagamento.cliente_id}', ${pagina}, '${retornoClienteId}', '${retornoAba}')">×</button></div>
    <div class="payment-edit-form">
      <label class="transaction-field"><span>Valor pago</span><input id="editarPagamentoValor" type="text" inputmode="numeric" value="${escapeAttr(valorFormatado)}" onfocus="this.select()" oninput="formatarCampoMoeda(this);atualizarResumoEdicaoPagamento('${pagamentoId}')"></label>
      ${campoDataCentralizado('editarPagamentoData', pagamento.data_pagamento || isoData(new Date()), 'Data do pagamento')}
      <label class="transaction-field"><span>Forma de pagamento</span><select id="editarPagamentoForma">${opcoesFormaPagamento}</select></label>
      <section class="payment-edit-summary"><div><span>Saldo atual</span><b>${moeda(saldoAtual.debito)}</b></div><div><span>Crédito atual</span><b>${moeda(saldoAtual.credito)}</b></div><div class="final"><span>Novo saldo</span><b id="editarPagamentoNovoSaldo">${moeda(saldoAtual.debito)}</b></div><div><span>Novo crédito</span><b id="editarPagamentoNovoCredito">${moeda(saldoAtual.credito)}</b></div></section>
      <p class="payment-edit-note">O desconto permanece inalterado.</p>
    </div>
    <footer class="payment-edit-footer"><button type="button" class="ghost" onclick="voltarEdicaoPagamento('${pagamento.cliente_id}', ${pagina}, '${retornoClienteId}', '${retornoAba}')">Cancelar</button><button type="button" class="danger" onclick="abrirConfirmacaoExcluirPagamento('${pagamentoId}', ${pagina}, '${retornoClienteId}', '${retornoAba}')">Excluir</button><button type="button" class="primary payment-edit-save" onclick="salvarEdicaoPagamentoCliente('${pagamentoId}', ${pagina}, '${retornoClienteId}', '${retornoAba}')">Salvar</button></footer>
  `, 'sheet-backdrop-centered payment-edit-backdrop');
}

function voltarEdicaoPagamento(clienteId, pagina, retornoClienteId = '', retornoAba = '') {
  if (retornoClienteId && retornoAba) { abrirDetalhesCliente(retornoClienteId, retornoAba, pagina); return; }
  abrirPagamentosCliente(clienteId, pagina);
}

function atualizarResumoEdicaoPagamento(pagamentoId) {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return;
  const saldo = saldoClienteComPagamentoAlterado(pagamento, Math.max(0, lerCampoMoeda('editarPagamentoValor')));
  const saldoEl = document.getElementById('editarPagamentoNovoSaldo');
  const creditoEl = document.getElementById('editarPagamentoNovoCredito');
  if (saldoEl) saldoEl.textContent = moeda(saldo.debito);
  if (creditoEl) creditoEl.textContent = moeda(saldo.credito);
}

async function salvarEdicaoPagamentoCliente(pagamentoId, pagina = 0, retornoClienteId = '', retornoAba = '') {
  const pagamentoAtual = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamentoAtual) return;
  const valorAtualizado = Math.max(0, lerCampoMoeda('editarPagamentoValor'));
  const dataAtualizada = valor('editarPagamentoData');
  const formaAtualizada = valor('editarPagamentoForma');
  if (valorAtualizado <= 0) { toast('Informe um valor de pagamento maior que zero.'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataAtualizada)) { toast('Informe uma data válida.'); return; }
  if (dataEhFutura(dataAtualizada)) { toast('Pagamento não pode ter data futura.'); return; }
  if (!formaAtualizada) { toast('Selecione a forma de pagamento.'); return; }
  const candidato = { ...pagamentoAtual, valor: valorAtualizado, data_pagamento: dataAtualizada, forma_pagamento: formaAtualizada };
  const resumo = resumoFinanceiroParaConfirmarPagamento(candidato);
  candidato.saldo_anterior = resumo.saldoAnterior;
  candidato.saldo_final = resumo.saldoAtual;
  iniciarMutacaoDadosVendas();
  try {
    const salvo = backendAtivo
      ? await executarMutacaoGarantidaVendas('pagamento_atualizar', candidato.id, candidato, () => window.VendasDb.updatePayment(candidato))
      : candidato;
    state.pagamentos = (state.pagamentos || []).map((item) => item.id === pagamentoId ? { ...item, ...salvo } : item);
    await confirmarMutacaoDadosVendas();
    render();
    abrirPagamentoClienteDetalhe(pagamentoId, retornoClienteId || pagamentoAtual.cliente_id, retornoAba || 'pagamentos', pagina, true);
    toast('Pagamento atualizado e saldos recalculados.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function abrirConfirmacaoExcluirPagamento(pagamentoId, pagina = 0, retornoClienteId = '', retornoAba = '', origem = 'edicao') {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return;
  const cliente = state.clientes.find((item) => item.id === pagamento.cliente_id);
  const acaoVoltar = origem === 'detalhe'
    ? `abrirPagamentoClienteDetalhe('${pagamentoId}','${retornoClienteId}','${retornoAba}',${pagina})`
    : `abrirEditarPagamentoCliente('${pagamentoId}',${pagina},'${retornoClienteId}','${retornoAba}')`;
  sheet(`<div class="sheet-header"><div><h2>Excluir pagamento?</h2><p class="muted small">Esta ação atualizará os saldos do cliente.</p></div><button class="close" onclick="${acaoVoltar}">×</button></div><div class="payment-delete-confirm"><p>Confirma a exclusão do pagamento de <b>${moeda(pagamento.valor)}</b> feito por <b>${escapeHtml(cliente?.nome || 'Cliente não informado')}</b> em ${dataBR(`${pagamento.data_pagamento}T12:00:00`)}?</p><button type="button" class="danger" onclick="excluirPagamentoCliente('${pagamentoId}','${retornoClienteId}','${retornoAba}',${pagina})">Sim, excluir pagamento</button><button type="button" class="ghost" onclick="${acaoVoltar}">Cancelar</button></div>`, 'sheet-backdrop-centered payment-delete-backdrop');
}

async function excluirPagamentoCliente(pagamentoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return;
  iniciarMutacaoDadosVendas();
  try {
    if (backendAtivo) {
      await executarMutacaoGarantidaVendas('pagamento_excluir', pagamentoId, { id: pagamentoId }, () => window.VendasDb.deletePayment(pagamentoId));
    }
    state.pagamentos = (state.pagamentos || []).filter((item) => item.id !== pagamentoId);
    await confirmarMutacaoDadosVendas();
    fecharSheet();
    render();
    if (retornoClienteId && retornoAba) abrirDetalhesCliente(retornoClienteId, retornoAba, Number(retornoPagina) || 0);
    toast('Pagamento excluído e saldos recalculados.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function telefoneCliente(clienteId) {
  return String(state.clientes.find((cliente) => cliente.id === clienteId)?.telefone || '').replace(/\D/g, '');
}

function ligarCliente(clienteId) {
  const telefone = telefoneCliente(clienteId);
  if (!telefone) { toast('Este cliente não possui telefone cadastrado.'); return; }
  window.location.href = `tel:+${telefone}`;
}

function abrirWhatsappCliente(clienteId) {
  const telefone = telefoneCliente(clienteId);
  if (!telefone) { toast('Este cliente não possui telefone cadastrado.'); return; }
  salvarEstado();
  const emCelular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (emCelular) {
    window.location.href = `whatsapp://send?phone=${telefone}`;
    return;
  }
  window.open(`https://web.whatsapp.com/send?phone=${telefone}`, '_blank', 'noopener,noreferrer');
}

function abrirMapasCliente(clienteId) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  const enderecoPrincipal = enderecoPrincipalCliente(cliente);
  if (!enderecoPrincipal) return;
  const endereco = [enderecoPrincipal, cliente.numero, cliente.complemento, cliente.bairro, cliente.cidade, cliente.estado, cliente.cep].filter(Boolean).join(', ');
  const destino = encodeURIComponent(endereco);
  sheet(`<div class="sheet-header"><div><h2>Abrir endereço</h2><p class="muted small">Escolha o aplicativo de mapas.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="maps-option-list"><a href="https://www.google.com/maps/search/?api=1&query=${destino}" target="_blank" rel="noopener">Google Maps</a><a href="https://maps.apple.com/?q=${destino}" target="_blank" rel="noopener">Mapas Apple</a><a href="https://waze.com/ul?q=${destino}&navigate=yes" target="_blank" rel="noopener">Waze</a></div>`, 'sheet-backdrop-centered');
}

function iconeAcaoCliente(tipo) {
  const base = 'class="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"';
  if (tipo === 'whatsapp') return `<svg ${base}>
    <path fill="#25b944" stroke="#fff" stroke-width="1.6" d="M2 22l1.47-5.27A9.8 9.8 0 1 1 7.2 20.6Z"/>
    <path fill="#fff" stroke="none" d="M8.2 6.35c.35 0 .5.08.68.5l1.05 2.5c.13.32.08.55-.13.82l-.88 1.08c-.15.18-.16.36-.03.58a10.2 10.2 0 0 0 4.08 3.53c.27.12.44.1.61-.12l1.23-1.51c.2-.24.4-.29.7-.16l2.58 1.22c.3.15.41.25.38.58-.09 1.7-1.54 2.85-3.24 2.74-2.53-.18-5.57-2.05-7.69-4.68C5.6 10.9 5.35 8.6 6.91 6.83c.36-.4.71-.48 1.29-.48Z"/>
  </svg>`;
  if (tipo === 'editar') return `<svg ${base}><use href="/recursos/padrao-avanta/icones.svg#editar" /></svg>`;
  return `<svg ${base}><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><path d="M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}

function abrirMenuCliente(clienteId, origem = 'clientes') {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  const emPagamentos = origem === 'pagamentos';
  const semTelefone = emPagamentos && !telefoneCliente(clienteId);
  const acaoStatus = cliente.ativo === false ? 'Ativar cliente' : 'Desativar cliente';
  const opcoes = emPagamentos
    ? `<button type="button" class="secondary payment-whatsapp" ${semTelefone ? 'disabled aria-describedby="avisoSemTelefone"' : ''} onclick="abrirWhatsappCliente('${clienteId}')">${iconeAcaoCliente('whatsapp')} WhatsApp</button>`
    : `<button class="secondary" onclick="fecharSheet();abrirCliente('${clienteId}')">${iconeAcaoCliente('editar')} Editar</button>
       <button class="danger" onclick="alterarStatusCliente('${clienteId}', ${cliente.ativo === false})">${iconeAcaoCliente('desativar')} ${acaoStatus}</button>`;
  sheet(`<div class="sheet-header"><div><h2>${escapeHtml(cliente.nome)}</h2><p class="muted small">${emPagamentos ? 'Ações do cliente' : 'Opções do cliente'}</p></div><button class="close" aria-label="Fechar" onclick="fecharSheet()">×</button></div>
    <div class="client-option-list${emPagamentos ? ' payment-client-actions' : ''}">
      <button type="button" class="primary" onclick="abrirAgendamentoCliente('${clienteId}')">${svgIcon('calendar')} Agendar</button>
      ${opcoes}
    </div>
    ${semTelefone ? '<p id="avisoSemTelefone" class="muted small">Cadastre um telefone em Clientes para usar o WhatsApp.</p>' : ''}`, 'sheet-backdrop-centered');
}

function abrirAgendamentoCliente(clienteId) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  fecharSheet();
  state.agendaClientePreselecionado = cliente.nome || '';
  state.agendaDataFormulario = isoData(new Date());
  state.agendaFormAberto = true;
  render();
}

async function alterarStatusCliente(clienteId, ativar) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  iniciarMutacaoDadosVendas();
  try {
    const dados = { ...cliente, ativo: Boolean(ativar) };
    const salvo = backendAtivo
      ? await executarMutacaoGarantidaVendas('cliente_salvar', dados.id, dados, () => window.VendasDb.saveClient(dados))
      : dados;
    state.clientes = state.clientes.map((item) => item.id === clienteId ? salvo : item);
    await confirmarMutacaoDadosVendas();
    fecharSheet(); render(); toast(ativar ? 'Cliente ativado.' : 'Cliente desativado.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function pedidosDoCliente(clienteId) {
  return state.vendas.filter((venda) => venda.cliente_id === clienteId).sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em));
}

function pedidoEhConsignado(venda) {
  return normalizar(venda.forma_pagamento).includes('consign');
}

function pedidoConsignadoAtivo(venda) {
  if (!pedidoEhConsignado(venda)) return false;
  const status = normalizar(venda.status);
  if (['cancelada', 'convertida'].includes(status)) return false;
  return (venda.itens || []).some((item) => Number(item.quantidade || 0) > 0);
}

function listaPedidosClienteHtml(pedidos, pagina, vazio, aba) {
  const limite = (pagina + 1) * ITENS_POR_LOTE_HISTORICO;
  const itens = pedidos.slice(0, limite);
  if (!itens.length) return `<div class="client-report-empty">${escapeHtml(vazio)}</div>`;
  const tipo = aba === 'consignado' ? 'consignados' : 'pedidos';
  const quantidadeProximoLote = Math.min(ITENS_POR_LOTE_HISTORICO, pedidos.length - limite);
  return `<p class="history-visible-count">Exibindo ${itens.length} de ${pedidos.length} ${tipo}</p><div class="client-report-list">${itens.map((venda) => `<button type="button" class="client-report-row" onclick="abrirPedidoCliente('${venda.id}','${venda.cliente_id}','${aba}',${pagina})"><span><b>${dataBR(venda.criado_em)}</b><small>${escapeHtml(venda.forma_pagamento || 'Não informado')} · ${(venda.itens || []).length} itens</small></span><strong>${moeda(venda.total)}</strong></button>`).join('')}</div>${pedidos.length > limite ? `<button class="ghost client-load-more" onclick="carregarMaisDetalhesCliente('${pedidos[0].cliente_id}', '${aba}', ${pagina})">Carregar mais ${quantidadeProximoLote} ${tipo}</button>` : ''}`;
}

function listaPagamentosClienteHtml(pagamentos, pagina) {
  const limite = (pagina + 1) * ITENS_POR_LOTE_HISTORICO;
  const itens = pagamentos.slice(0, limite);
  if (!itens.length) return '<div class="client-report-empty">Nenhum pagamento registrado.</div>';
  const quantidadeProximoLote = Math.min(ITENS_POR_LOTE_HISTORICO, pagamentos.length - limite);
  return `<p class="history-visible-count">Exibindo ${itens.length} de ${pagamentos.length} pagamentos</p><div class="client-report-list">${itens.map((pagamento) => `<button type="button" class="client-report-row" onclick="abrirPagamentoClienteDetalhe('${pagamento.id}','${pagamento.cliente_id}','pagamentos',${pagina})"><span><b>${dataBR(`${pagamento.data_pagamento}T12:00:00`)}</b><small>${escapeHtml(pagamento.forma_pagamento || 'Não informado')}${Number(pagamento.desconto || 0) > 0 ? ` · desconto ${moeda(pagamento.desconto)}` : ''}</small></span><strong>${moeda(pagamento.valor)}</strong></button>`).join('')}</div>${pagamentos.length > limite ? `<button class="ghost client-load-more" onclick="carregarMaisDetalhesCliente('${pagamentos[0].cliente_id}', 'pagamentos', ${pagina})">Carregar mais ${quantidadeProximoLote} pagamentos</button>` : ''}`;
}

function abrirDetalhesCliente(clienteId, aba = 'resumo', pagina = 0, rolagemConteudo = null) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  window.currentClientDetailTab = aba;
  const todosPedidos = pedidosDoCliente(clienteId);
  const consignados = todosPedidos.filter(pedidoConsignadoAtivo);
  const pedidos = todosPedidos.filter((venda) => !pedidoEhConsignado(venda));
  const pagamentos = pagamentosDoCliente(clienteId);
  const saldo = saldoFinanceiroCliente(clienteId);
  const totalComprado = pedidos.filter((venda) => venda.status !== 'cancelada' && !pedidoSomenteBonificado(venda)).reduce((soma, venda) => soma + Number(venda.total || 0), 0);
  const conteudo = aba === 'resumo'
    ? `<div class="client-summary-grid"><div><small>Débito pendente</small><b>${moeda(saldo.debito)}</b></div><div><small>Consignação</small><b>${moeda(saldo.consignado)}</b></div><div><small>Crédito</small><b>${moeda(saldo.credito)}</b></div><div><small>Total comprado</small><b>${moeda(totalComprado)}</b></div></div>`
    : aba === 'consignado'
      ? listaPedidosClienteHtml(consignados, pagina, 'Nenhum pedido consignado ativo.', 'consignado')
      : aba === 'pedidos'
        ? listaPedidosClienteHtml(pedidos, pagina, 'Nenhum pedido registrado.', 'pedidos')
        : listaPagamentosClienteHtml(pagamentos, pagina);
  sheet(`<div class="sheet-header"><div><h2>${escapeHtml(cliente.nome)}</h2><p class="muted small">Histórico do cliente</p></div><button class="close" onclick="fecharSheet()">×</button></div><nav class="client-detail-tabs"><button class="${aba === 'resumo' ? 'active' : ''}" onclick="abrirDetalhesCliente('${clienteId}','resumo')">Resumo</button><button class="${aba === 'consignado' ? 'active' : ''}" onclick="abrirDetalhesCliente('${clienteId}','consignado')">Consignado</button><button class="${aba === 'pedidos' ? 'active' : ''}" onclick="abrirDetalhesCliente('${clienteId}','pedidos')">Pedidos</button><button class="${aba === 'pagamentos' ? 'active' : ''}" onclick="abrirDetalhesCliente('${clienteId}','pagamentos')">Pagamentos</button></nav><div class="client-detail-content${aba === 'pedidos' || aba === 'pagamentos' ? ' client-history-compact' : ''}">${conteudo}</div>`, 'client-detail-backdrop sheet-backdrop-centered');
  if (Number.isFinite(rolagemConteudo)) {
    requestAnimationFrame(() => {
      const painel = document.querySelector('.client-detail-content');
      if (painel) painel.scrollTop = Number(rolagemConteudo);
    });
  }
}

function carregarMaisDetalhesCliente(clienteId, aba, paginaAtual = 0) {
  const painel = document.querySelector('.client-detail-content');
  abrirDetalhesCliente(clienteId, aba, Number(paginaAtual) + 1, painel?.scrollTop || 0);
}

function voltarParaDetalhesCliente(clienteId = '', aba = '', pagina = 0) {
  if (clienteId && aba) { abrirDetalhesCliente(clienteId, aba, Number(pagina) || 0); return; }
  fecharSheet();
}

function abrirPagamentoClienteDetalhe(pagamentoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0, aposEdicao = false) {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return;
  const cliente = state.clientes.find((item) => item.id === pagamento.cliente_id);
  const resumo = resumoComprovantePagamento(pagamento);
  const descontoHtml = Number(pagamento.desconto || 0) > 0 ? `<div><span>Desconto concedido</span><b>${moeda(pagamento.desconto)}</b></div>` : '';
  sheet(`<div class="sheet-header"><div><h2>Comprovante de pagamento</h2><p class="muted small">Cliente: ${escapeHtml(cliente?.nome || 'não informado')} · ${dataComprovante(pagamento.data_pagamento)}</p></div><button class="close" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">×</button></div><section class="payment-detail-summary receipt-detail-summary"><div><span>Saldo anterior</span><b>${moeda(resumo.saldoAnterior)}</b></div><div><span>Forma de pagamento</span><b>${escapeHtml(pagamento.forma_pagamento || 'Não informado')}</b></div>${descontoHtml}<div class="payment-paid-highlight"><span>Valor pago</span><b>${moeda(pagamento.valor)}</b></div><div class="receipt-current-balance"><span>Saldo atual</span><b>${moeda(resumo.saldoAtual)}</b></div></section><footer class="order-view-actions"><button type="button" class="ghost" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">Fechar</button><button type="button" class="danger" onclick="abrirConfirmacaoExcluirPagamento('${pagamentoId}',${retornoPagina},'${retornoClienteId}','${retornoAba}','detalhe')">Excluir</button><button type="button" class="secondary" onclick="abrirEditarPagamentoCliente('${pagamentoId}',${retornoPagina},'${retornoClienteId}','${retornoAba}')">Editar</button></footer><button class="primary order-share" onclick="compartilharPagamento('${pagamentoId}'${aposEdicao ? ', true' : ''})">${svgIcon('save')} Compartilhar comprovante</button>`, `sheet-backdrop-centered receipt-view-backdrop${aposEdicao ? ' sheet-backdrop-static' : ''}`);
}

function abrirPedidoCliente(pedidoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  if (!venda) return;
  if (pedidoEhConsignado(venda)) {
    abrirConsignadoCliente(venda, retornoClienteId, retornoAba, retornoPagina);
    return;
  }
  const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
  const resumo = resumoComprovantePedido(venda);
  const desconto = Math.max(0, Number(venda.desconto || 0));
  const descontoHtml = desconto > 0 ? `<div><span>Desconto concedido</span><b>${moeda(desconto)}</b></div>` : '';
  const itensHtml = (venda.itens || []).map((item, indice) => {
    const preco = Number(item.preco ?? item.preco_unitario ?? 0);
    const bonificado = itemPedidoBonificado(item);
    const totalItem = bonificado ? 0 : Number(item.total ?? Number(item.quantidade || 0) * preco);
    return `<div class="receipt-order-row ${bonificado ? 'is-bonus' : ''}"><div class="receipt-order-product"><b>${escapeHtml(item.produto_nome)}</b>${bonificado ? '<em>Bonificado</em>' : ''}</div><span class="receipt-order-quantity">${Number(item.quantidade || 0)}</span><span class="receipt-order-price">${bonificado ? '—' : moeda(preco)}</span><strong class="receipt-order-total">${moeda(totalItem)}</strong></div>`;
  }).join('') || '<p class="muted">Sem itens registrados.</p>';
  sheet(`<div class="sheet-header"><div><h2>Comprovante de pedido</h2><p class="muted small">Cliente: ${escapeHtml(cliente?.nome || 'não informado')} · ${dataComprovante(venda.criado_em)}</p></div><button class="close" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">×</button></div><section class="order-view-items receipt-order-table"><header><span>Produto</span><span>Qtd</span><span>Preço</span><span>Total</span></header><div class="receipt-order-scroll">${itensHtml}</div></section><div class="receipt-order-footer"><section class="receipt-balance-summary"><div><span>Saldo anterior</span>${saldoAnteriorPedidoHtml(resumo)}</div>${descontoHtml}<div><span>Pedido</span><b>${moeda(venda.total)}</b></div><div class="receipt-current-balance"><span>Saldo atual</span><b>${moeda(resumo.saldoAtual)}</b></div></section><footer class="order-view-actions"><button type="button" class="ghost" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">Fechar</button><button type="button" class="danger" onclick="confirmarExclusaoPedido('${pedidoId}','${retornoClienteId}','${retornoAba}',${retornoPagina})">Excluir</button><button type="button" class="secondary" onclick="abrirEditarPedido('${pedidoId}')">Editar</button></footer><button class="primary order-share" onclick="compartilharPedido('${pedidoId}')">${svgIcon('save')} Compartilhar comprovante</button></div>`, 'sheet-backdrop-centered receipt-view-backdrop order-view-backdrop');
}

function abrirConsignadoCliente(venda, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
  const itensHtml = (venda.itens || []).map((item) => `
    <div class="consignment-product-row">
      <b>${escapeHtml(item.produto_nome)}</b>
      <strong>${Number(item.quantidade || 0)}</strong>
    </div>
  `).join('') || '<p class="transaction-empty">Nenhum produto em consignação.</p>';
  const possuiItensDisponiveis = (venda.itens || []).some((item) => Number(item.quantidade || 0) > 0);
  sheet(`
    <div class="sheet-header">
      <div><h2>Comprovante de consignado</h2><p class="muted small">Cliente: ${escapeHtml(cliente?.nome || 'não informado')} · ${dataComprovante(venda.criado_em)}</p></div>
      <button class="close" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">×</button>
    </div>
    <div class="consignment-view-layout">
      <section class="consignment-product-table">
        <header><span>Produto</span><span>Quantidade</span></header>
        <div class="consignment-product-scroll">${itensHtml}</div>
      </section>
      <section class="consignment-fixed-summary">
        <div><span>Total em consignação</span><b>${moeda(venda.total)}</b></div>
        <button type="button" class="primary consignment-generate-button" ${possuiItensDisponiveis ? `onclick="abrirConversaoConsignado('${venda.id}','${retornoClienteId}','${retornoAba}',${retornoPagina})"` : 'disabled'}>Gerar pedido</button>
        ${!possuiItensDisponiveis ? '<p>Não há itens disponíveis para gerar um novo pedido.</p>' : ''}
        <button class="primary order-share" onclick="compartilharPedido('${venda.id}')">${svgIcon('save')} Compartilhar comprovante</button>
      </section>
      <footer class="order-view-actions consignment-view-actions">
        <button type="button" class="ghost" onclick="voltarParaDetalhesCliente('${retornoClienteId}','${retornoAba}',${retornoPagina})">Fechar</button>
        <button type="button" class="danger" onclick="confirmarExclusaoPedido('${venda.id}','${retornoClienteId}','${retornoAba}',${retornoPagina})">Excluir</button>
        <button type="button" class="secondary" onclick="abrirEditarPedido('${venda.id}')">Editar</button>
      </footer>
    </div>
  `, 'sheet-backdrop-centered consignment-view-backdrop');
}

function abrirConversaoConsignado(pedidoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  if (!venda || !pedidoEhConsignado(venda)) return;
  const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
  conversaoConsignadoRascunho = {
    pedidoId,
    quantidades: {},
    dataPedido: isoData(new Date()),
    retornoClienteId,
    retornoAba,
    retornoPagina: Number(retornoPagina) || 0,
  };
  const itensHtml = (venda.itens || []).map((item, indice) => `
    <article class="consignment-conversion-row">
      <div><b>${escapeHtml(item.produto_nome)}</b><small>Disponível: ${Number(item.quantidade || 0)}</small></div>
      <div class="consignment-convert-stepper">
        <button type="button" onclick="ajustarConversaoConsignado('${pedidoId}',${indice},-1)" aria-label="Diminuir quantidade de ${escapeAttr(item.produto_nome)}">−</button>
        <b id="consignadoQuantidade${indice}">0</b>
        <button type="button" onclick="ajustarConversaoConsignado('${pedidoId}',${indice},1)" aria-label="Aumentar quantidade de ${escapeAttr(item.produto_nome)}">+</button>
        <small class="consignment-conversion-max">máx. ${Number(item.quantidade || 0)}</small>
      </div>
    </article>
  `).join('');
  sheet(`
    <div class="sheet-header">
      <div><h2>Gerar pedido</h2><p class="muted small">${escapeHtml(cliente?.nome || 'Cliente não informado')}</p></div>
      <button class="close" onclick="abrirPedidoCliente('${pedidoId}','${retornoClienteId}','${retornoAba}',${Number(retornoPagina) || 0})">×</button>
    </div>
    <div class="consignment-conversion-layout">
      <p class="consignment-conversion-help">Informe quanto foi vendido de cada produto. A quantidade não pode ultrapassar o saldo consignado.</p>
      ${campoDataCentralizado('consignadoPedidoData', conversaoConsignadoRascunho.dataPedido, 'Data do pedido')}
      <section class="consignment-conversion-scroll">${itensHtml}</section>
      <div class="consignment-conversion-total"><span>Itens selecionados</span><b id="consignadoTotalSelecionado">0</b></div>
      <footer class="consignment-conversion-actions">
        <div class="consignment-conversion-secondary-actions">
          <button type="button" class="ghost" onclick="abrirPedidoCliente('${pedidoId}','${retornoClienteId}','${retornoAba}',${Number(retornoPagina) || 0})">Cancelar</button>
          <button type="button" class="secondary" onclick="adicionarTodosAoPedidoDoConsignado('${pedidoId}')">Adicionar todos</button>
        </div>
        <button type="button" class="primary" id="consignadoConfirmarPedido" onclick="gerarPedidoDoConsignado('${pedidoId}')" disabled>Confirmar pedido</button>
      </footer>
    </div>
  `, 'sheet-backdrop-centered consignment-conversion-backdrop');
}

function confirmarExclusaoPedido(pedidoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  sheet(`<div class="sheet-header"><div><h2>Excluir pedido?</h2><p class="muted small">Esta ação é definitiva e atualizará todos os cálculos.</p></div><button class="close" onclick="abrirPedidoCliente('${pedidoId}','${retornoClienteId}','${retornoAba}',${retornoPagina})">×</button></div><div class="order-confirm-actions"><button class="danger" onclick="excluirPedido('${pedidoId}','${retornoClienteId}','${retornoAba}',${retornoPagina})">Excluir definitivamente</button><button class="ghost" onclick="abrirPedidoCliente('${pedidoId}','${retornoClienteId}','${retornoAba}',${retornoPagina})">Voltar</button></div>`, 'sheet-backdrop-centered order-confirm-backdrop');
}

async function excluirPedido(pedidoId, retornoClienteId = '', retornoAba = '', retornoPagina = 0) {
  iniciarMutacaoDadosVendas();
  try {
    if (backendAtivo) {
      const exclusao = await executarMutacaoGarantidaVendas('pedido_excluir', pedidoId, { id: pedidoId }, () => window.VendasDb.deleteOrder(pedidoId));
      aplicarEstoquesConfirmadosPedido(exclusao);
    }
    state.vendas = state.vendas.filter((item) => item.id !== pedidoId);
    pedidoClienteRascunho = null; conversaoConsignadoRascunho = null;
    await confirmarMutacaoDadosVendas();
    render(); voltarParaDetalhesCliente(retornoClienteId, retornoAba, retornoPagina); toast('Pedido excluído.');
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function ajustarConversaoConsignado(pedidoId, indice, delta) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  const item = venda?.itens?.[indice];
  if (!item || conversaoConsignadoRascunho?.pedidoId !== pedidoId) return;
  const atual = Number(conversaoConsignadoRascunho?.quantidades?.[indice] || 0);
  conversaoConsignadoRascunho.quantidades[indice] = Math.max(0, Math.min(Number(item.quantidade || 0), atual + Number(delta || 0)));
  const indicador = document.getElementById(`consignadoQuantidade${indice}`);
  if (indicador) indicador.textContent = String(conversaoConsignadoRascunho.quantidades[indice]);
  atualizarResumoConversaoConsignado();
}

function adicionarTodosAoPedidoDoConsignado(pedidoId) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  if (!venda || conversaoConsignadoRascunho?.pedidoId !== pedidoId) return;
  (venda.itens || []).forEach((item, indice) => {
    const quantidade = Math.max(0, Number(item.quantidade || 0));
    conversaoConsignadoRascunho.quantidades[indice] = quantidade;
    const indicador = document.getElementById(`consignadoQuantidade${indice}`);
    if (indicador) indicador.textContent = String(quantidade);
  });
  atualizarResumoConversaoConsignado();
}

function atualizarResumoConversaoConsignado() {
  const totalSelecionado = Object.values(conversaoConsignadoRascunho.quantidades).reduce((soma, quantidade) => soma + Number(quantidade || 0), 0);
  const total = document.getElementById('consignadoTotalSelecionado');
  const confirmar = document.getElementById('consignadoConfirmarPedido');
  if (total) total.textContent = String(totalSelecionado);
  if (confirmar) confirmar.disabled = totalSelecionado <= 0;
}

async function gerarPedidoDoConsignado(pedidoId) {
  const consignado = state.vendas.find((item) => item.id === pedidoId);
  if (!consignado || !pedidoEhConsignado(consignado) || conversaoConsignadoRascunho?.pedidoId !== pedidoId) return;
  const dataPedido = String(document.getElementById('consignadoPedidoData')?.value || conversaoConsignadoRascunho.dataPedido || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataPedido) || dataEhFutura(dataPedido)) {
    toast('Informe uma data válida que não seja futura.');
    return;
  }
  const selecionados = (consignado.itens || []).map((item, indice) => ({ item, quantidade: Number(conversaoConsignadoRascunho?.quantidades?.[indice] || 0) })).filter((registro) => registro.quantidade > 0);
  if (!selecionados.length) { toast('Selecione ao menos uma quantidade para gerar o pedido.'); return; }
  const itensPedido = selecionados.map(({ item, quantidade }) => ({ ...item, id: undefined, quantidade, preco: Number(item.preco ?? item.preco_unitario ?? 0), bonificado: false, desconto: 0, total: quantidade * Number(item.preco ?? item.preco_unitario ?? 0) }));
  const restantes = (consignado.itens || []).map((item, indice) => ({ ...item, quantidade: Number(item.quantidade || 0) - Number(conversaoConsignadoRascunho.quantidades[indice] || 0) })).filter((item) => item.quantidade > 0);
  const subtotalPedido = itensPedido.reduce((soma, item) => soma + item.total, 0);
  const subtotalRestante = restantes.reduce((soma, item) => soma + Number(item.quantidade || 0) * Number(item.preco ?? item.preco_unitario ?? 0), 0);
  const pedido = {
    id: uuidPersistenciaVendas(), cliente_id: consignado.cliente_id, status: 'concluida', subtotal: subtotalPedido, desconto: 0, total: subtotalPedido, forma_pagamento: 'Venda', criado_em: new Date(`${dataPedido}T12:00:00`).toISOString(),
    observacoes: JSON.stringify({ avantalab_pedido: true, tipo: 'venda', descricao: 'Venda originada de consignado', consignado_origem_id: consignado.id }), itens: itensPedido,
  };
  const metadadosConsignado = { ...metadadosPedido(consignado), convertido_parcialmente: true };
  // A conversão preserva os metadados operacionais, não saldos legados que
  // nunca representaram uma cobrança deste consignado.
  delete metadadosConsignado.saldo_anterior;
  delete metadadosConsignado.credito_anterior;
  delete metadadosConsignado.saldo_final;
  const consignadoAtualizado = { ...consignado, itens: restantes, subtotal: subtotalRestante, total: subtotalRestante, status: restantes.length ? 'concluida' : 'convertida', observacoes: JSON.stringify(metadadosConsignado) };
  iniciarMutacaoDadosVendas();
  try {
    const botaoConfirmar = document.getElementById('consignadoConfirmarPedido');
    if (botaoConfirmar) {
      botaoConfirmar.disabled = true;
      botaoConfirmar.textContent = 'Salvando pedido...';
    }
    let salvoPedido = pedido;
    let salvoConsignado = consignadoAtualizado;
    if (backendAtivo) {
      salvoPedido = await window.VendasDb.saveOrder(pedido);
      aplicarEstoquesConfirmadosPedido(salvoPedido);
      try {
        salvoConsignado = await window.VendasDb.updateOrder(consignadoAtualizado);
        aplicarEstoquesConfirmadosPedido(salvoConsignado);
      } catch (error) {
        await window.VendasDb.deleteOrder(salvoPedido.id)
          .then(aplicarEstoquesConfirmadosPedido)
          .catch(() => {});
        throw error;
      }
    }
    state.vendas = [salvoPedido, ...state.vendas.map((item) => item.id === pedidoId ? salvoConsignado : item)];
    conversaoConsignadoRascunho = null;
    await confirmarMutacaoDadosVendas();
    render(); abrirPedidoCliente(salvoPedido.id); toast('Pedido gerado e consignado atualizado.');
  } catch (error) {
    const botaoConfirmar = document.getElementById('consignadoConfirmarPedido');
    if (botaoConfirmar) {
      botaoConfirmar.disabled = false;
      botaoConfirmar.textContent = 'Confirmar pedido';
    }
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function dataComprovante(valorData) {
  const texto = String(valorData || '');
  const data = /^\d{4}-\d{2}-\d{2}$/.test(texto) ? new Date(`${texto}T12:00:00`) : new Date(texto);
  if (Number.isNaN(data.getTime())) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR').format(data);
}

function timestampPedido(venda) {
  const tempo = new Date(venda?.criado_em || 0).getTime();
  return Number.isFinite(tempo) ? tempo : 0;
}

function timestampPagamento(pagamento) {
  const data = pagamento?.data_pagamento ? `${pagamento.data_pagamento}T12:00:00` : pagamento?.criado_em;
  const tempo = new Date(data || 0).getTime();
  return Number.isFinite(tempo) ? tempo : 0;
}

function metadadosPedido(venda) {
  try {
    const dados = JSON.parse(String(venda?.observacoes || ''));
    return dados && typeof dados === 'object' ? dados : {};
  } catch { return {}; }
}

function resumoComprovantePedido(venda) {
  // Um consignado não tem resumo de dívida. Não usar seu retrato legado nem
  // substituí-lo pelo saldo de hoje: ambos podem pertencer a outras vendas.
  if (pedidoEhConsignado(venda)) return null;
  const metadados = metadadosPedido(venda);
  if (Object.prototype.hasOwnProperty.call(metadados, 'saldo_anterior') && Object.prototype.hasOwnProperty.call(metadados, 'saldo_final')) {
    const saldoAnterior = Number(metadados.saldo_anterior || 0);
    const saldoAtual = Number(metadados.saldo_final || 0);
    let creditoAnterior = Math.max(0, Number(metadados.credito_anterior || 0), -saldoAnterior);
    // O retrato antigo salvava só o débito, apagando a informação do crédito.
    // Quando restou débito após uma venda, a diferença revela exatamente o
    // crédito consumido, sem consultar o saldo de hoje nem alterar o pedido.
    if (!Object.prototype.hasOwnProperty.call(metadados, 'credito_anterior')
      && saldoAnterior === 0 && saldoAtual > 0 && pedidoGeraDebito(venda)) {
      creditoAnterior = Math.max(0, Math.round((Number(venda.total || 0) - saldoAtual) * 100) / 100);
    }
    return { saldoAnterior: Math.max(0, saldoAnterior), creditoAnterior, saldoAtual };
  }
  const limite = timestampPedido(venda);
  const debitosAnteriores = state.vendas
    .filter((item) => item.id !== venda.id && item.cliente_id === venda.cliente_id && item.status !== 'cancelada' && pedidoGeraDebito(item) && timestampPedido(item) < limite)
    .reduce((soma, item) => soma + Number(item.total || 0), 0);
  const abatimentosAnteriores = (state.pagamentos || [])
    .filter((item) => item.cliente_id === venda.cliente_id && timestampPagamento(item) < limite)
    .reduce((soma, item) => soma + Number(item.valor || 0) + Number(item.desconto || 0), 0);
  const saldoAnterior = Math.max(0, debitosAnteriores - abatimentosAnteriores);
  const creditoAnterior = Math.max(0, abatimentosAnteriores - debitosAnteriores);
  const saldoAtual = Math.max(0, debitosAnteriores + (pedidoGeraDebito(venda) ? Number(venda.total || 0) : 0) - abatimentosAnteriores);
  return { saldoAnterior, creditoAnterior, saldoAtual };
}

function saldoAnteriorPedidoHtml(resumo) {
  if (resumo.creditoAnterior > 0) {
    return `<b class="receipt-previous-credit"><span class="receipt-credit-badge">CRÉDITO</span><span>${moeda(resumo.creditoAnterior)}</span></b>`;
  }
  return `<b>${moeda(resumo.saldoAnterior)}</b>`;
}

function resumoFinanceiroParaConfirmarPagamento(pagamento) {
  const pedidosAtivos = pedidosDoCliente(pagamento.cliente_id)
    .filter((item) => item.status !== 'cancelada' && pedidoGeraDebito(item));
  const totalDebitos = pedidosAtivos.reduce((soma, item) => soma + Number(item.total || 0), 0);
  const abatimentosDosOutrosPagamentos = pagamentosDoCliente(pagamento.cliente_id)
    .filter((item) => item.id !== pagamento.id)
    .reduce((soma, item) => soma + Number(item.valor || 0) + Number(item.desconto || 0), 0);
  const saldoAnterior = Math.max(0, totalDebitos - abatimentosDosOutrosPagamentos);
  return {
    saldoAnterior,
    saldoAtual: Math.max(0, saldoAnterior - Number(pagamento.valor || 0) - Number(pagamento.desconto || 0)),
  };
}

function saldoHistoricoComprovantePagamento(pagamento) {
  const instante = (registro) => Date.parse(registro.criado_em || '');
  const limite = instante(pagamento);
  if (!Number.isFinite(limite)) return null;

  const pedidos = pedidosDoCliente(pagamento.cliente_id)
    .filter((item) => item.status !== 'cancelada' && pedidoGeraDebito(item));
  const outrosPagamentos = pagamentosDoCliente(pagamento.cliente_id)
    .filter((item) => item.id !== pagamento.id);
  const centavos = (valor) => Math.round(Number(valor ?? 0) * 100);
  const pedidosLegados = pedidos.filter((item) => !Number.isFinite(Date.parse(item.registrado_em || '')));
  if (pedidosLegados.length) {
    // Para o último recebimento, a ficha pode conferir o saldo pelos lançamentos
    // ativos mesmo quando pedidos antigos só têm uma data comercial.
    // Se houver movimento posterior, não usar o saldo de hoje como histórico.
    const dataPagamento = timestampPagamento(pagamento);
    if (!dataPagamento || pedidos.some((item) => item.__avantaPendenteOffline)
      || outrosPagamentos.some((item) => item.__avantaPendenteOffline
        || !Number.isFinite(instante(item)) || instante(item) >= limite)
      || pedidos.some((item) => Date.parse(item.registrado_em || '') >= limite)
      || pedidosLegados.some((item) => !timestampPedido(item) || timestampPedido(item) >= dataPagamento)) return null;

    const saldo = pedidos.reduce((soma, item) => soma + centavos(item.total), 0)
      - outrosPagamentos.reduce((soma, item) => soma + centavos(item.valor) + centavos(item.desconto), 0);
    return calcularSaldosDoComprovantePagamento(pagamento, saldo);
  }

  let saldo = 0;
  for (const [registros, abatimento] of [[pedidos, false], [outrosPagamentos, true]]) {
    for (const item of registros) {
      const data = abatimento ? instante(item) : Date.parse(item.registrado_em || '');
      // Nos pedidos, criado_em pode guardar a data comercial escolhida na tela.
      // Sem ordem comprovada, manter o retrato gravado. A data comercial
      // pode ser editada e não desempata lançamentos incluídos juntos.
      if (!Number.isFinite(data) || data === limite) return null;
      if (data > limite) continue;
      if (item.__avantaPendenteOffline) return null;
      saldo += abatimento ? -centavos(item.valor) - centavos(item.desconto) : centavos(item.total);
    }
  }

  return calcularSaldosDoComprovantePagamento(pagamento, saldo);
}

function calcularSaldosDoComprovantePagamento(pagamento, saldo) {
  const abatimentoAtual = Math.round(Number(pagamento.valor ?? 0) * 100)
    + Math.round(Number(pagamento.desconto ?? 0) * 100);
  if (!Number.isFinite(saldo) || !Number.isFinite(abatimentoAtual)) return null;
  return {
    saldoAnterior: Math.max(0, saldo) / 100,
    saldoAtual: Math.max(0, saldo - abatimentoAtual) / 100,
  };
}

function resumoComprovantePagamento(pagamento) {
  const historico = saldoHistoricoComprovantePagamento(pagamento);
  if (historico) return historico;
  if (pagamento?.comprovante_financeiro_confirmado) {
    return {
      saldoAnterior: Number(pagamento.saldo_anterior || 0),
      saldoAtual: Number(pagamento.saldo_final || 0),
    };
  }
  // Compatibilidade com lançamentos antigos sem sequência nem retrato gravado.
  return resumoFinanceiroParaConfirmarPagamento(pagamento);
}

function caminhoRetanguloArredondado(ctx, x, y, largura, altura, raio) {
  const r = Math.min(raio, largura / 2, altura / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + largura, y, x + largura, y + altura, r);
  ctx.arcTo(x + largura, y + altura, x, y + altura, r);
  ctx.arcTo(x, y + altura, x, y, r);
  ctx.arcTo(x, y, x + largura, y, r);
  ctx.closePath();
}

function textoCanvasLimitado(ctx, texto, larguraMaxima) {
  const original = String(texto || '');
  if (ctx.measureText(original).width <= larguraMaxima) return original;
  let reduzido = original;
  while (reduzido.length > 1 && ctx.measureText(`${reduzido}…`).width > larguraMaxima) reduzido = reduzido.slice(0, -1);
  return `${reduzido}…`;
}

function criarCanvasComprovante({ empresa = '', titulo, tituloDetalhes = 'Detalhes', cliente, data, etiqueta = '', temaEtiqueta = 'azul', tipo = 'pedido', linhas = [], resumo = [], resumoSemTitulo = false, ocultarDetalhes = false }) {
  const consignado = tipo === 'consignado';
  // Proteção adicional para chamadas antigas durante a atualização do PWA.
  if (consignado) resumo = resumo.filter((linha) => linha.destaque === 'principal');
  const clienteExibido = primeiroNomeClienteComprovante(cliente);
  const linhasExibidas = linhas.slice(0, 44);
  if (linhas.length > linhasExibidas.length) linhasExibidas.push({ principal: `+ ${linhas.length - linhasExibidas.length} itens adicionais`, secundario: '', valor: '' });
  const linhasRegulares = resumo.filter((linha) => !linha.destaque);
  const linhaPrincipal = resumo.find((linha) => linha.destaque === 'principal');
  const linhaSaldo = resumo.find((linha) => linha.destaque === 'saldo');
  const complementoPrincipal = linhaPrincipal?.complemento;
  const largura = 1080;
  const alturaBlocoResumoRegular = linhasRegulares.length ? (resumoSemTitulo ? 75 : 97) + linhasRegulares.length * 72 : 0;
  const yAntesDosDetalhes = 278
    + (etiqueta ? 116 : 0)
    + alturaBlocoResumoRegular
    + (linhaPrincipal ? (complementoPrincipal ? 240 : 180) : 0)
    + (linhaSaldo ? 192 : 0);
  const yDetalhes = yAntesDosDetalhes + (ocultarDetalhes ? 0 : 22);
  const alturaDetalhes = ocultarDetalhes ? 0 : Math.max(112, 26 + linhasExibidas.length * 90);
  const yRodape = ocultarDetalhes ? yAntesDosDetalhes + 70 : yDetalhes + alturaDetalhes + 70;
  const altura = yRodape + 78;
  const canvas = document.createElement('canvas');
  canvas.width = largura; canvas.height = altura;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível gerar o comprovante.');
  ctx.fillStyle = consignado ? '#F8F5FC' : '#f3f7fb'; ctx.fillRect(0, 0, largura, altura);
  const gradiente = ctx.createLinearGradient(0, 0, largura, 228);
  gradiente.addColorStop(0, consignado ? '#48206D' : '#0A1F44'); gradiente.addColorStop(1, consignado ? '#8550B5' : '#1687D9');
  ctx.fillStyle = gradiente; ctx.fillRect(0, 0, largura, 228);
  const nomeEmpresa = String(empresa || state.acessoVendas?.empresa_nome || 'AvantaLab').trim();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${nomeEmpresa.length > 28 ? 36 : nomeEmpresa.length > 20 ? 42 : 50}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(textoCanvasLimitado(ctx, nomeEmpresa.toUpperCase(), 900), largura / 2, 82); ctx.textAlign = 'left';
  ctx.font = '700 31px Arial, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillText(textoCanvasLimitado(ctx, `Cliente: ${clienteExibido}`, 640), 64, 174);
  ctx.textAlign = 'right'; ctx.fillText(data, 1016, 174); ctx.textAlign = 'left';
  let y = 278;
  if (etiqueta) {
    ctx.font = '900 33px Arial, sans-serif';
    const larguraEtiqueta = ctx.measureText(etiqueta).width + 66;
    const xEtiqueta = (largura - larguraEtiqueta) / 2;
    caminhoRetanguloArredondado(ctx, xEtiqueta, y - 33, larguraEtiqueta, 62, 31);
    ctx.fillStyle = consignado ? '#F3EDF9' : temaEtiqueta === 'verde' ? '#dcfce7' : '#dff4ff'; ctx.fill();
    ctx.fillStyle = consignado ? '#683893' : temaEtiqueta === 'verde' ? '#166534' : '#075985'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(etiqueta, largura / 2, y - 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; y += 116;
  }

  if (linhasRegulares.length) {
    if (!resumoSemTitulo) {
      ctx.fillStyle = '#0A1F44'; ctx.font = '900 29px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Resumo financeiro', largura / 2, y + 13); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      y += 22;
    }
    caminhoRetanguloArredondado(ctx, 48, y, 984, alturaBlocoResumoRegular, 26);
    ctx.fillStyle = '#fff'; ctx.fill();
    y += 45;
    linhasRegulares.forEach((linha, indice) => {
      if (indice) { ctx.strokeStyle = '#e1e9f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(78, y - 27); ctx.lineTo(1002, y - 27); ctx.stroke(); }
      ctx.fillStyle = '#526477'; ctx.font = '750 30px Arial, sans-serif'; ctx.fillText(linha.rotulo, 88, y + 14);
      ctx.font = '850 36px Arial, sans-serif';
      if (linha.credito) {
        const xCredito = 992 - ctx.measureText(linha.valor).width - 170;
        caminhoRetanguloArredondado(ctx, xCredito, y - 16, 150, 40, 20);
        ctx.fillStyle = '#dcfce7'; ctx.fill();
        ctx.fillStyle = '#166534'; ctx.font = '800 20px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CRÉDITO', xCredito + 75, y + 12);
      }
      ctx.fillStyle = '#0A1F44'; ctx.textAlign = 'right'; ctx.font = '850 36px Arial, sans-serif'; ctx.fillText(linha.valor, 992, y + 15); ctx.textAlign = 'left';
      y += 72;
    });
    y += 30;
  }
  if (linhaPrincipal) {
    ctx.fillStyle = '#0A1F44'; ctx.font = '900 27px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(linhaPrincipal.tituloDestaque || 'Lançamento registrado', largura / 2, y + 13); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y += 22;
    const alturaDestaquePrincipal = complementoPrincipal ? 176 : 116;
    caminhoRetanguloArredondado(ctx, 48, y, 984, alturaDestaquePrincipal, 26);
    const destaqueGradiente = ctx.createLinearGradient(48, y, 1032, y + 116);
    destaqueGradiente.addColorStop(0, consignado ? '#683893' : '#075985'); destaqueGradiente.addColorStop(1, consignado ? '#8550B5' : '#1687D9');
    ctx.fillStyle = destaqueGradiente; ctx.fill(); ctx.strokeStyle = consignado ? '#CFACF2' : '#38bdf8'; ctx.lineWidth = 3; ctx.stroke();
    const temSubtituloPrincipal = Boolean(linhaPrincipal.subtitulo);
    ctx.fillStyle = '#dff5ff'; ctx.font = '800 29px Arial, sans-serif'; ctx.fillText(linhaPrincipal.rotulo, 84, y + (temSubtituloPrincipal ? 45 : 70));
    if (linhaPrincipal.subtitulo) { ctx.fillStyle = '#bae6fd'; ctx.font = '650 21px Arial, sans-serif'; ctx.fillText(textoCanvasLimitado(ctx, linhaPrincipal.subtitulo, 470), 84, y + 81); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.font = '900 48px Arial, sans-serif'; ctx.fillText(linhaPrincipal.valor, 996, y + 70); ctx.textAlign = 'left';
    if (complementoPrincipal) {
      if (consignado) {
        ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(84, y + 92); ctx.lineTo(996, y + 92); ctx.stroke();
      } else {
        caminhoRetanguloArredondado(ctx, 68, y + 108, 944, 52, 26);
        ctx.fillStyle = tipo === 'pagamento' ? '#DCEFFF' : '#DDF6E8'; ctx.fill();
      }
      const corDesconto = tipo === 'pagamento' ? '#0A2F6B' : '#125B3D';
      ctx.fillStyle = consignado ? '#dff5ff' : corDesconto; ctx.font = '750 27px Arial, sans-serif'; ctx.fillText(complementoPrincipal.rotulo, 84, y + 140);
      ctx.fillStyle = consignado ? '#fff' : corDesconto; ctx.textAlign = 'right'; ctx.font = '850 38px Arial, sans-serif'; ctx.fillText(complementoPrincipal.valor, 996, y + 142); ctx.textAlign = 'left';
    }
    y += complementoPrincipal ? 218 : 158;
  }
  if (linhaSaldo) {
    ctx.fillStyle = '#0A1F44'; ctx.font = '900 27px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Situação após o lançamento', largura / 2, y + 13); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y += 22;
    caminhoRetanguloArredondado(ctx, 48, y, 984, 124, 26);
    ctx.fillStyle = consignado ? '#48206D' : '#073555'; ctx.fill(); ctx.strokeStyle = consignado ? '#CFACF2' : '#5ed7ff'; ctx.lineWidth = 4; ctx.stroke();
    const temSubtituloSaldo = Boolean(linhaSaldo.subtitulo);
    ctx.fillStyle = '#e4f7ff'; ctx.font = '850 33px Arial, sans-serif'; ctx.fillText(linhaSaldo.rotulo, 84, y + (temSubtituloSaldo ? 49 : 72));
    if (temSubtituloSaldo) { ctx.fillStyle = '#bdeaff'; ctx.font = '650 21px Arial, sans-serif'; ctx.fillText(linhaSaldo.subtitulo, 84, y + 86); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.font = '900 48px Arial, sans-serif'; ctx.fillText(linhaSaldo.valor, 996, y + 72); ctx.textAlign = 'left';
    y += 170;
  }

  if (!ocultarDetalhes) {
    ctx.fillStyle = '#0A1F44'; ctx.font = '900 32px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(linhasExibidas.length ? tituloDetalhes : 'Informações', largura / 2, y + 10); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y += 22;
    caminhoRetanguloArredondado(ctx, 48, y, 984, alturaDetalhes, 26);
    ctx.fillStyle = '#fff'; ctx.fill();
    y += 54;
    ctx.font = '750 28px Arial, sans-serif';
    linhasExibidas.forEach((linha, indice) => {
      if (indice) { ctx.strokeStyle = '#e1e9f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(78, y - 27); ctx.lineTo(1002, y - 27); ctx.stroke(); }
      ctx.font = '750 28px Arial, sans-serif';
      const principal = textoCanvasLimitado(ctx, linha.principal, linha.bonificado ? 380 : 600);
      ctx.fillStyle = '#172033'; ctx.fillText(principal, 78, y + 5);
      if (linha.bonificado) {
        const xBonificado = Math.min(78 + ctx.measureText(principal).width + 18, 488);
        caminhoRetanguloArredondado(ctx, xBonificado, y - 25, 178, 38, 19);
        ctx.fillStyle = '#ffedd5'; ctx.fill();
        ctx.fillStyle = '#9a3412'; ctx.font = '900 18px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BONIFICADO', xBonificado + 89, y + 1); ctx.textAlign = 'left';
      }
      if (linha.secundario) { ctx.fillStyle = '#64748b'; ctx.font = '650 23px Arial, sans-serif'; ctx.fillText(textoCanvasLimitado(ctx, linha.secundario, 600), 78, y + 39); ctx.font = '750 28px Arial, sans-serif'; }
      ctx.fillStyle = '#1687D9'; ctx.textAlign = 'right'; ctx.font = '850 30px Arial, sans-serif'; ctx.fillText(linha.valor || '', 1002, y + 10); ctx.textAlign = 'left'; ctx.font = '750 28px Arial, sans-serif';
      y += 90;
    });
  }
  ctx.font = '700 20px Arial, sans-serif';
  const rodape = textoCanvasLimitado(ctx, `${titulo} - ${clienteExibido}`, 820);
  const larguraPilulaRodape = Math.min(936, Math.max(320, Math.ceil(ctx.measureText(rodape).width) + 72));
  const xPilulaRodape = (largura - larguraPilulaRodape) / 2;
  caminhoRetanguloArredondado(ctx, xPilulaRodape, yRodape - 47, larguraPilulaRodape, 72, 36);
  ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#DCE6F0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#0A2F6B'; ctx.textAlign = 'center'; ctx.fillText(rodape, largura / 2, yRodape); ctx.textAlign = 'left';
  return canvas;
}

async function compartilharCanvasComprovante(canvas, nomeArquivo, mensagem) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Não foi possível gerar a imagem do comprovante.');
  const arquivo = new File([blob], nomeArquivo, { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [arquivo] }))) {
    try { await navigator.share({ files: [arquivo], title: mensagem, text: mensagem }); return true; }
    catch (error) { if (error?.name === 'AbortError') return false; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = nomeArquivo; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('Imagem do comprovante gerada.');
  return true;
}

function primeiroNomeClienteComprovante(nome) {
  return String(nome || '').trim().split(/\s+/)[0] || 'Cliente';
}

function detalheQuantidadeItemComprovante(item) {
  const quantidade = Number(item?.quantidade || 0);
  if (!Number.isFinite(quantidade) || quantidade < 2) return '';
  return `${quantidade} × ${moeda(item.preco || item.preco_unitario)}`;
}

async function compartilharPedido(pedidoId) {
  const venda = state.vendas.find((item) => item.id === pedidoId);
  if (!venda) return false;
  await window.__avantalabCarregarComprovantesVendas?.().catch(() => undefined);
  const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
  const consignado = pedidoEhConsignado(venda);
  const resumo = consignado ? null : resumoComprovantePedido(venda);
  const desconto = Math.max(0, Number(venda.desconto || 0));
  const linhas = (venda.itens || []).map((item) => ({
    principal: item.produto_nome || 'Produto',
    bonificado: itemPedidoBonificado(item),
    secundario: detalheQuantidadeItemComprovante(item),
    valor: moeda(itemPedidoBonificado(item) ? 0 : Number(item.total ?? Number(item.quantidade || 0) * Number(item.preco || item.preco_unitario || 0))),
  }));
  const titulo = consignado ? 'Comprovante de consignado' : 'Comprovante de pedido';
  const tituloDetalhes = consignado ? 'Detalhes do consignado' : 'Detalhes do pedido';
  const dadosComprovante = {
    empresa: nomeEmpresaParaComprovantes(),
    cliente: cliente?.nome || 'Cliente não informado',
    data: dataComprovante(venda.criado_em),
    ...(!consignado ? {
      saldoAnterior: moeda(resumo.creditoAnterior > 0 ? resumo.creditoAnterior : resumo.saldoAnterior),
      saldoAnteriorCredito: resumo.creditoAnterior > 0,
      saldoAtual: moeda(resumo.saldoAtual),
    } : {}),
    valorPedido: moeda(venda.total),
    desconto: desconto > 0 ? moeda(desconto) : '',
    titulo,
    tipo: consignado ? 'consignado' : 'pedido',
    itens: linhas,
  };
  // O V2 recebe somente dados já calculados e formatados pela mesma rotina.
  // O fallback protege o compartilhamento em uma transição de cache do PWA.
  const canvas = window.OrderReceiptV2?.criarCanvas
    ? await window.OrderReceiptV2.criarCanvas(dadosComprovante)
    : criarCanvasComprovante({
      ...dadosComprovante,
      titulo,
      tituloDetalhes,
      etiqueta: consignado ? 'Consignado registrado com sucesso!' : 'Pedido registrado com sucesso!',
      temaEtiqueta: 'verde',
      linhas,
      resumo: [
        ...(!consignado ? [{ rotulo: 'Saldo anterior', valor: dadosComprovante.saldoAnterior, credito: dadosComprovante.saldoAnteriorCredito }] : []),
        { rotulo: consignado ? 'Valor do consignado' : 'Valor do pedido', valor: dadosComprovante.valorPedido, destaque: 'principal', tituloDestaque: consignado ? 'Consignado registrado' : 'Pedido registrado', ...(desconto > 0 ? { complemento: { rotulo: 'Desconto concedido', valor: dadosComprovante.desconto } } : {}) },
        ...(!consignado ? [{ rotulo: 'Saldo atual', valor: dadosComprovante.saldoAtual, destaque: 'saldo' }] : []),
      ],
    });
  const compartilhado = await compartilharCanvasComprovante(canvas, `${consignado ? 'consignado' : 'pedido'}-${String(venda.id).slice(0, 8)}.png`, titulo);
  if (compartilhado) fecharSheet();
  return compartilhado;
}

async function compartilharPagamento(pagamentoId, manterAberto = false) {
  const pagamento = (state.pagamentos || []).find((item) => item.id === pagamentoId);
  if (!pagamento) return false;
  await window.__avantalabCarregarComprovantesVendas?.().catch(() => undefined);
  const cliente = state.clientes.find((item) => item.id === pagamento.cliente_id);
  const resumo = resumoComprovantePagamento(pagamento);
  const desconto = Number(pagamento.desconto || 0);
  const dadosComprovante = {
    empresa: nomeEmpresaParaComprovantes(),
    cliente: cliente?.nome || 'Cliente não informado',
    data: dataComprovante(pagamento.data_pagamento),
    saldoAnterior: moeda(resumo.saldoAnterior),
    // O desconto é uma linha própria do pagamento registrado; não deve ser
    // incorporado ao valor efetivamente recebido.
    valorPago: moeda(pagamento.valor),
    saldoAtual: moeda(resumo.saldoAtual),
    formaPagamento: pagamento.forma_pagamento || 'Não informado',
    desconto: desconto > 0 ? moeda(desconto) : '',
    rotuloValorPago: 'Valor pago',
  };
  // O V2 só recebe valores já formatados. O fallback preserva a exportação se
  // o PWA estiver entre as versões de cache durante a atualização.
  const canvas = window.PaymentReceiptV2?.criarCanvas
    ? await window.PaymentReceiptV2.criarCanvas(dadosComprovante)
    : criarCanvasComprovante({
      ...dadosComprovante,
      titulo: 'Comprovante de pagamento',
      tipo: 'pagamento',
      etiqueta: 'Pagamento registrado com sucesso!',
      temaEtiqueta: 'verde',
      resumoSemTitulo: true,
      ocultarDetalhes: true,
      resumo: [
        { rotulo: 'Saldo anterior', valor: dadosComprovante.saldoAnterior },
        { rotulo: dadosComprovante.rotuloValorPago, subtitulo: `Forma de pagamento: ${dadosComprovante.formaPagamento}`, valor: dadosComprovante.valorPago, destaque: 'principal', tituloDestaque: 'Pagamento registrado', ...(desconto > 0 ? { complemento: { rotulo: 'Desconto concedido', valor: dadosComprovante.desconto } } : {}) },
        { rotulo: 'Saldo atual', valor: dadosComprovante.saldoAtual, destaque: 'saldo' },
      ],
    });
  const compartilhado = await compartilharCanvasComprovante(canvas, `pagamento-${String(pagamento.id).slice(0, 8)}.png`, 'Comprovante de pagamento');
  if (compartilhado && !manterAberto) fecharSheet();
  return compartilhado;
}

function clientesPagamentosFiltrados() {
  const pesquisa = normalizar(buscaAplicada);
  const ultimaDataPorCliente = new Map();
  (state.pagamentos || []).forEach((pagamento) => {
    if (!pagamento.cliente_id) return;
    const referencia = `${pagamento.data_pagamento || ''}|${pagamento.criado_em || ''}`;
    const atual = ultimaDataPorCliente.get(pagamento.cliente_id) || '';
    if (referencia > atual) ultimaDataPorCliente.set(pagamento.cliente_id, referencia);
  });
  return state.clientes
    .filter((cliente) => {
      const correspondePesquisa = !pesquisa || [cliente.nome, cliente.telefone, cliente.email].some((valorItem) => normalizar(valorItem).includes(pesquisa));
      if (!correspondePesquisa) return false;
      const saldo = saldoFinanceiroCliente(cliente.id);
      if (filtroPagamentos === 'debito') return saldo.debito > 0.009;
      if (filtroPagamentos === 'credito') return saldo.credito > 0.009;
      if (filtroPagamentos === 'ultimo_pagamento') return ultimaDataPorCliente.has(cliente.id);
      return true;
    })
    .sort((a, b) => {
      if (filtroPagamentos === 'debito' || filtroPagamentos === 'credito') {
        const campo = filtroPagamentos;
        const diferenca = Number(saldoFinanceiroCliente(a.id)[campo] || 0) - Number(saldoFinanceiroCliente(b.id)[campo] || 0);
        return ordemPagamentos === 'asc' ? diferenca : -diferenca;
      }
      if (filtroPagamentos === 'ultimo_pagamento') {
        const comparacao = String(ultimaDataPorCliente.get(a.id) || '').localeCompare(String(ultimaDataPorCliente.get(b.id) || ''));
        return ordemPagamentos === 'asc' ? comparacao : -comparacao;
      }
      const comparacao = String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' });
      return ordemPagamentos === 'asc' ? comparacao : -comparacao;
    });
}

function carregarMaisClientesPagamentos() {
  limiteClientesPagamentos += 10;
  render();
}

function renderPagamentos() {
  const todosClientes = clientesPagamentosFiltrados();
  const clientes = todosClientes.slice(0, limiteClientesPagamentos);
  const quantidadeProximoLote = Math.min(ITENS_POR_LOTE_HISTORICO, todosClientes.length - clientes.length);
  const mensagemVazia = buscaAplicada
    ? '<h3>Nenhum cliente encontrado</h3><p>Revise o texto pesquisado e tente novamente.</p>'
    : '<h3>Nenhum pagamento registrado</h3><p>Pesquise um cliente para registrar o primeiro recebimento.</p>';
  const rotuloOrdem = 'Ordem';
  const indicadorResultados = `<div class="module-stats payment-results-stats" aria-live="polite"><span>Exibindo <b>${clientes.length}</b> de <b>${todosClientes.length}</b> clientes</span></div>`;
  return `<section class="module-page pagamentos-page"><div class="module-sticky-head"><div class="module-title pagamentos-title"><div><h2>Pagamentos</h2><p>Gerencie pagamentos, débitos e créditos.</p></div><button type="button" class="payment-order-button" onclick="alternarOrdemPagamentos()">${svgIcon('filter')}${rotuloOrdem}${svgIcon('chevron-down')}</button></div>${renderBarraBuscaPagamentos()}<nav class="order-type-filters payment-type-filters" aria-label="Filtrar pagamentos por situação">${botaoFiltroPagamentos('todos', 'Todos')}${botaoFiltroPagamentos('debito', 'Com débito')}${botaoFiltroPagamentos('credito', 'Com crédito')}${botaoFiltroPagamentos('ultimo_pagamento', 'Último pagamento')}</nav>${indicadorResultados}</div>${clientes.length ? `<section class="debt-card-grid">${clientes.map(renderClienteDebito).join('')}</section>${todosClientes.length > clientes.length ? `<button type="button" class="ghost payment-clients-more" onclick="carregarMaisClientesPagamentos()">Carregar mais ${quantidadeProximoLote} clientes</button>` : ''}` : `<article class="publication-empty"><span>${svgIcon('users')}</span>${mensagemVazia}</article>`}</section>`;
}

function alternarOrdemPagamentos() {
  ordemPagamentos = ordemPagamentos === 'asc' ? 'desc' : 'asc';
  render();
}

function botaoFiltroPagamentos(tipo, rotulo) {
  return `<button type="button" class="${filtroPagamentos === tipo ? 'active' : ''}" onclick="selecionarFiltroPagamentos('${tipo}')">${escapeHtml(rotulo)}</button>`;
}

function selecionarFiltroPagamentos(tipo) {
  filtroPagamentos = ['todos', 'debito', 'credito', 'ultimo_pagamento'].includes(tipo) ? tipo : 'todos';
  limiteClientesPagamentos = 10;
  render();
}

function renderClienteDebito(c) {
  const saldo = saldoFinanceiroCliente(c.id);
  const ultimoPagamento = pagamentosDoCliente(c.id)[0];
  const dataUltimoPagamento = ultimoPagamento ? dataCompactaBR(`${ultimoPagamento.data_pagamento}T12:00:00`) : '—';
  return `<article class="debt-card"><header><span>${svgIcon('user')}</span><div><h3>${escapeHtml(c.nome)}</h3></div><button type="button" class="client-more" aria-label="Ações do cliente" aria-haspopup="dialog" onclick="abrirMenuCliente('${c.id}','pagamentos')">⋮</button></header><div class="debt-values"><div class="pending"><small>Pendente</small><b>${moeda(saldo.debito)}</b></div><div class="consigned"><small>Consignado</small><b>${moeda(saldo.consignado)}</b></div><div class="credit"><small>Crédito</small><b>${moeda(saldo.credito)}</b></div><div class="last-payment"><small>Último pagamento</small><b>${dataUltimoPagamento}</b></div></div><div class="debt-actions">
    <button type="button" class="debt-details debt-register primary" onclick="abrirPagamentoCliente('${c.id}')">${svgIcon('dollar')}<span>Registrar pagamento</span></button>
    <button type="button" class="debt-details debt-history" aria-haspopup="dialog" onclick="abrirDetalhesCliente('${c.id}')">${svgIcon('eye')}<span>Ver detalhes</span></button>
  </div></article>`;
}

function renderVender() {
  const produtos = produtosFiltrados();
  const totalCarrinho = state.carrinho.reduce((s, item) => s + item.quantidade * item.preco, 0);
  return `
    <section class="module-page">
      <div class="module-title"><div><h2>Novo Pedido</h2><p>Selecione os produtos e finalize a venda para o cliente.</p></div><button class="primary" onclick="abrirCarrinho()">${svgIcon('shopping-cart')} Carrinho · ${moeda(totalCarrinho)}</button></div>
      ${renderBarraBusca('Pesquisar', 'Ordem Alfabética')}
      <div class="module-stats"><span><b>${state.carrinho.reduce((s, item) => s + item.quantidade, 0)}</b> itens no carrinho</span><span>Finalize o pedido após selecionar o cliente</span></div>
      <section class="product-grid module-product-grid">
        ${produtos.length ? produtos.map(renderProdutoVenda).join('') : empty('Cadastre ou importe produtos antes de vender.')}
      </section>
    </section>
  `;
}

function renderProdutoVenda(p) {
  const preco = Number(p.preco || 0);
  return `
    <article class="product-card">
      <div class="product-image-wrap" onclick="adicionarCarrinho('${p.id}')">
        ${p.imagem_url ? `<img class="product-image" src="${escapeAttr(p.imagem_url)}" alt="${escapeAttr(p.nome)}" />` : '<div class="product-placeholder">🛍️</div>'}
        <span class="product-badge">${escapeHtml(p.categoria || 'Geral')}</span>
      </div>
      <div class="product-content">
        <h3>${escapeHtml(p.nome)}</h3>
        <p class="row-sub">Estoque ${p.estoque ?? '—'}</p>
        <p class="product-price">${moeda(preco)}</p>
        <div class="product-actions">
          <button class="ghost" onclick="abrirProduto('${p.id}')">Ver</button>
          <button class="primary" onclick="adicionarCarrinho('${p.id}')">Comprar</button>
        </div>
      </div>
    </article>
  `;
}

function renderVendas() {
  const vendas = pedidosFiltrados();
  const exibidas = vendas.slice(0, limitePedidos);
  const quantidadeProximoLote = Math.min(ITENS_POR_LOTE_HISTORICO, vendas.length - exibidas.length);
  const rotuloProximoLote = filtroPedidos === 'consignados'
    ? 'consignados'
    : filtroPedidos === 'bonificacoes'
      ? 'bonificações'
      : 'pedidos';
  return `
    <section class="module-page pedidos-page">
      <div class="module-sticky-head">
        <div class="module-title pedidos-title"><div><h2>Pedidos</h2><p>Acompanhe todos os pedidos registrados.</p></div><span class="orders-title-actions"><button type="button" class="primary" onclick="abrirNovoPedidoGeral()">${svgIcon('plus')} Novo pedido</button></span></div>
        ${renderBarraBuscaPedidos()}
        <nav class="order-type-filters" aria-label="Filtrar pedidos por tipo">
          ${botaoFiltroPedidos('todos', 'Todos')}
          ${botaoFiltroPedidos('pedidos', 'Pedidos')}
          ${botaoFiltroPedidos('bonificacoes', 'Bonificações')}
          ${botaoFiltroPedidos('consignados', 'Consignados')}
        </nav>
        <div class="module-stats payment-results-stats order-results-summary"><span aria-live="polite">Exibindo <b>${Math.min(exibidas.length, vendas.length)}</b> de <b>${vendas.length}</b> pedidos</span><label class="payment-order-button order-sort-control">${svgIcon('filter')}<select aria-label="Ordenar pedidos" onchange="selecionarOrdemPedidos(this.value)">${opcoesOrdemPedidos()}</select>${svgIcon('chevron-down')}</label></div>
      </div>
      <div class="orders-card-grid">${exibidas.length ? exibidas.map(renderVenda).join('') : '<div class="table-empty orders-empty">Nenhum pedido encontrado.</div>'}</div>
      ${vendas.length > exibidas.length ? `<button class="ghost orders-load-more" onclick="carregarMaisPedidos()">Carregar mais ${quantidadeProximoLote} ${rotuloProximoLote}</button>` : ''}
    </section>
  `;
}

function tipoPedido(venda) {
  if (pedidoEhConsignado(venda)) return 'consignados';
  if ((venda.itens || []).some(itemPedidoBonificado)) return 'bonificacoes';
  const metadados = metadadosPedido(venda);
  const temBonificacaoMarcada = metadados.tem_bonificacao === true
    || ['true', '1', 'sim'].includes(normalizar(metadados.tem_bonificacao))
    || [metadados.tipo, metadados.descricao].some((valorItem) => normalizar(valorItem).includes('bonific'));
  if (temBonificacaoMarcada) return 'bonificacoes';
  const identificadores = [venda.tipo, venda.tipo_pedido, venda.categoria, venda.natureza, venda.forma_pagamento, venda.status]
    .map((valorItem) => normalizar(valorItem))
    .join(' ');
  if (identificadores.includes('bonific')) return 'bonificacoes';
  return 'pedidos';
}

function itemPedidoBonificado(item) {
  if (Object.prototype.hasOwnProperty.call(item || {}, 'bonificado')) {
    const valorMarcado = item.bonificado;
    return valorMarcado === true || valorMarcado === 1 || ['true', '1', 'sim'].includes(normalizar(valorMarcado));
  }
  const quantidade = Number(item?.quantidade || 0);
  const preco = Number(item?.preco ?? item?.preco_unitario ?? 0);
  return preco > 0 && Number(item?.total || 0) === 0 && Number(item?.desconto || 0) >= quantidade * preco;
}

function pedidoSomenteBonificado(venda) {
  return Boolean((venda.itens || []).length) && (venda.itens || []).every(itemPedidoBonificado);
}

function textoPesquisaPedido(venda) {
  const cliente = state.clientes.find((item) => item.id === venda.cliente_id);
  const itens = (venda.itens || []).flatMap((item) => [item.produto_nome, item.produto_sku, item.quantidade, item.preco_unitario, item.total]);
  return [JSON.stringify(venda), JSON.stringify(cliente || {}), venda.id, cliente?.nome, venda.criado_em, dataBR(venda.criado_em), venda.forma_pagamento, venda.status, venda.observacoes, venda.subtotal, moeda(venda.subtotal), venda.desconto, moeda(venda.desconto), venda.total, moeda(venda.total), ...itens]
    .map((valorItem) => normalizar(valorItem))
    .join(' ');
}

function pedidosFiltrados() {
  const pesquisa = normalizar(buscaAplicada);
  return [...state.vendas]
    .filter((venda) => !pedidoEhConsignado(venda) || pedidoConsignadoAtivo(venda))
    .filter((venda) => filtroPedidos === 'todos' || tipoPedido(venda) === filtroPedidos)
    .filter((venda) => !pesquisa || textoPesquisaPedido(venda).includes(pesquisa))
    .sort((a, b) => {
      const clienteA = state.clientes.find((item) => item.id === a.cliente_id)?.nome || '';
      const clienteB = state.clientes.find((item) => item.id === b.cliente_id)?.nome || '';
      const comparacaoCliente = String(clienteA).localeCompare(String(clienteB), 'pt-BR', { sensitivity: 'base' });
      const comparacaoData = new Date(a.criado_em).getTime() - new Date(b.criado_em).getTime();
      if (criterioOrdemPedidos === 'data') {
        if (comparacaoData) return ordemPedidos === 'asc' ? comparacaoData : -comparacaoData;
        return comparacaoCliente;
      }
      if (comparacaoCliente) return ordemPedidos === 'asc' ? comparacaoCliente : -comparacaoCliente;
      return -comparacaoData;
    });
}

function opcoesOrdemPedidos() {
  const selecionada = `${criterioOrdemPedidos}_${ordemPedidos}`;
  return [
    ['cliente_asc', 'Cliente A/Z'],
    ['cliente_desc', 'Cliente Z/A'],
    ['data_desc', 'Mais recentes'],
    ['data_asc', 'Mais antigos'],
  ].map(([valor, rotulo]) => `<option value="${valor}" ${selecionada === valor ? 'selected' : ''}>${rotulo}</option>`).join('');
}

function selecionarOrdemPedidos(valor) {
  const opcoesValidas = new Set(['cliente_asc', 'cliente_desc', 'data_desc', 'data_asc']);
  const selecionada = opcoesValidas.has(valor) ? valor : 'cliente_asc';
  [criterioOrdemPedidos, ordemPedidos] = selecionada.split('_');
  limitePedidos = 10;
  render();
}

function botaoFiltroPedidos(tipo, rotulo) {
  return `<button type="button" class="${filtroPedidos === tipo ? 'active' : ''}" onclick="selecionarFiltroPedidos('${tipo}')">${escapeHtml(rotulo)}</button>`;
}

function selecionarFiltroPedidos(tipo) {
  filtroPedidos = ['todos', 'pedidos', 'bonificacoes', 'consignados'].includes(tipo) ? tipo : 'todos';
  limitePedidos = 10;
  render();
}

function carregarMaisPedidos() {
  limitePedidos += 10;
  render();
}

function renderVenda(v) {
  const cliente = state.clientes.find((c) => c.id === v.cliente_id);
  const tipo = tipoPedido(v);
  const consignado = tipo === 'consignados';
  const rotuloTipo = tipo === 'consignados' ? 'Consignado' : tipo === 'bonificacoes' ? 'Bonificação' : 'Pedido';
  return `
    <button type="button" class="order-list-card order-type-${tipo} ${v.status === 'cancelada' ? 'is-cancelled' : ''}" onclick="abrirPedidoCliente('${v.id}')">
      <header><span>${escapeHtml(rotuloTipo)}</span><time>${dataBR(v.criado_em)}</time></header>
      <div><h3>${escapeHtml(cliente?.nome || 'Cliente não informado')}</h3>${consignado ? '' : `<span class="status-pill ${v.status === 'cancelada' ? 'warn' : 'ok'}">${escapeHtml(v.status || 'registrado')}</span>`}</div>
      <footer><span>${(v.itens || []).length} ${(v.itens || []).length === 1 ? 'item' : 'itens'}</span><b>${moeda(v.total)}</b></footer>
    </button>
  `;
}

function renderImportar() {
  return `
    <section class="module-page">
      <div class="module-title"><div><h2>Importar produtos</h2><p>Inclua um catálogo próprio ou carregue o pacote Tridium.</p></div></div>
      <article class="empty-module">
      <h3>Planilha de produtos</h3><p>Baixe o modelo, preencha os dados e importe-o nesta área. A integração XLS/XLSX será conectada ao Supabase.</p>
      <div class="actions" style="margin-top:16px">
        <button class="secondary" onclick="baixarModeloCsv()">Baixar modelo CSV</button>
        <button class="primary" onclick="carregarPacoteTridium()">Carregar Tridium</button>
      </div>
      </article>
    <article class="data-panel" style="padding:18px">
      <div class="field">
        <label>CSV de produtos</label>
        <textarea id="csvInput" placeholder="marca,categoria,sku,nome,descricao,preco,estoque,unidade,ativo"></textarea>
      </div>
      <button class="primary" style="width:100%;margin-top:10px" onclick="importarCsv()">Importar CSV</button>
    </article>
    </section>
  `;
}

function empty(texto) {
  return `<div class="empty">${escapeHtml(texto)}</div>`;
}

function numeroPacoteSugerido() {
  return `PAC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
}

function carregarBibliotecaExcel() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (window.__vendasXlsxPromise) return window.__vendasXlsxPromise;
  window.__vendasXlsxPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `/avantavendas/recursos/vendor/xlsx.full.min.js?v=${window.__VENDAS_MOBILE_VERSION__ || ''}`;
    script.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('Biblioteca de planilhas indisponível.'));
    script.onerror = () => reject(new Error('Não foi possível carregar a biblioteca de planilhas.'));
    document.head.appendChild(script);
  });
  return window.__vendasXlsxPromise;
}

function carregarBibliotecaZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  if (window.__vendasZipPromise) return window.__vendasZipPromise;
  window.__vendasZipPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `/avantavendas/recursos/vendor/jszip.min.js?v=${window.__VENDAS_MOBILE_VERSION__ || ''}`;
    script.onload = () => window.JSZip ? resolve(window.JSZip) : reject(new Error('Leitor de pacotes indisponível.'));
    script.onerror = () => reject(new Error('Não foi possível carregar o leitor de pacotes.'));
    document.head.appendChild(script);
  });
  return window.__vendasZipPromise;
}

function mostrarSincronizacaoCatalogo() {
  const sincronizacao = state.sincronizacaoCatalogo || { adicionados: 0, ja_recebidos: 0, sem_preco: 0 };
  sheet(`<div class="sheet-header"><div><h2>Sincronização do catálogo</h2><p class="muted small">Os produtos publicados pela empresa são verificados em segundo plano após a abertura.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid"><article class="stock-current"><span>Novos produtos recebidos nesta abertura</span><b>${Number(sincronizacao.adicionados || 0)}</b></article><article class="stock-current"><span>Produtos já recebidos anteriormente</span><b>${Number(sincronizacao.ja_recebidos || 0)}</b></article><article class="stock-current"><span>Produtos aguardando preço sugerido de revenda</span><b>${Number(sincronizacao.sem_preco || 0)}</b></article><p class="muted small">Produtos que você já alterou — inclusive preços e custos — não são sobrescritos pela atualização automática.</p><button class="primary" onclick="sincronizarCatalogoAgora()">${svgIcon('save')} Verificar agora</button></div>`, 'sheet-backdrop-centered');
}

async function sincronizarCatalogoAgora() {
  try {
    fecharSheet();
    await sincronizarCatalogoAutomaticamente(true);
    toast('Catálogo atualizado.');
    mostrarSincronizacaoCatalogo();
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirImportacaoPacoteZip() {
  sheet(`<div class="sheet-header"><div><h2>Importar pacote ZIP</h2><p class="muted small">Use o pacote criado pelo catálogo web. Ele inclui produtos e imagens.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid package-import-form">${campo('pacoteNomeZip', 'Nome do pacote', '')}${campo('pacoteNumeroZip', 'Número do pacote', numeroPacoteSugerido())}<input id="pacoteArquivoZip" type="file" accept=".zip,application/zip" hidden onchange="importarArquivoPacoteZip(this)"><button class="primary" onclick="document.getElementById('pacoteArquivoZip').click()">${svgIcon('folder')} Selecionar arquivo ZIP</button><p class="muted small package-import-note">A importação cria uma cópia dos produtos nesta conta, incluindo as imagens do pacote.</p></div>`, 'sheet-backdrop-centered');
}

async function importarArquivoPacoteZip(input) {
  const arquivo = input?.files?.[0];
  input.value = '';
  if (!arquivo) return;
  const nome = valor('pacoteNomeZip').trim();
  const numero = valor('pacoteNumeroZip').trim();
  if (!nome || !numero) { toast('Informe o nome e o número do pacote.'); return; }
  try {
    const JSZip = await carregarBibliotecaZip();
    const zip = await JSZip.loadAsync(arquivo);
    const manifestoArquivo = zip.file('catalogo-vendas-mobile.json');
    if (!manifestoArquivo) throw new Error('Este arquivo não é um pacote de produtos AvantaLab válido.');
    const manifesto = JSON.parse(await manifestoArquivo.async('text'));
    const produtosBase = Array.isArray(manifesto?.produtos) ? manifesto.produtos : [];
    if (!produtosBase.length) throw new Error('O pacote não possui produtos.');
    const produtos = [];
    for (const produto of produtosBase) {
      const nomeProduto = String(produto?.nome || '').trim();
      const preco = Number(produto?.preco_venda ?? produto?.preco ?? 0);
      if (!nomeProduto || !Number.isFinite(preco) || preco <= 0) continue;
      let imagem_url = String(produto?.imagem_url || '').trim();
      const imagemArquivo = String(produto?.imagem_arquivo || '').trim();
      if (imagemArquivo && zip.file(imagemArquivo) && backendAtivo) {
        try { imagem_url = await window.VendasDb.uploadProductImage(await zip.file(imagemArquivo).async('blob')); } catch { /* mantém a URL original quando a cópia da imagem falhar */ }
      }
      produtos.push({ marca: String(produto?.marca || '').trim(), categoria: String(produto?.categoria || '').trim(), sku: String(produto?.sku || '').trim(), nome: nomeProduto, descricao: String(produto?.descricao || '').trim(), preco, preco_custo: Number(produto?.preco_custo || 0), estoque: produto?.estoque ?? null, unidade: String(produto?.unidade || 'un').trim() || 'un', imagem_url, ativo: produto?.ativo !== false });
    }
    if (!produtos.length) throw new Error('Nenhum produto válido foi encontrado no pacote.');
    await salvarPacoteImportado({ nome, numero, origem: 'zip', produtos });
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

async function baixarModeloProdutosExcel() {
  try {
    await carregarBibliotecaExcel();
    const resposta = await fetch('/avantavendas/recursos/data/modelo-importacao-produtos-avantalab.xlsx');
    if (!resposta.ok) throw new Error('Modelo Excel indisponível.');
    const livro = window.XLSX.read(await resposta.arrayBuffer(), { type: 'array' });
    window.XLSX.writeFile(livro, 'modelo-importacao-produtos-avantalab.xlsx');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirImportacaoPacote() {
  sheet(`<div class="sheet-header"><div><h2>Pacote de produtos</h2><p class="muted small">Dê um nome e número ao pacote antes de importar.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid package-import-form">${campo('pacoteNome', 'Nome do pacote', '')}${campo('pacoteNumero', 'Número do pacote', numeroPacoteSugerido())}<input id="pacoteArquivoExcel" type="file" accept=".xlsx,.xls" hidden onchange="importarArquivoPacote(this)"><button class="primary" onclick="document.getElementById('pacoteArquivoExcel').click()">${svgIcon('folder')} Buscar arquivo Excel</button><button class="secondary" onclick="abrirImportacaoPacoteLink()">${svgIcon('save')} Inserir link do arquivo</button><button class="ghost" onclick="importarCatalogoTridiumPersistente()">${svgIcon('package')} Importar catálogo Tridium disponível</button><p class="muted small package-import-note">O link deve apontar diretamente para um arquivo Excel e permitir acesso público (CORS).</p></div>`, 'sheet-backdrop-centered');
}

function dadosNovoPacote() {
  const nome = valor('pacoteNome').trim();
  const numero = valor('pacoteNumero').trim();
  if (!nome || !numero) { toast('Informe o nome e o número do pacote.'); return null; }
  return { nome, numero };
}

function abrirImportacaoPacoteLink() {
  const dados = dadosNovoPacote();
  if (!dados) return;
  const nomeCodificado = encodeURIComponent(dados.nome).replace(/'/g, '%27');
  const numeroCodificado = encodeURIComponent(dados.numero).replace(/'/g, '%27');
  sheet(`<div class="sheet-header"><div><h2>Arquivo hospedado</h2><p class="muted small">${escapeHtml(dados.nome)} · ${escapeHtml(dados.numero)}</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid"><div class="field"><label>Link direto do Excel</label><input id="pacoteArquivoLink" type="url" inputmode="url" placeholder="https://exemplo.com/produtos.xlsx"></div><button class="primary" onclick="importarLinkPacote('${nomeCodificado}', '${numeroCodificado}')">Importar arquivo</button></div>`, 'sheet-backdrop-centered');
}

function numeroProduto(valorProduto) {
  if (typeof valorProduto === 'number') return Number.isFinite(valorProduto) ? valorProduto : 0;
  const bruto = String(valorProduto || '').trim().replace(/R\$\s?/gi, '').replace(/\s/g, '');
  const texto = bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto;
  const numero = Number(texto);
  return Number.isFinite(numero) ? numero : 0;
}

function produtosDaPlanilha(arrayBuffer) {
  const wb = window.XLSX.read(arrayBuffer, { type: 'array' });
  const primeiraAba = wb.SheetNames[0];
  if (!primeiraAba) throw new Error('A planilha não possui uma aba de produtos.');
  const aba = wb.Sheets[primeiraAba];
  const grade = window.XLSX.utils.sheet_to_json(aba, { header: 1, defval: '', raw: false });
  const linhaCabecalho = grade.findIndex((linha) => linha.some((campo) => normalizar(campo).replace(/\s/g, '_') === 'nome'));
  if (linhaCabecalho < 0) throw new Error('Não encontramos a coluna “nome” na planilha. Baixe e use o modelo Excel.');
  const linhas = window.XLSX.utils.sheet_to_json(aba, { defval: '', raw: false, range: linhaCabecalho });
  const chave = (linha, ...nomes) => {
    const mapa = Object.fromEntries(Object.entries(linha).map(([campo, valorCampo]) => [normalizar(campo).replace(/\s/g, '_'), valorCampo]));
    return nomes.map((nome) => mapa[nome]).find((valorCampo) => valorCampo !== undefined && valorCampo !== '');
  };
  const invalidos = [];
  const produtos = linhas.map((linha, indice) => {
    const nome = String(chave(linha, 'nome') || '').trim();
    const preco = numeroProduto(chave(linha, 'preco_venda', 'preco', 'preco_de_venda'));
    if (!nome || preco <= 0) { invalidos.push(indice + 2); return null; }
    return {
      marca: String(chave(linha, 'marca') || '').trim(), categoria: String(chave(linha, 'categoria') || '').trim(), sku: String(chave(linha, 'sku', 'codigo') || '').trim(), nome,
      descricao: String(chave(linha, 'descricao') || '').trim(), preco, preco_custo: numeroProduto(chave(linha, 'preco_custo', 'custo', 'preco_de_custo')),
      estoque: chave(linha, 'estoque') === '' ? null : numeroProduto(chave(linha, 'estoque')), unidade: String(chave(linha, 'unidade') || 'un').trim(),
      imagem_url: String(chave(linha, 'imagem_url', 'imagem', 'url_imagem') || '').trim(), ativo: true,
    };
  }).filter(Boolean);
  if (!produtos.length) throw new Error('Nenhum produto válido foi encontrado. Nome e preço de venda são obrigatórios.');
  return { produtos, invalidos };
}

async function importarArquivoPacote(input) {
  const arquivo = input.files?.[0];
  input.value = '';
  if (!arquivo) return;
  const dados = dadosNovoPacote();
  if (!dados) return;
  try {
    await carregarBibliotecaExcel();
    const resultado = produtosDaPlanilha(await arquivo.arrayBuffer());
    await salvarPacoteImportado({ ...dados, origem: 'excel', ...resultado });
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

async function importarLinkPacote(nomeCodificado, numeroCodificado) {
  const nome = decodeURIComponent(nomeCodificado);
  const numero = decodeURIComponent(numeroCodificado);
  const link = valor('pacoteArquivoLink').trim();
  if (!/^https:\/\//i.test(link)) { toast('Informe um link HTTPS direto para a planilha.'); return; }
  try {
    await carregarBibliotecaExcel();
    const resposta = await fetch(link);
    if (!resposta.ok) throw new Error('Não foi possível baixar o arquivo informado.');
    const resultado = produtosDaPlanilha(await resposta.arrayBuffer());
    await salvarPacoteImportado({ nome, numero, origem: 'link', ...resultado });
  } catch (error) { toast(`${traduzErro(error)} Verifique se o link é público e permite acesso ao arquivo.`,{tipo:'erro'}); }
}

function validarSkusProdutosVendas(produtos, existentes = state.produtos || [], ignorarId = null) {
  const conta=state.contaVendasAtiva?.id;
  const normalizarSku = v => String(v || '').trim().toUpperCase();
  const usados=new Set(existentes.filter(p => (!conta || !p.conta_id || p.conta_id===conta) && (!ignorarId || p.id!==ignorarId)).map(p=>normalizarSku(p.sku)).filter(Boolean));
  for (const p of produtos) {
    const sku=normalizarSku(p.sku);
    if (!sku) continue;
    if (usados.has(sku)) {
      const erro=new Error('Já existe um produto com este SKU nesta conta. Use outro SKU ou edite o produto existente.');
      erro.code='AVANTAVENDAS_SKU_REPETIDO'; throw erro;
    }
    usados.add(sku);
  }
}

function mostrarErroSkuProdutoVendas(erro) {
  if (!(erro?.code==='AVANTAVENDAS_SKU_REPETIDO' || (erro?.code==='23505' && /vendas_mobile_produtos_conta_sku_unico/.test(erro.message || '')))) return;
  const campo=document.getElementById('prodSku');
  if (!campo) return;
  const mensagem=traduzErro(erro);
  let ajuda=document.getElementById('prodSkuErro');
  if (!ajuda) { ajuda=document.createElement('small'); ajuda.id='prodSkuErro'; ajuda.setAttribute('role','alert'); campo.parentElement.appendChild(ajuda); }
  ajuda.textContent=mensagem;
  campo.setAttribute('aria-invalid','true'); campo.setAttribute('aria-describedby','prodSkuErro');
  campo.focus();
  campo.addEventListener('input',()=>{ campo.removeAttribute('aria-invalid'); campo.removeAttribute('aria-describedby'); ajuda.remove(); },{once:true});
}

async function salvarPacoteImportado({ nome, numero, origem, produtos, invalidos = [] }) {
  validarSkusProdutosVendas(produtos);
  let pacote;
  try {
    if (backendAtivo) {
      pacote = await window.VendasDb.createPackage({ nome, numero, origem, empresaId: state.acessoVendas?.empresa_id || null });
      const salvos = await window.VendasDb.saveProductsBulk(produtos, pacote);
      state.produtos = [...salvos.map((produto) => ({ ...produto, preco_custo: Number(produto.preco_custo ?? produto.metadados?.preco_custo ?? 0), pacote_origem_id: produto.pacote_origem_id ?? produto.metadados?.pacote?.id ?? null })), ...state.produtos];
    } else {
      pacote = { id: id('pacote'), nome, numero, origem, criado_em: new Date().toISOString() };
      const salvos = produtos.map((produto) => ({ id: id('prod'), ...produto, pacote_origem_id: pacote.id, criado_em: new Date().toISOString() }));
      state.produtos = [...salvos, ...state.produtos];
    }
    state.pacotesProdutos = [pacote, ...state.pacotesProdutos];
    fecharSheet(); state.aba = 'produtos'; salvarEstado(); render();
    toast(`${produtos.length} produtos importados${invalidos.length ? `; ${invalidos.length} linhas ignoradas` : ''}.`);
  } catch (error) {
    if (backendAtivo && pacote?.id) await window.VendasDb.deletePackage(pacote.id).catch(() => undefined);
    throw error;
  }
}

async function importarCatalogoTridiumPersistente() {
  const dados = dadosNovoPacote();
  if (!dados) return;
  try {
    const resposta = await fetch('/avantavendas/recursos/data/tridium-package.json');
    if (!resposta.ok) throw new Error('Catálogo Tridium indisponível.');
    const catalogo = await resposta.json();
    const produtos = (catalogo.produtos || []).map((produto) => ({ ...produto, imagem_url: String(produto.imagem_url || '').replace(/^\.\//, '/avantavendas/recursos/'), preco: Number(produto.preco || 0), preco_custo: Number(produto.preco_custo || 0), ativo: produto.status !== 'inativo' }));
    await salvarPacoteImportado({ nome: dados.nome || catalogo.nome, numero: dados.numero, origem: 'catalogo', produtos });
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function carregarPacoteTridium() { abrirImportacaoPacote(); }

function abrirConfirmacaoSistemaVendas({
  titulo,
  subtitulo,
  mensagem,
  textoConfirmar,
  acaoConfirmar,
  acaoCancelar = 'fecharSheet()',
}) {
  sheet(
    `<div class="sheet-header"><div><h2>${escapeHtml(titulo)}</h2><p class="muted small">${escapeHtml(subtitulo)}</p></div><button class="close" onclick="${acaoCancelar}" aria-label="Voltar sem confirmar">×</button></div><div class="grid"><p>${mensagem}</p><button class="danger" onclick="${acaoConfirmar}">${escapeHtml(textoConfirmar)}</button><button class="ghost" onclick="${acaoCancelar}">Voltar sem excluir</button></div>`,
    'sheet-backdrop-centered'
  );
}

function abrirGerenciarPacotes() {
  const pacotes = state.pacotesProdutos;
  sheet(`<div class="sheet-header"><div><h2>Pacotes de produtos</h2><p class="muted small">Excluir um pacote remove todos os produtos que vieram dele.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="package-list">${pacotes.length ? pacotes.map((pacote) => { const quantidade = state.produtos.filter((produto) => produto.pacote_origem_id === pacote.id).length; return `<article><div><b>${escapeHtml(pacote.nome)}</b><small>Nº ${escapeHtml(pacote.numero || 'sem número')} · ${quantidade} produtos</small></div><button class="danger" onclick="excluirPacoteProdutos('${pacote.id}')">Excluir</button></article>`; }).join('') : '<p class="muted">Nenhum pacote importado.</p>'}</div>`, 'sheet-backdrop-centered');
}

function excluirPacoteProdutos(pacoteId) {
  const pacote = state.pacotesProdutos.find((item) => item.id === pacoteId);
  if (!pacote) return;
  const quantidade = state.produtos.filter((produto) => produto.pacote_origem_id === pacoteId).length;
  abrirConfirmacaoSistemaVendas({
    titulo: 'Excluir pacote de produtos',
    subtitulo: 'Esta ação remove o pacote e os produtos vinculados.',
    mensagem: `O pacote <b>“${escapeHtml(pacote.nome)}”</b> e seus <b>${quantidade} produtos</b> serão excluídos definitivamente.`,
    textoConfirmar: 'Excluir pacote e produtos',
    acaoConfirmar: `confirmarExclusaoPacoteProdutos('${escapeAttr(pacoteId)}')`,
    acaoCancelar: 'abrirGerenciarPacotes()',
  });
}

async function confirmarExclusaoPacoteProdutos(pacoteId) {
  const pacote = state.pacotesProdutos.find((item) => item.id === pacoteId);
  if (!pacote) return;
  try {
    if (backendAtivo) await window.VendasDb.deletePackage(pacoteId);
    state.produtos = state.produtos.filter((produto) => produto.pacote_origem_id !== pacoteId);
    state.pacotesProdutos = state.pacotesProdutos.filter((item) => item.id !== pacoteId);
    fecharSheet(); salvarEstado(); render(); toast('Pacote e produtos excluídos.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

async function exportarProdutosExcel() {
  try {
    await carregarBibliotecaExcel();
    const linhas = state.produtos.map((produto) => ({
      marca: produto.marca || '', categoria: produto.categoria || '', sku: produto.sku || '', nome: produto.nome || '', descricao: produto.descricao || '',
      preco_custo: Number(produto.preco_custo || 0), preco_venda: Number(produto.preco || 0), estoque: produto.estoque ?? '', unidade: produto.unidade || 'un', imagem_url: produto.imagem_url || '',
    }));
    const aba = window.XLSX.utils.json_to_sheet(linhas.length ? linhas : [{ marca: '', categoria: '', sku: '', nome: '', descricao: '', preco_custo: '', preco_venda: '', estoque: '', unidade: 'un', imagem_url: '' }]);
    aba['!cols'] = [18, 18, 16, 28, 36, 16, 16, 12, 12, 42].map((wch) => ({ wch }));
    const livro = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(livro, aba, 'Produtos');
    window.XLSX.writeFile(livro, `produtos-avantalab-${isoData(new Date())}.xlsx`);
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function dataBackup(valorData) {
  if (!valorData) return '';
  const data = new Date(String(valorData).length === 10 ? `${valorData}T12:00:00` : valorData);
  return Number.isNaN(data.getTime()) ? String(valorData) : data.toLocaleDateString('pt-BR');
}

async function exportarBackupVendasExcel() {
  try {
    await carregarBibliotecaExcel();
    const clientesPorId = new Map(state.clientes.map((cliente) => [String(cliente.id), cliente]));
    const nomeCliente = (clienteId) => clientesPorId.get(String(clienteId || ''))?.nome || 'Cliente não identificado';
    const clientes = [...state.clientes]
      .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'))
      .map((cliente) => ({
        Cliente: cliente.nome || '', Telefone: cliente.telefone || '', Email: cliente.email || '', Documento: cliente.documento || '',
        CEP: cliente.cep || cliente.endereco?.cep || '', Logradouro: cliente.logradouro || cliente.endereco?.logradouro || '',
        Número: cliente.numero || cliente.endereco?.numero || '', Complemento: cliente.complemento || cliente.endereco?.complemento || '',
        Bairro: cliente.bairro || cliente.endereco?.bairro || '', Cidade: cliente.cidade || cliente.endereco?.cidade || '',
        UF: cliente.uf || cliente.endereco?.uf || '', Observações: cliente.observacoes || '',
        Situação: cliente.ativo === false ? 'Inativo' : 'Ativo', 'Cadastrado em': dataBackup(cliente.criado_em),
      }));
    const ordenarPorClienteEData = (a, b, campoData) => {
      const comparacaoCliente = nomeCliente(a.cliente_id).localeCompare(nomeCliente(b.cliente_id), 'pt-BR', { sensitivity: 'base' });
      return comparacaoCliente || String(b[campoData] || b.criado_em || '').localeCompare(String(a[campoData] || a.criado_em || ''));
    };
    const pedidosOrdenados = [...state.vendas].sort((a, b) => ordenarPorClienteEData(a, b, 'criado_em'));
    const pedidos = pedidosOrdenados.map((pedido) => ({
      Data: dataBackup(pedido.criado_em), Cliente: nomeCliente(pedido.cliente_id),
      Tipo: pedidoEhConsignado(pedido) ? 'Consignado' : (pedidoSomenteBonificado(pedido) ? 'Bonificação' : ((pedido.itens || []).some(itemPedidoBonificado) ? 'Venda com bonificação' : 'Venda')),
      Situação: pedido.status || '', Subtotal: Number(pedido.subtotal || 0), Desconto: Number(pedido.desconto || 0), Total: Number(pedido.total || 0),
      'Forma de pagamento': pedido.forma_pagamento || '', Observações: pedido.observacoes || '', 'Código do pedido': pedido.id || '',
    }));
    const itens = pedidosOrdenados.flatMap((pedido) => (pedido.itens || []).map((item) => ({
      Data: dataBackup(pedido.criado_em), Cliente: nomeCliente(pedido.cliente_id), 'Código do pedido': pedido.id || '',
      Item: item.produto_nome || '', SKU: item.produto_sku || '', Quantidade: Number(item.quantidade || 0),
      Bonificado: itemPedidoBonificado(item) ? 'Sim' : 'Não', 'Valor unitário': Number(item.preco_unitario || 0), Desconto: Number(item.desconto || 0), Total: Number(item.total || 0),
    })));
    const pagamentos = [...state.pagamentos]
      .sort((a, b) => ordenarPorClienteEData(a, b, 'data_pagamento'))
      .map((pagamento) => ({
        Data: dataBackup(pagamento.data_pagamento || pagamento.criado_em), Cliente: nomeCliente(pagamento.cliente_id),
        Valor: Number(pagamento.valor || 0), Desconto: Number(pagamento.desconto || 0), 'Forma de pagamento': pagamento.forma_pagamento || '',
        'Saldo anterior': Number(pagamento.saldo_anterior || 0), 'Saldo final': Number(pagamento.saldo_final || 0),
        Observações: pagamento.observacoes || '', 'Código do pagamento': pagamento.id || '',
      }));
    const agenda = [...(state.agendaItens || [])]
      .sort((a, b) => `${a.ano}-${String(Number(a.mes) + 1).padStart(2, '0')}-${String(a.dia).padStart(2, '0')}`.localeCompare(`${b.ano}-${String(Number(b.mes) + 1).padStart(2, '0')}-${String(b.dia).padStart(2, '0')}`))
      .map((item) => ({
        Data: dataBackup(`${item.ano}-${String(Number(item.mes) + 1).padStart(2, '0')}-${String(item.dia).padStart(2, '0')}`),
        Cliente: item.titulo || '', Tarefa: item.tipo || '', Notas: item.descricao || '',
      }));
    const livro = window.XLSX.utils.book_new();
    const adicionarAba = (nome, linhas, larguras) => {
      const aba = window.XLSX.utils.json_to_sheet(linhas.length ? linhas : [{ Informação: 'Nenhum registro encontrado.' }]);
      aba['!cols'] = larguras.map((wch) => ({ wch }));
      window.XLSX.utils.book_append_sheet(livro, aba, nome);
    };
    adicionarAba('Clientes', clientes, [28, 18, 28, 18, 12, 30, 10, 20, 20, 20, 8, 36, 12, 14]);
    adicionarAba('Pedidos', pedidos, [12, 28, 16, 14, 14, 14, 14, 20, 36, 38]);
    adicionarAba('Itens dos pedidos', itens, [12, 28, 38, 30, 16, 12, 12, 16, 14, 14]);
    adicionarAba('Pagamentos', pagamentos, [12, 28, 14, 14, 20, 16, 16, 36, 38]);
    adicionarAba('Agenda', agenda, [12, 28, 18, 40]);
    window.XLSX.writeFile(livro, `backup-vendas-mobile-${isoData(new Date())}.xlsx`);
    toast('Backup gerado com sucesso.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirProduto(produtoId = '') {
  const p = state.produtos.find((item) => item.id === produtoId) || {};
  if (produtoImagemUploadPendente?.previewUrl) URL.revokeObjectURL(produtoImagemUploadPendente.previewUrl);
  produtoImagemUploadPendente = null;
  sheet(`
    <div class="sheet-header">
      <div>
        <h2>${produtoId ? 'Editar produto' : 'Novo produto'}</h2>
        <p class="muted small">Cadastro simples inspirado no catálogo Tridium.</p>
      </div>
      <button class="close" onclick="fecharSheet()">×</button>
    </div>
    <div class="grid client-form">
      ${campo('prodNome', 'Nome', p.nome || '')}
      <div class="grid-2">
        ${campo('prodMarca', 'Marca', p.marca || '')}
        ${campo('prodCategoria', 'Categoria', p.categoria || '')}
      </div>
      <div class="grid-2">
        ${campo('prodSku', 'SKU', p.sku || '')}
        ${campo('prodUnidade', 'Unidade', p.unidade || 'un')}
      </div>
      <div class="grid-2">
        ${campoMoeda('prodCusto', 'Preço de custo', p.preco_custo || 0)}
        ${campoMoeda('prodPreco', 'Preço de venda', p.preco || 0)}
      </div>
      ${campo('prodEstoque', 'Estoque', p.estoque ?? '', 'number', '0.001')}
      ${campo('prodImagem', 'Link da imagem (opcional)', p.imagem_url || '', 'url')}
      <div class="product-upload-field">
        <div><b>Enviar imagem</b><small>Use JPG, PNG ou WEBP. Padrão recomendado: 720 × 405 px (16:9), até 5 MB. A imagem será ajustada automaticamente.</small></div>
        <input id="prodImagemArquivo" type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="prepararImagemProduto(this)">
        <button type="button" class="secondary" onclick="document.getElementById('prodImagemArquivo').click()">${svgIcon('folder')} Escolher imagem</button>
        <span id="prodImagemArquivoNome">Nenhum arquivo selecionado</span>
        <img id="prodImagemPreview" class="product-upload-preview" ${p.imagem_url ? `src="${escapeAttr(p.imagem_url)}"` : 'hidden'} alt="Prévia da imagem do produto">
      </div>
      <div class="field"><label>Descrição</label><textarea id="prodDescricao">${escapeHtml(p.descricao || '')}</textarea></div>
      <div class="actions">
        <button class="ghost" onclick="fecharSheet()">Cancelar</button>
        <button class="primary" onclick="salvarProduto('${produtoId}')">Salvar</button>
        ${produtoId ? `<button class="danger" onclick="removerProduto('${produtoId}')">Remover</button>` : ''}
      </div>
    </div>
  `, 'cliente-sheet-backdrop');
}

function normalizarImagemProduto(arquivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const imagem = new Image();
    imagem.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 405;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Não foi possível preparar a imagem.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const escala = Math.min(canvas.width / imagem.naturalWidth, canvas.height / imagem.naturalHeight);
        const largura = Math.round(imagem.naturalWidth * escala);
        const altura = Math.round(imagem.naturalHeight * escala);
        ctx.drawImage(imagem, Math.round((canvas.width - largura) / 2), Math.round((canvas.height - altura) / 2), largura, altura);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else reject(new Error('Não foi possível converter a imagem.'));
        }, 'image/webp', .84);
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };
    imagem.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Arquivo de imagem inválido.')); };
    imagem.src = url;
  });
}

async function prepararImagemProduto(input) {
  const arquivo = input?.files?.[0];
  if (!arquivo) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) { input.value = ''; toast('Use uma imagem JPG, PNG ou WEBP.'); return; }
  if (arquivo.size > 5 * 1024 * 1024) { input.value = ''; toast('A imagem deve ter no máximo 5 MB.'); return; }
  try {
    const blob = await normalizarImagemProduto(arquivo);
    if (produtoImagemUploadPendente?.previewUrl) URL.revokeObjectURL(produtoImagemUploadPendente.previewUrl);
    const previewUrl = URL.createObjectURL(blob);
    produtoImagemUploadPendente = { blob, previewUrl, nome: arquivo.name };
    const nome = document.getElementById('prodImagemArquivoNome');
    const preview = document.getElementById('prodImagemPreview');
    if (nome) nome.textContent = `${arquivo.name} · imagem ajustada para 720 × 405 px`;
    if (preview) { preview.src = previewUrl; preview.hidden = false; }
  } catch (error) { input.value = ''; toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function blobParaDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result || ''));
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    leitor.readAsDataURL(blob);
  });
}

async function salvarProduto(produtoId) {
  const dados = {
    nome: valor('prodNome').trim(),
    marca: valor('prodMarca').trim(),
    categoria: valor('prodCategoria').trim(),
    sku: valor('prodSku').trim(),
    unidade: valor('prodUnidade').trim() || 'un',
    preco: lerCampoMoeda('prodPreco'),
    preco_custo: lerCampoMoeda('prodCusto'),
    estoque: valor('prodEstoque') ? Number(valor('prodEstoque')) : null,
    imagem_url: valor('prodImagem').trim(),
    descricao: valor('prodDescricao').trim(),
    ativo: true,
  };
  if (!dados.nome || !dados.preco) {
    toast('Informe nome e preço do produto.');
    return;
  }
  try { validarSkusProdutosVendas([dados],state.produtos,produtoId); }
  catch (erro) { mostrarErroSkuProdutoVendas(erro); toast(traduzErro(erro),{tipo:'erro'}); return; }
  try {
    if (produtoImagemUploadPendente?.blob) {
      dados.imagem_url = backendAtivo
        ? await window.VendasDb.uploadProductImage(produtoImagemUploadPendente.blob, produtoId || null)
        : await blobParaDataUrl(produtoImagemUploadPendente.blob);
    }
    if (backendAtivo) {
      const salvoBruto = await window.VendasDb.saveProduct({ id: produtoId || null, ...dados, metadados: state.produtos.find((produto) => produto.id === produtoId)?.metadados || {} });
      const salvo = { ...salvoBruto, preco_custo: Number(salvoBruto.preco_custo ?? salvoBruto.metadados?.preco_custo ?? 0), pacote_origem_id: salvoBruto.pacote_origem_id ?? salvoBruto.metadados?.pacote?.id ?? null };
      state.produtos = produtoId ? state.produtos.map((p) => p.id === produtoId ? salvo : p) : [salvo, ...state.produtos];
    } else if (produtoId) state.produtos = state.produtos.map((p) => p.id === produtoId ? { ...p, ...dados, atualizado_em: new Date().toISOString() } : p);
    else state.produtos.unshift({ id: id('prod'), ...dados, criado_em: new Date().toISOString() });
    if (produtoImagemUploadPendente?.previewUrl) URL.revokeObjectURL(produtoImagemUploadPendente.previewUrl);
    produtoImagemUploadPendente = null;
    fecharSheet(); toast('Produto salvo.'); render();
  } catch (error) { mostrarErroSkuProdutoVendas(error); toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function removerProduto(produtoId) {
  const produto = state.produtos.find((item) => item.id === produtoId);
  if (!produto) return;
  abrirConfirmacaoSistemaVendas({
    titulo: 'Excluir produto',
    subtitulo: 'Esta ação não pode ser desfeita.',
    mensagem: `O produto <b>“${escapeHtml(produto.nome || 'selecionado')}”</b> será excluído definitivamente.`,
    textoConfirmar: 'Excluir produto',
    acaoConfirmar: `confirmarRemocaoProduto('${escapeAttr(produtoId)}')`,
    acaoCancelar: `abrirProduto('${escapeAttr(produtoId)}')`,
  });
}

async function confirmarRemocaoProduto(produtoId) {
  try {
    if (backendAtivo) await window.VendasDb.deleteProduct(produtoId);
    state.produtos = state.produtos.filter((p) => p.id !== produtoId);
    fecharSheet(); toast('Produto removido.'); render();
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirCliente(clienteId = '') {
  const c = state.clientes.find((item) => item.id === clienteId) || {};
  clientePersistenciaIdAtual = clienteId || uuidPersistenciaVendas();
  sheet(`
    <div class="sheet-header">
      <div>
        <h2>${clienteId ? 'Editar' : 'Novo cliente'}</h2>
        ${clienteId ? `<p class="client-editing-name">Cliente: ${escapeHtml(c.nome || 'Sem nome')}</p>` : ''}
      </div>
      <button class="close" onclick="fecharSheet()">×</button>
    </div>
    <div class="grid client-form">
      ${campo('cliNome', 'Nome', c.nome || '')}
      ${campoTelefone('cliTelefone', 'Telefone / WhatsApp', c.telefone || '')}
      ${campo('cliEmail', 'E-mail', c.email || '', 'email')}
      <div class="field client-birth-field"><label for="cliNascimento">${svgIconEstavel('cake')}<span>Data de Aniversário</span></label><div class="client-birth-control"><input id="cliNascimento" type="text" inputmode="numeric" maxlength="5" autocomplete="bday" placeholder="dd/mm" value="${escapeAttr(dataNascimentoParaCampo(c.data_nascimento))}" oninput="formatarDataNascimentoCampo(this)"></div></div>
      ${campoCepCliente(c.cep || '')}
      <div class="field client-address-field"><label>Endereço</label><div class="client-address-system-field"><input id="cliEndereco" type="text" autocomplete="street-address" value="${escapeAttr(c.endereco || '')}"><button id="cliBuscarLocalizacao" type="button" class="secondary" onclick="preencherEnderecoPorLocalizacao()" aria-label="Usar minha localização para preencher o endereço">${svgIcon('map-pin')}<span>Localização</span></button></div><small>Usa a localização do aparelho; revise o endereço antes de salvar.</small></div>
      <div class="grid-2 client-address-extra">
        ${campo('cliNumero', 'Número', c.numero || '')}
        ${campo('cliComplemento', 'Complemento', c.complemento || '')}
      </div>
      <div class="grid-2 client-city-state">
        ${campo('cliCidade', 'Cidade', c.cidade || '')}
        <div class="field"><label>Estado</label><select id="cliEstado"><option value="">UF</option>${UFS_BRASIL.map(([uf]) => `<option value="${uf}" ${c.estado === uf ? 'selected' : ''}>${uf}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Observações</label><textarea id="cliObs">${escapeHtml(c.observacoes || '')}</textarea></div>
      <div class="actions">
        <button class="ghost" onclick="fecharSheet()">Cancelar</button>
        <button class="primary" onclick="salvarCliente('${clienteId}')">Salvar</button>
        ${clienteId ? `<button class="danger" onclick="removerCliente('${clienteId}')">Remover</button>` : ''}
      </div>
    </div>
  `, 'cliente-sheet-backdrop sheet-backdrop-centered');
}

function fecharAvisoClienteIncompleto(campoFoco = '') {
  document.getElementById('clientIncompleteWarning')?.remove();
  if (campoFoco) document.getElementById(campoFoco)?.focus();
}

function mostrarAvisoClienteIncompleto(clienteId, semTelefone, semEndereco) {
  document.getElementById('clientIncompleteWarning')?.remove();
  const sheetAtual = document.querySelector('#sheetBackdrop .sheet');
  if (!sheetAtual) return;
  const faltas = [semTelefone ? 'o celular permite iniciar conversas pelo WhatsApp' : '', semEndereco ? 'o endereço permite abrir a localização nos aplicativos de mapas' : ''].filter(Boolean);
  const aviso = document.createElement('div');
  aviso.id = 'clientIncompleteWarning';
  aviso.className = 'client-incomplete-warning';
  aviso.innerHTML = `<section><span>${svgIcon('info')}</span><h3>Completar dados do cliente?</h3><p>Somente o nome é obrigatório, mas ${faltas.join(' e ')} diretamente pela ficha do cliente.</p><div><button type="button" class="ghost" onclick="fecharAvisoClienteIncompleto('${semTelefone ? 'cliTelefone' : 'cliEndereco'}')">Cancelar e completar</button><button type="button" class="primary" onclick="fecharAvisoClienteIncompleto();salvarCliente('${escapeAttr(clienteId)}',true)">Continuar mesmo assim</button></div></section>`;
  sheetAtual.appendChild(aviso);
}

async function salvarCliente(clienteId, ignorarAviso = false) {
  const dataNascimento = dataNascimentoParaIso(valor('cliNascimento'));
  if (dataNascimento === undefined) { toast('Informe a data de aniversário no formato dd/mm.'); return; }
  const dados = {
    id: clienteId || clientePersistenciaIdAtual || uuidPersistenciaVendas(),
    nome: valor('cliNome').trim(),
    telefone: valor('cliTelefone').trim() ? `+${valor('cliTelefoneDdi')}${valor('cliTelefone').replace(/\D/g, '')}` : '',
    email: valor('cliEmail').trim(),
    data_nascimento: dataNascimento,
    endereco: valor('cliEndereco').trim(),
    numero: valor('cliNumero').trim(),
    complemento: valor('cliComplemento').trim(),
    cidade: valor('cliCidade').trim(),
    estado: valor('cliEstado').trim(),
    cep: valor('cliCep').trim(),
    observacoes: valor('cliObs').trim(),
  };
  if (!dados.nome) {
    toast('Informe o nome do cliente.');
    return;
  }
  if (dados.email && !emailValido(dados.email)) {
    toast('Informe um e-mail válido ou deixe o campo em branco.');
    return;
  }
  const semTelefone = !dados.telefone;
  const semEndereco = !dados.endereco;
  if (!clienteId && !ignorarAviso && (semTelefone || semEndereco)) {
    mostrarAvisoClienteIncompleto(clienteId, semTelefone, semEndereco);
    return;
  }
  iniciarMutacaoDadosVendas();
  try {
    if (backendAtivo) {
      const salvo = await executarMutacaoGarantidaVendas('cliente_salvar', dados.id, dados, () => window.VendasDb.saveClient(dados));
      state.clientes = clienteId ? state.clientes.map((c) => c.id === clienteId ? salvo : c) : [salvo, ...state.clientes];
    } else if (clienteId) state.clientes = state.clientes.map((c) => c.id === clienteId ? { ...c, ...dados, atualizado_em: new Date().toISOString() } : c);
    else state.clientes.unshift({ id: id('cli'), ...dados, criado_em: new Date().toISOString() });
    await confirmarMutacaoDadosVendas();
    fecharSheet(); toast('Cliente salvo.'); render();
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function removerCliente(clienteId) {
  const cliente = state.clientes.find((item) => item.id === clienteId);
  if (!cliente) return;
  abrirConfirmacaoSistemaVendas({
    titulo: 'Excluir cliente',
    subtitulo: 'Os pedidos e pagamentos antigos serão preservados.',
    mensagem: `O cliente <b>“${escapeHtml(cliente.nome || 'selecionado')}”</b> será removido do cadastro. O histórico de vendas continuará registrado.`,
    textoConfirmar: 'Excluir cliente',
    acaoConfirmar: `confirmarRemocaoCliente('${escapeAttr(clienteId)}')`,
    acaoCancelar: `abrirCliente('${escapeAttr(clienteId)}')`,
  });
}

async function confirmarRemocaoCliente(clienteId) {
  iniciarMutacaoDadosVendas();
  try {
    if (backendAtivo) {
      await executarMutacaoGarantidaVendas('cliente_excluir', clienteId, { id: clienteId }, () => window.VendasDb.deleteClient(clienteId));
    }
    state.clientes = state.clientes.filter((c) => c.id !== clienteId);
    await confirmarMutacaoDadosVendas();
    fecharSheet(); toast('Cliente removido.'); render();
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function adicionarCarrinho(produtoId) {
  const p = state.produtos.find((item) => item.id === produtoId);
  if (!p) return;
  const existente = state.carrinho.find((item) => item.produto_id === produtoId);
  const preco = Number(p.preco || 0);
  if (existente) existente.quantidade += 1;
  else state.carrinho.push({ produto_id: p.id, produto_nome: p.nome, produto_sku: p.sku, quantidade: 1, preco });
  toast(`${p.nome} adicionado.`);
  render();
}

function alterarQtd(produtoId, delta) {
  state.carrinho = state.carrinho.map((item) => item.produto_id === produtoId ? { ...item, quantidade: Math.max(1, item.quantidade + delta) } : item);
  abrirCarrinho();
}

function removerCarrinho(produtoId) {
  state.carrinho = state.carrinho.filter((item) => item.produto_id !== produtoId);
  abrirCarrinho();
}

function abrirCarrinho() {
  const subtotal = state.carrinho.reduce((s, item) => s + item.quantidade * item.preco, 0);
  sheet(`
    <div class="sheet-header">
      <div>
        <h2>Carrinho</h2>
        <p class="muted small">Finalize a venda sem emissão fiscal.</p>
      </div>
      <button class="close" onclick="fecharSheet()">×</button>
    </div>
    <div class="grid">
      ${state.carrinho.length ? state.carrinho.map(renderItemCarrinho).join('') : empty('Carrinho vazio.')}
      <div class="divider"></div>
      <div class="field">
        <label>Cliente</label>
        <select id="vendaCliente">
          <option value="">Cliente não informado</option>
          ${state.clientes.map((c) => `<option value="${c.id}">${escapeHtml(c.nome)}</option>`).join('')}
        </select>
      </div>
      <div class="grid-2">
        <div class="field">
          <label>Desconto</label>
          <input id="vendaDesconto" type="text" inputmode="numeric" value="0,00" onfocus="this.select()" oninput="formatarCampoMoeda(this);atualizarTotalCarrinho()" />
        </div>
        <div class="field">
          <label>Pagamento</label>
          <select id="vendaPagamento">
            <option>Dinheiro</option>
            <option>Pix</option>
            <option>Cartão</option>
            <option>A prazo</option>
            <option>Consignado</option>
            <option>Não informado</option>
          </select>
        </div>
      </div>
    </div>
    <div class="cart-total">
      <div class="cart-total-row"><span>Total</span><strong id="carrinhoTotal">${moeda(subtotal)}</strong></div>
      <button class="primary" style="width:100%;margin-top:12px;background:white;color:#003E73" onclick="finalizarVenda()">Finalizar venda</button>
    </div>
  `);
}

function renderItemCarrinho(item) {
  return `
    <article class="row">
      <div class="row-main">
        <p class="row-title">${escapeHtml(item.produto_nome)}</p>
        <p class="row-sub">${moeda(item.preco)} · ${item.quantidade} un.</p>
      </div>
      <div class="actions" style="flex:0 0 auto">
        <button class="ghost" onclick="alterarQtd('${item.produto_id}', -1)">−</button>
        <button class="ghost" onclick="alterarQtd('${item.produto_id}', 1)">+</button>
        <button class="danger" onclick="removerCarrinho('${item.produto_id}')">×</button>
      </div>
    </article>
  `;
}

function atualizarTotalCarrinho() {
  const subtotal = state.carrinho.reduce((s, item) => s + item.quantidade * item.preco, 0);
  const desconto = lerCampoMoeda('vendaDesconto');
  const total = Math.max(0, subtotal - desconto);
  const el = document.getElementById('carrinhoTotal');
  if (el) el.textContent = moeda(total);
}

async function finalizarVenda() {
  if (!state.carrinho.length) {
    toast('Adicione produtos ao carrinho.');
    return;
  }
  const subtotal = state.carrinho.reduce((s, item) => s + item.quantidade * item.preco, 0);
  const desconto = lerCampoMoeda('vendaDesconto');
  const total = Math.max(0, subtotal - desconto);
  const venda = {
    id: uuidPersistenciaVendas(),
    cliente_id: valor('vendaCliente') || null,
    status: 'concluida',
    subtotal,
    desconto,
    total,
    forma_pagamento: valor('vendaPagamento'),
    itens: state.carrinho.map((item) => ({ ...item, total: item.quantidade * item.preco })),
    criado_em: new Date().toISOString(),
  };
  iniciarMutacaoDadosVendas();
  try {
    const salva = backendAtivo
      ? await executarMutacaoGarantidaVendas('pedido_salvar', venda.id, { novo: true, pedido: venda }, () => window.VendasDb.saveOrder(venda))
      : venda;
    aplicarEstoquesConfirmadosPedido(salva);
    state.vendas.unshift(salva);
    state.carrinho = [];
    await confirmarMutacaoDadosVendas();
    fecharSheet(); state.aba = 'vendas'; toast(mutacaoPendenteOfflineVendas(salva) ? 'Venda salva neste aparelho. Ela será enviada automaticamente quando a conexão voltar.' : 'Venda registrada com sucesso.'); render();
  } catch (error) {
    toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" });
  } finally {
    finalizarMutacaoDadosVendas();
  }
}

function importarCsv() {
  const texto = valor('csvInput').trim();
  if (!texto) {
    toast('Cole o CSV antes de importar.');
    return;
  }
  const linhas = texto.split(/\r?\n/).filter(Boolean);
  const cabecalho = linhas.shift().split(',').map((h) => normalizar(h.trim()));
  const idx = (nome) => cabecalho.indexOf(nome);
  let ok = 0;
  let erro = 0;
  linhas.forEach((linha) => {
    const cols = linha.split(',').map((c) => c.trim());
    const nome = cols[idx('nome')];
    const preco = Number(String(cols[idx('preco')] || '').replace(',', '.'));
    if (!nome || !preco) {
      erro++;
      return;
    }
    state.produtos.unshift({
      id: id('prod'),
      marca: cols[idx('marca')] || '',
      categoria: cols[idx('categoria')] || '',
      sku: cols[idx('sku')] || '',
      nome,
      descricao: cols[idx('descricao')] || '',
      preco,
      estoque: cols[idx('estoque')] ? Number(String(cols[idx('estoque')]).replace(',', '.')) : null,
      unidade: cols[idx('unidade')] || 'un',
      ativo: normalizar(cols[idx('ativo')]) !== 'nao',
      criado_em: new Date().toISOString(),
    });
    ok++;
  });
  toast(`${ok} produtos importados. ${erro ? `${erro} linhas com erro.` : ''}`);
  state.aba = 'produtos';
  render();
}

function baixarModeloCsv() {
  const conteudo = 'marca,categoria,sku,nome,descricao,preco,estoque,unidade,ativo\nMinha Marca,Categoria,SKU-001,Produto Exemplo,Descricao do produto,49.90,10,un,sim\n';
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modelo_produtos_vendas_mobile.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function abrirAtualizarEstoque() {
  if (!state.produtos.length) { toast('Cadastre ou importe um produto antes de atualizar o estoque.'); return; }
  estoqueProdutoAtualId = estoqueProdutoAtualId && state.produtos.some((produto) => produto.id === estoqueProdutoAtualId)
    ? estoqueProdutoAtualId : state.produtos[0].id;
  estoqueMovimentosAtuais = [];
  renderAtualizarEstoque();
  void carregarMovimentosEstoque();
}

async function carregarMovimentosEstoque() {
  if (!backendAtivo || !estoqueProdutoAtualId) return;
  try {
    estoqueMovimentosAtuais = await window.VendasDb.listarMovimentosEstoque(estoqueProdutoAtualId);
    renderAtualizarEstoque();
  } catch (error) { console.warn('Não foi possível carregar o histórico de estoque.', error); }
}

function selecionarProdutoEstoque(produtoId) {
  estoqueProdutoAtualId = produtoId;
  estoqueMovimentosAtuais = [];
  renderAtualizarEstoque();
  void carregarMovimentosEstoque();
}

function dataAtualEstoqueISO() {
  const agora = new Date();
  const local = new Date(agora.getTime() - (agora.getTimezoneOffset() * 60000));
  return local.toISOString().slice(0, 10);
}

function dataMovimentacaoEstoqueBR(movimento) {
  const data = String(movimento?.data_movimentacao || '').trim();
  return dataCurtaBR(/^\d{4}-\d{2}-\d{2}$/.test(data) ? `${data}T12:00:00` : movimento?.criado_em);
}

function atualizarRotuloDataEstoque(tipo) {
  const rotulo = document.getElementById('estoqueDataLabel');
  const campo = document.getElementById('estoqueData');
  const texto = tipo === 'ajuste' ? 'Data do ajuste' : 'Data de entrada';
  if (rotulo) rotulo.textContent = texto;
  if (campo) campo.setAttribute('aria-label', `${texto} no formato dia, mês e ano`);
}

function renderAtualizarEstoque() {
  const produto = state.produtos.find((item) => item.id === estoqueProdutoAtualId) || state.produtos[0];
  if (!produto) return;
  const saldo = Number(produto.estoque || 0);
  const opcoes = [...state.produtos].sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'))
    .map((item) => `<option value="${escapeAttr(item.id)}" ${item.id === produto.id ? 'selected' : ''}>${escapeHtml(item.nome)} · ${Number(item.estoque || 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${escapeHtml(item.unidade || 'un')}</option>`).join('');
  const historico = estoqueMovimentosAtuais.length
    ? estoqueMovimentosAtuais.map((movimento) => `<li><b>${escapeHtml(String(movimento.tipo || '').replace('_', ' '))}</b><span>${Number(movimento.quantidade || 0) > 0 ? '+' : ''}${Number(movimento.quantidade || 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} · saldo ${Number(movimento.saldo_final || 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</span><small>${dataMovimentacaoEstoqueBR(movimento)}</small></li>`).join('')
    : '<p class="muted small">Nenhuma movimentação registrada para este produto.</p>';
  const hoje = dataAtualEstoqueISO();
  sheet(`<div class="sheet-header"><div><h2>Atualizar estoque</h2><p class="muted small">Entrada soma ao saldo. Ajuste informa a contagem física final.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid stock-update-form"><div class="field"><label>Produto</label><select onchange="selecionarProdutoEstoque(this.value)">${opcoes}</select></div><article class="stock-current"><span>Saldo atual</span><b>${saldo.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${escapeHtml(produto.unidade || 'un')}</b></article>${produto.estoque_controlado ? `<div class="field"><label>Operação</label><select id="estoqueTipo" onchange="atualizarRotuloDataEstoque(this.value)"><option value="entrada">Entrada de estoque</option><option value="ajuste">Ajustar saldo físico</option></select></div><div class="stock-movement-fields"><div class="field"><label for="estoqueQuantidade">Quantidade</label><input id="estoqueQuantidade" type="number" min="0" step="0.001" inputmode="decimal" placeholder="0"></div><div class="field stock-date-field"><label id="estoqueDataLabel" for="estoqueData">Data de entrada</label><button id="estoqueData" type="button" class="date-picker-button stock-date-picker-button" value="${hoje}" data-bloquear-futuro="true" onclick="abrirCalendarioCentralizado('estoqueData')" aria-label="Selecionar data de entrada">${dataBR(`${hoje}T12:00:00`)}</button></div></div><div class="field"><label>Observação (opcional)</label><input id="estoqueObservacao" maxlength="160" placeholder="Ex.: reposição do fornecedor"></div><button class="primary" onclick="salvarMovimentacaoEstoque()">${svgIcon('save')} Salvar movimentação</button>` : `<article class="stock-control-note"><b>Controle de estoque desativado</b><p>Ative para registrar entradas e ajustes deste produto. O saldo inicial será ${saldo.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}.</p><button class="primary" onclick="ativarControleEstoque('${escapeAttr(produto.id)}')">Ativar controle deste produto</button></article>`}<section class="stock-history"><h3>Últimas movimentações</h3><ul>${historico}</ul></section></div>`, 'sheet-backdrop-centered');
}

async function ativarControleEstoque(produtoId) {
  const produto = state.produtos.find((item) => item.id === produtoId);
  if (!produto) return;
  try {
    const salvo = backendAtivo ? await window.VendasDb.saveProduct({ ...produto, estoque_controlado: true, estoque: produto.estoque ?? 0 }) : { ...produto, estoque_controlado: true, estoque: produto.estoque ?? 0 };
    state.produtos = state.produtos.map((item) => item.id === produtoId ? { ...item, ...salvo, estoque_controlado: true } : item);
    salvarEstado(); renderAtualizarEstoque(); toast('Controle de estoque ativado.');
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

async function salvarMovimentacaoEstoque() {
  const produto = state.produtos.find((item) => item.id === estoqueProdutoAtualId);
  if (!produto || !produto.estoque_controlado) return;
  const tipo = valor('estoqueTipo');
  const quantidade = Number(String(valor('estoqueQuantidade')).replace(',', '.'));
  const dataMovimentacao = valor('estoqueData');
  if (!Number.isFinite(quantidade) || (tipo === 'entrada' ? quantidade <= 0 : quantidade < 0)) { toast(tipo === 'entrada' ? 'Informe uma entrada maior que zero.' : 'Informe o saldo físico final.'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataMovimentacao)) { toast(tipo === 'entrada' ? 'Informe a data de entrada.' : 'Informe a data do ajuste.'); return; }
  if (dataMovimentacao > dataAtualEstoqueISO()) { toast('A data da movimentação não pode estar no futuro.'); return; }
  try {
    const resultado = backendAtivo
      ? await window.VendasDb.movimentarEstoque({ produtoId: produto.id, tipo, quantidade, observacao: valor('estoqueObservacao').trim(), dataMovimentacao })
      : { saldo_final: tipo === 'entrada' ? Number(produto.estoque || 0) + quantidade : quantidade };
    state.produtos = state.produtos.map((item) => item.id === produto.id ? { ...item, estoque: Number(resultado.saldo_final) } : item);
    salvarEstado(); toast(tipo === 'entrada' ? 'Entrada de estoque registrada.' : 'Saldo de estoque ajustado.');
    estoqueMovimentosAtuais = [];
    renderAtualizarEstoque();
    void carregarMovimentosEstoque();
  } catch (error) { toast(traduzErro(error), { tipo: error?.persistenciaPendente ? "informacao" : "erro" }); }
}

function abrirConfiguracoes() {
  sheet(`
    <div class="sheet-header">
      <div>
        <h2>Configurações</h2>
        <p class="muted small">Protótipo local do Vendas Mobile.</p>
      </div>
      <button class="close" onclick="fecharSheet()">×</button>
    </div>
    <div class="grid">
      ${campo('cfgNome', 'Nome do vendedor', state.usuario.nome || '')}
      <button class="primary" onclick="salvarConfiguracoes()">Salvar</button>
      <button class="danger" onclick="resetarDados()">Apagar dados locais</button>
      <button class="danger settings-exit" onclick="abrirConfirmacaoSair()">${svgIcon('log-out')} Sair do Vendas</button>
    </div>
  `);
}

function abrirConfirmacaoSair() {
  sheet(`<div class="sheet-header"><div><h2>Sair do Vendas</h2><p class="muted small">Você precisará entrar novamente para acessar seus dados.</p></div><button class="close" onclick="fecharSheet()">×</button></div><div class="grid"><button class="danger" onclick="fecharSheet();sairSistema()">Confirmar saída</button><button class="ghost" onclick="fecharSheet()">Cancelar</button></div>`, 'sheet-backdrop-centered');
}

function salvarConfiguracoes() {
  state.usuario.nome = valor('cfgNome').trim() || 'Vendedor Autônomo';
  fecharSheet();
  toast('Configurações salvas.');
  render();
}

function resetarDados() {
  abrirConfirmacaoSistemaVendas({
    titulo: 'Apagar dados locais',
    subtitulo: 'Esta ação remove somente os dados locais deste protótipo.',
    mensagem: 'Todos os dados locais deste protótipo serão apagados definitivamente.',
    textoConfirmar: 'Apagar dados locais',
    acaoConfirmar: 'confirmarResetDadosLocais()',
    acaoCancelar: 'abrirConfiguracoes()',
  });
}

function confirmarResetDadosLocais() {
  void limparCacheVendas(undefined, undefined, true);
  localStorage.removeItem(STORAGE_KEY);
  state = { ...estadoInicial };
  fecharSheet();
  toast('Dados locais apagados.');
  render();
}

function produtoMaisVendido() {
  const mapa = new Map();
  state.vendas.filter((v) => v.status !== 'cancelada' && !pedidoEhConsignado(v) && !pedidoSomenteBonificado(v)).forEach((v) => {
    v.itens.forEach((i) => {
      const atual = mapa.get(i.produto_id) || { nome: i.produto_nome, qtd: 0 };
      atual.qtd += Number(i.quantidade || 0);
      mapa.set(i.produto_id, atual);
    });
  });
  return [...mapa.values()].sort((a, b) => b.qtd - a.qtd)[0] || null;
}

function clienteMaisCompra() {
  const mapa = new Map();
  state.vendas.filter((v) => v.status !== 'cancelada' && !pedidoEhConsignado(v) && !pedidoSomenteBonificado(v) && v.cliente_id).forEach((v) => {
    const cliente = state.clientes.find((c) => c.id === v.cliente_id);
    const atual = mapa.get(v.cliente_id) || { nome: cliente?.nome || 'Cliente', total: 0 };
    atual.total += Number(v.total || 0);
    mapa.set(v.cliente_id, atual);
  });
  return [...mapa.values()].sort((a, b) => b.total - a.total)[0] || null;
}

function campo(idCampo, label, value = '', type = 'text', step = '') {
  return `
    <div class="field">
      <label>${label}</label>
      <input id="${idCampo}" type="${type}" ${step ? `step="${step}"` : ''} value="${escapeAttr(value)}" />
    </div>
  `;
}

function campoMoeda(idCampo, label, value = 0) {
  return `
    <div class="field">
      <label>${label}</label>
      <input id="${idCampo}" type="text" inputmode="numeric" value="${escapeAttr(numeroParaCampoMoeda(value))}" onfocus="this.select()" oninput="formatarCampoMoeda(this)" />
    </div>
  `;
}

function valor(idCampo) {
  return document.getElementById(idCampo)?.value || '';
}

function campoEditavelSheetTransacao(elemento) {
  return elemento instanceof HTMLInputElement
    || elemento instanceof HTMLTextAreaElement
    || elemento instanceof HTMLSelectElement;
}

function alturaViewportEstruturalTransacao() {
  // No iOS, visualViewport diminui quando o teclado aparece. O backdrop, porém,
  // precisa continuar cobrindo a tela inteira; por isso sua altura vem do
  // viewport de layout, não da área visível usada para posicionar o campo.
  const alturas = [window.innerHeight, document.documentElement?.clientHeight]
    .map((altura) => Math.round(Number(altura) || 0))
    .filter((altura) => altura > 0);
  return Math.max(...alturas, Math.round(window.visualViewport?.height || 0), 1);
}

function atualizarAlturaEstruturalSheetTransacao(wrap) {
  if (!wrap?.classList.contains('client-transaction-backdrop')) return 0;
  const altura = alturaViewportEstruturalTransacao();
  wrap.style.setProperty('--transaction-viewport-height', `${altura}px`);
  wrap.dataset.transactionBaseHeight = String(altura);
  return altura;
}

function ajustarSheetTransacaoAoTeclado(wrap) {
  if (!wrap?.isConnected || !wrap.classList.contains('client-transaction-backdrop')) return;
  const sheetAtual = wrap.querySelector('.sheet');
  const campoAtivo = wrap.__campoAtivoTransacao;
  const viewport = window.visualViewport;
  const alturaVisivel = Math.round(viewport?.height || window.innerHeight);
  const topoVisivel = Math.round(viewport?.offsetTop || 0);
  const alturaInicial = atualizarAlturaEstruturalSheetTransacao(wrap) || Number(wrap.dataset.transactionBaseHeight || alturaVisivel);
  const tecladoAberto = alturaInicial - alturaVisivel > 80;
  if (!sheetAtual || !campoAtivo?.isConnected || !tecladoAberto) {
    wrap.style.setProperty('--transaction-sheet-offset', '0px');
    wrap.classList.remove('transaction-keyboard-lifted');
    return;
  }

  const deslocamentoAtual = Math.abs(Number.parseFloat(wrap.style.getPropertyValue('--transaction-sheet-offset')) || 0);
  const campoRect = campoAtivo.getBoundingClientRect();
  const campoTopoOriginal = campoRect.top + deslocamentoAtual;
  const campoBaseOriginal = campoRect.bottom + deslocamentoAtual;
  const limiteSuperior = topoVisivel + 12;
  const limiteInferior = topoVisivel + alturaVisivel - 18;
  const deslocamentoNecessario = Math.max(0, campoBaseOriginal - limiteInferior);
  const deslocamentoMaximo = Math.max(0, campoTopoOriginal - limiteSuperior);
  const deslocamento = Math.min(deslocamentoNecessario, deslocamentoMaximo);

  wrap.style.setProperty('--transaction-sheet-offset', `${-Math.round(deslocamento)}px`);
  wrap.classList.toggle('transaction-keyboard-lifted', deslocamento > 0);
}

function agendarAjusteSheetTransacao(wrap, atraso = 140) {
  if (!wrap?.isConnected) return;
  window.clearTimeout(wrap.__temporizadorAjusteTransacao);
  cancelAnimationFrame(wrap.__quadroAjusteTransacao || 0);
  // O viewport do iPhone muda em pequenas etapas enquanto o teclado anima.
  // Esperar a última etapa evita recalcular o deslocamento e fazer o card oscilar.
  wrap.__temporizadorAjusteTransacao = window.setTimeout(() => {
    wrap.__quadroAjusteTransacao = requestAnimationFrame(() => ajustarSheetTransacaoAoTeclado(wrap));
  }, atraso);
}

function prepararSheetTransacaoParaTeclado(wrap) {
  if (!wrap?.classList.contains('client-transaction-backdrop')) return;
  const controlador = new AbortController();
  const opcoes = { signal: controlador.signal };
  wrap.__controladorTecladoTransacao = controlador;
  wrap.style.setProperty('--transaction-sheet-offset', '0px');

  wrap.addEventListener('focusin', (event) => {
    if (!campoEditavelSheetTransacao(event.target)) return;
    wrap.__campoAtivoTransacao = event.target;
    agendarAjusteSheetTransacao(wrap, 180);
  }, opcoes);
  wrap.addEventListener('focusout', () => {
    window.setTimeout(() => {
      const campoAtual = document.activeElement;
      if (wrap.contains(campoAtual) && campoEditavelSheetTransacao(campoAtual)) {
        wrap.__campoAtivoTransacao = campoAtual;
      } else {
        wrap.__campoAtivoTransacao = null;
      }
      agendarAjusteSheetTransacao(wrap, 80);
    }, 0);
  }, opcoes);
  window.addEventListener('resize', () => agendarAjusteSheetTransacao(wrap), opcoes);
  window.visualViewport?.addEventListener('resize', () => agendarAjusteSheetTransacao(wrap), opcoes);
  window.visualViewport?.addEventListener('scroll', () => agendarAjusteSheetTransacao(wrap), opcoes);
}

function sheet(html, backdropClass = '') {
  const anterior = document.getElementById('sheetBackdrop');
  const preservarConsignado = anterior?.classList.contains('consignment-distribution-backdrop')
    && backdropClass.split(' ').includes('dashboard-client-backdrop');
  if (preservarConsignado) {
    anterior.__focoDistribuicao = document.activeElement;
    anterior.__scrollDistribuicao = anterior.querySelector('.consignment-distribution-list')?.scrollTop || 0;
    anterior.id = 'distribuicaoConsignadoSuspensa';
    anterior.style.pointerEvents = 'none';
    anterior.setAttribute('aria-hidden', 'true');
    anterior.inert = true;
  } else {
    fecharSheet(null, true);
    elementoRolagemAnteriorSheet = elementoRolagemPrincipalVendas();
    rolagemAnteriorSheet = posicaoRolagemPrincipalVendas(elementoRolagemAnteriorSheet);
  }
  const wrap = document.createElement('div');
  if (preservarConsignado) wrap.__consignadoAnterior = anterior;
  wrap.className = `sheet-backdrop ${backdropClass}`;
  wrap.id = 'sheetBackdrop';
  if (backdropClass.includes('client-transaction-backdrop') || backdropClass.includes('consignment-')) {
    atualizarAlturaEstruturalSheetTransacao(wrap);
  }
  wrap.innerHTML = `<section class="sheet">${html}</section>`;
  wrap.querySelectorAll('button:not([type])').forEach((botao) => {
    botao.type = 'button';
  });
  wrap.addEventListener('click', (event) => {
    if (event.target === wrap && !wrap.classList.contains('sheet-backdrop-static')) fecharSheet(event);
  });
  document.body.appendChild(wrap);
  document.body.classList.add('sheet-open');
  document.documentElement.classList.add('sheet-open');
  prepararSheetTransacaoParaTeclado(wrap);
  if (elementoRolagemAnteriorSheet === document.documentElement || elementoRolagemAnteriorSheet === document.body) {
    document.body.style.top = `-${rolagemAnteriorSheet}px`;
  }
}

function fecharSheet(evento = null, descartarRetorno = false) {
  if (document.getElementById('salesSheetAlertBackdrop')) fecharAvisoSobreSheetVendas();
  evento?.preventDefault?.();
  evento?.stopPropagation?.();
  const sheetAtual = document.getElementById('sheetBackdrop');
  const retornoConsignado = sheetAtual?.__consignadoAnterior;
  if (retornoConsignado?.isConnected && !descartarRetorno) {
    sheetAtual.remove();
    retornoConsignado.id = 'sheetBackdrop';
    retornoConsignado.style.pointerEvents = '';
    retornoConsignado.removeAttribute('aria-hidden');
    retornoConsignado.inert = false;
    const card = retornoConsignado.querySelector('.consignment-distribution-list');
    if (card) card.scrollTop = retornoConsignado.__scrollDistribuicao || 0;
    retornoConsignado.__focoDistribuicao?.focus({ preventScroll: true });
    return;
  }
  if (retornoConsignado?.isConnected) retornoConsignado.remove();
  if (sheetAtual?.classList.contains('material-preview-backdrop')) {
    encerrarRenderizacaoPdfMaterial();
    encerrarPreparoArquivoMaterialDivulgacao();
  }
  const estavaBloqueado = document.body.classList.contains('sheet-open')
    || document.documentElement.classList.contains('sheet-open');
  const topBloqueado = Number.parseInt(document.body.style.top || '0', 10);
  const rolagemParaRestaurar = Number.isFinite(topBloqueado) && topBloqueado < 0
    ? Math.abs(topBloqueado)
    : rolagemAnteriorSheet;
  if (!sheetAtual && !estavaBloqueado) return;
  const campoAtivo = document.activeElement;
  if (campoAtivo instanceof HTMLElement && sheetAtual?.contains(campoAtivo)) {
    campoAtivo.blur();
  }
  sheetAtual?.__controladorTecladoTransacao?.abort();
  sheetAtual?.__aoFecharDivulgacaoRapida?.();
  cancelAnimationFrame(sheetAtual?.__quadroAjusteTransacao || 0);
  if (document.getElementById('prodImagemArquivo') && produtoImagemUploadPendente?.previewUrl) {
    URL.revokeObjectURL(produtoImagemUploadPendente.previewUrl);
    produtoImagemUploadPendente = null;
  }
  sheetAtual?.remove();
  document.body.classList.remove('sheet-open');
  document.documentElement.classList.remove('sheet-open');
  document.body.style.top = '';
  const destinoRolagem = elementoRolagemAnteriorSheet?.isConnected
    ? elementoRolagemAnteriorSheet
    : elementoRolagemPrincipalVendas();
  const rolagemAtual = posicaoRolagemPrincipalVendas(destinoRolagem);
  if (Math.abs(rolagemAtual - rolagemParaRestaurar) > 1) {
    if (!destinoRolagem || destinoRolagem === document.documentElement || destinoRolagem === document.body) {
      window.scrollTo({ top: rolagemParaRestaurar, left: 0, behavior: 'auto' });
    } else {
      destinoRolagem.scrollTo({ top: rolagemParaRestaurar, left: 0, behavior: 'auto' });
    }
  }
  elementoRolagemAnteriorSheet = null;
  sheetAtual?.__aoFecharMetaDashboard?.(descartarRetorno);
  if (sheetAtual?.__recebimentosOrigem?.isConnected) sheetAtual.__recebimentosOrigem.focus({ preventScroll: true });
  if (!descartarRetorno && sheetAtual?.__origemAtalhoSala?.isConnected) sheetAtual.__origemAtalhoSala.focus({ preventScroll: true });
  if (sincronizacaoRetomadaAguardandoTela) agendarRetomadaVendas();
  if (!descartarRetorno && trocaContaVendasEmCurso?.fase === 'erro') queueMicrotask(mostrarErroTrocaContaVendas);
}

function escapeHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}

function escapeAttr(v) {
  return escapeHtml(v).replace(/`/g, '&#096;');
}

function botaoTemAcaoVisual(botao) {
  if (!(botao instanceof HTMLButtonElement) || botao.disabled) return false;
  if (botao.matches('.icon-button, .close, .password-toggle, .search-clear, .client-more, .home-button, .system-brand, .menu-toggle, .vendas-nav-item, .vendas-nav-add')) return false;
  if (botao.matches('.product-refresh-button')) return true;
  if (botao.closest('.mobile-menu') && !botao.matches('.mobile-menu-card:not(.is-organizable)')) return false;
  const texto = (botao.textContent || '').replace(/[×⋮+＋]/g, '').trim();
  return Boolean(texto);
}

function ativarFeedbackBotao(botao) {
  if (!botaoTemAcaoVisual(botao)) return;
  if (botaoFeedbackAtivo && botaoFeedbackAtivo !== botao) botaoFeedbackAtivo.classList.remove('button-pressed');
  window.clearTimeout(botao.__tempoFeedbackAtivo);
  botao.classList.add('button-pressed');
  botaoFeedbackAtivo = botao;
}

function removerFeedbackBotao(botao) {
  const alvo = botaoFeedbackAtivo || botao;
  if (!(alvo instanceof HTMLButtonElement)) return;
  botaoFeedbackAtivo = null;
  window.clearTimeout(alvo.__tempoFeedbackAtivo);
  alvo.__tempoFeedbackAtivo = window.setTimeout(() => alvo.classList.remove('button-pressed'), 110);
}

function podeRecarregarAtualizacaoPwa() {
  const campoAtivo = document.activeElement;
  const editando = campoAtivo instanceof HTMLElement && campoAtivo.matches('input, textarea, select, [contenteditable="true"]');
  return mutacoesDadosEmAndamento === 0 && !editando && !document.getElementById('sheetBackdrop') && !state.agendaFormAberto && !state.agendaItemMovendo;
}

async function verificarAtualizacaoPwa() {
  const versaoAtual = String(window.__VENDAS_MOBILE_VERSION__ || '');
  if (!versaoAtual) return;
  try {
    const resposta = await fetch(`/avantavendas/versao?update=${Date.now()}`, { cache: 'no-store' });
    if (!resposta.ok) return;
    const dados = await resposta.json();
    const encontrada = String(dados?.versao || '');
    if (!encontrada || encontrada === versaoAtual) return;
    // Nunca recarrega o app enquanto a pessoa está usando a tela: uma atualização
    // de PWA deve entrar somente numa abertura/recarga consciente posterior.
    atualizacaoPwaPendente = true;
  } catch { /* sem conexão: mantém a versão offline atual */ }
}

function aplicarAtualizacaoPwaPendente() {
  if (!atualizacaoPwaPendente || !podeRecarregarAtualizacaoPwa()) return;
  window.location.reload();
}

if (window.__VENDAS_MOBILE_EMBEDDED__) {
  window.setTimeout(verificarAtualizacaoPwa, 12000);
  window.setInterval(() => {
    if (document.visibilityState === 'visible') verificarAtualizacaoPwa();
  }, 120000);
}

function agendarRetomadaVendas() {
  if (document.visibilityState === 'hidden') return;
  window.clearTimeout(timerRetomadaVendas);
  timerRetomadaVendas = window.setTimeout(() => {
    timerRetomadaVendas = null;
    void sincronizarAoReconectarVendas().catch((error) => console.warn('Não foi possível atualizar a sessão em segundo plano.', error));
  }, 350);
}

function invalidarSessaoRetomadaVendas() {
  revisaoContaVendasAtiva += 1;
  sincronizacaoRetomadaAguardandoTela = false;
  limparAcessoOfflineVendas();
  fecharSheet();
  state.autenticado = false;
  state.acessoVendas = null;
  render();
}

async function sincronizarAoReconectarVendas() {
  if (retomadaVendasPendente) return retomadaVendasPendente;
  if (trocaContaVendasEmCurso) return;
  if (!backendAtivo || !navigator.onLine || !state.autenticado || !state.acessoVendas
    || document.visibilityState === 'hidden' || carregandoBackend || preparandoRecursosSala
    || loginSocialPendente || concluindoOAuthNativoVendas || processandoRetornoOAuthNativoVendas) return;
  const revisao = revisaoContaVendasAtiva;
  const contaId = contaVendasDoContextoAtual();
  const usuarioId = state.usuario?.id;
  const contextoValido = () => state.autenticado && state.usuario?.id === usuarioId
    && contextoContaVendasPermaneceAtual(revisao, contaId);
  const tarefa = executarRetomadaVendas();
  retomadaVendasPendente = tarefa;
  try { return await tarefa; } finally {
    if (retomadaVendasPendente === tarefa) retomadaVendasPendente = null;
  }

  async function executarRetomadaVendas() {
    // O SDK renova somente quando o token exige; voltar ao app não é um login.
    let sessao;
    try { sessao = await window.VendasDb.ensureSession?.(); } catch (error) {
      if (!contextoValido()) return;
      if (erroSessaoExpiradaVendas(error) || Number(error?.status) === 401 || Number(error?.status) === 403) invalidarSessaoRetomadaVendas();
      else agendarTentativaRedeVendas();
      return; // Falha de conexão não significa sessão revogada.
    }
    if (!contextoValido()) return;
    if (!sessao || (sessao.user?.id && sessao.user.id !== usuarioId)) {
      invalidarSessaoRetomadaVendas();
      return;
    }
    renovarSessaoPersistenteVendas();
    const reconectou = modoOfflineVendas;
    modoOfflineVendas = false;
    limparTentativaRedeVendas();
    atualizarAcoesCabecalhoSistemaVendas();
    if (!podeAplicarDadosRetomadaVendas()) {
      sincronizacaoRetomadaAguardandoTela = true;
      return;
    }
    await reenviarPendenciasVendas();
    if (!contextoValido()) return;
    if (reconectou || sincronizacaoRetomadaAguardandoTela || Date.now() - ultimaAtualizacaoRetomadaVendas >= 30000) {
      if (!podeAplicarDadosRetomadaVendas()) {
        sincronizacaoRetomadaAguardandoTela = true;
        return;
      }
      sincronizacaoRetomadaAguardandoTela = false;
      const rolagem = posicaoRolagemPrincipalVendas();
      const navegacao = revisaoNavegacaoManual;
      // Consulta fresca mantém RLS/permissões; nenhuma autenticação é pulada.
      await carregarDadosBackend(false, true, true, true);
      if (!contextoValido()) return;
      if (navegacao === revisaoNavegacaoManual && podeAplicarDadosRetomadaVendas()) rolarConteudoPrincipalVendas(rolagem);
    }
    if (!contextoValido()) return;
    agendarComplementosAcessoVendas();
    await atualizarIndicadoresSincronizacaoVendas();
    atualizarDisponibilidadeSolicitacaoVozVendas();
  }
}

/* A reconexão usa o mesmo coordenador da retomada, sem reconstruir a sala. */
function observarRetomadaVendas() {
  atualizarAcoesCabecalhoSistemaVendas();
  atualizarDisponibilidadeSolicitacaoVozVendas();
  agendarRetomadaVendas();
  if (solicitacaoVendasAguardandoAprovacao()) agendarAtualizacaoVinculoAprovado();
}

window.addEventListener('online', () => {
  if (trocaContaVendasEmCurso?.fase === 'erro') {
    if (!document.getElementById('sheetBackdrop')) void carregarContaSelecionadaVendas();
    return;
  }
  observarRetomadaVendas();
});
window.addEventListener('offline', () => {
  modoOfflineVendas = true;
  atualizarAcoesCabecalhoSistemaVendas();
  atualizarDisponibilidadeSolicitacaoVozVendas();
});
window.addEventListener('focus', observarRetomadaVendas);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') salvarContextoRetomadaVendas();
  else observarRetomadaVendas();
});
document.addEventListener('focusout', () => {
  if (sincronizacaoRetomadaAguardandoTela) agendarRetomadaVendas();
});

window.setAba = setAba;
window.state = state;
window.abrirAssinaturaGestaoVendas = abrirAssinaturaGestaoVendas;
window.abrirConfiguracoes = abrirConfiguracoes;
window.abrirConfirmacaoSair = abrirConfirmacaoSair;
window.salvarConfiguracoes = salvarConfiguracoes;
window.resetarDados = resetarDados;
window.carregarPacoteTridium = carregarPacoteTridium;
window.baixarModeloProdutosExcel = baixarModeloProdutosExcel;
window.abrirImportacaoPacote = abrirImportacaoPacote;
window.abrirImportacaoPacoteLink = abrirImportacaoPacoteLink;
window.importarArquivoPacote = importarArquivoPacote;
window.importarLinkPacote = importarLinkPacote;
window.importarCatalogoTridiumPersistente = importarCatalogoTridiumPersistente;
window.abrirGerenciarPacotes = abrirGerenciarPacotes;
window.excluirPacoteProdutos = excluirPacoteProdutos;
window.confirmarExclusaoPacoteProdutos = confirmarExclusaoPacoteProdutos;
window.exportarProdutosExcel = exportarProdutosExcel;
window.exportarBackupVendasExcel = exportarBackupVendasExcel;
window.baixarBackupContaVendas = baixarBackupContaVendas;
window.selecionarBackupContaVendas = selecionarBackupContaVendas;
window.atualizarConfirmacaoRestaurarBackupVendas = atualizarConfirmacaoRestaurarBackupVendas;
window.confirmarRestauracaoBackupVendas = confirmarRestauracaoBackupVendas;
window.abrirPontosRestauracaoVendas = abrirPontosRestauracaoVendas;
window.criarPontoRestauracaoVendas = criarPontoRestauracaoVendas;
window.confirmarPontoRestauracaoVendas = confirmarPontoRestauracaoVendas;
window.restaurarPontoVendas = restaurarPontoVendas;
window.confirmarExclusaoPontoVendas = confirmarExclusaoPontoVendas;
window.excluirPontoRestauracaoVendas = excluirPontoRestauracaoVendas;
window.abrirProduto = abrirProduto;
window.salvarProduto = salvarProduto;
window.removerProduto = removerProduto;
window.confirmarRemocaoProduto = confirmarRemocaoProduto;
window.abrirCliente = abrirCliente;
window.salvarCliente = salvarCliente;
window.removerCliente = removerCliente;
window.confirmarRemocaoCliente = confirmarRemocaoCliente;
window.adicionarCarrinho = adicionarCarrinho;
window.abrirCarrinho = abrirCarrinho;
window.alterarQtd = alterarQtd;
window.removerCarrinho = removerCarrinho;
window.atualizarTotalCarrinho = atualizarTotalCarrinho;
window.finalizarVenda = finalizarVenda;
window.baixarModeloCsv = baixarModeloCsv;
window.importarCsv = importarCsv;
window.abrirAtualizarEstoque = abrirAtualizarEstoque;
window.selecionarProdutoEstoque = selecionarProdutoEstoque;
window.ativarControleEstoque = ativarControleEstoque;
window.salvarMovimentacaoEstoque = salvarMovimentacaoEstoque;
window.atualizarRotuloDataEstoque = atualizarRotuloDataEstoque;
window.fecharSheet = fecharSheet;
window.alternarMenu = alternarMenu;
window.abrirSalaBotoes = abrirSalaBotoes;
window.sairMenuMobile = sairMenuMobile;
window.abrirAcoesRapidas = abrirAcoesRapidas;
window.acionarNavegacaoInferior = acionarNavegacaoInferior;
window.alternarVibracaoMenuVendas = alternarVibracaoMenuVendas;
window.buscarCepCliente = buscarCepCliente;
window.confirmarLimpezaEnderecoCliente = confirmarLimpezaEnderecoCliente;
window.fecharConfirmacaoLimpezaEnderecoCliente = fecharConfirmacaoLimpezaEnderecoCliente;
window.limparEnderecoCliente = limparEnderecoCliente;
window.preencherEnderecoPorLocalizacao = preencherEnderecoPorLocalizacao;
window.preencherEnderecoClientePorLocalizacao = preencherEnderecoClientePorLocalizacao;
window.abrirMenuCliente = abrirMenuCliente;
window.atualizarBuscaClientes = atualizarBuscaClientes;
window.limparBuscaClientes = limparBuscaClientes;
window.prepararNovaBuscaClientes = prepararNovaBuscaClientes;
window.abrirAgendamentoCliente = abrirAgendamentoCliente;
window.abrirNovoPedidoCliente = abrirNovoPedidoCliente;
window.abrirNovoPedidoGeral = abrirNovoPedidoGeral;
window.abrirNovoPagamentoGeral = abrirNovoPagamentoGeral;
window.selecionarTipoPedidoCliente = selecionarTipoPedidoCliente;
window.selecionarClientePedido = selecionarClientePedido;
window.selecionarClientePagamento = selecionarClientePagamento;
window.abrirBuscaClienteLancamento = abrirBuscaClienteLancamento;
window.fecharBuscaClienteLancamento = fecharBuscaClienteLancamento;
window.filtrarClientesLancamento = filtrarClientesLancamento;
window.selecionarClienteLancamento = selecionarClienteLancamento;
window.abrirBuscaProdutoPedidoCliente = abrirBuscaProdutoPedidoCliente;
window.fecharBuscaProdutoPedidoCliente = fecharBuscaProdutoPedidoCliente;
window.filtrarProdutosPedidoCliente = filtrarProdutosPedidoCliente;
window.selecionarProdutoPedidoCliente = selecionarProdutoPedidoCliente;
window.sincronizarQuantidadePedidoCliente = sincronizarQuantidadePedidoCliente;
window.normalizarQuantidadePedidoCliente = normalizarQuantidadePedidoCliente;
window.ajustarQuantidadePedidoCliente = ajustarQuantidadePedidoCliente;
window.inserirItemPedidoCliente = inserirItemPedidoCliente;
window.removerItemPedidoCliente = removerItemPedidoCliente;
window.atualizarDescontoPedidoCliente = atualizarDescontoPedidoCliente;
window.finalizarPedidoCliente = finalizarPedidoCliente;
window.atualizarPrecosConsignado = atualizarPrecosConsignado;
window.abrirPagamentoCliente = abrirPagamentoCliente;
window.atualizarResumoPagamentoCliente = atualizarResumoPagamentoCliente;
window.confirmarPagamentoCliente = confirmarPagamentoCliente;
window.solicitarSaidaNovoPagamentoCliente = solicitarSaidaNovoPagamentoCliente;
window.abrirPagamentosCliente = abrirPagamentosCliente;
window.carregarMaisPagamentosCliente = carregarMaisPagamentosCliente;
window.abrirEditarPagamentoCliente = abrirEditarPagamentoCliente;
window.voltarEdicaoPagamento = voltarEdicaoPagamento;
window.atualizarResumoEdicaoPagamento = atualizarResumoEdicaoPagamento;
window.salvarEdicaoPagamentoCliente = salvarEdicaoPagamentoCliente;
window.abrirConfirmacaoExcluirPagamento = abrirConfirmacaoExcluirPagamento;
window.excluirPagamentoCliente = excluirPagamentoCliente;
window.carregarMaisClientesPagamentos = carregarMaisClientesPagamentos;
window.abrirPagamentoClienteDetalhe = abrirPagamentoClienteDetalhe;
window.alterarStatusCliente = alterarStatusCliente;
window.abrirDetalhesCliente = abrirDetalhesCliente;
window.carregarContaSelecionadaVendas = carregarContaSelecionadaVendas;
window.abrirSeletorRecuperacaoVendas = abrirSeletorRecuperacaoVendas;
window.carregarMaisDetalhesCliente = carregarMaisDetalhesCliente;
window.voltarParaDetalhesCliente = voltarParaDetalhesCliente;
window.abrirPedidoCliente = abrirPedidoCliente;
window.compartilharPedido = compartilharPedido;
window.compartilharPagamento = compartilharPagamento;
window.ligarCliente = ligarCliente;
window.abrirWhatsappCliente = abrirWhatsappCliente;
window.abrirMapasCliente = abrirMapasCliente;
window.limparBusca = limparBusca;
window.sairSistema = sairSistema;
window.entrarSistema = entrarSistema;
window.entrarComGoogle = entrarComGoogle;
window.entrarComApple = entrarComApple;
window.cancelarLoginSocialVendas = cancelarLoginSocialVendas;
window.trocarTipoLogin = trocarTipoLogin;
window.alternarSenhaLogin = alternarSenhaLogin;
window.alternarSenhaCampoVendas = alternarSenhaCampoVendas;
window.fecharAvisoAcessoVendas = fecharAvisoAcessoVendas;
window.fecharAvisoUsuarioContaVendasNaoEncontrado = fecharAvisoUsuarioContaVendasNaoEncontrado;
window.fecharAvisoSobreSheetVendas = fecharAvisoSobreSheetVendas;
window.voltarInicioAposExclusaoVendas = voltarInicioAposExclusaoVendas;
window.abrirRecuperacaoSenha = abrirRecuperacaoSenha;
window.enviarRecuperacaoSenha = enviarRecuperacaoSenha;
window.redefinirSenhaVendas = redefinirSenhaVendas;
window.abrirCadastroConta = abrirCadastroConta;
window.voltarParaLogin = voltarParaLogin;
window.voltarDadosCadastro = voltarDadosCadastro;
window.criarConta = criarConta;
window.confirmarCadastroSms = confirmarCadastroSms;
window.reenviarSmsCadastro = reenviarSmsCadastro;
window.normalizarNomeCadastroVendas = normalizarNomeCadastroVendas;
window.normalizarCodigoSmsCadastro = normalizarCodigoSmsCadastro;
window.limparCodigoSmsAoEditar = limparCodigoSmsAoEditar;
window.atualizarRequisitosSenhaCadastro = atualizarRequisitosSenhaCadastro;
window.enviarSolicitacaoAcesso = enviarSolicitacaoAcesso;
window.confirmarTelefoneVinculo = confirmarTelefoneVinculo;
window.cancelarTelefoneVinculo = cancelarTelefoneVinculo;
window.aplicarFiltroDashboard = aplicarFiltroDashboard;
window.selecionarEvolucaoVendasDashboard = selecionarEvolucaoVendasDashboard;
window.alternarCardDashboard = alternarCardDashboard;
window.alternarEstoqueDashboard = alternarEstoqueDashboard;
window.alternarBuscaEstoqueDashboard = alternarBuscaEstoqueDashboard;
window.atualizarBuscaEstoqueDashboard = atualizarBuscaEstoqueDashboard;
window.limparBuscaEstoqueDashboard = limparBuscaEstoqueDashboard;
window.abrirCalendarioCentralizado = abrirCalendarioCentralizado;
window.mudarMesCalendario = mudarMesCalendario;
window.selecionarDataCalendario = selecionarDataCalendario;
window.fecharCalendarioCentralizado = fecharCalendarioCentralizado;
window.mudarMes = mudarMes;
window.irMesAtual = irMesAtual;
window.aplicarBusca = aplicarBusca;
window.alternarOrdemAlfabetica = alternarOrdemAlfabetica;
window.alternarOrdemPagamentos = alternarOrdemPagamentos;
window.selecionarOrdemPedidos = selecionarOrdemPedidos;
window.atualizarBuscaPedidos = atualizarBuscaPedidos;
window.limparBuscaPedidos = limparBuscaPedidos;
window.selecionarFiltroPedidos = selecionarFiltroPedidos;
window.carregarMaisPedidos = carregarMaisPedidos;
window.selecionarDiaAgenda = selecionarDiaAgenda;
window.fecharDiaAgenda = fecharDiaAgenda;
window.alternarExpansaoAgenda = alternarExpansaoAgenda;
window.moverMesAgendaVendas = moverMesAgendaVendas;
window.abrirFormularioAgendaVendas = abrirFormularioAgendaVendas;
window.cancelarFormularioAgendaVendas = cancelarFormularioAgendaVendas;
window.salvarItemAgendaVendas = salvarItemAgendaVendas;
window.sincronizarDataAgendaVendas = sincronizarDataAgendaVendas;
window.ajustarDiaAgendaVendas = ajustarDiaAgendaVendas;
window.excluirItemAgendaVendas = excluirItemAgendaVendas;
window.abrirMoverAgendaVendas = abrirMoverAgendaVendas;
window.cancelarMoverAgendaVendas = cancelarMoverAgendaVendas;
window.salvarNovaDataAgendaVendas = salvarNovaDataAgendaVendas;
window.abrirMetaDashboard = abrirMetaDashboard;
window.salvarMeta = salvarMeta;
window.formatarDataNascimentoCampo = formatarDataNascimentoCampo;
window.salvarIntegracaoGestao = salvarIntegracaoGestao;
window.abrirAgendaAniversariantes = abrirAgendaAniversariantes;
window.abrirAgendaHojeVendas = abrirAgendaHojeVendas;
window.abrirPendenciasSincronizacaoVendas = abrirPendenciasSincronizacaoVendas;
window.abrirPerfilFinanceiroVendas = abrirPerfilFinanceiroVendas;
window.selecionarPerfilFinanceiroVendas = selecionarPerfilFinanceiroVendas;
window.abrirPeriodoNovoPerfilFinanceiroVendas = abrirPeriodoNovoPerfilFinanceiroVendas;
window.abrirPeriodoTrocaPerfilFinanceiroVendas = abrirPeriodoTrocaPerfilFinanceiroVendas;
window.abrirDestinoHistoricoAnteriorVendas = abrirDestinoHistoricoAnteriorVendas;
window.confirmarExclusaoHistoricoTrocaVendas = confirmarExclusaoHistoricoTrocaVendas;
window.salvarPerfilFinanceiroVendas = salvarPerfilFinanceiroVendas;
window.abrirDesvincularPerfilFinanceiroVendas = abrirDesvincularPerfilFinanceiroVendas;
window.salvarNomeEmpresaComprovantes = salvarNomeEmpresaComprovantes;
window.confirmarExclusaoDesvinculoFinanceiroVendas = confirmarExclusaoDesvinculoFinanceiroVendas;
window.desvincularPerfilFinanceiroVendas = desvincularPerfilFinanceiroVendas;
window.alternarRecursoVinculoComercial = alternarRecursoVinculoComercial;
window.confirmarRecursoVinculoComercial = confirmarRecursoVinculoComercial;
window.abrirNovoVinculoComercial = abrirNovoVinculoComercial;
window.solicitarNovoVinculoComercial = solicitarNovoVinculoComercial;
window.abrirResetSistemaVendas = abrirResetSistemaVendas;
window.confirmarResetSistemaVendas = confirmarResetSistemaVendas;
window.abrirExclusaoContaVendas = abrirExclusaoContaVendas;
window.atualizarConfirmacaoExclusaoContaVendas = atualizarConfirmacaoExclusaoContaVendas;
window.confirmarExclusaoContaVendas = confirmarExclusaoContaVendas;
window.confirmarResetDadosLocais = confirmarResetDadosLocais;
window.formatarCampoMoeda = formatarCampoMoeda;
window.alternarTema = alternarTema;
window.alternarNotificacoesVendas = alternarNotificacoesVendas;
window.confirmarNotificacoesPrimeiroAcessoVendas = confirmarNotificacoesPrimeiroAcessoVendas;
window.adiarNotificacoesPrimeiroAcessoVendas = adiarNotificacoesPrimeiroAcessoVendas;
window.alternarSolicitacaoVozVendas = alternarSolicitacaoVozVendas;
window.abrirSolicitacaoVozVendas = abrirSolicitacaoVozVendas;
window.alternarOrganizacaoSalaBotoes = alternarOrganizacaoSalaBotoes;
window.iniciarArrasteSalaBotoes = iniciarArrasteSalaBotoes;
window.moverArrasteSalaBotoes = moverArrasteSalaBotoes;
window.finalizarArrasteSalaBotoes = finalizarArrasteSalaBotoes;
window.abrirOrganizarAtalhosVendas = abrirOrganizarAtalhosVendas;
window.definirAtalhoInferiorVendas = definirAtalhoInferiorVendas;
window.restaurarAtalhosInferioresVendas = restaurarAtalhosInferioresVendas;
window.alterarSenha = alterarSenha;
window.abrirAtualizarTelefone = abrirAtualizarTelefone;
window.enviarCodigoAtualizarTelefone = enviarCodigoAtualizarTelefone;
window.confirmarAtualizarTelefone = confirmarAtualizarTelefone;
window.instalarPWA = instalarPWA;
window.abrirImportacaoPacoteZip = abrirImportacaoPacoteZip;
window.importarArquivoPacoteZip = importarArquivoPacoteZip;
window.mostrarSincronizacaoCatalogo = mostrarSincronizacaoCatalogo;
window.sincronizarCatalogoAgora = sincronizarCatalogoAgora;
window.atualizarProdutos = atualizarProdutos;
window.enviarSugestaoVendas = enviarSugestaoVendas;
window.novaSugestaoVendas = novaSugestaoVendas;
window.atualizarDivulgacao = atualizarDivulgacao;
window.abrirPastaDivulgacao = abrirPastaDivulgacao;
window.voltarPastaDivulgacao = voltarPastaDivulgacao;
window.ativarSelecaoMateriaisDivulgacao = ativarSelecaoMateriaisDivulgacao;
window.alternarSelecaoMaterialDivulgacao = alternarSelecaoMaterialDivulgacao;
window.limparSelecaoMateriaisDivulgacao = limparSelecaoMateriaisDivulgacao;
window.compartilharMateriaisSelecionadosDivulgacao = compartilharMateriaisSelecionadosDivulgacao;
window.prepararEnvioMateriaisDivulgacao = prepararEnvioMateriaisDivulgacao;
window.cancelarPreparoEnvioDivulgacao = cancelarPreparoEnvioDivulgacao;
window.continuarPreparoEnvioDivulgacao = continuarPreparoEnvioDivulgacao;
window.selecionarLoteMateriaisDivulgacao = selecionarLoteMateriaisDivulgacao;
window.abrirMaterialDivulgacao = abrirMaterialDivulgacao;
window.abrirDivulgacaoRapida = abrirDivulgacaoRapida;
window.navegarMaterialDivulgacao = navegarMaterialDivulgacao;
window.iniciarGestoMaterialDivulgacao = iniciarGestoMaterialDivulgacao;
window.concluirGestoMaterialDivulgacao = concluirGestoMaterialDivulgacao;
window.cancelarGestoMaterialDivulgacao = cancelarGestoMaterialDivulgacao;
window.alternarMaterialExpandido = alternarMaterialExpandido;
window.alternarPdfTelaCheia = alternarPdfTelaCheia;
window.compartilharMaterialDivulgacao = compartilharMaterialDivulgacao;
window.baixarMaterialDivulgacaoAndroid = baixarMaterialDivulgacaoAndroid;

window.addEventListener('pageshow', () => requestAnimationFrame(limparFocoInicialLogin));
window.addEventListener('scroll', agendarDestaqueClientes, { passive: true });
app.addEventListener('scroll', agendarDestaqueClientes, { passive: true, capture: true });
app.addEventListener('touchstart', iniciarGestoAtualizacaoDivulgacao, { passive: true });
app.addEventListener('touchmove', moverGestoAtualizacaoDivulgacao, { passive: false });
app.addEventListener('touchend', concluirGestoAtualizacaoDivulgacao, { passive: true });
app.addEventListener('touchcancel', cancelarGestoAtualizacaoDivulgacao, { passive: true });
window.addEventListener('resize', () => {
  agendarDestaqueClientes();
  sincronizarSalaAoMudarLargura();
  agendarReconstrucaoPdfMaterial();
});
window.addEventListener('orientationchange', reconstruirSalaAposRotacao);
document.addEventListener('pointerdown', (event) => {
  if (event.target instanceof Element && !event.target.closest('.transaction-client-combobox')) {
    fecharBuscaClienteLancamento('pedido');
    fecharBuscaClienteLancamento('pagamento');
  }
  if (event.target instanceof Element && !event.target.closest('.order-product-combobox')) fecharBuscaProdutoPedidoCliente();
  ativarFeedbackBotao(event.target instanceof Element ? event.target.closest('button') : null);
});
document.addEventListener('pointerup', (event) => removerFeedbackBotao(event.target instanceof Element ? event.target.closest('button') : null));
document.addEventListener('pointercancel', (event) => removerFeedbackBotao(event.target instanceof Element ? event.target.closest('button') : null));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.getElementById('sheetBackdrop')?.classList.contains('material-pdf-fullscreen')) {
    event.preventDefault();
    alternarPdfTelaCheia(false);
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') ativarFeedbackBotao(document.activeElement);
});
document.addEventListener('keyup', (event) => {
  if (event.key === 'Enter' || event.key === ' ') removerFeedbackBotao(document.activeElement);
});

prepararSpriteIconesEstavel();
assinarPersistenciaSessaoVendas();
window.addEventListener('pagehide', (event) => {
  salvarContextoRetomadaVendas();
  window.clearTimeout(timerRetomadaVendas);
  if (event.persisted) return; // Preservar a página quando houver retorno pelo bfcache.
  assinaturaPersistenciaSessaoVendas?.unsubscribe?.();
  assinaturaPersistenciaSessaoVendas = null;
  removerListenersOAuthNativoVendas();
});
prepararOAuthNativoVendas()
  .catch((error) => {
    console.error('Não foi possível preparar o retorno OAuth nativo do AvantaVendas.', error);
    provedorOAuthNativoPendente = '';
    limparLoginSocialPendenteVendas();
  })
  .finally(() => {
    appVendasInicializado = true;
    void inicializarApp();
  });
