import assert from 'node:assert/strict';
import { test } from 'node:test';
import { processarConfirmacaoCartaoAsaas } from '../../app/modules/ofertas/confirmar-cartao-asaas.ts';

test('cartão exige webhook autenticado, checkout vinculado e cobrança confirmada pelo Asaas', async () => {
  const checkoutId = '3cd247a4-60d1-43ac-b320-1dddd09c5dd0';
  const token = 'credencial-ficticia-do-webhook';
  const pedido = { id: 'pedido', referencia: 'pedido', checkoutId, valorCentavos: 1000 };
  const base = { id: 'pay_teste', checkoutSession: checkoutId, billingType: 'CREDIT_CARD', value: 10 };
  const cenarios = [
    { chave: 'errada', status: 401 },
    { referencia: 'divergente', status: 422 },
    { pagamento: { ...base, value: 11, status: 'CONFIRMED' }, status: 422 },
    { pagamento: { ...base, billingType: 'PIX', status: 'RECEIVED' }, status: 422 },
    { pagamento: { ...base, status: 'PENDING' }, status: 503 },
    { pagamento: { ...base, status: 'CONFIRMED' }, status: 200, confirma: true },
  ];
  for (const caso of cenarios) {
    const confirmacoes = [];
    const req = new Request('http://localhost/webhook', {
      method: 'POST', headers: { 'asaas-access-token': caso.chave ?? token },
      body: JSON.stringify({ event: 'CHECKOUT_PAID', checkout: { id: checkoutId, externalReference: caso.referencia ?? 'pedido' } }),
    });
    const r = await processarConfirmacaoCartaoAsaas(req, {
      token,
      localizarPedido: async () => pedido,
      listarPagamentos: async () => ({ ok: true, data: { data: caso.pagamento ? [caso.pagamento] : [] } }),
      confirmarUmaVez: async dados => { confirmacoes.push(dados); },
    });
    assert.equal(r.status, caso.status);
    assert.equal(confirmacoes.length, caso.confirma ? 1 : 0);
    if (caso.confirma) assert.equal(confirmacoes[0].pagamentoId, base.id);
  }
});

test('webhook de criação recupera o vínculo pela referência sem confirmar a venda', async () => {
  const id = '3cd247a4-60d1-43ac-b320-1dddd09c5dd0';
  const token = 'credencial-ficticia-do-webhook';
  const pedido = { id: 'pedido', referencia: 'pedido', checkoutId: id, valorCentavos: 1000 };
  const req = new Request('http://localhost/webhook', {
    method: 'POST', headers: { 'asaas-access-token': token },
    body: JSON.stringify({ event: 'CHECKOUT_CREATED', checkout: { id, externalReference: 'pedido' } }),
  });
  const referencias = [];
  const resposta = await processarConfirmacaoCartaoAsaas(req, {
    token,
    localizarPedido: async (...args) => { referencias.push(args); return pedido; },
    listarPagamentos: async () => { assert.fail('Criação não consulta a cobrança'); },
    confirmarUmaVez: async () => { assert.fail('Criação não confirma a venda'); },
  });
  assert.equal(resposta.status, 200);
  assert.deepEqual(referencias, [[id, 'pedido']]);
});
