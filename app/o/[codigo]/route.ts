import { offerPermalink } from '../../modules/ofertas/catalog.ts';
import { decodeOfferId } from '../../ofertas/saldao-aline/link-curto.ts';

export async function GET(_request: Request, context: { params: Promise<{ codigo: string }> }) {
  const id = decodeOfferId((await context.params).codigo);
  return id
    ? Response.redirect(offerPermalink(id), 307)
    : new Response('Link da oferta inválido.', { status: 404 });
}
