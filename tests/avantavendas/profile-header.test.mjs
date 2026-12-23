import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const estilos = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');
const inicio = fonte.indexOf('function avisoRedeOfflineVendas(');
const fim = fonte.indexOf('function elementoRolagemPrincipalVendas(', inicio);
assert.ok(inicio >= 0 && fim > inicio);
function ambiente() {
  const elementos = new Map();
  const escapar = texto => String(texto).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const ctx = vm.createContext({
    state: { contaVendasAtiva: { id: 'bora', nome: 'Bóra Bebidas' } },
    escapeHtml: escapar, escapeAttr: escapar, svgIcon: nome => `<svg data-icon="${nome}"></svg>`,
    semRede: true,
    estaSemRedeVendas: () => ctx.semRede,
    quantidadePendenciasSincronizacaoVendas: 3,
    contaLeituraPendenteVendas: null,
    contaVendasDoContextoAtual: () => 'bora',
    svgIconEstavel: nome => `<svg data-icon="${nome}"></svg>`,
    botaoAgendamentosHojeVendas: () => '<button class="agenda">Agenda</button>',
    botaoAniversariosHojeVendas: () => '<button class="aniversarios">Aniversários</button>',
    aniversariosHojeVendas: () => [], agendamentosHojeVendas: () => [],
    logoVendas: () => '<span>AvantaLab</span>',
    app: { querySelector: seletor => elementos.get(seletor) || null },
  });
  vm.runInContext(fonte.slice(inicio, fim), ctx);
  return { ctx, elementos };
}
const quantidade = html => (html.match(/class="sales-profile-header-button"/g) || []).length;

test('cabeçalho padrão mostra exatamente um seletor em qualquer página autenticada', () => {
  const { ctx } = ambiente();
  for (const aba of ['dashboard', 'clientes', 'produtos', 'vendas', 'pagamentos', 'agenda', 'novidades', 'divulgacao', 'informacoes', 'configuracoes']) {
    ctx.state.aba = aba;
    ctx.state.menuAberto = false;
    const html = ctx.acoesCabecalhoSistema([], []);
    assert.equal(quantidade(html), 1, aba);
    assert.match(html, /Bóra Bebidas/);
    assert.match(html, /onclick="abrirContasVendas\(\)"/);
    assert.match(html, /Perfil atual: Bóra Bebidas/);
    for (const acao of ['connection-header-indicator', 'agenda', 'aniversarios']) assert.match(html, new RegExp(`class="${acao}"`));
  }
});

test('primeiro cabeçalho inclui o seletor sem depender da Sala de Botões', () => {
  const { ctx, elementos } = ambiente();
  const slot = { outerHTML: '' };
  elementos.set('[data-system-header-slot]', slot);
  ctx.preservarCabecalhoSistema(null, [], []);
  assert.match(slot.outerHTML, /class="system-header"/);
  assert.equal(quantidade(slot.outerHTML), 1);
});

test('cabeçalho reaproveitado mantém sua identidade e atualiza o nome do perfil', () => {
  const { ctx, elementos } = ambiente();
  const acoes = { innerHTML: ctx.acoesCabecalhoSistema([], []) };
  const header = { querySelector: () => acoes };
  let recolocado;
  elementos.set('[data-system-header-slot]', { replaceWith: elemento => { recolocado = elemento; } });
  ctx.state.contaVendasAtiva = { id: 'jeff', nome: 'Jeff - pessoal' };
  ctx.preservarCabecalhoSistema(header, [], []);
  assert.equal(recolocado, header);
  assert.equal(quantidade(acoes.innerHTML), 1);
  assert.match(acoes.innerHTML, /Jeff - pessoal/);
  assert.doesNotMatch(acoes.innerHTML, /Bóra Bebidas/);
});

test('atualização de avisos não remove nem duplica o seletor dos cabeçalhos', () => {
  const { ctx, elementos } = ambiente();
  const header = { innerHTML: '' }, sala = { innerHTML: '' };
  elementos.set('.system-header .system-header-actions', header);
  elementos.set('.mobile-menu-header .system-header-actions', sala);
  ctx.atualizarAcoesCabecalhoSistemaVendas();
  ctx.atualizarAcoesCabecalhoSistemaVendas();
  assert.equal(quantidade(header.innerHTML), 1);
  assert.equal(quantidade(sala.innerHTML), 1);
});

test('nomes de perfil continuam escapados em texto e atributos', () => {
  const { ctx } = ambiente();
  ctx.state.contaVendasAtiva.nome = '<Bóra "Gin">';
  assert.match(ctx.botaoTrocaPerfilVendas(), /&lt;Bóra &quot;Gin&quot;&gt;/);
  assert.doesNotMatch(ctx.botaoTrocaPerfilVendas(), /<Bóra/);
  ctx.state.contaVendasAtiva = null;
  assert.match(ctx.botaoTrocaPerfilVendas(), /Perfil de vendas/);
});

test('Sala de Botões reutiliza as mesmas ações universais do cabeçalho', () => {
  const menu = fonte.slice(fonte.indexOf('function renderMenuMobile()'), fonte.indexOf('let carregamentoSolicitacaoVozVendas'));
  assert.match(menu, /acoesCabecalhoSistema\(aniversariantesHoje, agendamentosHoje\)/);
  assert.doesNotMatch(fonte.slice(inicio, fim), /mostrarTrocaPerfil/);
});

