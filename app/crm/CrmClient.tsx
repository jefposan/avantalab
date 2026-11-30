'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import AberturaModulo from '@/app/components/AberturaModulo';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import ModuloHeader from '@/app/components/ModuloHeader';
import SeletorModulos from '@/app/components/SeletorModulos';
import RodapeAvanta from '@/app/components/RodapeAvanta';
import { Icon } from '@/app/projetos/components/Icon';
import { supabase } from '@/app/lib/supabase';
import { destinoInicioModulo } from '@/app/lib/retorno-modulos';
import { solicitarRetornoAoModuloHospedeiro } from '@/app/lib/navegacao-modulos';
import { demoRequest } from '@/app/modules/crm/demo';
import { observarAparenciaPerfil, publicarAparenciaPerfil } from '@/app/lib/aparencia-perfil';
import { ESTADOS_BRASIL } from '@/app/lib/cadastro-perfil';
import { newCrmBoard } from '@/app/modules/crm/model';
import styles from './crm.module.css';

type ReturnNotice = { id: string; name: string; date: string; status: number };

type Access = {
  empresa: { nome: string; corPrimaria: string; temaEscuro: boolean; logoUrl?: string };
  podeEditar: boolean;
  podeGerenciarModulo: boolean;
};
const demoAccess: Access = {
  empresa: { nome: 'Perfil de demonstração', corPrimaria: '#007f79', temaEscuro: false },
  podeEditar: true,
  podeGerenciarModulo: true,
};
const errText = (error: unknown) => error instanceof Error ? error.message : 'Não foi possível abrir o CRM.';

async function tokenHeaders() {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.access_token) throw new Error('Entre no AvantaLab para abrir o CRM.');
  return { Authorization: `Bearer ${data.session.access_token}`, 'Content-Type': 'application/json' };
}

