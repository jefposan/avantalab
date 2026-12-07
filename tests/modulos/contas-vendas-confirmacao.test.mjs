import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '../..');
const ler = (arquivo) => readFileSync(resolve(raiz, arquivo), 'utf8');
const aplicacao = ler('app/avantavendas/sistema/app.js');
const cliente = ler('app/avantavendas/sistema/supabase-client.js');
const estilos = ler('app/avantavendas/sistema/styles.css');

test('confirmação financeira preserva a resposta gravada enquanto a leitura atualiza', () => {
  assert.match(aplicacao, /reconciliarFinanceiroCliente\(clienteId, confirmados = \{\}\)/);
  assert.match(aplicacao, /atualizarRegistroPersistido\(dados\.vendas \|\| \[\], confirmados\.pedido\)/);
  assert.match(aplicacao, /reconciliarFinanceiroCliente\(salvo\.cliente_id, \{ pedido: salvo \}\)/);
  assert.match(aplicacao, /reconciliarFinanceiroCliente\(pagamento\.cliente_id, \{ pagamento: salvo \}\)/);
  assert.match(aplicacao, /Math\.round\(Number\(valorA \|\| 0\) \* 100\)/);
});

test('pedido é confirmado obrigatoriamente no perfil ativo', () => {
  assert.match(cliente, /const contaId = contaAtivaId\(\);/);
  assert.match(cliente, /String\(data\.conta_id \|\| ''\) !== String\(contaId\)/);
  assert.match(cliente, /O pedido não foi confirmado no perfil de vendas ativo/);
});

test('novo pedido e novo pagamento abrem o comprovante sem aviso redundante', () => {
  const inicioPedido = aplicacao.indexOf('async function finalizarPedidoCliente()');
  const fimPedido = aplicacao.indexOf('function abrirEditarPedido(', inicioPedido);
  const fluxoPedido = aplicacao.slice(inicioPedido, fimPedido);
  const inicioPagamento = aplicacao.indexOf('async function confirmarPagamentoCliente()');
  const fimPagamento = aplicacao.indexOf('function abrirEditarPagamentoCliente(', inicioPagamento);
  const fluxoPagamento = aplicacao.slice(inicioPagamento, fimPagamento);

  assert.match(fluxoPedido, /abrirPedidoCliente\(salvo\.id\);/);
  assert.match(fluxoPagamento, /abrirPagamentoClienteDetalhe\(salvo\.id\);/);
  assert.doesNotMatch(fluxoPedido, /Pedido registrado\. O comprovante está pronto para compartilhar\./);
  assert.doesNotMatch(fluxoPagamento, /Recebimento confirmado\. Saldo conferido com o servidor\./);
  const avisoDeFalha = /toast\(traduzErro\(error\), \{ tipo: error\?\.persistenciaPendente \? "informacao" : "erro" \}\)/;
  assert.match(fluxoPedido, avisoDeFalha);
  assert.match(fluxoPagamento, avisoDeFalha);
});

test('pedido e pagamento exibem confirmação antes da sincronização financeira', () => {
  const inicioPedido = aplicacao.indexOf('async function finalizarPedidoCliente()');
  const fimPedido = aplicacao.indexOf('function abrirEditarPedido(', inicioPedido);
  const fluxoPedido = aplicacao.slice(inicioPedido, fimPedido);
  const inicioPagamento = aplicacao.indexOf('async function confirmarPagamentoCliente()');
  const fimPagamento = aplicacao.indexOf('function listaPagamentosPaginaHtml(', inicioPagamento);
  const fluxoPagamento = aplicacao.slice(inicioPagamento, fimPagamento);

  assert.ok(fluxoPedido.indexOf("textContent = 'Confirmando...'") < fluxoPedido.indexOf('await saldoFinanceiroConfirmadoCliente('));
  assert.ok(fluxoPagamento.indexOf("textContent = 'Confirmando...'") < fluxoPagamento.indexOf('await saldoFinanceiroConfirmadoCliente('));
  assert.match(fluxoPedido, /if \(!rascunho \|\| pedidoClienteSalvando\) return;/);
  assert.match(fluxoPagamento, /if \(!rascunho \|\| pagamentoClienteSalvando\) return;/);
  assert.match(fluxoPedido, /setAttribute\('aria-busy', 'true'\)/);
  assert.match(fluxoPagamento, /setAttribute\('aria-busy', 'true'\)/);
});

