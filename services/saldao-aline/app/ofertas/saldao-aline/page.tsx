import type { Viewport } from 'next';
import { lerVendedorPublico } from '@/app/ofertas/saldao-aline/vendedorPublico';
import Catalog from '@/app/ofertas/saldao-aline/Catalog';
import '@/app/ofertas/saldao-aline/viewport-shell.css';
import { metadadosDoSaldao } from '@/app/modules/ofertas/metadados-saldao';
import { responderSaldao } from '../../../handler.mjs';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff', colorScheme: 'light' };

export default function Page() {
  return <Catalog vendedor={lerVendedorPublico()} />;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ oferta?: string | string[] }> }) {
  return metadadosDoSaldao((await searchParams).oferta, async () => {
    const resposta = await responderSaldao(new Request('https://avantalab.com.br/api/ofertas/saldao-aline'));
    if (!resposta.ok) throw new Error('Catálogo indisponível');
    return resposta.json();
  });
}
