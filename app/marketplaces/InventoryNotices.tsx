'use client';
import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { formatarDataISO } from '@/app/lib/formatters';
import { inventoryNoticeTarget } from '@/app/modules/marketplaces/notice-navigation';
import type { InventoryNotice } from '@/app/modules/marketplaces/live-feed';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import Tooltip from '@/app/components/Tooltip';
import { Icon } from '@/app/projetos/components/Icon';
import { corTextoSobreFundo } from '@/app/lib/cores-avanta';
import { inventoryIssueMessage, inventoryNoticeCount, inventoryNoticeDismissAction, inventoryNoticeDismissKey, inventoryNoticeNeedsAttention, isCancellationInventoryNotice, providerName, type MarketplaceLiveFeed } from '@/app/modules/marketplaces/live-feed';
import styles from './marketplaces.module.css';
import { ListingInactivityCards, useListingInactivity } from './ListingInactivityNotices';
import ImportStockChoice from './ImportStockChoice';

const cancellationDateFormat = new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'2-digit', year:'numeric', timeZone:'America/Sao_Paulo'});

type DismissNotice = (notice: InventoryNotice) => Promise<void>;

export function InventoryNoticeList({feed, unavailable, error = '', hasInactivity = false, onAdjust, companyId, canManage=false, onDismiss, dismissing}: {
  feed: MarketplaceLiveFeed | null; unavailable: boolean; error?: string; hasInactivity?: boolean; onAdjust?:(notice:InventoryNotice)=>void;
  companyId?:string; canManage?:boolean;
  onDismiss?:(notice: InventoryNotice, event: MouseEvent<HTMLButtonElement>)=>void; dismissing?:string|null;
}) {
  return <div role="status" aria-live="polite">
      {(error || unavailable) && <p role="alert">{error || 'Não foi possível consultar os avisos. A lista anterior pode estar desatualizada.'}</p>}
      {!feed && !unavailable && !error && <p>Consultando pendências…</p>}
      {feed && !feed.enabled && <p>A sincronização de estoque não está habilitada nesta empresa. Solicite a verificação ao administrador.</p>}
      {feed?.enabled && !feed.workerHealthy && <p>A rotina de estoque precisa de atenção. A conclusão das atualizações ainda não foi confirmada.</p>}
      {feed?.noticesUnavailable && <p>Não foi possível identificar os detalhes das pendências. Atualize os avisos; nenhuma pendência foi considerada resolvida por essa falha.</p>}
      {feed?.noticeDismissalsUnavailable && <p role="alert">Não foi possível verificar quais avisos já foram dispensados. Atualize os avisos para consultar a lista completa.</p>}
      {!!feed?.pendingSales && <p>{feed.pendingSales} {feed.pendingSales === 1 ? 'notificação de venda aguardando leitura.' : 'notificações de venda aguardando leitura.'}</p>}
      {feed?.notices?.map(notice=>{
        const target = inventoryNoticeTarget(notice);
        const title = notice.code === 'listing_refresh_partial' ? 'Conferência de anúncios incompleta'
          : notice.code === 'listing_status_unconfirmed' ? 'Status do anúncio não confirmado'
          : notice.productName || (notice.listingId ? 'Pendência no anúncio' : notice.orderId ? 'Pendência no pedido' : 'Pendência de sincronização');
        const action = target?.panel === 'listing' ? (target.listingId ? 'Conferir anúncio' : 'Conferir conta')
          : target?.panel === 'sale' ? 'Conferir pedido'
          : notice.code === 'zero_stock_review' ? 'Confirmar saldo zero'
          : notice.code === 'out_of_stock' ? 'Ver estoque'
          : notice.code === 'zero_stock_pause_pending' ? 'Conferir pausa' : 'Conferir e ajustar';
        const dismissLabel = onDismiss && inventoryNoticeDismissAction(notice);
        const cancellation = isCancellationInventoryNotice(notice);
        const cancellationDate = notice.cancelledAt && Number.isFinite(Date.parse(notice.cancelledAt)) ? notice.cancelledAt : null;
        return <article className={`${styles.inventoryNotice} ${cancellation ? styles.cancellationNotice : ''}`} key={notice.id}>
          {cancellation ? <>
            <div className={styles.cancellationNoticeEvent}>
              <span>Pedido cancelado</span>
              {cancellationDate ? <time dateTime={cancellationDate}>
                {/^\d{4}-\d{2}-\d{2}$/.test(cancellationDate) ? formatarDataISO(cancellationDate) : cancellationDateFormat.format(new Date(cancellationDate))}
              </time> : <small>Data do cancelamento não informada</small>}
            </div>
            <div>
              <strong>{title}</strong>
              <small className={styles.cancellationNoticeMeta}>{[providerName(notice.provider), notice.accountName, notice.orderId && `Pedido #${notice.orderId}`].filter(Boolean).join(' · ')}</small>
            </div>
            <div className={styles.cancellationNoticeNext}>
              <strong>Estoque sem retorno automático</strong>
              <span>Confira a unidade física antes de registrar a entrada manual.</span>
            </div>
            <details className={styles.cancellationNoticeDetails}>
              <summary>Detalhes do cancelamento</summary>
              <p>{notice.code === 'cancelled_requires_manual_return'
                ? 'O pedido foi cancelado após a emissão da etiqueta, o despacho ou outro avanço no envio.'
                : 'O cadastro local requer conferência para liberar o saldo deste pedido.'}</p>
              <small>{[notice.ean && `EAN ${notice.ean}`, notice.listingId && `Anúncio ${notice.listingId}`].filter(Boolean).join(' · ')}</small>
            </details>
          </> : <>
          <strong>{title}</strong>
          <small>{[notice.productName ? `EAN: ${notice.ean || 'Não informado'}` : null,providerName(notice.provider),notice.accountName,notice.listingId && `Anúncio ${notice.listingId}`,notice.orderId && `Pedido #${notice.orderId}`,notice.checkedAt && `Última conferência da conta: ${new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(new Date(notice.checkedAt))}`].filter(Boolean).join(' · ')}</small>
          <span>{inventoryIssueMessage(notice.code)}</span>
          </>}
          <div className={styles.inventoryNoticeActions}>
            {notice.candidateProducts?.length&&companyId?<ImportStockChoice notice={notice} companyId={companyId} canManage={canManage} onAdjust={onAdjust}/>:target&&onAdjust&&<BotaoAcaoCompacto variante={cancellation || (target.panel==='listing' && target.listingId) ? 'primario' : undefined} onClick={()=>onAdjust(notice)}>{action}</BotaoAcaoCompacto>}
            {dismissLabel && <BotaoAcaoCompacto
              disabled={Boolean(dismissing) || feed.noticeDismissalsUnavailable}
              aria-label={dismissLabel === 'OK' ? 'OK, dispensar aviso de cancelamento' : undefined}
              onClick={event=>onDismiss?.(notice,event)}
            >{dismissing === inventoryNoticeDismissKey(notice) ? 'Dispensando…' : dismissLabel}</BotaoAcaoCompacto>}
          </div>
        </article>;
      })}
      {feed && !feed.notices && !feed.noticesUnavailable && <p>Os detalhes dos avisos não estão disponíveis nesta resposta. Atualize os avisos.</p>}
      {feed?.notices && !feed.noticesUnavailable && !feed.notices.length && feed.pendingStock > 0 && <p>Há atualização de estoque aguardando detalhamento. Atualize os avisos para conferir o motivo.</p>}
      {!hasInactivity && feed?.enabled && feed.workerHealthy && feed.notices && !feed.noticesUnavailable && !feed.noticeDismissalsUnavailable && !unavailable && !error && !feed.notices.length && !feed.pendingSales && !feed.pendingStock && <small>Sem pendências na última consulta.</small>}
    </div>;
}

