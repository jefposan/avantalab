'use client';

import { useRef, type MouseEvent } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import { offerMoney, type Offer } from '@/app/modules/ofertas/catalog';
import styles from './catalog.module.css';

export default function DestaqueDialog({ offers, activeId, onSelect, onClose, onOpen, preservePage }: {
 offers: Offer[];
 activeId?: string;
 onSelect: (id: string) => void;
 onClose: () => void;
 onOpen?: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
 preservePage?: boolean;
}) {
 const promoTouch = useRef<{x:number;y:number}|null>(null);
 const featuredOffers = offers;
 const currentPromo = Math.max(0, featuredOffers.findIndex(offer=>offer.id===activeId));
 const featuredOffer = featuredOffers[currentPromo];
 const priceCents = featuredOffer?.clearance?.priceCents;
 if (!priceCents) return null;
 function changePromo(direction: number) {
  onSelect(featuredOffers[(currentPromo+direction+featuredOffers.length)%featuredOffers.length].id);
 }
 return <CardExpandidoModal aberto rotulo="Oferta em destaque" onFechar={onClose} variante="compacto">
      <div className={styles.promoPopup}>
        <section className={styles.promoCard}
          onTouchStart={event=>{
            const touch=event.touches[0];
            promoTouch.current=event.touches.length===1 && touch ? {x:touch.clientX,y:touch.clientY} : null;
          }}
          onTouchCancel={()=>{promoTouch.current=null;}}
          onTouchEnd={event=>{
            const start=promoTouch.current;
            promoTouch.current=null;
            const end=event.changedTouches[0];
            if (!start || !end) return;
            const dx=end.clientX-start.x;
            const dy=end.clientY-start.y;
            if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) changePromo(dx<0?1:-1);
          }}>
          <div className={styles.promoImage}>
            {featuredOffer.image&&<img src={featuredOffer.image} alt="" referrerPolicy="no-referrer"/>}
            <span className={styles.promoRibbon}>Oferta</span>
          </div>
          <div className={styles.promoContent}>
            <h2>{featuredOffer.name}</h2>
            <div className={styles.promoPrices}>
              {featuredOffer.referenceCents !== null && featuredOffer.referenceCents > priceCents &&
                <span>De <del>{offerMoney(featuredOffer.referenceCents)}</del></span>}
              <strong><small>Por</small> {offerMoney(priceCents)}</strong>
            </div>
            <a className={styles.promoOfferLink} href={`/ofertas/saldao-aline?oferta=${encodeURIComponent(featuredOffer.id)}`}
              target={preservePage ? '_blank' : undefined}
              rel={preservePage ? 'noopener' : undefined}
              onClick={event=>{
                onClose();
                if (!preservePage) onOpen?.(event,featuredOffer.id);
              }}>Ver oferta <span aria-hidden="true">›</span></a>
          </div>
        </section>
        <div className={styles.promoControls}>
        {featuredOffers.length>1&&<nav className={styles.promoNavigation} aria-label="Navegar pelas ofertas em destaque">
          <BotaoAcaoCompacto somenteIcone variante="discreto" aria-label="Oferta anterior" onClick={()=>changePromo(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
          </BotaoAcaoCompacto>
          <span role="status" aria-live="polite">{currentPromo+1} de {featuredOffers.length}</span>
          <BotaoAcaoCompacto somenteIcone variante="discreto" aria-label="Próxima oferta" onClick={()=>changePromo(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
          </BotaoAcaoCompacto>
        </nav>}
        <BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.promoClose} aria-label="Fechar oferta em destaque" onClick={onClose}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </BotaoAcaoCompacto>
        </div>
      </div>
    </CardExpandidoModal>;
}
