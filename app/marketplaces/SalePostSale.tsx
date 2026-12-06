'use client';

import { useEffect, useState, useCallback, type ReactNode } from 'react';
import SaleServiceWorkspace from './SaleServiceWorkspace';
import SalePurchaseConditions from './SalePurchaseConditions';
import type { PostSaleDetails } from '@/app/modules/marketplaces/post-sale';
import type { MarketplaceSale } from '@/app/modules/marketplaces/services/mercadolivre-sales';
import { marketplaceClientRequest } from './Anunciados';
import styles from './marketplaces.module.css';
import saleLayout from './sale-actions.module.css';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { Icon } from '@/app/projetos/components/Icon';
import { marketplaceDateTime as date } from '@/app/modules/marketplaces/date-format';

const formatDate = (value: string) => Number.isFinite(Date.parse(value)) ? date.format(new Date(value)) : 'Data não informada';

export default function SalePostSale({ companyId, saleId, connectionId, provider, accountName, dark, onSaleUpdated }: {
  companyId: string; saleId: string; connectionId: string; provider?: MarketplaceSale['provider']; accountName?: string; dark?: boolean; onSaleUpdated: (sale: MarketplaceSale) => void;
}) {
  const [details, setDetails] = useState<PostSaleDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const atendimentoAlterado = useCallback(() => { setLoading(true); setError(''); setRevision(value => value + 1); }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ empresaId: companyId, connectionId, saleId });
    void marketplaceClientRequest(`vendas/pos-venda?${params}`, undefined, controller.signal).then((result: { sale: MarketplaceSale; postSale: PostSaleDetails }) => {
      if (controller.signal.aborted) return;
      setDetails(result.postSale); onSaleUpdated(result.sale);
    }).catch((err) => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Não foi possível consultar o pós-venda.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [companyId, saleId, connectionId, revision, onSaleUpdated]);

  return <SalePostSaleView atendimento={provider !== 'magalu' ? toolbar => <SaleServiceWorkspace toolbar={toolbar} key={`${companyId}:${connectionId}:${saleId}`} companyId={companyId} connectionId={connectionId} saleId={saleId} accountName={accountName} dark={dark} onChanged={atendimentoAlterado} /> : undefined} provider={provider} accountName={accountName} details={details} loading={loading} error={error} onRefresh={() => { setLoading(true); setError(''); setDetails(null); setRevision((value) => value + 1); }} />;
}

