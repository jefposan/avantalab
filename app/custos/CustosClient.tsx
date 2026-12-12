'use client';

import { EditorAparenciaPerfil } from '@/app/components/AparenciaPerfil';
import { observarAparenciaPerfil } from '@/app/lib/aparencia-perfil';
import { useRouter } from 'next/navigation';
import { destinoInicioModulo } from '@/app/lib/retorno-modulos';
import { useEffect, useState } from 'react';
import AberturaModulo, { useAvisarModuloPronto } from '@/app/components/AberturaModulo';
import TransicaoNavegacaoInterna from '@/app/components/TransicaoNavegacaoInterna';
import RodapeAvanta from '@/app/components/RodapeAvanta';
import ModuloHeader from '@/app/components/ModuloHeader';
import SeletorModulos from '@/app/components/SeletorModulos';
import { solicitarRetornoAoModuloHospedeiro, type ContextoNavegacaoModulo } from '@/app/lib/navegacao-modulos';
import { supabase } from '@/app/lib/supabase';
import { Icon } from '@/app/projetos/components/Icon';
import { Modal } from '@/app/projetos/components/Modal';
import CustosWorkspace from './CustosWorkspace';
import styles from './custos.module.css';

export type CustosAccess = {
  empresa: { id: string; nome: string; corPrimaria: string; temaEscuro: boolean; logoUrl?: string };
  perfil: 'gestor_master' | 'administrador' | 'operador_completo' | 'operador_simples';
  podeEditar: boolean;
  podeGerenciarModulo: boolean;
};

