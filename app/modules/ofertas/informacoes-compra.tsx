import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OFFERS_CONTACTS } from '@/app/modules/ofertas/catalog';
import styles from '@/app/ofertas/saldao-aline/catalog.module.css';
import DestaquesInformacoes from '@/app/ofertas/saldao-aline/DestaquesInformacoes';
import { documentos } from '@/app/ofertas/saldao-aline/documentosCompra';
import { lerVendedorPublico } from '@/app/ofertas/saldao-aline/vendedorPublico';

type Props = { params: Promise<{ documento: string }> };

export async function generateMetadata({ params }: Props) {
  const documento = consultarDocumento((await params).documento);
  return { title: `${documento.titulo} | Saldão Aline` };
}

function consultarDocumento(chave: string) {
  if (!Object.hasOwn(documentos, chave)) notFound();
  return documentos[chave as keyof typeof documentos];
}

export default async function PaginaCompra({ params }: Props) {
  const documento = consultarDocumento((await params).documento);
  const vendedor = lerVendedorPublico();

  return <main className={styles.page}>
    <article className={`${styles.container} ${styles.paginaLegal}`}>
      <Link href="/ofertas/saldao-aline">‹ Voltar à vitrine do Saldão Aline</Link>
      <h1>{documento.titulo}</h1>
      {vendedor
        ? <address><strong>{vendedor.nome}</strong><br/>{vendedor.documento}<br/>{vendedor.endereco}<br/><a href={`mailto:${vendedor.email}`}>{vendedor.email}</a></address>
        : <p><strong>Prévia para revisão dos dados do vendedor.</strong></p>}
      {documento.textos.map(texto => <p key={texto}>{texto}</p>)}
      <a href={OFFERS_CONTACTS[0].url} target="_blank" rel="noopener noreferrer">Solicitar atendimento pelo WhatsApp ↗</a>
    </article>
    <DestaquesInformacoes />
  </main>;
}
