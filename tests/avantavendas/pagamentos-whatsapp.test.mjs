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

test('Clientes mantém Ligar e WhatsApp visíveis e só habilita os dois com telefone', () => {
  const ctx = { escapeAttr: String, escapeHtml: String, svgIcon: String, moeda: String };
  runInNewContext(trecho('function enderecoPrincipalCliente(', 'function produtosDisponiveisPedido(')
    + trecho('function iconeAcaoCliente(', 'function abrirMenuCliente('), ctx);
  for (const telefone of [undefined, null, '', ' ( ) - ', '(11) 99999-1234']) {
    const card = ctx.renderCliente({ id: '1', nome: 'Ana', telefone });
    const botoes = card.split('class="client-contact-actions">')[1].split('</div>')[0].match(/<button [^>]+>/g);
    assert.equal(botoes.length, 2);
    assert.match(botoes[0], /ligarCliente\('1'\)/);
    assert.match(botoes[1], /abrirWhatsappCliente\('1'\)/);
    for (const botao of botoes) assert.equal(botao.includes('disabled'), telefone !== '(11) 99999-1234');
  }
});
