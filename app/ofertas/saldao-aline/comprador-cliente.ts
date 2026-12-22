'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cliente: SupabaseClient | undefined;
const base = '/api/ofertas/saldao-aline/pix';

export function authComprador() {
  return cliente ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { flowType: 'pkce', storageKey: 'avanta-saldao-comprador', detectSessionInUrl: false },
    global: { fetch: (url, init) => fetch(url, { ...init, signal: init?.signal
      ? AbortSignal.any([init.signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000) }) },
  });
}

export async function apiComprador<T>(path: '/conta' | '/minhas-compras', token: string, init: RequestInit = {}, query = '') {
  const headers = new Headers(init.headers);
  headers.set('Authorization', 'Bearer ' + token);
  const params = new URLSearchParams(query);
  params.set('area', path.slice(1));
  const response = await fetch(base + '?' + params, {
    ...init, headers, cache: 'no-store',
    signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
  });
  const dados = await response.json().catch(() => null);
  if (!response.ok || !dados) throw new Error(dados?.mensagem ?? 'Não foi possível continuar agora. Tente novamente.');
  return dados as T;
}
