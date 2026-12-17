import {offerPermalink,offerShareCaption,type Offer} from '../../modules/ofertas/catalog.ts';
import {encodeOfferId} from './link-curto.ts';

export function legendaCompartilhamento(offer: Offer) {
  const code = encodeOfferId(offer.id);
  const url = code ? `https://avantalab.com.br/o/${code}` : offerPermalink(offer.id);
  const direct = `*Link da oferta em até 3 vezes sem juros:*\nPix ou cartão\n${url}`;
  const caption = offerShareCaption(offer);
  if (offer.clearance) return caption.replace(`*Link da oferta:*\n${offerPermalink(offer.id)}`, direct);
  const links = offer.online?.links ?? [];
  const text = links.length === 1 ? caption.replace('*Link de compra:*', `*Comprar no ${links[0].marketplace}:*`) : caption;
  return text.replace('\n\n*Atendimento pelo WhatsApp:*', `\n\n${direct}\n\n*Atendimento pelo WhatsApp:*`);
}
