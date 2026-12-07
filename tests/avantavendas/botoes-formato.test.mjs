import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import postcss from 'postcss';

const css = postcss.parse(readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8'));
const appSource = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const radiusBySelector = new Map();
css.walkRules((rule) => {
  for (const declaration of rule.nodes) {
    if (declaration.prop !== 'border-radius') continue;
    for (const selector of rule.selectors) {
      radiusBySelector.set(selector.replace(/\s+/g, ' ').trim(), declaration.value);
    }
  }
});

test('ações do AvantaVendas usam cantos de 12 px nas classes base e nos ajustes por tela', () => {
  const tokens = [];
  css.walkDecls('--vendas-raio-acao', (declaration) => tokens.push(declaration.value));
  assert.deepEqual(tokens, ['12px']);
  for (const selector of [
    ':where(.vendas-shell-active) .primary', ':where(.vendas-shell-active) .secondary',
    ':where(.vendas-shell-active) .danger', ':where(.vendas-shell-active) .ghost',
    '.orders-title-actions > button.primary', '.order-exit-actions button',
    '.client-search-submit', '.payment-search-submit', '.payment-order-button', '.payment-edit-footer button',
    '.date-filter .filter-button', '.divulgacao-page .divulgacao-refresh-button',
    '.material-selection-bar button', '.receipt-view-backdrop .order-share',
  ]) {
    assert.equal(radiusBySelector.get(selector), 'var(--vendas-raio-acao)', selector);
  }
});

test('filtros, ícones circulares e botões de login conservam o formato próprio', () => {
  for (const [selector, radius] of [
    ['.order-type-filters button', '999px'],
    ['.client-order-button', '999px'],
    ['.dashboard-stock-actions .dashboard-stock-search-toggle', '999px'],
    ['.product-refresh-button', '50%'],
    ['.login-submit', '10px'],
    ['.google-login-button', '10px'],
    ['.apple-login-button', '10px'],
  ]) {
    assert.equal(radiusBySelector.get(selector), radius, selector);
  }
});

test('Pagamentos e Pedidos compartilham a ordenação de 12 px sem mudar seus filtros', () => {
  assert.match(appSource, /<button type="button" class="payment-order-button" onclick="alternarOrdemPagamentos\(\)"/);
  assert.match(appSource, /<label class="payment-order-button order-sort-control">/);
  assert.match(appSource, /class="order-type-filters payment-type-filters"/);
  assert.equal(radiusBySelector.get('.payment-order-button'), 'var(--vendas-raio-acao)');
  assert.equal(radiusBySelector.get('.order-type-filters button'), '999px');
});

test('ações da barra de Divulgação têm face de 32 px, alvo de 44 px e Compartilhar em branco', () => {
  const declarations = new Map();
  css.walkRules((rule) => {
    declarations.set(rule.selector, Object.fromEntries(
      rule.nodes.filter((entry) => entry.type === 'decl').map((entry) => [entry.prop, entry.value]),
    ));
  });
  const button = declarations.get('.divulgacao-page .material-selection-actions > button:is(.ghost, .primary)');
  assert.equal(button['min-height'], '44px');
  assert.equal(button['min-width'], '44px');
  assert.equal(declarations.get('.material-selection-face')['min-height'], '32px');
  const ready = declarations.get('.material-selection-actions .primary.is-ready .material-selection-face');
  assert.equal(ready.color, '#fff');
  assert.equal(ready.background, declarations.get('.divulgacao-page .divulgacao-refresh-button').background);
  const hex = declarations.get('.divulgacao-page')['--divulgacao-azul-acao'];
  const [r, g, b] = hex.slice(1).match(/../g).map((value) => {
    const v = Number.parseInt(value, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  assert.ok(1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 4.5, 'contraste AA do branco sobre o azul de Compartilhar');
});

test('Pedido e Pagamento compartilham a mesma altura visual e o mesmo alvo de toque', () => {
  const scope = ':is(.order-new-footer, .payment-new-footer).client-transaction-footer';
  const declarationsFor = (selector) => {
    const declarations = {};
    css.walkRules(selector, (rule) => rule.walkDecls((d) => { declarations[d.prop] = d.value; }));
    return declarations;
  };
  const button = declarationsFor(scope + ' > button:is(.ghost, .transaction-confirm-button)');
  const face = declarationsFor(scope + ' > button::before');
  assert.equal(button['min-height'], '48px');
  assert.equal(button['min-width'], '44px');
  assert.equal(button.background, 'transparent');
  assert.equal(face.inset, '8px 0');
  assert.equal(face['border-radius'], 'var(--vendas-raio-acao)');
  assert.equal(parseInt(button['min-height']) - 2 * parseInt(face.inset), 32);
  assert.equal(face['pointer-events'], 'none');
  assert.ok(declarationsFor(scope + ' > button:focus-visible').outline);
  assert.match(appSource, /order-new-footer.*data-saida-novo-pedido.*finalizarPedidoCliente\(\)/);
  assert.match(appSource, /payment-new-footer.*data-saida-novo-pagamento.*confirmarPagamentoCliente\(\).*Confirmar recebimento/);
});
