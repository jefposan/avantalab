import type { Metadata } from 'next';
import CrmClient from './CrmClient';

export const metadata: Metadata = {
  title: 'CRM de Vendas — AvantaLab',
  robots: { index: false, follow: false },
};

export default async function CrmPage({ searchParams }: {
  searchParams: Promise<{ empresaId?: string; demo?: string }>;
}) {
  const params = await searchParams;
  const empresaId = typeof params.empresaId === 'string' ? params.empresaId : '';
  const demo = process.env.NODE_ENV === 'development' && params.demo === '1';
  return <CrmClient key={empresaId + String(demo)} empresaId={empresaId} demo={demo} />;
}
