'use client';
import {useEffect,useRef,useState} from 'react';
import TransicaoNavegacaoInterna from './TransicaoNavegacaoInterna';
import {MENSAGEM_MODULO_PRONTO,MENSAGEM_RETORNO_MODULO_EMBUTIDO} from '@/app/lib/navegacao-modulos';
type Props={aberto:boolean;empresaId:string|null;nomeEmpresa:string;darkMode:boolean;corPrimaria:string;onFechar:()=>void;rotuloFechar?:string;permitirColagem?:boolean;onAberturaConcluida?:(empresaId:string)=>void};
/** Adaptador do hospedeiro: autenticação e formulário permanecem nas fontes oficiais. */
export default function ConteudoAvantaVendasRemoto({aberto,empresaId,onFechar,onAberturaConcluida,permitirColagem}:Props){
 const frame=useRef<HTMLIFrameElement>(null);const [pronto,setPronto]=useState(false);
 useEffect(()=>{setPronto(false);},[aberto,empresaId]);
 useEffect(()=>{if(!aberto||!empresaId)return;const receber=(e:MessageEvent)=>{if(e.origin!==window.location.origin||e.source!==frame.current?.contentWindow)return;if(e.data?.type===MENSAGEM_MODULO_PRONTO&&e.data.destino==='vendas_mobile'&&e.data.empresaId===empresaId){setPronto(true);onAberturaConcluida?.(empresaId);}if(e.data?.type===MENSAGEM_RETORNO_MODULO_EMBUTIDO)onFechar();};window.addEventListener('message',receber);return()=>window.removeEventListener('message',receber);},[aberto,empresaId,onFechar,onAberturaConcluida]);
 if(!aberto||!empresaId)return null;
 return <section role="dialog" aria-label="Conteúdo AvantaVendas" className="fixed inset-0 z-[3000] bg-white">{!pronto&&<TransicaoNavegacaoInterna destino="Conteúdo AvantaVendas"/>}<iframe ref={frame} title="Conteúdo AvantaVendas" src={'/conteudo-avantavendas?empresaId='+encodeURIComponent(empresaId)+(permitirColagem?'&origem=gestao-mobile':'')} allow={permitirColagem ? 'clipboard-read' : undefined} className={'h-full w-full border-0 '+(pronto?'':'invisible')}/></section>;
}
