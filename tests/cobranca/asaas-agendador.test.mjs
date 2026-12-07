import assert from 'node:assert/strict';
import { test } from 'node:test';
import { executarAgendadorPix } from '../../app/modules/ofertas/agendador-pix.mjs';

test('o agendador não sobrepõe consultas e retoma depois de falha temporária', async () => {
  const controle = new AbortController();
  let ativos = 0;
  let simultaneas = 0;
  let chamadas = 0;
  let falhas = 0;
  await executarAgendadorPix({
    intervaloMs: 1000,
    sinal: controle.signal,
    async consultar() {
      chamadas++;
      ativos++;
      simultaneas = Math.max(ativos, simultaneas);
      try {
        await new Promise(resolve => setTimeout(resolve, chamadas === 1 ? 1100 : 10));
        if (chamadas === 1) throw new Error('indisponibilidade');
        if (chamadas === 3) controle.abort();
      } finally {
        ativos--;
      }
    },
    aoFalhar() { falhas++; },
  });
  assert.equal(chamadas, 3);
  assert.equal(falhas, 1);
  assert.equal(simultaneas, 1);
  assert.equal(ativos, 0);
});
