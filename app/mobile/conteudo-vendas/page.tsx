import type { Viewport } from 'next';
import VendasMobileConteudoClient from './VendasMobileConteudoClient';

export const viewport: Viewport = { viewportFit: 'cover' };

export default async function ConteudoVendasMobilePage({ searchParams }: { searchParams: Promise<{ empresaId?: string }> }) {
  const parametros = await searchParams;
  return <VendasMobileConteudoClient empresaId={String(parametros.empresaId || '')} />;
}
