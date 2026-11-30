import { supabase } from './supabase';

export const COR_PRIMARIA_PADRAO = '#003e73';

export type AparenciaPerfil = { temaEscuro: boolean; corPrimaria: string };
const evento = 'avantalab-aparencia-perfil-v1';
const chave = (empresaId: string) => `${evento}:${empresaId}`;

export function publicarAparenciaPerfil(empresaId: string, aparencia: Partial<AparenciaPerfil>) {
  window.dispatchEvent(new CustomEvent(chave(empresaId), { detail: aparencia }));
  try {
    localStorage.setItem(chave(empresaId), JSON.stringify({ aparencia, instante: Date.now() }));
  } catch { /* O banco continua sendo a fonte para as próximas aberturas. */ }
}

export function observarAparenciaPerfil(empresaId: string, onChange: (aparencia: Partial<AparenciaPerfil>) => void) {
  const local = (event: Event) => onChange((event as CustomEvent<Partial<AparenciaPerfil>>).detail);
  const remoto = (event: StorageEvent) => {
    if (event.key === chave(empresaId) && event.newValue) {
      try { onChange(JSON.parse(event.newValue).aparencia); } catch { /* Ignora notificações inválidas. */ }
    }
  };
  window.addEventListener(chave(empresaId), local);
  window.addEventListener('storage', remoto);
  return () => {
    window.removeEventListener(chave(empresaId), local);
    window.removeEventListener('storage', remoto);
  };
}

export async function consultarAparenciaPerfil(empresaId: string, alteracao?: Partial<AparenciaPerfil>, signal?: AbortSignal): Promise<AparenciaPerfil> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Entre novamente para acessar a aparência.');
  const response = await fetch(`/api/perfil-aparencia?empresaId=${encodeURIComponent(empresaId)}`, {
    method: alteracao ? 'PATCH' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: alteracao ? JSON.stringify(alteracao) : undefined,
    cache: 'no-store',
    signal,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.mensagem || 'Não foi possível atualizar a aparência.');
  if (alteracao) publicarAparenciaPerfil(empresaId, body);
  return body;
}
