'use client';

import {useRef, useState} from 'react';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import type {PublicationReview} from '@/app/modules/marketplaces/publication-review';
import styles from './marketplaces.module.css';

export const publicationReviewLabels: Record<PublicationReview['status'],string> = {
  not_sent:'Não enviado', sending:'Envio em andamento', published:'Criado',
  rejected:'Recusado', uncertain:'Envio sem confirmação', moderated:'Em revisão', ready:'Validação concluída',
};

export default function PublicationReviewPanel({review,accountName,companyId,productId,dark,canManage,request,onClose,onChange,onOpenAccount,onOpenProduct,onPrepare,onOpenListing}:{
  review:PublicationReview;accountName:string;companyId:string;productId:string;dark:boolean;canManage:boolean;
  request:(path:string,body:unknown)=>Promise<PublicationReview>;
  onClose:()=>void;onChange:(review:PublicationReview)=>void;
  onOpenAccount?:()=>void;onOpenProduct?:()=>void;onPrepare?:()=>void;onOpenListing?:()=>void;
}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const lock=useRef(false);
  const brandValidation=review.details.includes('moderations.seller.not_authorized');
  async function revalidate() {
    if (lock.current) return;
    lock.current=true;setBusy(true);setError('');
    try {
      const result=await request('publicacao-multiconta',{action:'revalidate_review',empresaId:companyId,productId,connectionId:review.connectionId});
      onChange(result);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível conferir a conta.');
    } finally {
      lock.current=false;setBusy(false);
    }
  }
  return <CardExpandidoModal aberto rotulo="Revisar publicação" onFechar={()=>{if(!lock.current)onClose();}} variante="avisos" darkMode={dark}>
    <article className={styles.publicationReviewPanel} aria-busy={busy}>
      <header><h2>Revisar publicação</h2><button type="button" aria-label="Fechar revisão" disabled={busy} onClick={onClose}>×</button></header>
      <section>
        <small>Mercado Livre · Conta de destino</small>
        <h3>{accountName}</h3>
        <div className={styles.publicationReviewReason}><strong>{publicationReviewLabels[review.status]}</strong><p>{review.message || 'A publicação ainda não foi iniciada nesta conta.'}</p></div>
        {review.listingId && <p>Anúncio {review.listingId}</p>}
        {brandValidation && <p>Confirme que o navegador está na conta {accountName}. Nessa conta, acesse Vendas → Preferências de vendas → Validações → Validar marca.</p>}
        {review.destination==='account' && onOpenAccount && <BotaoAcaoCompacto onClick={onOpenAccount} disabled={busy}>Conferir cadastro da conta</BotaoAcaoCompacto>}
        {review.destination==='product' && review.status!=='ready' && onOpenProduct && <BotaoAcaoCompacto onClick={onOpenProduct} disabled={busy}>Corrigir cadastro</BotaoAcaoCompacto>}
        {review.listingId && onOpenListing && <BotaoAcaoCompacto onClick={onOpenListing} disabled={busy}>Conferir anúncio</BotaoAcaoCompacto>}
        {(review.destination==='account'||review.destination==='verify'||(review.listingId&&!onOpenListing))&&
          <a href="https://www.mercadolivre.com.br/anuncios" target="_blank" rel="noopener noreferrer">Abrir Mercado Livre ↗</a>}
        {review.details && <details><summary>Resposta do Mercado Livre</summary><p className={styles.publicationDiagnostic}>{review.details}</p></details>}
        {error && <p role="alert">{error}</p>}
        {canManage && review.status!=='published' && <BotaoAcaoCompacto disabled={busy} onClick={()=>void revalidate()}>{busy?'Consultando…':review.status==='uncertain'||review.status==='sending'?'Verificar envio':'Revalidar conta'}</BotaoAcaoCompacto>}
        {canManage && review.status==='ready' && onPrepare && <BotaoAcaoCompacto variante="primario" disabled={busy} onClick={onPrepare}>Preparar nesta conta</BotaoAcaoCompacto>}
      </section>
    </article>
  </CardExpandidoModal>;
}
