import { setTimeout as aguardar } from 'node:timers/promises';

/** A próxima consulta só inicia depois que a anterior termina e o intervalo passa. */
export async function executarAgendadorPix({ intervaloMs, sinal, consultar, aoFalhar }) {
  if (!Number.isSafeInteger(intervaloMs) || intervaloMs < 1000) throw new Error('Intervalo Pix inválido.');
  while (!sinal.aborted) {
    try {
      await consultar(sinal);
    } catch (erro) {
      if (!sinal.aborted) aoFalhar(erro);
    }
    if (sinal.aborted) break;
    try {
      await aguardar(intervaloMs, undefined, { signal: sinal });
    } catch (erro) {
      if (!sinal.aborted) throw erro;
    }
  }
}
