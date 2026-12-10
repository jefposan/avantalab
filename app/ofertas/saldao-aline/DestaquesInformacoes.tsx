'use client';

import { useEffect, useState } from 'react';
import { encontrarNovoDestaque, ofertaEmDestaque } from '@/app/modules/ofertas/destaques';
import type { Offer } from '@/app/modules/ofertas/catalog';
import DestaqueDialog from './DestaqueDialog';

export default function DestaquesInformacoes() {
  const [activeId, setActiveId] = useState<string>();
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const vistos = new Set<string>();
    let loaded = false;
    let loading = false;
    async function read() {
      if (loading || document.visibilityState !== 'visible') return;
      loading = true;
      try {
        const response = await fetch('/api/ofertas/saldao-aline', {
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (!response.ok || controller.signal.aborted) return;
        const data = await response.json() as { offers?: Offer[] };
        if (!Array.isArray(data.offers) || controller.signal.aborted) return;
        const featured = data.offers.filter(ofertaEmDestaque)
          .sort((a,b) => Date.parse(b.featuredAt!) - Date.parse(a.featuredAt!));
        const next = encontrarNovoDestaque(featured, vistos);
        setOffers(featured);
        if (loaded) setActiveId(current => next?.id ?? (featured.some(offer => offer.id === current) ? current : undefined));
        loaded = true;
      } catch {
        // A página de informações deve continuar disponível durante falhas do catálogo.
      } finally { loading = false; }
    }
    void read();
    const timer = window.setInterval(read, 5000);
    document.addEventListener('visibilitychange', read);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', read);
    };
  }, []);

  return activeId ? <DestaqueDialog offers={offers} activeId={activeId} onSelect={setActiveId} onClose={()=>setActiveId(undefined)} /> : null;
}