export default function CustosClient({ companyId, initialNewType, initialProductId, returnTo, initialContext, embeddedProduct = false, onProductSaved, onProductCancel, onProductDirtyChange, onProductBusyChange }: { companyId: string; initialNewType?: 'produto'; initialProductId?: string; returnTo?: 'vendas'; initialContext?: ContextoNavegacaoModulo | null; embeddedProduct?: boolean; onProductSaved?: (produto: import('./types').ProdutoCustos) => void; onProductCancel?: () => void; onProductDirtyChange?: (dirty:boolean)=>void; onProductBusyChange?: (busy:boolean)=>void }) {
  const router = useRouter();
  const [edicaoPendente, setEdicaoPendente] = useState(false);
  const [gravandoProduto, setGravandoProduto] = useState(false);
  const returnHref = returnTo === 'vendas' && companyId ? `/vendas?empresaId=${encodeURIComponent(companyId)}` : companyId ? `/gestao?inicio=1&empresaId=${encodeURIComponent(companyId)}` : '/gestao';
  const [contextoInicial] = useState(() => initialContext ?? null);
  const [access, setAccess] = useState<CustosAccess | null>(() => contextoInicial ? {
    empresa: { id: contextoInicial.empresaId, ...contextoInicial.empresa },
    perfil: contextoInicial.perfil,
    podeEditar: contextoInicial.podeEditar,
    podeGerenciarModulo: contextoInicial.podeGerenciarModulo,
  } : null);
  const [error, setError] = useState('');
  const [acessoConfirmado, setAcessoConfirmado] = useState(false);
  const [dadosIniciaisProntos, setDadosIniciaisProntos] = useState(false);
  useAvisarModuloPronto('custos', companyId, Boolean(error) || (embeddedProduct && acessoConfirmado && dadosIniciaisProntos));
  const [ajustesAbertos, setAjustesAbertos] = useState(false);

  useEffect(() => {
    if (!companyId) return;
    return observarAparenciaPerfil(companyId, visual => setAccess(current => current && ({ ...current, empresa: { ...current.empresa, ...visual } })));
  }, [companyId]);

  useEffect(() => {
    let ativo = true;
    const verificar = async () => {
      if (!companyId) {
        router.replace('/gestao?abrirModulo=custos');
        return;
      }
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { setError('Sua sessão não está disponível. Volte ao AvantaLab e entre novamente.'); return; }
      const resposta = await fetch(`/api/modulos/acesso?empresaId=${encodeURIComponent(companyId)}&moduloId=custos`, { headers: { Authorization: `Bearer ${token}` } });
      const json = await resposta.json().catch(() => ({}));
      if (!ativo) return;
      if (!resposta.ok) { setError(json.mensagem || 'Não foi possível abrir este módulo.'); return; }
      setAccess(json as CustosAccess);
      setAcessoConfirmado(true);
    };
    void verificar().catch(() => { if (ativo) setError('Não foi possível consultar o acesso a Custos.'); });
    return () => { ativo = false; };
  }, [companyId, contextoInicial, router]);

  useEffect(() => {
    router.prefetch(returnTo === 'vendas' ? returnHref : destinoInicioModulo(companyId));
  }, [returnHref, returnTo, companyId, router]);

  if (error) return <main className={styles.accessState}><div><span aria-hidden="true">◇</span><h1>Custos e Precificação</h1><p>{error}</p><button type="button" onClick={() => router.push('/gestao')}>‹ Início</button></div></main>;
  if (!access) {
    return <TransicaoNavegacaoInterna destino="Custos e Precificação" />;
  }

  const returnLabel = returnTo === 'vendas' ? 'Voltar' : 'Início';
  const returnAriaLabel = returnTo === 'vendas' ? 'Voltar para Vendas e Serviços' : 'Voltar ao início do AvantaLab';
  const voltar = () => {
    if (solicitarRetornoAoModuloHospedeiro()) return;
    router.push(returnTo === 'vendas' ? returnHref : destinoInicioModulo(companyId));
  };

  if (embeddedProduct) return <main className={`${styles.root} ${styles.embeddedProduct} ${access.empresa.temaEscuro ? styles.dark : ''} typography-system`} style={{'--custos-brand':access.empresa.corPrimaria} as React.CSSProperties}>
    <CustosWorkspace onAberturaConcluida={setDadosIniciaisProntos} companyId={companyId} access={access} initialNewType={initialNewType} initialProductId={initialProductId} embeddedProduct onProductSaved={onProductSaved} onProductCancel={onProductCancel} onProductDirtyChange={onProductDirtyChange} onProductBusyChange={onProductBusyChange}/>
  </main>;

  return <AberturaModulo key={companyId} modulo="custos" titulo="Custos e Precificação" empresaId={companyId} pronta={acessoConfirmado && dadosIniciaisProntos}>
    <main className={`${styles.root} ${access.empresa.temaEscuro ? styles.dark : ''} typography-system`} style={{ '--custos-brand': access.empresa.corPrimaria } as React.CSSProperties}>
    <ModuloHeader moduleTitle="Custos e Precificação" empresa={access.empresa} onBack={voltar} returnLabel={returnLabel} returnAriaLabel={returnAriaLabel} navigation={<SeletorModulos compact empresaId={companyId} moduloAtual="custos" corPrimaria={access.empresa.corPrimaria} darkMode={access.empresa.temaEscuro} alteracoesPendentes={edicaoPendente} ocupado={gravandoProduto} />}>
        {access.podeGerenciarModulo && <button type="button" className={styles.moduleSettingsButton} onClick={() => setAjustesAbertos(true)} aria-label="Abrir ajustes de Custos e Precificação" title="Ajustes"><Icon name="settings" size={18} /></button>}
        {!access.podeEditar && <span className={styles.readOnlyBadge}>Somente visualização</span>}
    </ModuloHeader>
    <CustosWorkspace onAberturaConcluida={setDadosIniciaisProntos} initialProductId={initialProductId} companyId={companyId} access={access} initialNewType={initialNewType} onProductDirtyChange={setEdicaoPendente} onProductBusyChange={setGravandoProduto} />
    <RodapeAvanta darkMode={access.empresa.temaEscuro} />
    <Modal open={ajustesAbertos} onClose={() => setAjustesAbertos(false)} title="Ajustes de Custos e Precificação" description="Preferências do perfil que também orientam a aparência no AvantaLab.">
      {ajustesAbertos && <EditorAparenciaPerfil key={companyId} empresaId={companyId} visual={access.empresa} disabled={!access.podeGerenciarModulo} />}
    </Modal>
  </main>
  </AberturaModulo>;
}
