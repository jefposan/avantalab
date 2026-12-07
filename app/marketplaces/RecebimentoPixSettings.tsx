'use client';

import { type FormEvent, useEffect, useId, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import type { PriceSettingsRequest } from './usePriceSettings';
import styles from './marketplaces.module.css';

const endpoint = '/api/modulos/marketplaces/recebimento-pix';

function lerCarteira(resultado: unknown) {
  const resposta = resultado as { conta?: { carteira_id?: unknown } } | null;
  return typeof resposta?.conta?.carteira_id === 'string' ? resposta.conta.carteira_id : '';
}

export default function RecebimentoPixSettings({ companyId, request }: { companyId: string; request: PriceSettingsRequest }) {
  const titulo = useId();
  const [ambiente, setAmbiente] = useState<'sandbox' | 'producao'>('sandbox');
  const [disponivel, setDisponivel] = useState(false);
  const [carteira, setCarteira] = useState('');
  const [validada, setValidada] = useState('');
  const [chave, setChave] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    void request(endpoint + '?' + new URLSearchParams({ empresaId: companyId }), { signal: controller.signal })
      .then(resultado => {
        if (controller.signal.aborted) return;
        const modo = (resultado as { ambiente?: unknown })?.ambiente;
        if (modo === 'producao') setAmbiente('producao');
        setDisponivel(true);
        const id = lerCarteira(resultado);
        setValidada(id);
        setCarteira(id);
      }).catch(falha => {
        if (controller.signal.aborted || falha?.status === 404) return;
        setErro(falha instanceof Error ? falha.message : 'Não foi possível consultar a conta.');
      });
    return () => controller.abort();
  }, [companyId, request]);

  async function validar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErro('');
    try {
      const resultado = await request(endpoint, {
        method: 'POST', body: JSON.stringify({ empresaId: companyId, carteira, chave }),
      });
      const id = lerCarteira(resultado);
      if (!id) throw new Error('O servidor não confirmou a carteira.');
      setValidada(id);
      setCarteira(id);
      setChave('');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível validar a conta.');
    } finally {
      setSalvando(false);
    }
  }

  if (!disponivel) return erro ? <p role="alert">{erro}</p> : null;
  return <section className={styles.priceUsersSector} aria-labelledby={titulo}>
    <div className={styles.priceUsersHeading}><h3 id={titulo}>Recebimento por Pix</h3></div>
    <p role="status">{validada ? (ambiente === 'sandbox' ? 'Conta padrão validada no Asaas Sandbox.' : 'Conta padrão validada no Asaas.') : (ambiente === 'sandbox' ? 'Conecte a conta de teste que vai receber pelo Saldão Aline.' : 'Conecte a conta que vai receber pelo Saldão Aline.')}</p>
    <form className={styles.userForm} onSubmit={validar}>
      <label>Identificador da carteira <input required value={carteira} onChange={e => setCarteira(e.target.value)} disabled={salvando} autoComplete="off" /></label>
      <label>{ambiente === 'sandbox' ? 'Chave do Asaas Sandbox' : 'Chave de produção do Asaas'} <input required type="password" value={chave} onChange={e => setChave(e.target.value)} disabled={salvando} autoComplete="new-password" /></label>
      <div className={styles.userFormActions}><BotaoAcaoCompacto variante="primario" type="submit" disabled={salvando}>{salvando ? 'Validando…' : 'Validar conta'}</BotaoAcaoCompacto></div>
    </form>
    {erro && <p role="alert" className={styles.userMessage}>{erro}</p>}
  </section>;
}
