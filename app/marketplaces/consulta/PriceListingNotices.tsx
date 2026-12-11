'use client';

import { useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import { ListingInactivityCards, useListingInactivity } from '../ListingInactivityNotices';
import styles from '../marketplaces.module.css';

export default function PriceListingNotices({ companyId, dark, request }: {
  companyId: string; dark: boolean;
  request: (path: string, options?: RequestInit) => Promise<Record<string, unknown>>;
}) {
  const [open, setOpen] = useState(false);
  const state = useListingInactivity(companyId, '/api/modulos/marketplaces/precos/avisos-inatividade', request);
  const count = state.notices.length;

  return <>
    <BotaoAcaoCompacto aria-haspopup="dialog" aria-expanded={open} onClick={() => { state.refresh(); setOpen(true); }}>
      Avisos{count > 0 && ` (${count})`}
    </BotaoAcaoCompacto>
    <CardExpandidoModal aberto={open} variante="avisos" rotulo="Avisos de anúncios" darkMode={dark} onFechar={() => setOpen(false)}>
      <section className={`${styles.userModal} ${styles.inventoryDialog}`}>
        <header className={styles.userModalHeader}>
          <h2>Avisos</h2>
          <BotaoAcaoCompacto onClick={() => setOpen(false)}>Fechar</BotaoAcaoCompacto>
        </header>
        <div className={styles.inventoryStatus}>
          {!count && !state.error && <p>Nenhum aviso de anúncio sem vendas.</p>}
          <ListingInactivityCards state={state} onOpen={notice => {
            const url = new URL('/marketplaces', 'https://avantalab.com.br');
            url.search = new URLSearchParams({
              empresaId: companyId, avisoAnuncio: notice.listing_code, avisoConta: notice.connection_id, avisoMarketplace: notice.provider,
            }).toString();
            window.open(url, '_blank', 'noopener,noreferrer');
          }} />
        </div>
      </section>
    </CardExpandidoModal>
  </>;
}
