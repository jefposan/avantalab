'use client';

import { type FormEvent, useEffect, useId, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import type { PriceSettingsRequest } from './usePriceSettings';
import RecebimentoPrivado from './RecebimentoPrivado';
import styles from './marketplaces.module.css';

const endpoint = '/api/modulos/marketplaces/recebimento-pix';
const avisosWebhook: Record<string, string> = {
  consulta_indisponivel: 'Conta salva. Não foi possível conferir os avisos no Asaas. Valide novamente antes de ativar.',
  faltam_configuracoes: 'Conta salva. Falta preparar os avisos de Pix e cartão. Valide novamente após concluir a configuração.',
  fila_pausada: 'Avisos de Pix e cartão preparados. As filas permanecem pausadas até a validação da nova conta.',
  limite_atingido: 'Conta salva. O limite de webhooks foi atingido. Revise os avisos no Asaas antes de ativar.',
  configurados: 'Avisos de Pix e cartão já ativos no Asaas. A nova carteira continua aguardando ativação no AvantaLab.',
};

function lerCarteira(resultado: unknown, campo: 'conta' | 'preparada' = 'conta') {
  const resposta = resultado as Partial<Record<typeof campo, { carteira_id?: unknown }>> | null;
  const id = resposta?.[campo]?.carteira_id;
  return typeof id === 'string' ? id : '';
}

export default function RecebimentoPixSettings({ companyId, request }: { companyId: string; request: PriceSettingsRequest }) {
  const titulo = useId();
  const [ambiente, setAmbiente] = useState<'sandbox' | 'producao'>('sandbox');
  const [disponivel, setDisponivel] = useState(false);
  const [preparada, setPreparada] = useState('');
  const [validada, setValidada] = useState('');
  const [chave, setChave] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [avisoWebhook, setAvisoWebhook] = useState('');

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
        setPreparada(lerCarteira(resultado, 'preparada'));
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
    setAvisoWebhook('');
    try {
      const resultado = await request(endpoint, {
        method: 'POST', body: JSON.stringify({ empresaId: companyId, chave }),
      });
      const id = lerCarteira(resultado, ambiente === 'producao' ? 'preparada' : 'conta');
      if (!id) throw new Error('O servidor não confirmou a carteira.');
      if (ambiente === 'producao') {
        setPreparada(id);
        const estado = (resultado as { estadoWebhooks?: string } | null)?.estadoWebhooks;
        if (estado && Object.hasOwn(avisosWebhook, estado)) setAvisoWebhook(avisosWebhook[estado]);
      }
      else setValidada(id);
      setChave('');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível validar a conta.');
    } finally {
      setSalvando(false);
    }
  }

  if (!disponivel) return erro ? <p role="alert">{erro}</p> : null;
  return <section className={styles.priceUsersSector} aria-labelledby={titulo}>
    <div className={styles.priceUsersHeading}><h3 id={titulo}>Recebimento no PWA</h3></div>
    <p role="status">{ambiente === 'sandbox'
      ? (validada ? 'Conta de teste validada no Asaas Sandbox.' : 'Conecte a conta de teste do Asaas.')
      : (preparada && preparada === validada ? 'Conta preparada ativada como emissora. Checkout público permanece fechado.' : preparada ? 'Nova conta validada e aguardando ativação.' : 'Conecte a conta Asaas do titular que vai emitir e receber as vendas por Pix e cartão.')}</p>
    {ambiente === 'producao' && validada && <p>Carteira em uso, final {validada.slice(-8)}.</p>}
    {ambiente === 'producao' && preparada && <p>Carteira preparada, final {preparada.slice(-8)}.</p>}
    {ambiente === 'producao' && <p><a href="https://www.asaas.com/conta-digital" target="_blank" rel="noreferrer">Criar conta no Asaas</a></p>}
    {avisoWebhook && <p role="status">{avisoWebhook}</p>}
    <form className={styles.userForm} onSubmit={validar}>
      <label>{ambiente === 'sandbox' ? 'Chave do Asaas Sandbox' : 'Chave de produção do Asaas'} <input required type="password" value={chave} onChange={e => setChave(e.target.value)} disabled={salvando} autoComplete="new-password" /></label>
      <div className={styles.userFormActions}><BotaoAcaoCompacto variante="primario" type="submit" disabled={salvando}>{salvando ? 'Validando…' : 'Validar e salvar conta'}</BotaoAcaoCompacto></div>
    </form>
    {ambiente === 'producao' && preparada && <RecebimentoPrivado key={companyId + preparada} companyId={companyId} carteira={preparada} atual={validada} request={request} aoAtivar={setValidada} />}
    {erro && <p role="alert" className={styles.userMessage}>{erro}</p>}
  </section>;
}
