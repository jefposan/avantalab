'use client';

import { useEffect, useState } from 'react';
import ChaveAtivacao from '@/app/components/ChaveAtivacao';
import styles from './marketplaces-mobile.module.css';

type Props = { companyId: string; request: (path: string, options?: RequestInit) => Promise<unknown> };
const endpoint = '/api/modulos/marketplaces/precos/avisos-venda';
const vapidKey = 'BL_wlTejki6TPH1TJSHw8q6VeeSoaoH5Ciiirjs0nSg0M4riD5jl-RnkUVArlGMuI5h-eshP98kQKFPsjjM7f4c';
const preferencePrefix = 'avanta-precos:avisos-venda:';

export default function PriceSaleNotifications({ companyId, request }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const preferenceKey = preferencePrefix + companyId;

  useEffect(() => {
    setSupported('Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator);
    try { setEnabled(localStorage.getItem(preferenceKey) === 'on'); } catch {}
    setReady(true);
  }, [preferenceKey]);

  async function toggle(enable: boolean) {
    setBusy(true);
    setNotice('');
    try {
      if (enable && await Notification.requestPermission() !== 'granted') {
        setNotice('Libere as notificações deste aplicativo nos ajustes do celular.');
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration('/marketplaces/consulta');
      if (!registration?.active) throw new Error('O aplicativo está iniciando. Tente novamente em instantes.');
      let subscription = await registration.pushManager.getSubscription();
      if (enable && !subscription) {
        const key = atob(vapidKey.replace(/-/g, '+').replace(/_/g, '/') + '=');
        subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(key, value => value.charCodeAt(0)) });
      }
      if (subscription) {
        const values = subscription.toJSON();
        await request(endpoint, {
          method: enable ? 'POST' : 'DELETE',
          body: JSON.stringify({ empresaId: companyId, endpoint: subscription.endpoint, ...values.keys }),
        });
        if (!enable) await subscription.unsubscribe();
      }
      if (enable) {
        for (const name of Object.keys(localStorage)) if (name.startsWith(preferencePrefix) && name !== preferenceKey && localStorage.getItem(name) === 'on') localStorage.removeItem(name);
      }
      localStorage.setItem(preferenceKey, enable ? 'on' : 'off');
      setEnabled(enable);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível atualizar os avisos.');
    } finally { setBusy(false); }
  }

  return <section className={styles.salePushToggle} aria-labelledby="sale-push-label">
    <div className={styles.salePushControl}>
      <strong id="sale-push-label">Avisos de venda</strong>
      <ChaveAtivacao somenteChave aria-labelledby="sale-push-label" checked={enabled} disabled={!ready || !supported || busy}
        onChange={value => void toggle(value)} />
    </div>
    {ready && !supported && <p>No iPhone, abra o AvantaPreços pelo ícone da Tela de Início para ativar os avisos.</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
