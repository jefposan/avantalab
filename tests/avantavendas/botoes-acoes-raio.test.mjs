import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const estilos = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');
const regra = seletor => {
  const escape = seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return estilos.match(new RegExp(`(?:^|[};]\\s*|\\n\\s*)${escape}\\s*\\{([^}]+)\\}`))?.[1] ?? '';
};

test('as ações retangulares usam o mesmo raio em diferentes áreas do AvantaVendas', () => {
  assert.match(estilos, /--vendas-raio-acao:\s*12px/);
  for (const seletor of [
    '.settings-page .settings-header-exit', '.commercial-link-resources button', '.client-more',
    '.client-address-link', '.client-report-row', '.client-transaction-footer button',
    '.consignment-convert-stepper button', '.agenda-navigation > button', '.maps-option-list a',
    '.product-upload-field button', '.material-selection-bar button', '.divulgacao-refresh-button',
  ]) assert.match(regra(seletor), /border-radius: var\(--vendas-raio-acao\)/, seletor);
});

test('filtros em pílula, controles circulares e botões de acesso preservam a geometria', () => {
  for (const seletor of ['.order-type-filters button', '.client-order-button', '.agenda-header-button', '.home-button']) {
    assert.match(regra(seletor), /border-radius: 999px/, seletor);
  }
  for (const seletor of ['.login-submit', '.google-login-button', '.apple-login-button']) {
    assert.match(regra(seletor), /border-radius: 10px/, seletor);
  }
});
