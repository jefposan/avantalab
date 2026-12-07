export const ofertaPixLocalId = 'oferta-pix-local';

export function simulacaoPixLocalAtiva(url: string) {
  const host = new URL(url).hostname;
  return process.env.NODE_ENV === 'development' && process.env.AVANTA_PIX_TESTE_LOCAL === '1' &&
    (host === 'localhost' || host === '127.0.0.1');
}
