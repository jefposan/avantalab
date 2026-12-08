import type { Viewport } from 'next';
import { lerVendedorPublico } from '@/app/ofertas/saldao-aline/vendedorPublico';
import Catalog from './Catalog';
import './viewport-shell.css';
import { readPublicOffers } from '@/app/modules/ofertas/server';
import { metadadosDoSaldao } from '@/app/modules/ofertas/metadados-saldao';

export default function Page() {
  return <Catalog vendedor={lerVendedorPublico()} />;
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff', colorScheme: 'light' };

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ oferta?: string | string[] }> }) {
  return metadadosDoSaldao((await searchParams).oferta, readPublicOffers);
}