const emptyInactivity = async () => ({ notices: [] });

export default function InventoryNotices({companyId, feed, unavailable, dark = false, brand = '#003E73', onAdjust,canManage=false,onDismiss, requestInactivity}: {companyId: string; feed: MarketplaceLiveFeed | null; unavailable: boolean; dark?: boolean; brand?: string; onAdjust?:(notice:InventoryNotice)=>void;canManage?:boolean;onDismiss?:DismissNotice; requestInactivity?: Parameters<typeof useListingInactivity>[2]}) {
  const [refresh, setRefresh] = useState({loading:false,error:''});
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(() => new Set());
  const [dismissing, setDismissing] = useState<string|null>(null);
  const [dismissError, setDismissError] = useState('');
  const visibleNotices = dismissed.size > 0 ? feed?.notices?.filter(notice=>!dismissed.has(inventoryNoticeDismissKey(notice))) : undefined;
  const visibleFeed = feed && visibleNotices && visibleNotices.length !== feed.notices?.length
    ? {...feed, notices:visibleNotices, pendingStock:visibleNotices.filter(notice=>notice.source==='stock').length}
    : feed;
  const inactivity = useListingInactivity(requestInactivity ? companyId : '', '/api/modulos/marketplaces/avisos/inatividade', requestInactivity ?? emptyInactivity);
  const count = inventoryNoticeCount(visibleFeed) + inactivity.notices.length;
  const attention = inventoryNoticeNeedsAttention(visibleFeed, unavailable || Boolean(refresh.error));
  const label = count ? `${count} aviso(s) de pendências` : 'Consultar pendências';
  const triggerLabel = attention ? `${label}. Sincronização requer atenção.` : label;
  async function dismiss(notice: InventoryNotice, event: MouseEvent<HTMLButtonElement>) {
    if (!onDismiss || dismissing) return;
    const article = event.currentTarget.closest('article');
    const heading = article?.closest('section')?.querySelector<HTMLElement>('[data-inventory-notice-heading]');
    const key = inventoryNoticeDismissKey(notice);
    setDismissing(key);
    setDismissError('');
    try {
      await onDismiss(notice);
      if (article?.contains(document.activeElement) || (document.activeElement === document.body && article?.isConnected)) heading?.focus();
      setDismissed(previous=>new Set(previous).add(key));
    } catch (error) {
      setDismissError(error instanceof Error ? error.message : 'Não foi possível dispensar o aviso. Tente novamente.');
    } finally {
      setDismissing(null);
    }
  }
  useEffect(()=>{
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<{companyId:string;loading:boolean;error:string}>).detail;
      if (detail?.companyId===companyId) {
        setRefresh({loading:detail.loading,error:detail.error});
        if (detail.loading) setDismissError('');
      }
    };
    window.addEventListener('avanta:marketplace-notices-refresh-state',listener);
    return ()=>window.removeEventListener('avanta:marketplace-notices-refresh-state',listener);
  },[companyId]);
  return <>
    <Tooltip texto={triggerLabel} posicao="bottom"><button type="button" className={styles.inventoryAlertButton} data-has-notices={count > 0} data-needs-attention={attention} aria-label={triggerLabel} aria-haspopup="dialog" aria-expanded={open} aria-controls="inventory-notices-dialog" onClick={event=>{ event.currentTarget.focus(); setOpen(true); }}>
      <Icon name="alert" size={22} />{count > 0 && <b className={styles.inventoryAlertBadge} aria-hidden="true">{count}</b>}
    </button></Tooltip>
    <CardExpandidoModal aberto={open} variante="avisos" darkMode={dark} rotulo="Pendências de estoque e vendas" onFechar={()=>setOpen(false)}>
      <div className={`${styles.settingsModalScope} ${dark ? styles.dark : ''}`} style={{'--brand':brand,'--av-action-on-brand':corTextoSobreFundo(brand)} as CSSProperties}>
        <section id="inventory-notices-dialog" className={`${styles.userModal} ${styles.inventoryDialog}`} aria-busy={refresh.loading}>
          <header className={styles.userModalHeader}><h2>Pendências</h2><BotaoAcaoCompacto variante="discreto" somenteIcone aria-label="Fechar pendências" onClick={()=>setOpen(false)}><Icon name="close" /></BotaoAcaoCompacto></header>
          <div className={styles.inventoryStatus}><div className={styles.inventoryNoticeHeading}><strong data-inventory-notice-heading tabIndex={-1}>{count ? `${count} ${count === 1 ? 'aviso' : 'avisos'}` : attention ? 'Estado da sincronização' : 'Última consulta'}</strong><BotaoAcaoCompacto disabled={refresh.loading} onClick={()=>{ inactivity.refresh(); window.dispatchEvent(new CustomEvent('avanta:marketplace-refresh-notices',{detail:{companyId}})); }}>{refresh.loading?'Atualizando…':'Atualizar avisos'}</BotaoAcaoCompacto></div>
            <ListingInactivityCards state={inactivity} onOpen={notice=>{
              setOpen(false);
              requestAnimationFrame(()=>onAdjust?.({
                source:'account', code:'listing_inactive_sales', id:notice.id, productId:null, productName:notice.title,
                ean:null, listingId:notice.listing_code, accountName:notice.account_name, connectionId:notice.connection_id,
                orderId:null, provider:notice.provider,
              }));
            }} />
            <InventoryNoticeList hasInactivity={inactivity.notices.length > 0} companyId={companyId} canManage={canManage} feed={visibleFeed} unavailable={unavailable} error={dismissError || refresh.error} onDismiss={onDismiss ? dismiss : undefined} dismissing={dismissing} onAdjust={onAdjust ? notice=>{setOpen(false);requestAnimationFrame(()=>onAdjust(notice));} : undefined} />
          </div>
        </section>
      </div>
    </CardExpandidoModal>
  </>;
}
