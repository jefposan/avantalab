import test from 'node:test';
import assert from 'node:assert/strict';
import { estimatePublicationProfit, publicationMarginStatus } from '../../app/modules/marketplaces/publication-shipping.ts';

test('estima resultado por unidade em centavos com o frete de cada conta', () => {
  const aline = estimatePublicationProfit(189, 11000, 34.02, 52.70);
  const jeff = estimatePublicationProfit(189, 11000, 34.02, 29.25);
  assert.equal(aline.netAfterFeesCents, 10228);
  assert.equal(aline.profitCents, -772);
  assert.equal(jeff.profitCents, 1573);
});

test('mantém zero explicitamente informado e não inventa valores ausentes', () => {
  assert.equal(estimatePublicationProfit(189, 0, 0, 0).profitCents, 18900);
  assert.equal(estimatePublicationProfit(189, null, 34.02, 52.70).profitCents, null);
  assert.equal(estimatePublicationProfit(189, 11000, null, 52.70).profitCents, null);
  assert.equal(estimatePublicationProfit(189, 11000, 34.02, null).profitCents, null);
});

test('avisa prejuízo e margem de até 5%, preservando a ausência de estimativa', () => {
  assert.equal(publicationMarginStatus(200, -1), 'loss');
  assert.equal(publicationMarginStatus(200, 0), 'low');
  assert.equal(publicationMarginStatus(200, 1000), 'low');
  assert.equal(publicationMarginStatus(200, 1001), 'positive');
  assert.equal(publicationMarginStatus(200, null), 'unknown');
});
