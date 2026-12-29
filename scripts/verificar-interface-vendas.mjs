import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const [aplicacao, estilos, comprovantePedido, comprovantePagamento, cliente, rotaExclusao, rotaVerificacaoSms, rotaRecuperacaoSenha, rotaRedefinicaoSenha, gestorConteudo, migracaoCapa, migracaoCapaExterna, migracaoVinculo, migracaoRealtime, migracaoExclusao, migracaoContaAutomatica, migracaoPedidosContaAtiva] = await Promise.all([
  readFile(resolve(raiz, 'app/avantavendas/sistema/app.js'), 'utf8'),
  readFile(resolve(raiz, 'app/avantavendas/sistema/styles.css'), 'utf8'),
  readFile(resolve(raiz, 'app/avantavendas/sistema/order-receipt-v2.js'), 'utf8'),
  readFile(resolve(raiz, 'app/avantavendas/sistema/payment-receipt-v2.js'), 'utf8'),
  readFile(resolve(raiz, 'app/avantavendas/sistema/supabase-client.js'), 'utf8'),
  readFile(resolve(raiz, 'app/api/vendas/conta/route.ts'), 'utf8'),
  readFile(resolve(raiz, 'app/api/sms/verificar-codigo/route.ts'), 'utf8'),
  readFile(resolve(raiz, 'app/api/vendas/senha/enviar-codigo/route.ts'), 'utf8'),
  readFile(resolve(raiz, 'app/api/vendas/senha/redefinir/route.ts'), 'utf8'),
  readFile(resolve(raiz, 'app/components/NovidadesVendasModal.tsx'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260807193000_capa_pasta_divulgacao_vendas_mobile.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260820160000_capa_externa_divulgacao_vendas_mobile.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260807210000_ativar_vinculo_comercial_aprovado.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260807223000_vinculo_vendas_mobile_realtime.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260810183000_exclusao_conta_avantavendas.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260811120000_conta_inicial_automatica_vendas.sql'), 'utf8'),
  readFile(resolve(raiz, 'supabase/migrations/20260822120000_pedidos_respeitam_conta_ativa_vendas.sql'), 'utf8'),
]);

const falhas = [];
const exigir = (condicao, mensagem) => {
  if (!condicao) falhas.push(mensagem);
};
const inicioOndaUm = estilos.indexOf('@keyframes vendas-wave-dance-one');
const inicioOndaDois = estilos.indexOf('@keyframes vendas-wave-dance-two');
const fimOndas = estilos.indexOf('@media (prefers-reduced-motion: reduce)', inicioOndaDois);
const ondaUm = estilos.slice(inicioOndaUm, inicioOndaDois);
const ondaDois = estilos.slice(inicioOndaDois, fimOndas);
const inicioCompartilhamentoMaterial = aplicacao.indexOf('async function compartilharMaterialDivulgacao(');
const fimCompartilhamentoMaterial = aplicacao.indexOf('\nasync function ', inicioCompartilhamentoMaterial + 1);
const compartilhamentoMaterial = aplicacao.slice(inicioCompartilhamentoMaterial, fimCompartilhamentoMaterial);
const inicioCompartilhamentoWebMaterial = aplicacao.indexOf('async function tentarCompartilharArquivosWebDivulgacao(');
const fimCompartilhamentoWebMaterial = aplicacao.indexOf('\nfunction solicitarCompartilhamentoNativoDivulgacao', inicioCompartilhamentoWebMaterial);
const compartilhamentoWebMaterial = aplicacao.slice(inicioCompartilhamentoWebMaterial, fimCompartilhamentoWebMaterial);

const acaoPagamento = '<button class="secondary quick-action-button quick-action-payment" onclick="abrirNovoPagamentoGeral()">';
const acaoPedido = '<button class="primary quick-action-button quick-action-order" onclick="abrirNovoPedidoGeral()">';

exigir(
  aplicacao.includes('function dadosToast(msg, opcoes = {})')
    && aplicacao.includes("['sucesso', 'informacao', 'atencao', 'erro']")
    && aplicacao.includes("const falha = dados.tipo === 'erro'")
    && aplicacao.includes("el.className = falha ? 'toast toast-erro' : 'vendas-aviso-contextual'")
    && /if \(!falha\) \{[\s\S]*?contexto\.prepend\(el\);[\s\S]*?return;\s*\}\s*contexto\.appendChild\(el\)/.test(aplicacao)
    && aplicacao.includes("el.setAttribute('role', dados.tipo === 'erro' ? 'alert' : 'status')")
    && aplicacao.includes('aria-atomic')
    && aplicacao.includes('aria-label="Fechar aviso"')
    && estilos.includes('.toast-icon')
    && estilos.includes('.toast-copy')
    && estilos.includes('.toast-progress')
    && estilos.includes('.vendas-aviso-contextual')
    && estilos.includes('.dark-theme .vendas-aviso-contextual')
    && estilos.includes('.toast-erro')
    && estilos.includes('.dark-theme .toast')
    && estilos.includes('.toast, .toast-progress { animation: none !important; }'),
  'Somente erros devem usar o aviso inferior acessível; validações ficam no contexto. Preservar camadas, tema escuro e movimento reduzido.',
);
exigir(
  aplicacao.includes('function traduzErroCompartilhamento(error)')
    && aplicacao.includes("return 'Tente novamente.';")
    && aplicacao.includes("titulo: 'Não foi possível enviar o arquivo'")
    && aplicacao.includes('let arquivoMaterialDivulgacaoPreparado = null;')
    && aplicacao.includes('void prepararCompartilhamentoMaterialDivulgacao(materialId);')
    && compartilhamentoMaterial.includes('const preparado = arquivoMaterialDivulgacaoPreparado?.materialId === materialId')
    && !compartilhamentoMaterial.includes('await prepararArquivoMaterialDivulgacao(material)'),
  'Compartilhamento deve preparar o arquivo antes do toque final e nunca expor a mensagem técnica do navegador em inglês.',
);
exigir(
  aplicacao.includes("dashboard-consignment-card ${state.dashboardConsignadosExpandido ? 'expanded' : ''}")
    && aplicacao.includes("<div id=\"dashboardConsignadoConteudo\" class=\"dashboard-consignment-products\" ${state.dashboardConsignadosExpandido ? '' : 'hidden'}>${state.dashboardConsignadosExpandido ? listaConsignados : ''}</div>")
    && estilos.includes('.dashboard-consignment-products[hidden], .dashboard-top-clients .dashboard-panel-body[hidden] { display: none; }')
    && estilos.includes('.dashboard-consignment-card:not(.expanded), .dashboard-top-clients:not(.expanded) { min-height: 0; }'),
  'Estoque consignado recolhido deve remover o corpo e ficar somente com o cabeçalho compacto.',
);

exigir(
  aplicacao.includes('function abrirAvisoAcessoVendas(titulo, mensagem, campoId = \'\')')
    && aplicacao.includes('role="alertdialog" aria-modal="true"')
    && aplicacao.includes('campo.focus({ preventScroll: true })')
    && aplicacao.includes('<form novalidate onsubmit="entrarSistema(event)"')
    && aplicacao.includes('class="login-register-form" novalidate onsubmit="criarConta(event)"')
    && aplicacao.includes('value="${escapeAttr(loginRascunho.senha)}"')
    && aplicacao.includes('value="${escapeAttr(cadastroRascunho.confirmarSenha)}"')
    && !aplicacao.includes("erro.textContent = 'As senhas não coincidem.'")
    && estilos.includes('.login-screen > form { max-height: none; overflow: hidden; }')
    && estilos.includes('.login-field { position: relative; display: flex; width: 100%; min-width: 0; align-items: center; }')
    && estilos.includes('min-width: 0; height: 44px; flex: 1 1 auto;')
    && estilos.includes('padding: 0 14px 0 40px;')
    && estilos.includes('.login-field.password-field input { padding-right: 44px; }'),
  'Login e cadastro devem usar avisos modais, preservar valores, devolver o foco e aproveitar toda a largura dos campos sem criar rolagem no formulário.',
);
exigir(
  comprovantePagamento.includes('const MARGEM_INFERIOR_RODAPE = 78;')
    && comprovantePagamento.includes('const altura = yRodape + MARGEM_INFERIOR_RODAPE;')
    && comprovantePagamento.includes('function desenharFundoAncoradoNoRodape(ctx, fundo, altura)')
    && comprovantePagamento.includes('alturaFonte - alturaVisivel')
    && comprovantePagamento.includes("const COR_BORDA_CARD = '#BFDED1';")
    && comprovantePagamento.includes("cabecalho: '#078F63'")
    && comprovantePagamento.includes("valor: '#24C978'")
    && comprovantePagamento.includes("saldo: '#0B7A58'")
    && comprovantePagamento.includes('avantalab-payment-receipt-bg.webp')
    && comprovantePagamento.includes('retangulo(ctx, 44, 42, 992, 260, 36, PALETA_PAGAMENTO.cabecalho)')
    && comprovantePagamento.includes("retangulo(ctx, 236, 326, 608, 82, 26, '#F1FBF5', '#BDEBD3')")
    && comprovantePagamento.includes("'Pagamento registrado com sucesso!', 570, 367")
    && comprovantePagamento.includes("const alturaSaldoAnterior = 112")
    && comprovantePagamento.includes("card(ctx, yPagamento, alturaCardPagamento, '', 'PAGAMENTO REGISTRADO')")
    && comprovantePagamento.includes("card(ctx, ySaldo, alturaCardSaldo, '', 'SITUAÇÃO APÓS O LANÇAMENTO')")
    && comprovantePagamento.includes('function iconeFormaPagamento(formaPagamento)')
    && comprovantePagamento.includes("forma.includes('pix')")
    && comprovantePagamento.includes("forma.includes('boleto')")
    && comprovantePagamento.includes("forma.includes('cartao')")
    && !comprovantePagamento.includes('RESUMO FINANCEIRO')
    && !comprovantePagamento.includes('DETALHES DO PAGAMENTO')
    && comprovantePagamento.includes('function desenharRodapeEmPilula(ctx, conteudo, y)')
    && comprovantePagamento.includes('const clienteExibido = primeiroNomeClienteComprovante(cliente)')
    && !comprovantePagamento.includes("'Seu pagamento foi confirmado no sistema.'")
    && !comprovantePagamento.includes("'Pagamento confirmado'")
    && !comprovantePagamento.includes("'Valor que permanece em aberto'")
    && !comprovantePagamento.includes("icone(ctx, 'detalhes',")
    && !comprovantePagamento.includes("card(ctx, yResumo, alturaResumo, 'carteira'")
    && aplicacao.includes("etiqueta: 'Pagamento registrado com sucesso!'")
    && aplicacao.includes('resumoSemTitulo: true')
    && aplicacao.includes('ocultarDetalhes: true')
    && aplicacao.includes('Forma de pagamento: ${dadosComprovante.formaPagamento}')
    && aplicacao.includes('valorPago: moeda(pagamento.valor)')
    && comprovantePagamento.includes("'Desconto concedido'")
    && aplicacao.includes("complemento: { rotulo: 'Desconto concedido', valor: dadosComprovante.desconto }")
    && aplicacao.includes('const clienteExibido = primeiroNomeClienteComprovante(cliente);'),
  'O comprovante de pagamento deve isolar o saldo anterior e reunir valor, forma e desconto no mesmo lançamento, com ícone da modalidade e pílula no rodapé.',
);
exigir(
  aplicacao.includes("abrirAvisoRecuperacaoSenhaVendas('Usuário não localizado', 'Confirme o e-mail digitado.')")
    && aplicacao.includes('retomarRecuperacaoSenhaAposAviso')
    && aplicacao.includes("document.getElementById('recuperarEmail')")
    && rotaRecuperacaoSenha.includes(".from('usuarios_contas')")
    && rotaRecuperacaoSenha.includes("mensagem: 'Usuário não localizado. Confirme o e-mail digitado.'")
    && rotaRedefinicaoSenha.includes(".from('usuarios_contas')")
    && rotaRedefinicaoSenha.includes('updateUserById(conta.user_id'),
  'A recuperação de senha deve consultar o diretório central, avisar quando o usuário não existe e devolver o foco ao e-mail preservado.',
);
exigir(
  aplicacao.includes('function abrirAvisoContaJaCadastradaVendas()')
    && aplicacao.includes('id="accountAlreadyRegisteredTitle">Conta já cadastrada</h2>')
    && aplicacao.includes('>Ir para o login</button>')
    && aplicacao.includes('>Recuperar senha</button>')
    && aplicacao.includes('if (ehErroContaJaCadastradaVendas(error)) abrirAvisoContaJaCadastradaVendas();')
    && aplicacao.includes('/user already registered|already registered|user already exists|email.*already.*registered/i'),
  'Conta existente deve abrir o aviso em português com ações para login e recuperação de senha.',
);
exigir(
  aplicacao.includes('Código da empresa (opcional)')
    && aplicacao.includes('Use apenas para solicitar acesso a Novidades, Divulgação e produtos publicados pela empresa.')
    && cliente.includes("empresa_id: null,\n          empresa_nome: 'Conta independente'")
    && cliente.includes('autonomo: true')
    && cliente.includes('const contaInicial = await garantirContaVendas();')
    && cliente.includes("rpc('garantir_conta_vendas_mobile_rpc')")
    && migracaoContaAutomatica.includes("values ('Minha conta de vendas', v_user_id)")
    && migracaoContaAutomatica.includes("values (v_conta.id, v_user_id, 'proprietario')"),
  'Login comum deve aceitar conta independente, preparar a conta operacional automaticamente e manter o código empresarial opcional.',
);
exigir(
  cliente.includes("p_pedido: payload.pedido,\n      p_itens: payload.itens,\n      p_novo: !incluirId")
    && cliente.includes("conta_id: contaAtivaId(),\n      cliente_id: order.cliente_id || null")
    && migracaoPedidosContaAtiva.includes("v_conta_id := (p_pedido ->> 'conta_id')::uuid")
    && migracaoPedidosContaAtiva.includes('vendas_mobile_pode_operar_conta(v_conta_id)')
    && migracaoPedidosContaAtiva.includes('cliente.conta_id = v_conta_id')
    && migracaoPedidosContaAtiva.includes('produto.conta_id = v_conta_id')
    && migracaoPedidosContaAtiva.includes('id, user_id, conta_id, cliente_id')
    && migracaoPedidosContaAtiva.includes('pedido.conta_id is distinct from cliente.conta_id'),
  'Pedidos precisam usar a conta ativa, validar cliente/produtos da mesma conta e reparar apenas registros que ficaram em conta diferente da cliente.',
);
exigir(
  aplicacao.includes('autocapitalize="words"')
    && aplicacao.includes('function formatarNomeCompletoCadastro(nome, preservarEspacamento = false)')
    && aplicacao.includes("toLocaleUpperCase('pt-BR')")
    && aplicacao.includes('onblur="normalizarNomeCadastroVendas(this)"')
    && aplicacao.includes('const nome = campoNome\n    ? normalizarNomeCadastroVendas(campoNome)')
    && aplicacao.includes('function limparCodigoSmsCadastro()')
    && aplicacao.includes('onclick="limparCodigoSmsAoEditar(this)"')
    && aplicacao.includes("valor('cadastroCodigoSms').replace(/\\D/g, '').slice(0, 10)")
    && aplicacao.includes("botao.classList.toggle('is-ready', !aguardando)")
    && aplicacao.includes('if (confirmandoCadastroSms) return;')
    && aplicacao.includes("botao.disabled = true; botao.textContent = 'Validando...'")
    && aplicacao.includes('if (!cadastroSmsValidado) {')
    && aplicacao.includes('cadastroSmsValidado = true;')
    && aplicacao.includes('if (!cadastroPendente || segundosReenvioSmsCadastro > 0 || reenviandoSmsCadastro) return;')
    && aplicacao.includes('Reenviar código em <span id="smsContador">${segundosReenvioSmsCadastro}</span>s')
    && estilos.includes('.sms-confirm-form .sms-resend.is-ready')
    && rotaVerificacaoSms.includes("String(codigo || '').replace(/\\D/g, '').slice(0, 10)")
    && rotaVerificacaoSms.includes('Code: codigoNormalizado'),
  'Cadastro deve capitalizar o nome e o SMS deve contar 60 segundos, limpar códigos antigos, liberar a pílula e validar somente dígitos.',
);
exigir(
  aplicacao.includes('settings-delete-account-card')
    && aplicacao.includes('class="danger settings-header-exit" onclick="abrirConfirmacaoSair()"')
    && !aplicacao.includes('settings-card settings-exit-card')
    && !estilos.includes('.settings-exit-card')
    && aplicacao.includes('function abrirExclusaoContaVendas()')
    && aplicacao.includes("String(valorConfirmacao || '').trim().toUpperCase() !== 'EXCLUIR'")
    && aplicacao.includes('await limparTodosCachesVendasUsuario();')
    && aplicacao.includes('await sairSistema(`/avantavendas?${AVISO_EXCLUSAO_CONCLUIDA_PARAM}=1`)')
    && aplicacao.includes('function abrirAvisoExclusaoContaConcluida()')
    && aplicacao.includes('function voltarInicioAposExclusaoVendas()')
    && aplicacao.includes("window.location.replace('/avantavendas?entrar=1')")
    && aplicacao.includes('sheet-backdrop-static')
    && estilos.includes('.access-validation-icon.is-success')
    && !aplicacao.includes('function renderContaVendasExcluida()')
    && !aplicacao.includes('abrirGestaoAposExclusaoVendas')
    && !estilos.includes('.deleted-sales-account-screen')
    && !aplicacao.includes('function renderAtivacaoContaVendas()')
    && cliente.includes("fetch('/api/vendas/conta'")
    && rotaExclusao.includes("rpc('excluir_conta_avantavendas_rpc'")
    && rotaExclusao.includes(".from('vendas-produtos')")
    && rotaExclusao.includes('.remove(uploads.slice(inicio, inicio + 100))')
    && cliente.includes("rpc('garantir_conta_vendas_mobile_rpc')")
    && cliente.includes("const vendasStorageKey = 'avantalab-vendas-mobile-auth'")
    && cliente.includes('storageKey: vendasStorageKey')
    && cliente.includes("auth.signOut({ scope: 'local' })")
    && !cliente.includes('sharedStorageKey')
    && !cliente.includes('projectRef')
    && cliente.includes('emailRedirectTo: retornoCadastroVendas()')
    && cliente.includes('const contaInicial = await garantirContaVendas();')
    && !cliente.includes('contaVendasAusente: true')
    && migracaoContaAutomatica.includes('create or replace function public.garantir_conta_vendas_mobile_rpc()')
    && migracaoContaAutomatica.includes('pg_advisory_xact_lock')
    && migracaoContaAutomatica.includes('grant execute on function public.garantir_conta_vendas_mobile_rpc() to authenticated')
    && migracaoExclusao.includes('create or replace function public.excluir_conta_avantavendas_rpc')
    && migracaoExclusao.includes("'uploads_para_excluir', v_uploads_para_excluir")
    && migracaoExclusao.includes("to_regclass('public.feedbacks')")
    && migracaoExclusao.includes("to_regclass('public.vendas_mobile_instalacoes')")
    && migracaoExclusao.includes("to_regclass('public.vendas_mobile_publicacoes')")
    && migracaoExclusao.includes("delete from public.vendas_mobile_pacotes")
    && migracaoExclusao.includes('perform public.desvincular_receitas_vendas_mobile_usuario(v_user_id, v_empresa_id, false)')
    && migracaoExclusao.includes('historico_financeiro_preservado')
    && migracaoExclusao.includes('login_avantalab_preservado')
    && rotaExclusao.includes('loginAvantaLabPreservado')
    && rotaExclusao.includes('gestaoPreservado')
    && !rotaExclusao.includes('admin.auth.admin.deleteUser')
    && !rotaExclusao.includes('identidadeExcluida'),
  'Vendas e Gestão devem manter sessões locais separadas; a exclusão remove somente a conta do Vendas e preserva os demais serviços.',
);
exigir(
  aplicacao.includes("'rotate-ccw': '<path")
    && aplicacao.includes("'user-x': '<path")
    && aplicacao.includes("settings-reset-card\"><h3>${svgIconEstavel('rotate-ccw')} Resetar perfil de vendas")
    && aplicacao.includes("settings-delete-account-card\"><h3>${svgIconEstavel('user-x')} Excluir conta do Vendas")
    && aplicacao.includes('Todos os dados da sua conta no AvantaVendas serão excluídos permanentemente.')
    && aplicacao.includes('os dados excluídos não poderão ser recuperados.')
    && !aplicacao.includes("${svgIcon('warning')} Resetar sistema")
    && !aplicacao.includes("${svgIcon('warning')} Excluir conta do Vendas"),
  'Os cards destrutivos devem exibir SVGs estáveis e específicos, sem contêiner de ícone vazio.',
);
exigir(
  aplicacao.includes("const REDIRECT_OAUTH_NATIVO_VENDAS = 'br.com.avantalab.vendas://auth/callback'")
    && aplicacao.includes("let loginSocialPendente = lerLoginSocialPendenteVendas()")
    && aplicacao.includes("window.Capacitor?.isNativePlatform?.()")
    && aplicacao.includes("App.addListener('appUrlOpen'")
    && aplicacao.includes("Browser.addListener('browserFinished'")
    && aplicacao.includes("callbackUrl.protocol !== 'br.com.avantalab.vendas:'")
    && aplicacao.includes("callbackUrl.hostname !== 'auth'")
    && aplicacao.includes("callbackUrl.pathname !== '/callback'")
    && aplicacao.includes("window.VendasDb.exchangeCodeForSession(codigo)")
    && aplicacao.includes("window.VendasDb.setSession(accessToken, refreshToken)")
    && aplicacao.includes("window.VendasDb.iniciarOAuthNativo(provedor, REDIRECT_OAUTH_NATIVO_VENDAS)")
    && aplicacao.includes("function entrarComApple() { return entrarComProvedorSocialVendas('apple'); }")
    && aplicacao.includes('function cancelarLoginSocialVendas()')
    && !aplicacao.includes('let conectandoGoogle =')
    && cliente.includes('options: { redirectTo, skipBrowserRedirect: true }')
    && cliente.includes('requireClient().auth.exchangeCodeForSession(code)')
    && cliente.includes('requireClient().auth.setSession({'),
  'Google e Apple devem compartilhar o fluxo OAuth nativo seguro, com deep link validado, retorno PKCE/tokens e cancelamento recuperável.',
);
exigir(
  aplicacao.includes('function prepararAlturaPreparacao()')
    && aplicacao.includes("campoAtivo.closest('.login-screen')")
    && aplicacao.includes('campoAtivo.blur()')
    && aplicacao.includes("document.documentElement.style.removeProperty('--vendas-preparing-height')")
    && aplicacao.includes('sessionStorage.removeItem(PREPARING_VIEWPORT_HEIGHT_KEY_LEGACY)')
    && !aplicacao.includes("style.setProperty('--vendas-preparing-height'")
    && !aplicacao.slice(aplicacao.indexOf('function prepararAlturaPreparacao()'), aplicacao.indexOf('function cancelarLoginSocialVendas()')).includes('window.visualViewport?.height')
    && estilos.includes('.login-screen.preparing-access-screen {\n  --access-scene-height: var(--vendas-viewport-height);\n  position: fixed;\n  inset: 0;')
    && estilos.includes('height: auto;\n  min-height: 0;\n  flex: none;'),
  'Preparando acesso deve cobrir toda a viewport e nunca congelar a altura reduzida pelo teclado.',
);
exigir(
  estilos.includes('.dark-theme .settings-sales-account-field select')
    && estilos.includes("stroke='%23f8fafc'")
    && estilos.includes('background-repeat: no-repeat; background-position: right 14px center; background-size: 14px 16px;'),
  'O seletor de conta ativa no tema escuro deve exibir uma única seta branca alinhada à direita.',
);
exigir(
  aplicacao.includes('function botaoTrocaPerfilVendas()')
    && aplicacao.includes('class="sales-profile-header-button" onclick="abrirContasVendas()"')
    && aplicacao.includes('Perfis de vendas. Perfil atual:')
    && aplicacao.includes('function acoesCabecalhoSistema(aniversariantesHoje, agendamentosHoje)')
    && aplicacao.includes('${botaoTrocaPerfilVendas()}')
    && !aplicacao.includes('mostrarTrocaPerfil')
    && !aplicacao.includes("const mostrarTrocaPerfil = state.aba === 'dashboard';")
    && aplicacao.includes("${svgIcon('users')}")
    && !aplicacao.includes('icone-troca-gestao.png')
    && estilos.includes('.sales-profile-header-button {')
    && estilos.includes('.sales-profile-header-button span {')
    && estilos.includes('.sales-profile-header-button:focus-visible')
    && estilos.includes('.dark-theme .sales-profile-header-button'),
  'Todas as telas autenticadas e a sala de botões devem abrir os perfis de vendas pelo cabeçalho e identificar o perfil ativo abaixo do ícone.',
);
exigir(
  !aplicacao.includes('URL_APP_GESTAO')
    && !aplicacao.includes('URL_WEB_GESTAO')
    && !aplicacao.includes('abrirGestaoMobileVendas')
    && !aplicacao.includes("['gestao', 'Ir para Gestão', 'gestao']")
    && !estilos.includes('.system-switch-header-button')
    && !aplicacao.includes('function renderSeletorPerfilGestaoVendas()')
    && !aplicacao.includes("window.location.assign('/avantavendas/gestao?origem=vendas')")
    && !cliente.includes("rpc('meus_perfis_gestao_para_troca_rpc')"),
  'O AvantaVendas não deve oferecer acesso direto ao aplicativo Gestão no cabeçalho nem nos atalhos inferiores.',
);
exigir(
  estilos.includes(".settings-sales-account-field select { width: 100%;")
    && estilos.includes("stroke='%23132b45'")
    && estilos.includes("appearance: none; -webkit-appearance: none;")
    && estilos.includes(".dark-theme .settings-sales-account-field select {")
    && estilos.includes("stroke='%23f8fafc'"),
  'O seletor de conta deve usar setas SVG legíveis nos temas claro e escuro.',
);
exigir(
  aplicacao.includes('function memorizarPesquisaClientes()')
    && aplicacao.includes('function restaurarPesquisaClientes()')
    && aplicacao.includes('function contextoPesquisaClientesParaLancamento()')
    && aplicacao.includes('function restaurarPesquisaClientesDoLancamento(contexto)')
    && aplicacao.includes('pesquisaClientesRetorno: contextoPesquisaClientesParaLancamento()')
    && aplicacao.includes('restaurarPesquisaClientesDoLancamento(rascunho.pesquisaClientesRetorno)')
    && aplicacao.includes('if (state.aba === \'clientes\') memorizarPesquisaClientes();')
    && aplicacao.includes('onclick="prepararNovaBuscaClientes(this)"')
    && !aplicacao.includes('limparPesquisaClientesAoEntrar()'),
  'A busca de Clientes deve ser preservada após lançamentos e limpa somente ao iniciar uma nova pesquisa.',
);
exigir(
  aplicacao.includes('function ajustarSheetTransacaoAoTeclado(wrap)')
    && aplicacao.includes('function atualizarAlturaEstruturalSheetTransacao(wrap)')
    && aplicacao.includes('const alturas = [window.innerHeight, document.documentElement?.clientHeight]')
    && aplicacao.includes("window.visualViewport?.addEventListener('resize'")
    && aplicacao.includes('window.clearTimeout(wrap.__temporizadorAjusteTransacao)')
    && aplicacao.includes('agendarAjusteSheetTransacao(wrap, 180)')
    && aplicacao.includes("wrap.style.setProperty('--transaction-sheet-offset'")
    && estilos.includes('transform: translate3d(0, var(--transaction-sheet-offset, 0px), 0);')
    && !estilos.includes('.client-transaction-backdrop { top: 0; bottom: auto;'),
  'O modal de pedido deve cobrir toda a tela e mover apenas o card para manter o campo focado acima do teclado.',
);
exigir(
  aplicacao.includes('<label for="cliNascimento">${svgIconEstavel(\'cake\')}<span>Data de Aniversário</span></label>')
    && aplicacao.includes("toast('Informe a data de aniversário no formato dd/mm.')"),
  'O cadastro do cliente deve identificar Data de Aniversário com o SVG de bolo.',
);
exigir(
  aplicacao.includes(acaoPagamento)
    && aplicacao.includes(acaoPedido)
    && aplicacao.indexOf(acaoPagamento) < aplicacao.indexOf(acaoPedido),
  'Pagamento deve ficar à esquerda e Pedido à direita no card do botão +.',
);
exigir(
  estilos.includes('.quick-action-button.quick-action-payment.secondary')
    && estilos.includes('--vendas-pagamento: #1F8A9E;')
    && estilos.includes('background: var(--vendas-pagamento);')
    && estilos.includes('.quick-action-button.quick-action-order.primary')
    && estilos.includes('--vendas-pedido: #1687D9;')
    && estilos.includes('background: var(--vendas-pedido);')
    && estilos.includes('.client-payment { background: var(--vendas-pagamento); }')
    && estilos.includes('.client-order { background: var(--vendas-pedido); }'),
  'As ações rápidas devem reutilizar as cores de Pagamento e Pedido do card do cliente.',
);
exigir(
  inicioOndaUm >= 0
    && inicioOndaDois > inicioOndaUm
    && fimOndas > inicioOndaDois
    && estilos.includes('will-change: transform, opacity;')
    && !ondaUm.includes('background-position:')
    && !ondaUm.includes('border-radius:')
    && !ondaDois.includes('background-position:')
    && !ondaDois.includes('border-radius:'),
  'As ondas da sala devem animar somente propriedades compostas, sem repintar gradientes ou geometria a cada quadro.',
);
exigir(
  aplicacao.includes('function carregarPdfMaterialDivulgacao()')
    && aplicacao.includes('window.__avantalabCarregarPdfJs()')
    && aplicacao.includes("pagina.className = 'material-preview-pdf-page'")
    && aplicacao.includes('larguraDisponivel / viewportBase.width')
    && aplicacao.includes('alturaDisponivel / viewportBase.height')
    && aplicacao.includes("pagina.getAnnotations({ intent: 'display' })")
    && estilos.includes('.material-preview-pdf-page {')
    && estilos.includes('place-items: center;')
    && !aplicacao.includes('class="material-preview-pdf"></iframe>')
    && !aplicacao.includes('#view=Fit'),
  'A pré-visualização de PDF deve renderizar páginas centralizadas sem depender do leitor nativo do navegador.',
);
exigir(
  aplicacao.includes('function compartilharCanvasComprovante(canvas, nomeArquivo, mensagem)')
    && aplicacao.includes('await navigator.share({ files: [arquivo], title: mensagem, text: mensagem });')
    && aplicacao.includes("compartilharCanvasComprovante(canvas, `${consignado ? 'consignado' : 'pedido'}-${String(venda.id).slice(0, 8)}.png`, titulo)")
    && aplicacao.includes("const titulo = consignado ? 'Comprovante de consignado' : 'Comprovante de pedido'")
    && aplicacao.includes("compartilharCanvasComprovante(canvas, `pagamento-${String(pagamento.id).slice(0, 8)}.png`, 'Comprovante de pagamento')")
    && compartilhamentoMaterial.includes('tentarCompartilharArquivosWebDivulgacao([arquivo])')
    && compartilhamentoWebMaterial.includes('navigator.share({ files: arquivos })')
    && !/navigator\.share\(\{[^}]*\b(?:title|text)\s*:/.test(compartilhamentoWebMaterial),
  'Comprovantes devem compartilhar imagem e mensagem pronta correspondente; materiais de Divulgação continuam sem mensagem automática.',
);
exigir(
  /\.sales-account-backdrop \.sales-account-actions\s*\{[^}]*margin: 8px 0 0/.test(estilos),
  'O seletor de perfis de vendas deve separar visualmente a lista de perfis das ações de criação e compartilhamento.',
);
exigir(
  comprovantePedido.includes('function desenharRodapeEmPilula(ctx, conteudo, y, paleta = PALETA_PEDIDO)')
    && comprovantePedido.includes("retangulo(ctx, xPilula, y - 47, larguraPilula, 72, 36, '#FFFFFF', paleta.divisor)")
    && comprovantePedido.includes('desenharRodapeEmPilula(ctx, `${titulo} • ${clienteExibido}`, yRodape, paleta)')
    && !comprovantePedido.includes('yRodape + 35')
    && aplicacao.includes('const larguraPilulaRodape = Math.min(936')
    && aplicacao.includes("ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#DCE6F0'")
    && comprovantePedido.includes('function primeiroNomeClienteComprovante(nome)')
    && comprovantePedido.includes('const clienteExibido = primeiroNomeClienteComprovante(cliente)')
    && aplicacao.includes('function primeiroNomeClienteComprovante(nome)')
    && aplicacao.includes('function detalheQuantidadeItemComprovante(item)')
    && aplicacao.includes("if (!Number.isFinite(quantidade) || quantidade < 2) return '';")
    && aplicacao.includes('secundario: detalheQuantidadeItemComprovante(item)')
    && comprovantePedido.includes("retangulo(ctx, 44, 42, 992, 260, 36, paleta.cabecalho)")
    && comprovantePedido.includes("retangulo(ctx, 236, 326, 608, 82, 26, paleta.sucessoFundo, paleta.sucessoBorda)")
    && comprovantePedido.includes("'Valor do pedido', 276, yPedido + 137")
    && comprovantePedido.includes("'Saldo atual', 276, ySaldo + 137")
    && comprovantePedido.includes("'Pedido registrado com sucesso!', 570, 367")
    && comprovantePedido.includes("alinhamento: 'center', largura: 460, linhaBase: 'middle'")
    && comprovantePedido.includes("card(ctx, yPedido, alturaCardPedido, '', consignado ? 'CONSIGNADO REGISTRADO' : 'PEDIDO REGISTRADO', paleta)")
    && comprovantePedido.includes("card(ctx, ySaldo, alturaCardValor, '', 'SITUAÇÃO APÓS O LANÇAMENTO', paleta)")
    && comprovantePedido.includes("card(ctx, yResumo, alturaResumo, '', 'RESUMO FINANCEIRO', paleta)")
    && comprovantePedido.includes('const alturaResumo = 184')
    && comprovantePedido.includes("'Desconto concedido', 276, yPedido + 208")
    && comprovantePedido.includes('const altura = yRodape + MARGEM_INFERIOR_RODAPE;')
    && !comprovantePedido.includes('itens.slice(0, 44)')
    && comprovantePedido.includes('function desenharFundoAncoradoNoRodape(ctx, fundo, altura)')
    && comprovantePedido.includes('alturaFonte - alturaVisivel')
    && comprovantePedido.includes("const COR_BORDA_CARD = '#C7D8E8';")
    && comprovantePedido.includes("card(ctx, yDetalhes, alturaDetalhes, '', consignado ? 'DETALHES DO CONSIGNADO' : 'DETALHES DO PEDIDO', paleta)")
    && comprovantePedido.includes("texto(ctx, titulo, LARGURA / 2, y + 43, { tamanho: 28, peso: 800, cor: paleta.forte, alinhamento: 'center', largura: 880, linhaBase: 'middle' })")
    && comprovantePedido.includes("icone(ctx, 'confirmado', 208, yPedido + 128")
    && comprovantePedido.includes("icone(ctx, 'grafico', 208, ySaldo + 128")
    && !comprovantePedido.includes("icone(ctx, 'itens',")
    && !comprovantePedido.includes("card(ctx, yResumo, alturaResumo, 'carteira'")
    && !comprovantePedido.includes("texto(ctx, 'Pedido confirmado'")
    && !comprovantePedido.includes("texto(ctx, 'Valor que permanece em aberto'")
    && !comprovantePedido.includes("texto(ctx, 'Seu pedido foi confirmado no sistema.'")
    && aplicacao.includes('const temSubtituloPrincipal = Boolean(linhaPrincipal.subtitulo)')
    && aplicacao.includes('const complementoPrincipal = linhaPrincipal?.complemento;')
    && aplicacao.includes("complemento: { rotulo: 'Desconto concedido', valor: dadosComprovante.desconto }")
    && aplicacao.includes('const temSubtituloSaldo = Boolean(linhaSaldo.subtitulo)')
    && aplicacao.includes("etiqueta: consignado ? 'Consignado registrado com sucesso!' : 'Pedido registrado com sucesso!'")
    && aplicacao.includes("ctx.fillText(linhaPrincipal.tituloDestaque || 'Lançamento registrado', largura / 2, y + 13)")
    && aplicacao.includes("ctx.fillText('Situação após o lançamento', largura / 2, y + 13)")
    && aplicacao.includes("ctx.fillText('Resumo financeiro', largura / 2, y + 13)")
    && aplicacao.includes('const yRodape = ocultarDetalhes ? yAntesDosDetalhes + 70 : yDetalhes + alturaDetalhes + 70;')
    && aplicacao.includes('const altura = yRodape + 78;')
    && !aplicacao.includes("linhaSaldo.subtitulo || 'Valor que permanece em aberto'")
    && aplicacao.includes('const clienteExibido = primeiroNomeClienteComprovante(cliente);'),
  'O comprovante de pedido deve permanecer compacto, omitir ícones e textos redundantes, manter os ícones somente nos campos de valor, ocultar quantidade unitária, centralizar a mensagem de sucesso e os títulos dos cards nos dois eixos, usar somente o primeiro nome da cliente e manter o rodapé dentro de uma pílula branca opaca, inclusive no fallback.',
);
exigir(
  cliente.includes('pasta_pai_id, capa_material_id, capa_arquivo_url, nome')
    && gestorConteudo.includes('capa_arquivo_path: caminho, capa_arquivo_url: capaArquivoUrl')
    && gestorConteudo.includes('não fica disponível para vendedores')
    && gestorConteudo.includes("item.tipo === 'imagem' && idsSubpastasCapa.has(item.pasta_id)")
    && migracaoCapa.includes('add column if not exists capa_material_id uuid')
    && migracaoCapaExterna.includes('add column if not exists capa_arquivo_path text')
    && migracaoCapaExterna.includes('A pasta deve usar uma capa por vez.')
    && aplicacao.includes('const capaExterna = pasta.capa_arquivo_url')
    && estilos.includes('aspect-ratio: 16 / 10;'),
  'A capa externa deve ficar restrita à pasta e ser exibida no AvantaVendas sem entrar na galeria de materiais.',
);
exigir(
  gestorConteudo.includes('const LIMITE_ARQUIVO_DIVULGACAO_BYTES = 100 * 1024 * 1024;')
    && gestorConteudo.includes('function mensagemErroEnvioMaterial(erro: unknown)')
    && gestorConteudo.includes('exceeded the maximum allowed size|maximum allowed size|payload too large')
    && gestorConteudo.includes('if (file.size > LIMITE_ARQUIVO_DIVULGACAO_BYTES)')
    && gestorConteudo.includes('O arquivo excede o limite permitido de ${LIMITE_ARQUIVO_DIVULGACAO_MB} MB.')
    && gestorConteudo.includes('reject(new Error(mensagemErroEnvioMaterial(mensagem)))')
    && !gestorConteudo.includes("falhas.push(`${file.name}: ${e instanceof Error ? e.message : 'falha no envio'}`)"),
  'A publicação de materiais deve validar 100 MB antes do envio e nunca expor erros técnicos do armazenamento em inglês.',
);
exigir(
  cliente.includes('async function carregarDivulgacao()')
    && cliente.includes("rpc('meus_vinculos_comerciais_vendas_mobile_rpc'")
    && cliente.includes("from('vendas_mobile_divulgacao_pastas')")
    && cliente.includes("from('vendas_mobile_divulgacao_materiais')")
    && cliente.includes('pastasPermitidas.has(material.pasta_id)')
    && cliente.includes('loadAll, carregarDivulgacao, carregarConteudosSecundarios, loadClientFinancial')
    && aplicacao.includes('if (entradaDivulgacao) {')
    && aplicacao.includes("else void atualizarDivulgacao('entrada');")
    && aplicacao.includes('void carregarConteudosSecundariosVendas(true);')
    && aplicacao.includes("if (aba === 'divulgacao') void atualizarDivulgacao('atalho');")
    && aplicacao.includes("function iniciarGestoAtualizacaoDivulgacao(evento)")
    && aplicacao.includes("const LIMIAR_ATUALIZACAO_DIVULGACAO = 280;")
    && aplicacao.includes("alvo?.closest('.divulgacao-page .module-sticky-head')")
    && aplicacao.includes("void atualizarDivulgacao('gesto')")
    && aplicacao.includes("if (origem !== 'entrada') toast('Não foi possível atualizar os materiais neste momento.');")
    && aplicacao.includes("background:#020617;opacity:0;will-change:opacity;")
    && aplicacao.includes('data-pull-progress')
    && aplicacao.includes('Puxe para atualizar')
    && aplicacao.includes("? 'Recarregando...'\n    : (distancia >= LIMIAR_ATUALIZACAO_DIVULGACAO ? 'Recarregar' : 'Puxe para atualizar');")
    && aplicacao.includes("camada.style.pointerEvents = 'auto';")
    && !aplicacao.includes('divulgacao-refresh-indicator')
    && estilos.includes('@keyframes pullRefreshSpin { to { transform: rotate(270deg); } }')
    && estilos.includes('@keyframes pullRefreshReady')
    && estilos.includes('@media (prefers-reduced-motion: reduce)')
    && estilos.includes('#divulgacao-pull-refresh-indicator [data-pull-ring]')
    && !estilos.includes('.divulgacao-refresh-indicator'),
  'Divulgação deve reler os materiais silenciosamente ao entrar e permitir o gesto somente no cabeçalho fixo, com a mesma camada visual do Gestão e movimento reduzido.',
);
exigir(
  aplicacao.includes('function prepararExibicaoSalaBotoesNoDom()')
    && aplicacao.includes("sala.classList.add('is-loading-images')")
    && aplicacao.includes("sala.classList.remove('images-ready')")
    && aplicacao.includes("sala.classList.remove('is-loading-images')")
    && aplicacao.includes("sala.classList.add('images-ready')")
    && aplicacao.includes('Promise.all(imagens.map(aguardarImagemSalaNoDom))')
    && aplicacao.includes('if (revisao !== revisaoPreloaderSalaBotoes || !sala.isConnected) return;')
    && aplicacao.includes('window.setTimeout(concluir, 7000)')
    && aplicacao.includes("'/avantavendas/recursos/assets/menu/13_Configurações.png'")
    && aplicacao.includes("'/avantavendas/recursos/assets/menu/14_Sair.png'")
    && estilos.includes('.mobile-menu.is-loading-images .mobile-menu-card img')
    && !aplicacao.slice(aplicacao.indexOf('function prepararExibicaoSalaBotoesNoDom()'), aplicacao.indexOf('function itensSalaBotoesOrdenados()')).includes('image-pending'),
  'A sala deve apresentar os botões juntos após as imagens, com preloader, limite de espera e descarte de conclusões antigas, sem alterar a geometria do Kanban.',
);
exigir(
  aplicacao.includes('function indiceMaisProximoSalaBotoes(')
    && aplicacao.includes('const posicoes = cardsLista.map((item) => item.getBoundingClientRect())')
    && aplicacao.includes('const tolerancia = Math.min(atual.width, atual.height) * .07;')
    && aplicacao.includes('function moverSalaBotoesTeclado(')
    && aplicacao.includes('Segure e arraste. As setas também movem.')
    && !aplicacao.slice(
      aplicacao.indexOf('function moverArrasteSalaBotoes('),
      aplicacao.indexOf('function finalizarArrasteSalaBotoes('),
    ).includes('document.elementFromPoint')
    && estilos.includes('.mobile-menu-card.is-organizable.is-dragging { opacity: 0; }')
    && estilos.includes('.sala-kanban-overlay')
    && estilos.includes('clip-path: inset(2.4% round 18%);'),
  'A reorganização da sala deve usar posições fixas, tolerância contra oscilações, flutuante recortado e suporte ao teclado.',
);
exigir(
  estilos.includes('.mobile-menu-card { width: 90%; min-height: 0; justify-self: center; overflow: visible; aspect-ratio: 1 / 1;')
    && estilos.includes('.mobile-menu-card img { object-fit: contain;')
    && estilos.includes('.mobile-menu-card { height: auto; min-height: 0; aspect-ratio: 1 / 1;')
    && !estilos.includes('.mobile-menu-card { min-height: 123px;'),
  'Os botões da sala devem permanecer quadrados em telas Android estreitas, sem altura mínima ou imagem deformada.',
);
exigir(
  aplicacao.includes("botao.closest('.mobile-menu') && !botao.matches('.mobile-menu-card:not(.is-organizable)')")
    && estilos.includes('.mobile-menu-card.button-pressed:not(.is-organizable) { transform: scale(.94) !important; transform-origin: center center;')
    && estilos.includes('@media (prefers-reduced-motion: reduce) { .mobile-menu-card.button-pressed:not(.is-organizable) { transition: none !important; }'),
  'Os nove botões principais da sala devem reduzir para o centro ao toque, sem deslocamento vertical, sem interferir no modo de reorganização e respeitando movimento reduzido.',
);
exigir(
  migracaoVinculo.includes("v_deve_ativar := new.papel = 'vendedor'")
    && migracaoVinculo.includes('and empresa_id <> new.empresa_id')
    && migracaoVinculo.includes('set ativo = true,')
    && migracaoVinculo.includes("where solicitacao.status = 'aprovada'")
    && migracaoVinculo.includes('and vinculo.desvinculado_em is null'),
  'Uma aprovação por código deve ativar o novo vínculo comercial e reparar aprovações anteriores que ficaram inativas.',
);
exigir(
  cliente.includes('async function assinarAtualizacoesVinculo(aoAtualizar, usuarioConfirmado = null)')
    && cliente.includes("table: 'vendas_mobile_solicitacoes_acesso', filter: `user_id=eq.${user.id}`")
    && cliente.includes("table: 'vendas_mobile_acessos', filter: `user_id=eq.${user.id}`")
    && cliente.includes("table: 'vendas_mobile_vinculos_comerciais', filter: `user_id=eq.${user.id}`")
    && aplicacao.includes('function atualizarVinculoAprovadoAutomaticamente()')
    && aplicacao.includes('INTERVALO_VERIFICACAO_APROVACAO_MS = 15000')
    && aplicacao.includes("document.addEventListener('visibilitychange'")
    && aplicacao.includes('Esta tela será atualizada automaticamente após a aprovação.')
    && aplicacao.includes('Conteúdos atualizados.')
    && migracaoRealtime.includes('alter publication supabase_realtime add table public.vendas_mobile_solicitacoes_acesso')
    && migracaoRealtime.includes('alter publication supabase_realtime add table public.vendas_mobile_acessos')
    && migracaoRealtime.includes('alter publication supabase_realtime add table public.vendas_mobile_vinculos_comerciais'),
  'A aprovação deve chegar em tempo real e ter verificação periódica enquanto o usuário aguarda.',
);
exigir(
  aplicacao.includes('<button class="filter-button" onclick="aplicarFiltroDashboard()">${svgIcon(\'filter\')}<span>Filtrar</span></button><button class="current-month" onclick="irMesAtual()">')
    && aplicacao.includes('<section class="month-switcher"><div><button aria-label="Mês anterior"')
    && !aplicacao.includes('</div><button class="current-month" onclick="irMesAtual()">${svgIcon(\'calendar\')}')
    && estilos.includes('grid-template-columns: minmax(0,3fr) minmax(0,3fr) minmax(106px,1.5fr) minmax(112px,1.5fr);')
    && estilos.includes('.dashboard-sticky-head .date-filter .filter-button, .dashboard-sticky-head .date-filter .current-month { width: 100%; min-width: 0; justify-content: center; }')
    && estilos.includes('.dashboard-sticky-head .month-switcher { display: flex; width: 100%; justify-content: center;')
    && estilos.includes('width: calc(100% - var(--dashboard-action-width) - 7px);'),
  'O filtro do Dashboard deve manter início, fim, Filtrar e Mês atual na primeira linha, com o seletor mensal centralizado abaixo.',
);
if (falhas.length) {
  throw new Error(`Interface do AvantaVendas inválida:\n- ${falhas.join('\n- ')}`);
}

console.log('Interface do AvantaVendas validada.');
