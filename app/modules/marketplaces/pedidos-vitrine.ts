export const APP_SALDAO = 'APP Saldão';

export type PedidoVitrine = { codigo: string; metodo: 'PIX' | 'CREDIT_CARD' };

export function codigoPedidoVitrine(texto: string) {
  if (texto.length > 500) return null;
  const codigos = texto.match(/\b[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\b/gi);
  return codigos?.length === 1 ? codigos[0].toLowerCase() : null;
}

export function rotuloPedidoVitrine(pedido: PedidoVitrine) {
  return `${APP_SALDAO} · ${pedido.metodo === 'PIX' ? 'Pix' : 'Cartão'}`;
}
