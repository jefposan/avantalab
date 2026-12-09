'use client';
import {useCallback,useEffect, useRef, useState} from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import styles from './catalog.module.css';
export default function GaleriaProduto({nome, imagens,onPronta}: {nome: string; imagens: string[]; onPronta?:()=>void}) {
 const capa=useRef<HTMLImageElement>(null);
 const informar=useCallback(()=>{const img=capa.current;if(!img||!img.complete)return;void img.decode().catch(()=>{}).then(()=>onPronta?.());},[onPronta]);
 useEffect(()=>{informar();const tempo=setTimeout(()=>onPronta?.(),15000);return()=>clearTimeout(tempo);},[imagens[0],informar,onPronta]);
 const trilho=useRef<HTMLDivElement>(null),[atual,setAtual]=useState(0);
 useEffect(()=>{setAtual(0);if(trilho.current)trilho.current.scrollLeft=0;},[nome,imagens.join('|')]);
 function ir(indice: number){const el=trilho.current;if(el)el.scrollTo({left:indice*el.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 if(!imagens.length)return <div className={styles.photo}><span>Foto indisponível</span></div>;
 return <section className={styles.gallery} aria-label={'Fotos de '+nome} aria-roledescription="galeria">
  <div ref={trilho} className={styles.galleryTrack} tabIndex={0} aria-label="Deslize para ver todas as fotos" onKeyDown={evento=>{if(evento.key==='ArrowRight'){evento.preventDefault();ir(Math.min(imagens.length-1,atual+1));}if(evento.key==='ArrowLeft'){evento.preventDefault();ir(Math.max(0,atual-1));}}} onScroll={()=>{const el=trilho.current;if(el?.clientWidth)setAtual(Math.round(el.scrollLeft/el.clientWidth));}}>
   {imagens.map((src,indice)=><div className={styles.gallerySlide} key={src}><img ref={indice===0?capa:undefined} onLoad={indice===0?informar:undefined} onError={indice===0?()=>onPronta?.():undefined} src={src} alt={`${nome} — foto ${indice+1} de ${imagens.length}`} loading="eager" decoding="async" referrerPolicy="no-referrer"/></div>)}
  </div>
  {imagens.length>1&&<div className={styles.galleryControls}><BotaoAcaoCompacto somenteIcone aria-label="Foto anterior" disabled={atual===0} onClick={()=>ir(atual-1)}>‹</BotaoAcaoCompacto><span role="status">Foto {atual+1} de {imagens.length}</span><BotaoAcaoCompacto somenteIcone aria-label="Próxima foto" disabled={atual===imagens.length-1} onClick={()=>ir(atual+1)}>›</BotaoAcaoCompacto></div>}
 </section>;
}
