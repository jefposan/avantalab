import { OFFERS_CONTACTS } from '../../modules/ofertas/catalog.ts';

const contatoAdministrativo = OFFERS_CONTACTS[1];

export function whatsappAgendamentoPedido(pedido: string) {
  const url = new URL(contatoAdministrativo.url);
  const mensagem = [
    'Olá! Acabei de concluir a compra no Saldão Aline.',
    `Código do pedido: ${pedido}`,
    'Gostaria de combinar a entrega ou a retirada. Podem me ajudar?',
  ].join('\n\n');
  url.searchParams.set('text', mensagem);
  return url.href;
}
