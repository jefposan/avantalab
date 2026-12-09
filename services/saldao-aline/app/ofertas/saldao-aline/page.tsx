import type { Viewport } from 'next';
import { lerVendedorPublico } from '@/app/ofertas/saldao-aline/vendedorPublico';
import Catalog from '@/app/ofertas/saldao-aline/Catalog';
import '@/app/ofertas/saldao-aline/viewport-shell.css';
import { metadadosDoSaldao } from '@/app/modules/ofertas/metadados-saldao';
import { readPublicOffers } from '@/app/modules/ofertas/server';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff', colorScheme: 'light' };

export default function Page() {
  return <Catalog vendedor={lerVendedorPublico()} />;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ oferta?: string | string[] }> }) {
  return metadadosDoSaldao((await searchParams).oferta, readPublicOffers);
}
