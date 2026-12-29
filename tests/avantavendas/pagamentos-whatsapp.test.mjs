import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const trecho = (de, ate) => app.slice(app.indexOf(de), app.indexOf(ate, app.indexOf(de)));

function menu(telefone) {
  let html;
  const ctx = {
    state: { clientes: [{ id: '1', nome: 'Cliente', telefone }] },
    escapeHtml: String, svgIcon: () => '', sheet: (value) => { html = value; },
  };
  runInNewContext(trecho('function telefoneCliente(', 'function ligarCliente(')
    + trecho('function iconeAcaoCliente(', 'function abrirAgendamentoCliente('), ctx);
  ctx.abrirMenuCliente('1', 'pagamentos');
  return html;
}

test('Pagamentos usa a mesma ação de WhatsApp do card de Clientes', () => {
  const html = menu('(11) 99999-1234');
  assert.match(html, /abrirAgendamentoCliente\('1'\)/);
  assert.match(html, /onclick="abrirWhatsappCliente\('1'\)"/);
  assert.doesNotMatch(html, /disabled|avisoSemTelefone/);
});

test('sem dígitos no telefone, WhatsApp fica desativado e Agendar continua disponível', () => {
  for (const valor of [undefined, null, '', ' ( ) - ']) {
    const html = menu(valor);
    assert.match(html, /payment-whatsapp" disabled aria-describedby="avisoSemTelefone"/);
    assert.match(html, /id="avisoSemTelefone"/);
    assert.match(html, /class="primary" onclick="abrirAgendamentoCliente\('1'\)"/);
  }
});