export default function CrmClient({ empresaId, demo }: { empresaId: string; demo: boolean }) {
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement>(null);
  const [access, setAccess] = useState<Access | null>(demo ? demoAccess : null);
  const [error, setError] = useState('');
  const [boardColor, setBoardColor] = useState<string | null>(null);
  const [bridgeReady, setBridgeReady] = useState(false);
  const [boardReady, setBoardReady] = useState(false);
  const [returnNotices, setReturnNotices] = useState<ReturnNotice[]>([]);
  const [returnsOpen, setReturnsOpen] = useState(false);
  const badge = returnNotices.length;
  const [busy, setBusy] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    if (demo) return;
    const abort = new AbortController();
    async function load() {
      if (!empresaId) throw new Error('Abra o CRM pelo perfil empresarial no catálogo de módulos.');
      const url = new URLSearchParams({ empresaId, moduloId: 'crm' });
      const response = await fetch(`/api/modulos/acesso?${url}`, {
        headers: await tokenHeaders(), signal: abort.signal, cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensagem || 'O CRM não está disponível para este perfil.');
      if (!abort.signal.aborted) setAccess(data);
    }
    void load().catch(error => { if (!abort.signal.aborted) setError(errText(error)); });
    return () => abort.abort();
  }, [empresaId, demo]);

  const send = useCallback((message: object) => {
    frame.current?.contentWindow?.postMessage({ ...message, crmHost: true }, window.location.origin);
  }, []);

  useEffect(() => {
    if (demo || !empresaId) return;
    return observarAparenciaPerfil(empresaId, aparencia => {
      setAccess(current => current && ({ ...current, empresa: { ...current.empresa, ...aparencia } }));
      send({ type: 'appearance', ...aparencia });
    });
  }, [demo, empresaId, send]);

  useEffect(() => {
    if (!access) return;
    const abort = new AbortController();
    const effectiveAccess = access;
    async function receive(event: MessageEvent) {
      const source = frame.current?.contentWindow;
      if (event.origin !== window.location.origin || !source || event.source !== source || event.data?.crmBoard !== true) return;
      if (event.data.type === 'ready') { setBoardReady(true); return; }
      if (event.data.type === 'status') {
        setReturnNotices(Array.isArray(event.data.returns) ? event.data.returns : []);
        setBusy(event.data.busy === true);
        setBoardColor(/^#[\da-f]{6}$/i.test(event.data.boardColor) ? event.data.boardColor : null);
        setUnsaved(event.data.unsaved === true);
        return;
      }
      const { type, path, method, requestId, payload } = event.data;
      if (type !== 'request' || typeof requestId !== 'string' || typeof path !== 'string'
        || (payload !== undefined && (typeof payload !== 'string' || payload.length > 4_000_000))) return;

      const [, id = '', lifecycle] = /^crms\/([\w-]{1,100})(?:\/(archive|restore))?$/.exec(path) ?? [];
      const action = path === 'bootstrap' && method === 'GET' ? 'bootstrap'
        : path === 'profile' && method === 'PUT' ? 'profile'
        : path === 'trash' && method === 'GET' ? 'trash'
        : lifecycle && method === 'POST' ? lifecycle
        : ((path === 'crms' && method === 'POST') || (id && !lifecycle && ['GET', 'PUT'].includes(method))) ? 'board' : '';
      try {
        if (path === 'excel' && method === 'POST') {
          const { rows, stages } = JSON.parse(payload ?? '{}') ?? {};
          if (!Array.isArray(rows) || rows.length > 10000) throw new Error('Planilha inválida.');
          const { gerarExcelCRM } = await import('@/app/modules/crm/excel');
          const stageNames = Array.isArray(stages) ? stages.filter((stage): stage is string =>
            typeof stage === 'string' && stage.trim().length > 0 && stage.length <= 120).slice(0, 100) : [];
          const data = await gerarExcelCRM(rows, stageNames);
          if (!abort.signal.aborted) source.postMessage({ crmHost: true, requestId, data }, window.location.origin);
          return;
        }
        if (!action) throw new Error('Ação inválida.');
        if (method !== 'GET' && !effectiveAccess.podeEditar) throw new Error('Seu acesso permite somente visualizar.');
        if (action === 'profile' && !effectiveAccess.podeGerenciarModulo) throw new Error('Apenas administradores podem alterar a aparência.');
        if (['trash', 'archive', 'restore'].includes(action) && !effectiveAccess.podeGerenciarModulo) {
          throw new Error('Apenas administradores podem acessar a lixeira.');
        }
        let data;
        if (demo) {
          data = demoRequest(action, method, id, payload);
        } else {
          const qs = new URLSearchParams({ empresaId, action, ...(id ? { id } : {}) });
          const response = await fetch(`/api/modulos/crm?${qs}`, {
            method, headers: await tokenHeaders(), body: payload, signal: abort.signal, cache: 'no-store',
          });
          data = await response.json();
          if (!response.ok) throw new Error(data.error || data.mensagem || 'A operação não foi concluída.');
        }
        if (action === 'bootstrap') data = {
          ...data,
          states: ESTADOS_BRASIL,
          defaultColumns: newCrmBoard('').columns,
          profile: {
            theme: effectiveAccess.empresa.temaEscuro ? 'dark' : 'light',
            corPrimaria: effectiveAccess.empresa.corPrimaria,
            companyName: effectiveAccess.empresa.nome,
          },
          podeEditar: effectiveAccess.podeEditar, podeGerenciar: effectiveAccess.podeGerenciarModulo,
        };
        source.postMessage({ crmHost: true, requestId, data }, window.location.origin);
        if (action === 'profile') {
          const temaEscuro = JSON.parse(payload).theme === 'dark';
          if (demo) setAccess(current => current && ({ ...current, empresa: { ...current.empresa, temaEscuro } }));
          else publicarAparenciaPerfil(empresaId, { temaEscuro });
        }
      } catch (error) {
        if (!abort.signal.aborted) source.postMessage({ crmHost: true, requestId, error: errText(error) }, window.location.origin);
      }
    }
    window.addEventListener('message', receive);
    setBridgeReady(true);
    return () => { abort.abort(); window.removeEventListener('message', receive); };
  }, [access, demo, empresaId]);

  const voltar = () => {
    if (!solicitarRetornoAoModuloHospedeiro()) router.push(destinoInicioModulo(empresaId));
  };

  if (error || !access) return <AberturaModulo modulo="crm" titulo="CRM de Vendas" empresaId={empresaId} pronta={Boolean(error)}><main className={styles.state}>
    <h1>CRM de Vendas</h1><p role={error ? 'alert' : 'status'}>{error || 'Verificando acesso…'}</p>
    {error && <button type="button" onClick={voltar}>Voltar ao início</button>}
  </main></AberturaModulo>;

  return <AberturaModulo modulo="crm" titulo="CRM de Vendas" empresaId={empresaId} pronta={boardReady}><main className={styles.shell}>
    <ModuloHeader empresa={{ ...access.empresa, corPrimaria: boardColor || access.empresa.corPrimaria }} onBack={voltar} moduleTitle="CRM de Vendas" navigation={demo ? undefined :
      <SeletorModulos compact empresaId={empresaId} moduloAtual="crm" corPrimaria={boardColor || access.empresa.corPrimaria}
        darkMode={access.empresa.temaEscuro} ocupado={busy} alteracoesPendentes={unsaved} />}>
      <button type="button" className={styles.action} title="Retornos" aria-label={`Retornos: ${badge} pendentes`}
        aria-haspopup="dialog" aria-expanded={returnsOpen} onClick={() => setReturnsOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>
        {badge > 0 && <small>{Math.min(badge, 99)}{badge > 99 ? '+' : ''}</small>}
      </button>
      {access.podeEditar && <button type="button" className={styles.action} title="Ajustes" aria-label="Abrir ajustes"
        onClick={() => send({ type: 'settings' })}><Icon name="settings" size={18} /></button>}
    </ModuloHeader>
    <CardExpandidoModal aberto={returnsOpen} variante="avisos" darkMode={access.empresa.temaEscuro}
      rotulo="Retornos do CRM" onFechar={() => setReturnsOpen(false)}>
      <section className={styles.notices}>
        <header><h2>Retornos</h2><BotaoAcaoCompacto variante="discreto" somenteIcone aria-label="Fechar retornos"
          onClick={() => setReturnsOpen(false)}><Icon name="close" /></BotaoAcaoCompacto></header>
        {returnNotices.length === 0 ? <p>Nenhum retorno pendente neste CRM.</p> :
          <ul>{returnNotices.map(client => <li key={client.id}>
            <div><strong>{client.name}</strong><small>{client.status === 1 ? 'Retornar hoje' : 'Retorno atrasado'} · {client.date.split('-').reverse().join('/')}</small></div>
            <BotaoAcaoCompacto variante="secundario" aria-label={`Ir para cliente ${client.name}`} onClick={() => {
              setReturnsOpen(false);
              send({ type: 'locate-client', id: client.id });
            }}>Ir para cliente <span aria-hidden="true">→</span></BotaoAcaoCompacto>
          </li>)}</ul>}
      </section>
    </CardExpandidoModal>
    {demo && <p className={styles.preview}>Prévia local com dados fictícios</p>}
    {bridgeReady ? <iframe ref={frame} className={styles.board} src="/crm-board/index.html" title="Quadro do CRM de Vendas" /> : <div className={styles.board} role="status">Preparando CRM…</div>}
    <RodapeAvanta darkMode={access.empresa.temaEscuro} className={styles.footer}/>
  </main></AberturaModulo>;
}