test('cabeçalho mantém espaço responsivo, nome legível, foco e tema escuro', () => {
  assert.match(estilos, /\.system-header \.system-brand\s*\{[^}]*min-width: 0;[^}]*flex: 1 1 0;/);
  assert.match(estilos, /\.system-header \.system-brand \.vendas-brand-logo\s*\{[^}]*max-width: 100%;/);
  assert.match(estilos, /\.sales-profile-header-button span\s*\{[^}]*text-overflow: ellipsis/);
  assert.match(estilos, /\.sales-profile-header-button:focus-visible/);
  assert.match(estilos, /\.dark-theme \.sales-profile-header-button/);
});

test('sem internet e com fila mescla os avisos num único acionador com rótulo e contador', () => {
  const { ctx } = ambiente();
  for (const [quantidade, rotulo, contador] of [[1, '1 alteração', '1'], [3, '3 alterações', '3'], [110, '110 alterações', '99+']]) {
    ctx.quantidadePendenciasSincronizacaoVendas = quantidade;
    const html = ctx.acoesCabecalhoSistema([], []);
    assert.equal(html.split('abrirPendenciasSincronizacaoVendas()').length - 1, 1);
    assert.ok(html.includes(`aria-label="Sem internet. ${rotulo} aguardando conexão. Ver pendências."`));
    assert.ok(html.includes(`class="connection-header-count">${contador}</span>`));
    assert.match(html, /data-icon="network-alert"/);
    assert.doesNotMatch(html, /sync-pending-header-button/);
  }
});

test('reconectar mantém o atalho de pendências até a fila zerar', () => {
  const { ctx } = ambiente();
  ctx.semRede = false;
  let html = ctx.acoesCabecalhoSistema([], []);
  assert.doesNotMatch(html, /connection-header-indicator/);
  assert.match(html, /<button[^>]+sync-pending-header-button[^>]+3 alterações aguardando sincronização/);
  ctx.quantidadePendenciasSincronizacaoVendas = 0;
  html = ctx.acoesCabecalhoSistema([], []);
  assert.doesNotMatch(html, /connection-header-indicator|sync-pending-header-button/);
});

test('offline sem fila é apenas informativo e preserva alerta independente de leitura pendente', () => {
  const { ctx } = ambiente();
  ctx.quantidadePendenciasSincronizacaoVendas = 0;
  ctx.contaLeituraPendenteVendas = 'bora';
  const html = ctx.acoesCabecalhoSistema([], []);
  assert.match(html, /<span class="connection-header-indicator" role="status"/);
  assert.match(html, /<span class="sync-pending-header-button" role="status"[^>]*>.*data-icon="clock"/);
  assert.doesNotMatch(html, /connection-header-count|abrirPendenciasSincronizacaoVendas/);
});

test('modo compacto é definido pelo espaço real do cabeçalho e preserva o contador', () => {
  assert.match(estilos, /container: vendas-cabecalho \/ inline-size/);
  assert.match(estilos, /@container vendas-cabecalho \(max-width: \d+px\)/);
  assert.match(estilos, /\.connection-header-indicator[^{}]*\{[^}]*min-height: 44px/);
  assert.match(estilos, /\.connection-header-face\s*\{[^}]*font-size: 11px/);
  assert.doesNotMatch(estilos, /\.connection-header-count\s*\{[^}]*display: none/);
});

test('com fila a face é mais compacta e os dois rótulos cabem sem atalhos concorrentes', () => {
  assert.match(estilos, /button\.connection-header-indicator \.connection-header-face\s*\{[^}]*gap: 3px;[^}]*padding-inline: 5px;[^}]*font-size: 10px/);
  assert.match(estilos, /button\.connection-header-indicator \.connection-header-count\s*\{[^}]*min-width: 17px;[^}]*font-size: 10px/);
  const faixaIntermediaria = estilos.match(/@container vendas-cabecalho \(max-width: 370px\)\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(faixaIntermediaria);
  assert.match(faixaIntermediaria, /:has\(> \.agenda-header-button, > \.birthday-header-button, > \.sync-pending-header-button\)/);
  assert.doesNotMatch(faixaIntermediaria, /button\.connection-header-indicator/);
});

test('Sala de Botões preserva a largura da marca e distribui a folga quando só há fila e perfil', () => {
  assert.match(estilos, /\.mobile-menu-header:has\([^{}\n]*connection-header-indicator:first-child \+ \.sales-profile-header-button:last-child\) \{\s*column-gap: 8px;/);
  assert.match(estilos, /\.mobile-menu-header:has\([^{}\n]*\) \.mobile-menu-brand \{\s*flex: 0 1 88px;\s*margin-inline-end: 0;/);
  assert.match(estilos, /\.mobile-menu-header > \.system-header-actions:has\([^{}\n]*\) \{\s*display: contents;/);
  assert.match(estilos, /@container vendas-cabecalho \(max-width: 380px\)\s*\{[^}]*\.connection-header-count \+ \.connection-header-text \{ display: none;/);
});
