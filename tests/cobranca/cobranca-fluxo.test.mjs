import assert from 'node:assert/strict';
import test from 'node:test';
import { reunirFaturasDeVigencia } from '../../supabase/functions/_shared/faturas-vigencia.ts';


import {
  assinaturaBloqueiaNovoCheckout,
  calcularFimCarencia,
  calcularFimPeriodoPago,
  normalizarStatusTemporal,
} from '../../app/lib/cobranca-fluxo.ts';

const agora = new Date('2026-08-17T12:00:00-03:00');

test('trial e cortesia vencidos são apresentados como expirados', () => {
  assert.equal(normalizarStatusTemporal('trial', '2026-08-16T12:00:00-03:00', null, agora), 'expirada');
  assert.equal(normalizarStatusTemporal('trial', '2026-08-18T12:00:00-03:00', null, agora), 'trial');
  assert.equal(normalizarStatusTemporal('cortesia', null, '2026-08-16T12:00:00-03:00', agora), 'expirada');
  assert.equal(normalizarStatusTemporal('cortesia', null, null, agora), 'cortesia');
});

test('carência nunca encurta um trial ainda vigente', () => {
  assert.equal(calcularFimCarencia(agora, '2026-08-24T12:00:00-03:00'), '2026-08-24T15:00:00.000Z');
  assert.equal(calcularFimCarencia(agora, null), '2026-08-20T15:00:00.000Z');
});

test('cancelamento preserva somente período realmente pago', () => {
  const mensal = calcularFimPeriodoPago([
    { status: 'RECEIVED_IN_CASH', dueDate: '2026-08-10' },
  ], 'mensal', null, agora);
  const semPagamento = calcularFimPeriodoPago([
    { status: 'PENDING', dueDate: '2026-08-10' },
  ], 'mensal', null, agora);

  assert.equal(mensal, '2026-09-11T02:59:59.000Z');
  assert.equal(semPagamento, null);
});

test('checkout não substitui assinatura vigente nem cancelamento ainda válido', () => {
  assert.equal(assinaturaBloqueiaNovoCheckout('ativa', null, agora), true);
  assert.equal(assinaturaBloqueiaNovoCheckout('inadimplente', '2026-08-20T12:00:00-03:00', agora), true);
  assert.equal(assinaturaBloqueiaNovoCheckout('cortesia', null, agora), true);
  assert.equal(assinaturaBloqueiaNovoCheckout('cortesia', '2026-08-16T12:00:00-03:00', agora), false);
  assert.equal(assinaturaBloqueiaNovoCheckout('cancelada', '2026-08-20T12:00:00-03:00', agora), true);
  assert.equal(assinaturaBloqueiaNovoCheckout('cancelada', '2026-08-16T12:00:00-03:00', agora), false);
  assert.equal(assinaturaBloqueiaNovoCheckout('trial', null, agora), false);
  assert.equal(assinaturaBloqueiaNovoCheckout('expirada', null, agora), false);
});

test('a fatura anual já recebida mantém a vigência se a recorrência deixa de listar cobranças', () => {
  const incidente = new Date('2026-12-21T16:32:05Z');
  const registrada = { id: 'pay_anual', status: 'RECEIVED', dueDate: '2026-07-31' };
  const faturas = reunirFaturasDeVigencia([], [registrada]);

  assert.equal(calcularFimPeriodoPago(faturas, 'anual', null, incidente), '2027-08-01T02:59:59.000Z');
});

test('um estorno remoto substitui o pagamento local da mesma fatura', () => {
  const registrada = { id: 'pay_anual', status: 'RECEIVED', dueDate: '2026-07-31' };
  const remota = { ...registrada, status: 'REFUNDED' };
  const faturas = reunirFaturasDeVigencia([remota], [registrada]);

  assert.deepEqual(faturas, [remota]);
  assert.equal(calcularFimPeriodoPago(faturas, 'anual', null, agora), null);
});

test('faturas pendentes e períodos pagos já vencidos não concedem vigência', () => {
  const antiga = { id: 'pay_antiga', status: 'RECEIVED', dueDate: '2026-06-10' };
  const pendente = { id: 'pay_pendente', status: 'OVERDUE', dueDate: '2026-08-10' };

  assert.equal(calcularFimPeriodoPago(reunirFaturasDeVigencia([pendente], [antiga]), 'mensal', null, agora), null);
});
