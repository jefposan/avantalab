'use client';

import { type CSSProperties, FormEvent, useCallback, useEffect, useId, useRef, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { consultarAparenciaPerfil, type AparenciaPerfil } from '@/app/lib/aparencia-perfil';
import { corTextoSobreFundo } from '@/app/lib/cores-avanta';
import PriceCalculationSettings, { type SettingsSaveStatus } from './PriceCalculationSettings';
import type { PriceSettings } from '@/app/modules/marketplaces/price-settings';
import type { PriceSettingsRequest } from './usePriceSettings';
import styles from './marketplaces.module.css';
import RecebimentoPixSettings from './RecebimentoPixSettings';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';

type PriceUser = { id: string; user_id: string; nome: string; login: string; ativo: boolean; can_edit_stock?: boolean; can_edit_prices?: boolean; can_register_sales?: boolean; created_at: string; updated_at: string };
type Draft = { nome: string; login: string; senha: string; can_edit_stock: boolean; can_edit_prices: boolean; can_register_sales: boolean };
const emptyDraft: Draft = { nome: '', login: '', senha: '', can_edit_stock: false, can_edit_prices: false, can_register_sales: false };

export default function PriceUsersPanel({ companyId, onClose, settings, settingsError, onSettingsSaved, onReloadSettings, dark = false, canManageAppearance = false, brand = '#003E73', request, onSaveAppearance }: { companyId: string; onClose: () => void; settings: PriceSettings | null; settingsError: string; onSettingsSaved: (settings: PriceSettings) => void; onReloadSettings: () => void; dark?: boolean; canManageAppearance?: boolean; onSaveAppearance?: (patch: Partial<AparenciaPerfil>) => Promise<void>; brand?: string; request?: PriceSettingsRequest }) {
  const settingsFormId = useId();
  const userFormId = useId();
  const [canSaveSettings, setCanSaveSettings] = useState(false);
  const saveAppearance = canManageAppearance
    ? onSaveAppearance ?? (async (patch: Partial<AparenciaPerfil>) => { await consultarAparenciaPerfil(companyId, patch); })
    : undefined;
  const [settingsStatus, setSettingsStatus] = useState<SettingsSaveStatus>('idle');
  const [users, setUsers] = useState<PriceUser[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editing, setEditing] = useState<PriceUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState('');
  const userEditDirty = Boolean(editing && (draft.nome !== editing.nome || draft.login !== editing.login || draft.senha || draft.can_edit_stock !== (editing.can_edit_stock === true) || draft.can_edit_prices !== (editing.can_edit_prices === true) || draft.can_register_sales !== (editing.can_register_sales === true)));
  const hasUserDraft = editing ? userEditDirty : creating && Boolean(draft.nome || draft.login || draft.senha || draft.can_edit_stock || draft.can_register_sales || draft.can_edit_prices);
  const settingsRequest = useCallback(async (path: string, options?: RequestInit) => {
    if (request) return request(path, options);
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('Sua sessão expirou. Entre novamente.');
    const response = await fetch(path, { ...options, cache: 'no-store', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(body.message || body.mensagem || 'Não foi possível salvar as configurações.'), { status: response.status });
    return body;
  }, [request]);

  const api = useCallback(async (options?: RequestInit) => {
    const path = `/api/modulos/marketplaces/precos/usuarios${options?.method ? '' : `?empresaId=${encodeURIComponent(companyId)}`}`;
    if (request) return request(path, options);
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('Sua sessão expirou. Entre novamente.');
    const response = await fetch(path, {
      ...options,
      cache: 'no-store',
      headers: { ...(options?.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${token}` },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || body.mensagem || 'Não foi possível concluir.');
    return body;
  }, [companyId, request]);

  const selectUser = useCallback((user: PriceUser | null) => {
    setCreating(false);
    setEditing(user);
    setDraft(user ? { nome: user.nome, login: user.login, senha: '', can_edit_stock: user.can_edit_stock === true, can_edit_prices: user.can_edit_prices === true, can_register_sales: user.can_register_sales === true } : emptyDraft);
    setMessage('');
    setConfirmDelete('');
  }, []);

  function startCreate() {
    selectUser(null);
    setCreating(true);
  }

  function cancelEdit() {
    selectUser(users[userPage - 1] ?? null);
  }

  const load = useCallback(async () => {
    setLoading(true); setMessage('');
    try { const body = await api(); const items = Array.isArray(body.users) ? body.users : []; setUsers(items); setUserPage(1); selectUser(items[0] ?? null); return true; }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível carregar os usuários.'); return false; }
    finally { setLoading(false); }
  }, [api, selectUser]);

  useEffect(() => {
    const quadro = window.requestAnimationFrame(() => { void load(); });
    return () => window.cancelAnimationFrame(quadro);
  }, [load]);

  async function save(event?: FormEvent) {
    event?.preventDefault(); if (saving || loading || !hasUserDraft) return; setSaving(true); setMessage('');
    const target = editing;
    const submitted = { ...draft };
    try {
      const result = await api({ method: target ? 'PATCH' : 'POST', body: JSON.stringify({ empresaId: companyId, ...(target ? { id: target.id } : {}), ...submitted }) });
      if (target && result.user?.id !== target.id) throw new Error('Não foi possível confirmar o usuário atualizado. Reabra as configurações para conferir antes de salvar novamente.');
      if (target) {
        setUsers(current => current.map(user => user.id === target.id ? result.user : user));
        selectUser(result.user);
        setMessage('Alterações do usuário salvas.');
      } else { setEditing(null); setDraft(emptyDraft); await load(); }

    } catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível salvar.'); }
    finally { setSaving(false); }
  }

  const lastUserAttempt = useRef('');
  const saveUserRef = useRef(save);
  saveUserRef.current = save;
  const userDraftKey = JSON.stringify({id: editing?.id, ...draft});
  useEffect(() => {
    if (!editing || !userEditDirty || saving || loading || !draft.nome.trim() || !draft.login.trim() || lastUserAttempt.current === userDraftKey) return;
    const timer = window.setTimeout(() => {
      lastUserAttempt.current = userDraftKey;
      void saveUserRef.current();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [editing, userEditDirty, saving, loading, draft.nome, draft.login, userDraftKey]);

  async function remove(user: PriceUser) {
    if (saving) return;
    if (confirmDelete !== user.id) { setConfirmDelete(user.id); setMessage('Excluir remove somente o acesso. Produtos, estoque, consultas e lotes permanecem neste perfil. Clique em Confirmar exclusão.'); return; }
    setSaving(true); setMessage('');
    try { const result = await api({ method: 'DELETE', body: JSON.stringify({ empresaId: companyId, id: user.id }) }); setConfirmDelete(''); if (editing?.id === user.id) cancelEdit(); const loaded = await load(); setMessage(loaded ? result.message || 'Acesso excluído. Os dados permanecem no perfil.' : 'Acesso excluído. Os dados permanecem no perfil; reabra as configurações para atualizar a lista.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível excluir.'); }
    finally { setSaving(false); }
  }

  function changeUserPage(delta: number) {
    if (saving || loading || hasUserDraft) return;
    const page = userPage + delta;
    selectUser(users[page - 1] ?? null);
    setUserPage(page);
  }

  const close = () => { if (!canSaveSettings && !userEditDirty && !saving && settingsStatus !== 'saving') onClose(); };
  return <CardExpandidoModal aberto rotulo="Configurações do AvantaPreços" onFechar={close}><div className={`${styles.settingsModalScope} ${dark ? styles.dark : ''}`} style={{ '--brand': brand, '--av-action-on-brand': corTextoSobreFundo(brand) } as CSSProperties}>
    <section className={styles.userModal}>
      <header className={styles.userModalHeader}><div className={styles.settingsTitle}><h2 id="price-users-title">Configurações do AvantaPreços</h2><span role="status">{settingsStatus === 'saving' ? 'Salvando…' : settingsStatus === 'saved' ? '✓ Salvo' : ''}</span></div><BotaoAcaoCompacto variante="discreto" somenteIcone disabled={saving || settingsStatus === 'saving'} onClick={close} aria-label="Fechar configurações"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></BotaoAcaoCompacto></header>
      {settings ? <PriceCalculationSettings key={companyId} formId={settingsFormId} companyId={companyId} settings={settings} request={settingsRequest} onReload={onReloadSettings} onSaved={onSettingsSaved} onStatus={setSettingsStatus} onCanSave={setCanSaveSettings} appearance={{ temaEscuro: dark, corPrimaria: brand }} saveAppearance={saveAppearance} /> : <div role={settingsError ? 'alert' : 'status'}>{settingsError || 'Carregando configurações…'}{settingsError && <BotaoAcaoCompacto onClick={onReloadSettings}>Tentar novamente</BotaoAcaoCompacto>}</div>}
      {companyId === OFFERS_COMPANY && <RecebimentoPixSettings companyId={companyId} request={settingsRequest} />}
      <section className={styles.priceUsersSector} aria-labelledby="price-users-section-title">
      <div className={styles.priceUsersHeading}><h3 id="price-users-section-title">Usuários Avantavendas <span>{users.length}</span></h3>{users.length > 1 && <nav aria-label="Páginas dos usuários" className={styles.priceUsersPagination}><BotaoAcaoCompacto somenteIcone aria-label="Usuário anterior" disabled={saving || loading || hasUserDraft || userPage <= 1} onClick={() => changeUserPage(-1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></BotaoAcaoCompacto><span role="status">{userPage} de {users.length}</span><BotaoAcaoCompacto somenteIcone aria-label="Próximo usuário" disabled={saving || loading || hasUserDraft || userPage >= users.length} onClick={() => changeUserPage(1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></BotaoAcaoCompacto></nav>}<BotaoAcaoCompacto type="button" onClick={startCreate} disabled={saving || loading || creating || hasUserDraft}>Novo usuário</BotaoAcaoCompacto></div>
      {(editing || creating) && <>
      <p id="price-user-edit-scope" className={styles.help}>{editing ? `Editando somente: ${editing.nome} (${editing.login})` : 'Novo usuário — as opções abaixo pertencem somente ao novo acesso.'}</p>
      <form id={userFormId} key={editing?.id || 'new-user'} className={styles.userForm} onSubmit={save} aria-describedby="price-user-edit-scope" aria-label={editing ? 'Editar usuário da consulta' : 'Criar usuário da consulta'}>
        <label>Nome<input disabled={saving} value={draft.nome} onChange={(event) => setDraft((value) => ({ ...value, nome: event.target.value }))} autoComplete="off" placeholder="Nome do usuário" /></label>
        <label>Login<input disabled={saving} value={draft.login} onChange={(event) => setDraft((value) => ({ ...value, login: event.target.value.toLowerCase() }))} autoCapitalize="none" autoComplete="off" placeholder="Ex.: consultaloja" /></label>
        <label>Senha<input disabled={saving} type="password" value={draft.senha} onChange={(event) => setDraft((value) => ({ ...value, senha: event.target.value }))} autoComplete="new-password" placeholder="****" /></label>
        <label className={styles.stockPermission}><input type="checkbox" disabled={saving} checked={draft.can_edit_stock} onChange={event => { const checked = event.target.checked; setDraft(value => ({ ...value, can_edit_stock: checked })); }} />Editar estoque</label>
        <label className={styles.stockPermission}><input type="checkbox" disabled={saving} checked={draft.can_register_sales} onChange={event => { const checked = event.target.checked; setDraft(value => ({ ...value, can_register_sales: checked })); }} />Registrar vendas</label>
        <label className={styles.stockPermission}><input type="checkbox" disabled={saving} checked={draft.can_edit_prices} onChange={event => { const checked = event.target.checked; setDraft(value => ({ ...value, can_edit_prices: checked })); }} />Editar preços</label>
      </form></>}
      {message && <p className={styles.userMessage} role="status">{message}</p>}
      <div className={styles.userList} aria-label="Usuários cadastrados">
        {loading ? <p>Carregando usuários…</p> : users.length ? users.slice(userPage - 1, userPage).map((user) => <article key={user.id} aria-label={`Usuário ${user.nome}, login ${user.login}`}><div><strong title={user.nome}>{user.nome}</strong><span title={user.login}>Login: {user.login}</span><span>Editar estoque: {user.can_edit_stock === true ? 'Permitido' : 'Não permitido'}</span><span>Registrar vendas: {user.can_register_sales === true ? 'Permitido' : 'Não permitido'}</span><span>Editar preços: {user.can_edit_prices === true ? 'Permitido' : 'Não permitido'}</span></div><div><BotaoAcaoCompacto disabled={saving} onClick={() => selectUser(user)}>Editar</BotaoAcaoCompacto><BotaoAcaoCompacto variante="destrutivo" data-confirming={confirmDelete === user.id || undefined} disabled={saving} onClick={() => void remove(user)}>{confirmDelete === user.id ? 'Confirmar exclusão' : 'Excluir'}</BotaoAcaoCompacto></div></article>) : <p>Nenhum usuário cadastrado.</p>}
      </div>
      </section>
      {creating && <footer className={styles.marketplaceSettingsFooter}>
        <BotaoAcaoCompacto type="button" disabled={saving} onClick={cancelEdit}>Cancelar</BotaoAcaoCompacto>
        <BotaoAcaoCompacto variante="primario" type="submit" form={userFormId} disabled={saving || !hasUserDraft}>{saving ? 'Criando…' : 'Criar usuário'}</BotaoAcaoCompacto>
      </footer>}

    </section>
  </div></CardExpandidoModal>;
}
