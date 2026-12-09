'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { marketplaceClientRequest } from './Anunciados';
import styles from './marketplaces.module.css';

type Levels = Record<string, string | null>;
const ReputationContext = createContext<Levels>({});
const levelNames: Record<string, string> = {
  '1_red': 'Vermelho',
  '2_orange': 'Laranja',
  '3_yellow': 'Amarelo',
  '4_light_green': 'Verde-claro',
  '5_green': 'Verde-escuro',
};
const refreshInterval = 24 * 60 * 60 * 1000;

export function SellerReputationProvider({ companyId, accountSignature, enabled, refresh, children }: {
  companyId: string; accountSignature: string; enabled: boolean; refresh: number; children: ReactNode;
}) {
  const [levels, setLevels] = useState<Levels>({});
  const latest = useRef<{ signature: string; refresh: number; checkedAt: number } | null>(null);

  useEffect(() => {
    if (!enabled || !accountSignature) return;
    const previous = latest.current;
    if (previous?.signature === accountSignature && previous.refresh === refresh && Date.now() - previous.checkedAt < refreshInterval) return;
    const controller = new AbortController();
    void marketplaceClientRequest(`conexoes/reputacao?empresaId=${encodeURIComponent(companyId)}`, undefined,
      AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]))
      .then(({ levels: received }: { levels: Levels }) => {
        if (controller.signal.aborted) return;
        setLevels(current => ({ ...current, ...received }));
        if (accountSignature.split('|').every(id => Object.hasOwn(received, id))) {
          latest.current = { signature: accountSignature, refresh, checkedAt: Date.now() };
        }
      })
      .catch(() => { /* Preserva a última reputação conhecida se a consulta falhar. */ });
    return () => controller.abort();
  }, [accountSignature, companyId, enabled, refresh]);

  return <ReputationContext.Provider value={levels}>{children}</ReputationContext.Provider>;
}

export function SellerReputationDot({ accountId }: { accountId: string }) {
  const levels = useContext(ReputationContext);
  const level = levels[accountId];
  const label = level === null ? 'Sem reputação' : level ? levelNames[level] : undefined;
  const description = label ? `Reputação no Mercado Livre: ${label}` : 'Reputação no Mercado Livre indisponível';
  return <span className={styles.sellerReputationDot} data-level={label && level ? level : undefined}
    role="img" aria-label={description} title={description} />;
}
