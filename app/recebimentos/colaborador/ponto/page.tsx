import type { Metadata } from 'next';
import PontoTela from '../../../ponto/PontoTela';

export { viewport } from '../../../ponto/PontoTela';

export const metadata: Metadata = {
  title: 'Controle de ponto · Operações em Campo',
  manifest: '/recebimentos-manifest.json',
  robots: { index: false, follow: false },
};

export default function PontoColaboradorPage() {
  return <PontoTela />;
}