test('fila offline preserva pedido e pagamento locais sem exigir saldo do servidor', () => {
  const inicioPedido = aplicacao.indexOf('async function finalizarPedidoCliente()');
  const fimPedido = aplicacao.indexOf('function abrirEditarPedido(', inicioPedido);
  const fluxoPedido = aplicacao.slice(inicioPedido, fimPedido);
  const inicioPagamento = aplicacao.indexOf('async function confirmarPagamentoCliente()');
  const fimPagamento = aplicacao.indexOf('function listaPagamentosPaginaHtml(', inicioPagamento);
  const fluxoPagamento = aplicacao.slice(inicioPagamento, fimPagamento);

  assert.match(aplicacao, /if \(!navigator\.onLine && chave\) return resultadoPendenteOfflineVendas\(tipo, payload\);/);
  assert.match(aplicacao, /function mutacaoPendenteOfflineVendas\(resultado\)/);
  assert.match(fluxoPedido, /if \(backendAtivo && navigator\.onLine\) \{/);
  assert.match(fluxoPedido, /backendAtivo && !mutacaoPendenteOfflineVendas\(salvo\)/);
  assert.match(fluxoPagamento, /if \(backendAtivo && navigator\.onLine\) \{/);
  assert.match(fluxoPagamento, /backendAtivo && !mutacaoPendenteOfflineVendas\(salvo\)/);
});

test('cabeçalho informa a rede offline e a fila real de sincronização', () => {
  assert.match(aplicacao, /function estaSemRedeVendas\(\)/);
  assert.match(aplicacao, /navigator\.onLine === false/);
  assert.match(aplicacao, /function avisoRedeOfflineVendas\(quantidade\)[\s\S]*?role="status"[\s\S]*?onclick="abrirPendenciasSincronizacaoVendas\(\)"/);
  assert.match(aplicacao, /function botaoPendenciasSincronizacaoVendas\(semRede\)[\s\S]*?if \(semRede\) return '';[\s\S]*?onclick="abrirPendenciasSincronizacaoVendas\(\)"/);
  assert.match(aplicacao, /avisoRedeOfflineVendas\(quantidadePendenciasSincronizacaoVendas\)[\s\S]*?botaoPendenciasSincronizacaoVendas\(semRede\)/);
  assert.match(aplicacao, /void atualizarIndicadoresSincronizacaoVendas\(\);/);
  assert.match(aplicacao, /window\.addEventListener\('offline', \(\) => \{[\s\S]*atualizarAcoesCabecalhoSistemaVendas\(\);[\s\S]*atualizarDisponibilidadeSolicitacaoVozVendas\(\);/);
  assert.doesNotMatch(aplicacao, /Modo offline restaurado\. As alterações serão enviadas/);
  assert.match(estilos, /\.connection-header-indicator/);
  assert.match(estilos, /\.sync-pending-header-button/);
});

test('sessão expirada é renovada antes da conferência financeira', () => {
  assert.match(cliente, /let renovacaoSessaoPendente = null;/);
  assert.match(cliente, /function sessaoPrecisaRenovar\(sessao\)/);
  assert.match(cliente, /async function ensureSession\(\)/);
  assert.match(cliente, /sessao = await ensureSession\(\)/);
  assert.match(cliente, /sessao = await refreshSession\(\)/);
  assert.match(cliente, /window\.VendasDb = \{ client, currentUser, hasSession, ensureSession, refreshSession/);
  assert.match(aplicacao, /window\.VendasDb\.ensureSession\?\.\(\)/);
  assert.match(aplicacao, /Sua sessão expirou\. Entre novamente para continuar\. O pedido preenchido foi preservado\./);
  assert.match(aplicacao, /Sua sessão expirou\. Entre novamente para continuar\. O pagamento preenchido foi preservado\./);
});

test('Lembrar-me conserva somente o identificador e nunca a senha', () => {
  assert.match(aplicacao, /LOGIN_CONTATO_LEMBRADO_KEY = 'avantalab\.vendas_mobile\.login_contato'/);
  assert.match(aplicacao, /function carregarLoginLembradoVendas\(\)/);
  assert.match(aplicacao, /function salvarLoginLembradoVendas\(manter, contato, tipo\)/);
  assert.match(aplicacao, /async function sincronizarLoginLembradoComSessaoVendas\(\)/);
  assert.match(aplicacao, /renovarSessaoPersistenteVendas\(true\);\s*if \(loginSocialPendente\) registrarPreferenciaSessaoVendas\(lembrarMeAtivoVendas\(\)\);\s*await sincronizarLoginLembradoComSessaoVendas\(\);/);
  assert.match(aplicacao, /if \(migrarPreferenciaLegada && lembrarMeAtivoVendas\(\)[\s\S]*?!localStorage\.getItem\(LEMBRAR_CONECTADO_ATE_KEY\)[\s\S]*?localStorage\.getItem\(SESSAO_TEMPORARIA_KEY\) !== '1'\) \{\s*registrarPreferenciaSessaoVendas\(true\);/);
  assert.match(aplicacao, /if \(migrarPreferenciaLegada && !preferenciaLembrarRegistradaVendas\(\)\) \{\s*salvarLoginLembradoVendas\(true, '', 'email'\);/);
  assert.match(aplicacao, /registrarPreferenciaSessaoVendas\(lembrar, true\);\s*salvarLoginLembradoVendas\(lembrar, '', loginTipo\);/);
  assert.match(aplicacao, /salvarLoginLembradoVendas\(lembrar === '1', contato, loginTipo\)/);
  assert.doesNotMatch(aplicacao, /localStorage\.setItem\([^\n]*(?:senha|password)/i);
});

test('aviso rápido permanece acessível acima das camadas modais', () => {
  assert.match(aplicacao, /el\.setAttribute\('role', dados\.tipo === 'erro' \? 'alert' : 'status'\)/);
  assert.match(aplicacao, /el\.setAttribute\('aria-live', dados\.tipo === 'erro' \? 'assertive' : 'polite'\)/);
  assert.match(aplicacao, /el\.setAttribute\('aria-atomic', 'true'\)/);
  assert.match(estilos, /\.toast \{[\s\S]*z-index: calc\(var\(--vendas-layer-modal\) \+ 40\);/);
});

test('troca de tema preserva a estrutura do menu inferior fixo', () => {
  const inicio = aplicacao.indexOf('function alternarTema(ativo)');
  const fim = aplicacao.indexOf('\n}\n', inicio) + 2;
  const funcao = aplicacao.slice(inicio, fim);
  assert.match(funcao, /classList\.toggle\('dark-theme', state\.temaEscuro\)/);
  assert.match(funcao, /salvarEstado\(\)/);
  assert.doesNotMatch(funcao, /render\(\)/);
  assert.match(estilos, /\.vendas-shell-active #app\.app-shell \{[\s\S]*overflow: clip;/);
});
