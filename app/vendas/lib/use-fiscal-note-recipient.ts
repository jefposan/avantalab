'use client';

import { useEffect, useState } from 'react';
import { sanitizarCnpj } from '@/lib/consultas/validators/cnpj';
import { requestFiscalEditor } from './fiscal-editor-bridge.mjs';
import type { ClientRecord } from './demo-data';

export function useFiscalNoteRecipient(companyId: string, origin: string, document: string) {
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ key: string; client?: ClientRecord; error?: string }>();
  const key = document ? `${companyId}:${origin}:${document}:${retry}` : '';
  useEffect(() => {
    if (!key || !companyId || !origin) return;
    let active = true;
    void requestFiscalEditor({ companyId, origin, action: 'load-recipient', document })
      .then(({ customer }) => {
        if (!active) return;
        if (customer?.id && sanitizarCnpj(customer.document) === document) setResult({ key, client: customer });
        else setResult({ key, error: 'O cadastro do destinatário não foi localizado. Confira o CPF/CNPJ ou selecione outro cliente.' });
      })
      .catch(() => {
        if (active) setResult({ key, error: 'Não foi possível consultar o cadastro do destinatário.' });
      });
    return () => { active = false; };
  }, [key, companyId, origin, document]);
  const current = key && result?.key === key ? result : undefined;
  return {
    client: current?.client,
    error: current?.error || (key && (!companyId || !origin) ? 'Não foi possível consultar o cadastro do destinatário.' : ''),
    loading: Boolean(key && companyId && origin && !current),
    retry: () => setRetry(currentRetry => currentRetry + 1),
  };
}
