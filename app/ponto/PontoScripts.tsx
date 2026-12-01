'use client';

import Script from 'next/script';
import { useState } from 'react';
import { ROTA_COLABORADOR, ROTA_PONTO_CAMPO } from '../recebimentos/acesso-colaborador';

export default function PontoScripts() {
  const [supabasePronto, setSupabasePronto] = useState(false);
  const [falhou, setFalhou] = useState(false);

  if (falhou) {
    const destino = window.location.pathname === ROTA_PONTO_CAMPO ? ROTA_COLABORADOR : '/ponto';
    return (
      <aside role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-xl bg-white p-4 text-center text-sm text-slate-900 shadow-xl">
        Não foi possível carregar o Controle de ponto.
        <a className="mt-2 block underline" href={destino}>Voltar ao acesso</a>
      </aside>
    );
  }

  // O script do Ponto preenche o próprio DOM. Só inicia depois de o React
  // preparar a tela e de a biblioteca de sessão estar disponível.
  return (
    <>
      <Script src="/mobile-supabase.js" strategy="afterInteractive" onReady={() => setSupabasePronto(true)} onError={() => setFalhou(true)} />
      {supabasePronto && <Script src="/ponto-app.js?v=35" strategy="afterInteractive" onError={() => setFalhou(true)} />}
    </>
  );
}
