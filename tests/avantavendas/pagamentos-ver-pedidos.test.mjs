import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../app/avantavendas/sistema/styles.css', import.meta.url), 'utf8');

test('card de pagamentos mantém as duas ações e abre Pedidos para o cliente do card', () => {
  const estado = {
    clientes: [{ id: 'ester', nome: 'Ester' }, { id: 'outra', nome: 'Outra' }],
    vendas: [
      { id: 'comprovante-ester', cliente_id: 'ester', criado_em: '2026-12-15', forma_pagamento: 'Pix', total: 234 },
      { id: 'consignado-ester', cliente_id: 'ester', criado_em: '2026-12-16', forma_pagamento: 'Consignado', total: 18 },
      { id: 'comprovante-outra', cliente_id: 'outra', criado_em: '2026-12-15', forma_pagamento: 'Pix', total: 350 },
    ],
  };
  let modal = '';
  const contexto = {
    state: estado, window: {},
    moeda: String, dataBR: String, escapeHtml: String,
    normalizar: (v) => String(v || '').toLowerCase(),
    svgIcon: () => '', pagamentosDoCliente: () => [],
    saldoFinanceiroCliente: () => ({ debito: 234, credito: 0, consignado: 18 }),
    pedidoSomenteBonificado: () => false,
    sheet: (conteudo) => { modal = conteudo; },
    ITENS_POR_LOTE_HISTORICO: 10,
  };
  const trecho = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));
  const codigo = trecho('function renderClienteDebito(', '\nfunction renderVender(')
    + trecho('function pedidosDoCliente(', '\nfunction carregarMaisDetalhesCliente(');
  runInNewContext(codigo, contexto);
  const card = contexto.renderClienteDebito(estado.clientes[0]);
  assert.match(card, /abrirPagamentoCliente\('ester'\)/);
  assert.match(card, /abrirPagamentosCliente\('ester'\)/);
  const atalho = card.match(/onclick="([^"]+)"[^>]*><span>Ver pedidos<\/span>/)?.[1];
  assert.equal(atalho, "abrirDetalhesCliente('ester','pedidos')");
  contexto.abrirDetalhesCliente('ester', 'pedidos');
  assert.match(modal, /Ester/);
  assert.match(modal, /comprovante-ester/);
  assert.doesNotMatch(modal, /comprovante-outra|consignado-ester/);
  contexto.abrirDetalhesCliente('outra', 'pedidos');
  assert.match(modal, /comprovante-outra/);
  assert.doesNotMatch(modal, /comprovante-ester/);
});

test('ação principal em largura total, duas consultas em colunas e alvo de 44 px', () => {
  assert.match(css, /\.debt-register\s*\{\s*grid-column: 1 \/ -1/);
  assert.match(css, /\.debt-actions\s*\{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.debt-details\s*\{[^}]*min-height: 44px/);
  assert.match(css, /\.dark-theme \.debt-history\s*\{/);
});
