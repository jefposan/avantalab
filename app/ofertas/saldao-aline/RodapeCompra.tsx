'use client';

import { useState } from 'react';
import Link from 'next/link';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import { OFFERS_CONTACTS } from '@/app/modules/ofertas/catalog';
import type { VendedorPublico } from './vendedorPublico';
import styles from './catalog.module.css';

export default function RodapeCompra({ vendedor }: { vendedor: VendedorPublico | null }) {
  const [aberto, setAberto] = useState(false);

  return <>
    {vendedor && <address className={styles.identificacaoRodape}>
      <strong>{vendedor.nome}</strong>
      <span>{vendedor.documento}</span>
      <span>{vendedor.endereco}</span>
    </address>}
    <div className={styles.linksLegais}>
      <BotaoAcaoCompacto aria-haspopup="dialog" onClick={() => setAberto(true)}>Nossos termos</BotaoAcaoCompacto>
    </div>
    {aberto && <CardExpandidoModal aberto rotulo="Nossos termos" variante="compacto" onFechar={() => setAberto(false)}>
      <section className={`${styles.dialog} ${styles.menuTermos}`}>
        <header><h2>Nossos termos</h2></header>
        <nav aria-label="Documentos da loja">
          <Link href="/ofertas/saldao-aline/informacoes/termos">Termos de uso e compra</Link>
          <Link href="/ofertas/saldao-aline/informacoes/devolucoes">Trocas, devoluções e cancelamento</Link>
          <Link href="/ofertas/saldao-aline/informacoes/privacidade">Política de privacidade</Link>
          <a href={OFFERS_CONTACTS[0].url} target="_blank" rel="noopener noreferrer">Atendimento ↗</a>
        </nav>
        <footer><BotaoAcaoCompacto onClick={() => setAberto(false)}>Fechar</BotaoAcaoCompacto></footer>
      </section>
    </CardExpandidoModal>}
  </>;
}
