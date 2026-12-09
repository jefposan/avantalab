import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { POST_ART, SALDAO_ALINE_POST_COLOR } from '@/app/modules/marketplaces/post-art';
import { offerMoney, offerSharePrice, publicImage } from '@/app/modules/ofertas/catalog';
import { readPublicOffers } from '@/app/modules/ofertas/server';

export const runtime = 'nodejs';

const maxPhotoBytes = 5 * 1024 * 1024;

async function readPhoto(value: string, signal: AbortSignal) {
  const url = publicImage(value);
  if (!url || new URL(url).port) throw new Error('Origem da foto inválida.');
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]),
  });
  if (!response.ok || !response.body || Number(response.headers.get('content-length')) > maxPhotoBytes ||
    !/^image\/(jpeg|png|webp)(?:;|$)/i.test(response.headers.get('content-type') || '')) {
    await response.body?.cancel();
    throw new Error('Foto da oferta indisponível.');
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for (;;) {
    const { done, value: chunk } = await reader.read();
    if (done) break;
    bytes += chunk.byteLength;
    if (bytes > maxPhotoBytes) {
      await reader.cancel();
      throw new Error('Foto da oferta acima do limite.');
    }
    chunks.push(chunk);
  }

  const { width, height, header, footer, border } = POST_ART;
  const image = await sharp(Buffer.concat(chunks), { limitInputPixels: 24_000_000 })
    .rotate()
    .resize(width - 4 * border, height - header - footer - 4 * border, { fit: 'contain', background: '#fff' })
    .flatten({ background: '#fff' })
    .png()
    .toBuffer();
  return `data:image/png;base64,${image.toString('base64')}`;
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('oferta');
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const fallback = () => Response.redirect(new URL('/ofertas/ofertas-saldao-aline-compartilhar-v1.jpg', request.url), 302);

  try {
    const { offers } = await readPublicOffers();
    const offer = offers.find(item => item.id === id);
    if (!offer?.image) return fallback();
    const price = offerSharePrice(offer);
    if (price === null) return fallback();
    const photo = await readPhoto(offer.image, request.signal);
    const { width, height, border, header, footer, brandSize, priceSize, previousSize } = POST_ART;
    const photoHeight = height - header - footer;
    const previous = offer.referenceCents && offer.referenceCents > price ? offerMoney(offer.referenceCents) : null;
    return new ImageResponse(
      <div style={{ display: 'flex', flexDirection: 'column', width, height, alignItems: 'center', background: SALDAO_ALINE_POST_COLOR, color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: header, fontSize: brandSize, fontWeight: 700 }}>Saldão Aline</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: width - 2 * border, height: photoHeight, background: '#fff' }}>
          {/* A foto já foi carregada e normalizada antes da renderização. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={photo} width={width - 4 * border} height={photoHeight - 4 * border} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: previous ? 'space-between' : 'flex-end', width: width - 96, height: footer }}>
          {previous && <span style={{ fontSize: previous.length > 13 ? 38 : previousSize, textDecoration: 'line-through' }}>{previous}</span>}
          <span style={{ fontSize: offerMoney(price).length > 13 ? 76 : priceSize, fontWeight: 800 }}>{offerMoney(price)}</span>
        </div>
      </div>,
      { width, height, headers: { 'Cache-Control': 'public, max-age=60, s-maxage=120' } },
    );
  } catch {
    return fallback();
  }
}
