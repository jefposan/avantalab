import assert from 'node:assert/strict';
import test from 'node:test';
import { failedPublicationAccounts, publicationAttemptCsv } from '../../app/marketplaces/publication-attempt-report.ts';

test('revisa só recusas confirmadas, sem repetir contas prontas, publicadas ou em confirmação', () => {
  const outcomes = [
    { accountId: 'jeff', status: 'Validado' },
    { accountId: 'aline', status: 'Não publicado' },
    { accountId: 'aline', status: 'Não publicado' },
    { accountId: 'cidy', status: 'Aguardando confirmação' },
    { accountId: 'adriano', status: 'Publicado' },
  ];
  assert.deepEqual(failedPublicationAccounts(outcomes), ['aline']);
});

test('CSV preserva o retorno e as medidas preparadas e protege contra fórmulas', () => {
  const csv = publicationAttemptCsv({
    product: 'Kian "AQ-100"', ean: '7899710028120', date: '2026-12-07T23:00:00.000Z',
    outcomes: [{ accountId: 'aline', account: 'ALINE', status: 'Não publicado',
      fields: { packageDimensions: 'Confira a embalagem' },
      details: '=HTTP 400\nEmbalagem',
      packageDimensions: { height: 23, width: 20, length: 14, weightKg: 1 },
    }],
  });
  assert.match(csv, /^\uFEFF/);
  assert.match(csv, /"Kian ""AQ-100""";"7899710028120"/);
  assert.match(csv, /"23";"20";"14";"1000";"Confira a embalagem";"'=HTTP 400 Embalagem"/);
});