/** Apresentação sem acesso a sessão; permite validar todos os estados com dados simulados. */
export function SalePostSaleView({ details, loading, error, onRefresh, provider, accountName, atendimento }: {
  details: PostSaleDetails | null; loading: boolean; error: string; onRefresh: () => void; provider?: MarketplaceSale['provider']; accountName?: string; atendimento?: ReactNode | ((toolbar: ReactNode) => ReactNode);
}) {
  const magalu = (details?.provider || provider) === 'magalu';
  const name = magalu ? 'Magalu' : 'Mercado Livre';
  const platformLink = magalu ? 'https://seller.magalu.com' : 'https://www.mercadolivre.com.br/vendas';
  const toolbar = <>
    <h3>Pós-venda · {name}</h3>
    <BotaoAcaoCompacto aria-label="Atualizar pós-venda" disabled={loading} onClick={onRefresh}>
      <Icon name="refresh" size={16} />{loading ? 'Consultando…' : 'Atualizar'}
    </BotaoAcaoCompacto>
  </>;
  return <>
    {!magalu && <SalePurchaseConditions value={details?.purchaseConditions} loading={loading} error={error}/>}
    <section className={`${styles.postSale} ${styles.productDetailCard} ${saleLayout.detailCard} ${saleLayout.postSalePanel}`} aria-label={`Pós-venda · ${name}`}>
    {typeof atendimento === 'function'
      ? atendimento(toolbar)
      : <><header className={saleLayout.postSaleToolbar}>{toolbar}</header>{atendimento}</>}

    {loading && <p className={styles.salesScopeHelp} role="status">Consultando cancelamento, reclamações, devolução e reembolso no {name}…</p>}
    {error && <p className={styles.salesError} role="alert">{error} Não foi possível confirmar devolução ou reembolso. Tente Atualizar pós-venda.</p>}
    {details && <>
      <p className={styles.salesScopeHelp}>Consulta realizada em {formatDate(details.checkedAt)}. Os estados abaixo são independentes da entrega original.</p>
      {details.warnings.map((warning) => <p key={warning} className={styles.salesError} role="status">{warning}</p>)}
      {details.accessIssues?.some((issue) => issue.permissionDenied) && magalu && <div className={styles.claimDetails} role="status"><h4>Como liberar a consulta do pós-venda</h4><p>Conecte a mesma loja Magalu novamente e permita os acessos de vendas e pós-venda numa única autorização. Não precisa excluir a conta.</p></div>}
      {details.accessIssues?.some((issue) => issue.permissionDenied) && !magalu && <div className={styles.claimDetails} role="status">
        <h4>Como liberar a consulta do pós-venda</h4>
        <p className={styles.salesScopeHelp}>O administrador do aplicativo deve conferir, no DevCenter do Mercado Livre, as permissões dos recursos reclamações e devoluções (claims e returns), em Vendas e envios / Comunicação pré e pós-venda. Habilite o acesso necessário para consulta. Se o Mercado Livre solicitar nova autorização, reconecte a mesma conta no AvantaLab; depois clique em Atualizar pós-venda. Não é necessário excluir a conta.</p>
        <p className={styles.salesScopeHelp}>Um bloqueio 403 também pode depender da autorização da conta ou de uma política de acesso do Mercado Livre. Atualizar a página, sozinho, não concede essa permissão.</p>
        <a className={styles.postSaleLink} href="https://developers.mercadolivre.com.br/pt_br/permissoes-funcionais/" target="_blank" rel="noopener noreferrer">Consultar orientação oficial de permissões ↗</a>
      </div>}
      <dl>
        {details.cancellation && <>
          <div><dt>Cancelamento</dt><dd>{details.cancellation.reasonText}</dd></div>
          <div><dt>Solicitado por</dt><dd>{details.cancellation.requestedByText}</dd></div>
          {details.cancellation.date && <div><dt>Data do cancelamento</dt><dd>{formatDate(details.cancellation.date)}</dd></div>}
        </>}
        <div><dt>Reembolso dos pagamentos</dt><dd>{details.refundText}{details.refundedAmount != null && <span>Valor informado: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: details.currency }).format(details.refundedAmount)}</span>}</dd></div>
        <div><dt>Devolução do produto</dt><dd>{details.claims.some(claim => claim.returnRecords?.length) ? 'Há remessa de devolução registrada; o recebimento físico ainda não foi confirmado.' : details.claims.some((claim) => claim.returnDetails?.physicalReturn) ? `Devolução registrada pelo ${name} — acompanhe o retorno abaixo.` : details.claims.some((claim) => claim.returnDetails && !claim.returnDetails.physicalReturn) ? `O ${name} informou um caso sem devolução física.` : details.claimsComplete && details.returnsComplete ? 'Nenhuma devolução identificada nesta consulta.' : 'Não foi possível confirmar se existe devolução.'}</dd></div>
      </dl>
      {!details.claims.length && details.claimsComplete && <p className={styles.salesScopeHelp}>Nenhuma reclamação vinculada a este pedido foi encontrada nesta consulta.</p>}
      {details.claims.map((claim) => <section key={claim.id} className={styles.claimDetails} aria-label={`Caso de pós-venda ${claim.id}`}>
        <h4>{claim.typeText} #{claim.reference || claim.id} · {claim.statusText}</h4>
        <dl>
          <div><dt>Motivo</dt><dd>{claim.reasonText}</dd></div>
          {claim.problemText && <div><dt>Problema relatado</dt><dd>{claim.problemText}<span>Texto informado pelo {name}.</span></dd></div>}
          {claim.stageText && <div><dt>Etapa do processo</dt><dd>{claim.stageText}</dd></div>}
          <div><dt>Próximo responsável</dt><dd>{claim.statusText === 'Encerrada' ? 'Caso encerrado — confira a resolução e o retorno do produto.' : claim.responsibleText || 'Não confirmado nesta consulta.'}</dd></div>
          {claim.dueAt && <div><dt>Prazo informado</dt><dd>{formatDate(claim.dueAt)}</dd></div>}
          {claim.createdAt && <div><dt>Abertura do caso</dt><dd>{formatDate(claim.createdAt)}</dd></div>}
          {claim.updatedAt && <div><dt>{magalu ? 'Última atualização no Magalu' : 'Última atualização no ML'}</dt><dd>{formatDate(claim.updatedAt)}</dd></div>}
          {claim.closedAt && <div><dt>Encerramento do caso</dt><dd>{formatDate(claim.closedAt)}</dd></div>}
          {claim.resolutionText && <div><dt>Resolução do caso</dt><dd>{claim.resolutionText}</dd></div>}
        </dl>
        {claim.detailComplete === false && <p className={styles.salesScopeHelp}>O detalhamento deste caso está incompleto: motivo específico, responsável ou prazo podem não estar disponíveis. Os demais dados confirmados foram mantidos.</p>}
        {claim.actions.length > 0 && <h4>Ações da sua conta no {name}</h4>}
        {claim.actions.map((action, index) => <p key={index} className={action.required ? styles.salesError : styles.salesScopeHelp}>{action.required ? 'Pendente' : 'Disponível'}: {action.text}{action.dueAt ? ` · Prazo: ${formatDate(action.dueAt)}` : ''}.</p>)}
        {!claim.actions.length && claim.statusText !== 'Encerrada' && <p className={styles.salesScopeHelp}>Nenhuma ação da sua conta foi informada nesta consulta. Isso não confirma que o processo foi resolvido; confira o responsável e o prazo.</p>}
        {claim.returnDetails && <>
          <dl><div><dt>Situação da devolução</dt><dd>{claim.returnDetails.statusText}</dd></div><div><dt>Dinheiro deste caso</dt><dd>{claim.returnDetails.moneyText}</dd></div></dl>
          {claim.returnDetails.refundRuleText && <p className={styles.salesScopeHelp}>{claim.returnDetails.refundRuleText}</p>}
          {claim.returnDetails.shipments.map((shipment, index) => <dl key={`${shipment.id}-${index}`}><div><dt>Envio de retorno</dt><dd>{shipment.statusText} · Destino: {shipment.destinationText}{shipment.tracking && <span>Rastreamento: {shipment.tracking}</span>}</dd></div></dl>)}
        </>}
        {claim.returnRecords?.map(record => <p className={styles.salesScopeHelp} key={record.id}>Devolução #{record.id} · {record.statusText}</p>)}
        {!!claim.messages?.length && <h4>Mensagens do protocolo</h4>}
        {claim.messages?.map(message => <p className={styles.postSaleMessage} key={message.id}>{message.date && <strong>{formatDate(message.date)} · </strong>}{message.text}</p>)}
        {!!claim.events?.length && <h4>Histórico do protocolo</h4>}
        {claim.events?.map(event => <p className={styles.salesScopeHelp} key={event.id}>{event.date && `${formatDate(event.date)} · `}{event.text}</p>)}
      </section>)}
      {!!details.financialEntries?.length && <section className={styles.claimDetails}><h4>Movimentações financeiras informadas</h4><p className={styles.salesScopeHelp}>São registros do Magalu; não representam, por si só, dinheiro recebido ou reembolso pago.</p>{details.financialEntries.map((entry, index) => <p className={styles.salesScopeHelp} key={index}>{entry.date && `${formatDate(entry.date)} · `}{entry.text} · {entry.value == null ? 'Valor em confirmação' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.value)} · {entry.statusText}</p>)}</section>}
    </>}
    <p className={styles.salesScopeHelp}>{atendimento ? 'Use Mensagens e atendimento para responder e executar as soluções disponíveis para este caso. Os filtros do cabeçalho classificam o pedido, não o envio de retorno.' : <>Este painel consulta informações; responder, aceitar devoluções ou solicitar reembolsos continua no {name}. Os filtros do cabeçalho classificam o pedido, não o envio de retorno.</>}</p>
    <div className={saleLayout.postSaleFooter}><a className={`${styles.postSaleLink} ${saleLayout.accountLink}`} href={platformLink} target="_blank" rel="noopener noreferrer">Abrir no {name}{accountName ? ` · ${accountName}` : ''} ↗</a>
    <p className={styles.salesScopeHelp}>Na plataforma, entre na mesma conta desta venda e localize o número do pedido.</p></div>
    </section>
  </>;
}
