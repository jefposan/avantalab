import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const fonte = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const trechos = [
  ['function abrirMetaDashboard()', 'function renderDashboard()'],
  ['function conteudoMetaPeriodo(', 'function renderConfiguracoes()'],
  ['function salvarMeta(evento)', 'async function alternarNotificacoesVendas('],
  ['function numeroCampoMoeda(', 'function formatarCampoMoeda('],
].map(([inicio, fim]) => fonte.slice(fonte.indexOf(inicio), fonte.indexOf(fim))).join('\n');

function ambiente(aba = 'dashboard', total = 32873.95) {
  const chamadas = [];
  const atributos = {};
  const botoes = {};
  let aberto = false;
  let html = '';
  let classes = '';
  let keydown;
  const posFoco = (nome) => ({ focus: () => { chamadas.push(nome); contexto.document.activeElement = botoes[nome]; } });
  for (const k of ['engrenagem', 'fechar', 'campo', 'salvar']) botoes[k] = posFoco(k);
  const card = {
    setAttribute: (chave, valor) => { atributos[chave] = valor; },
    querySelector: () => botoes.fechar,
    querySelectorAll: () => [botoes.fechar, botoes.campo, botoes.salvar],
  };
  const wrap = { querySelector: () => card, addEventListener: (tipo, fn) => { if (tipo === 'keydown') keydown = fn; } };
  const estado = { aba, metaMensal: 30000, filtroInicio: '2026-12-01', filtroFim: '2026-12-15' };
  const contexto = vm.createContext({
    state: estado,
    app: { inert: false },
    document: { getElementById: (id) => id === 'sheetBackdrop' ? (aberto ? wrap : null) : botoes.engrenagem },
    totaisPeriodo: () => ({ total }),
    moeda: x => Number(x).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    numeroParaCampoMoeda: x => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    svgIcon: () => '<svg></svg>',
    sheet: (conteudo, classe) => { aberto = true; html = conteudo; classes = classe; },
    fecharSheet: (ev, descartar = false) => {
      ev?.preventDefault();
      aberto = false;
      chamadas.push('fechou');
      wrap.__aoFecharMetaDashboard?.(descartar);
    },
    render: () => chamadas.push('render'),
    toast: () => chamadas.push('toast'),
    requestAnimationFrame: (fn) => fn(),
  });
  vm.runInContext(trechos, contexto);
  const enviar = (id, value) => contexto.salvarMeta({
    preventDefault: () => chamadas.push('preventDefault'),
    currentTarget: { elements: { namedItem: (nome) => nome === 'metaMensal' ? { id, value } : null } },
  });
  return { contexto, estado, atributos, chamadas, botoes, enviar, html: () => html, classes: () => classes, tecla: (key, shiftKey) => keydown({ key, shiftKey, preventDefault() {} }) };
}

test('a engrenagem abre o popup com o mesmo conteúdo de Configurações e os dados do período', () => {
  const a = ambiente();
  a.contexto.abrirMetaDashboard();
  assert.equal(a.classes(), 'sheet-backdrop-centered dashboard-goal-backdrop');
  assert.ok(a.html().endsWith(a.contexto.conteudoMetaPeriodo(32873.95, 'metaConfig').replaceAll('metaConfig', 'dashboardMetaConfig')));
  assert.match(a.html(), /Vendas mensais.*32\.873,95/);
  assert.match(a.html(), /Meta atingida, parabéns!/);
  assert.match(fonte, /id="dashboardMetaAbrir"[^>]+onclick="abrirMetaDashboard\(\)"/);
  assert.match(fonte, /conteudoMetaPeriodo\(t\.total, 'metaConfig'\)/);
});

test('salvar em Dashboard fecha, atualiza a meta e restaura o foco sem trocar período ou página', () => {
  const a = ambiente();
  a.contexto.abrirMetaDashboard();
  a.enviar('dashboardMetaConfig', '35.000,50');
  assert.equal(a.estado.metaMensal, 35000.5);
  assert.equal(a.estado.aba, 'dashboard');
  assert.equal(a.estado.filtroInicio, '2026-12-01');
  assert.equal(a.estado.filtroFim, '2026-12-15');
  assert.equal(a.contexto.app.inert, false);
  assert.deepEqual(a.chamadas, ['fechar', 'preventDefault', 'fechou', 'render', 'engrenagem', 'toast']);
});

test('salvamento de Configurações continua usando o valor monetário sem fechar popup', () => {
  const a = ambiente('configuracoes');
  a.enviar('metaConfig', '1.000,00');
  assert.equal(a.estado.metaMensal, 1000);
  assert.equal(a.estado.aba, 'configuracoes');
  assert.deepEqual(a.chamadas, ['preventDefault', 'render', 'toast']);
});

test('popup isola o Dashboard, prende Tab e fecha com Escape sem salvar', () => {
  const a = ambiente('dashboard', 50);
  a.contexto.abrirMetaDashboard();
  assert.equal(a.contexto.app.inert, true);
  assert.equal(a.atributos.role, 'dialog');
  assert.equal(a.atributos['aria-modal'], 'true');
  assert.match(a.html(), /Faltam.*29\.950,00/);
  assert.equal(a.contexto.document.activeElement, a.botoes.fechar);
  a.tecla('Tab', true);
  assert.equal(a.contexto.document.activeElement, a.botoes.salvar);
  a.tecla('Tab', false);
  assert.equal(a.contexto.document.activeElement, a.botoes.fechar);
  a.tecla('Escape', false);
  assert.equal(a.estado.metaMensal, 30000);
  assert.equal(a.contexto.app.inert, false);
  assert.equal(a.contexto.document.activeElement, a.botoes.engrenagem);
});
