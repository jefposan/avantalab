import test from 'node:test';
import assert from 'node:assert/strict';
import { encontrarNovoDestaque, ofertaEmDestaque } from '../../app/modules/ofertas/destaques.ts';

test('uma nova publicação aparece uma vez, inclusive se o mesmo produto for reativado', () => {
  const vistos = new Set();
  const antigo = { id: 'a', featuredAt: '2026-12-10T18:00:00Z' };
  const novo = { id: 'b', featuredAt: '2026-12-10T18:01:00Z' };
  const reativado = { ...antigo, featuredAt: '2026-12-10T18:02:00Z' };
  assert.equal(encontrarNovoDestaque([antigo], vistos), antigo);
  assert.equal(encontrarNovoDestaque([antigo], vistos), undefined);
  assert.equal(encontrarNovoDestaque([novo, antigo], vistos), novo);
  assert.equal(encontrarNovoDestaque([novo, antigo], vistos), undefined);
  assert.equal(encontrarNovoDestaque([reativado, novo], vistos), reativado);
});

test('retira de Promo o item desmarcado ou com saldo zero', () => {
  const oferta = { featuredAt: '2026-12-10T18:00:00Z', clearance: { quantity: 1, priceCents: 7000 } };
  assert.ok(ofertaEmDestaque(oferta));
  assert.equal(ofertaEmDestaque({ ...oferta, featuredAt: undefined }), false);
  assert.equal(ofertaEmDestaque({ ...oferta, clearance: { ...oferta.clearance, quantity: 0 } }), false);
  assert.equal(ofertaEmDestaque({ ...oferta, clearance: null }), false);
});
