'use client';
import {useEffect,useState,type RefObject} from 'react';
import styles from './IndicadorPuxarAtualizar.module.css';

type Props={distancia:number;atualizando:boolean;limite?:number;cabecalhoRef?:RefObject<HTMLElement|null>};
/** Versão React do indicador de atualização da Gestão mobile. Não executa a atualização. */
export default function IndicadorPuxarAtualizar({distancia,atualizando,limite=60,cabecalhoRef}:Props){
 const ativo=distancia>2||atualizando;
 const [topo,setTopo]=useState(72);
 useEffect(()=>{
  if(!ativo)return;
  const posicionar=()=>setTopo(Math.min(Math.round((cabecalhoRef?.current?.getBoundingClientRect().bottom??8)+64),Math.max(0,window.innerHeight-250)));
  posicionar();window.addEventListener('resize',posicionar);window.addEventListener('scroll',posicionar,{passive:true});
  const observer=new ResizeObserver(posicionar);if(cabecalhoRef?.current)observer.observe(cabecalhoRef.current);
  return()=>{window.removeEventListener('resize',posicionar);window.removeEventListener('scroll',posicionar);observer.disconnect();};
 },[ativo,cabecalhoRef]);
 useEffect(()=>{
  if(!atualizando)return;
  const anterior=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  return()=>{document.documentElement.style.overflow=anterior;};
 },[atualizando]);
 if(!ativo)return null;
 const progresso=atualizando?1:Math.max(0,Math.min(distancia/limite,1));
 const equivalente=progresso*280;
 const aviso=Math.max(0,Math.min((equivalente-20)/36,1));
 const fundo=atualizando ? .84 : .16+.42*Math.min(equivalente/56,1)+.18*progresso;
 const texto=atualizando?'Recarregando...':progresso>=1?'Recarregar':'Puxe para atualizar';
 return <div className={styles.camada} data-atualizando={atualizando} style={{pointerEvents:atualizando?'auto':'none'}}>
  <div className={styles.fundo} style={{opacity:fundo}} aria-hidden="true"/>
  <div className={styles.indicador} role="status" aria-live="polite" aria-label={texto} aria-busy={atualizando} style={{top:topo,opacity:atualizando?1:Math.max(.28,Math.min(equivalente/36,1)),transform:`translate(-50%,${Math.round(96*progresso)}px)`}}>
   <span className={`${styles.anel} ${!atualizando&&progresso>=1?styles.pronto:''}`} style={{transform:`scale(${.84+.16*aviso})`}} aria-hidden="true">
    <svg className={`${styles.svg} ${atualizando?styles.girando:''}`} width="88" height="88" viewBox="0 0 88 88" fill="none">
     <circle cx="44" cy="44" r="36" stroke="rgba(255,255,255,.22)" strokeWidth="9"/>
     <circle cx="44" cy="44" r="36" stroke="#38bdf8" strokeWidth="9" strokeLinecap="round" strokeDasharray={atualizando?'63 163.2':'226.2'} strokeDashoffset={atualizando?0:226.2*(1-progresso)}/>
    </svg>
    <span className={styles.simbolo} style={{transform:`rotate(${Math.round(260*progresso)}deg)`}}>↻</span>
   </span>
   <span className={styles.texto} style={{opacity:atualizando?1:equivalente>=20?Math.max(.35,aviso):0}}>{texto}</span>
  </div>
 </div>;
}
