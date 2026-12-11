'use client';

import { useCallback, useEffect, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { providerName } from '@/app/modules/marketplaces/live-feed';
import styles from './marketplaces.module.css';

export type ListingInactivityNotice = {
  id: string; title: string; provider: string; connection_id: string;
  listing_code: string; account_name: string; since: string;
};
type Request = (path: string, options?: RequestInit) => Promise<Record<string, unknown>>;

export function useListingInactivity(companyId: string, path: string, request: Request) {
  const [notices, setNotices] = useState<ListingInactivityNotice[]>([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<string>();
  const [lastRead, setLastRead] = useState(0);

  const refresh = useCallback(() => setLastRead(value => value + 1), []);
  useEffect(() => {
    if (!companyId) return;
    const controller = new AbortController();
    void request(`${path}?empresaId=${encodeURIComponent(companyId)}`, {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
    }).then(body => {
      if (!controller.signal.aborted) {
        setNotices(Array.isArray(body.notices) ? body.notices : []);
        setError('');
      }
    }).catch(() => {
      if (!controller.signal.aborted) setError('Não foi possível consultar os avisos de anúncios sem vendas.');
    });
    return () => controller.abort();
  }, [companyId, lastRead, path, request]);
  useEffect(() => {
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 60000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [refresh]);

  async function snooze(notice: ListingInactivityNotice) {
    setPending(notice.id);
    try {
      await request(path, { method: 'POST', body: JSON.stringify({ empresaId: companyId, listingId: notice.id }), signal: AbortSignal.timeout(12000) });
      setNotices(current => current.filter(item => item.id !== notice.id));
      setError('');
      refresh();
    } catch {
      setError('Não foi possível adiar este aviso. Tente novamente.');
    } finally { setPending(undefined); }
  }
  return { notices, error, pending, snooze, refresh };
}

export function ListingInactivityCards({ state, onOpen }: {
  state: ReturnType<typeof useListingInactivity>; onOpen: (notice: ListingInactivityNotice) => void;
}) {
  return <>
    {state.error && <p role="alert">{state.error}</p>}
    {state.notices.map(notice => <article key={notice.id} className={styles.inventoryNotice}>
      <strong>{notice.title}</strong>
      <small>{providerName(notice.provider)} · {notice.account_name} · {notice.listing_code}</small>
      <span>Sem venda confirmada há pelo menos 15 dias. Que tal fazer uma promoção?</span>
      <div className={styles.inventoryNoticeActions}>
        <BotaoAcaoCompacto variante="primario" onClick={() => onOpen(notice)}>Conferir anúncio</BotaoAcaoCompacto>
        <BotaoAcaoCompacto disabled={Boolean(state.pending)} aria-label="OK, adiar aviso por 15 dias"
          onClick={() => void state.snooze(notice)}>{state.pending === notice.id ? 'Adiando…' : 'OK'}</BotaoAcaoCompacto>
      </div>
    </article>)}
  </>;
}
