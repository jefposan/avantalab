'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModulosModal from '@/app/components/ModulosModal';
import { obterRegistroModulo } from '@/app/lib/modulos-registro';
import { resolverAcessoComercialModulo } from '@/app/lib/modulos-acesso-comercial';

const scenarios = [
  { label: 'Business Básico', status: 'ativa', plano: 'business' },
  { label: 'Business Pro', status: 'ativa', plano: 'business_pro' },
  { label: 'Business Premium', status: 'ativa', plano: 'business_premium' },
  { label: 'Cortesia Business Básico', status: 'cortesia', plano: 'business' },
  { label: 'Cortesia Business Pro', status: 'cortesia', plano: 'business_pro' },
  { label: 'Cortesia Business Premium', status: 'cortesia', plano: 'business_premium' },
  { label: 'Cortesia legada', status: 'cortesia', plano: null },
  { label: 'Sem assinatura ativa', status: 'cancelada', plano: 'business' },
] as const;
const registro = obterRegistroModulo('crm')!;
const catalog = [{ ...registro, perfis: ['empresa'], precoMensal: registro.comercial.precoMensal }];
const key = 'avantalab.crm.preview.instalacao';

export default function CrmCatalogPreview() {
  const [open, setOpen] = useState(true);
  const [scenario, setScenario] = useState(1);
  const [installed, setInstalled] = useState(false);
  const [notice, setNotice] = useState('');
  const current = scenarios[scenario];
  const access = resolverAcessoComercialModulo({
    ...current, tipoPerfil: 'empresa', validoAte: null, trialFim: null, ciclo: null, modoRevisao: false,
  }, true);

  useEffect(() => {
    setInstalled(sessionStorage.getItem(key) === '1');
  }, []);

  function updateInstallation(next: boolean) {
    setInstalled(next);
    sessionStorage.setItem(key, next ? '1' : '0');
    setNotice(next && access === 'business' ? 'Assinatura simulada. Nenhuma cobrança foi gerada.' : '');
  }

  return <main className="mx-auto max-w-xl space-y-5 p-6">
    <h1 className="text-xl font-semibold">Gerenciar módulos</h1>
    <p className="text-sm text-slate-600">Prévia de teste com instalação e assinatura simuladas.</p>
    <label htmlFor="crm-preview-plan" className="block text-sm font-medium">Plano do perfil de teste</label>
    <select id="crm-preview-plan" value={scenario} className="min-h-11 rounded-xl border px-3"
      onChange={event => { setScenario(Number(event.target.value)); updateInstallation(false); }}>
      {scenarios.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}
    </select>
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-xl bg-[#003e73] px-4 text-white">Gerenciar módulos</button>
      {installed && <Link href="/crm?demo=1" className="font-medium">Abrir CRM instalado</Link>}
    </div>
    {notice && <p role="status">{notice}</p>}
    <ModulosModal aberto={open} onFechar={() => setOpen(false)} modulos={catalog} ativos={installed ? ['crm'] : []}
      carregando={false} erro={null} onTentarNovamente={() => {}} acaoEmId={null}
      onInstalar={() => { if (access) updateInstallation(true); }}
      onAcessar={() => { window.location.assign('/crm?demo=1'); }}
      onDesinstalar={() => updateInstallation(false)}
      darkMode={false} corPrimaria="#003E73" acessoComercial={access} podeGerenciar cancelamentos={{}} />
  </main>;
}
