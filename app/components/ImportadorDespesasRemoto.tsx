'use client';
import {useEffect,useRef,useState} from 'react';
import {supabase} from '@/app/lib/supabase';
import type {ImportadorHostProps,ImportadorHostEntry} from '@/app/modules/importador-despesas/lib/host-contract';
export {existeRascunhoImportador} from '@/app/modules/importador-despesas/lib/rascunho';
import {importadorBridgeKey} from '@/services/importador-web/host-bridge.mjs';
import TransicaoNavegacaoInterna from './TransicaoNavegacaoInterna';
import BotaoAcaoCompacto from './BotaoAcaoCompacto';
/** Acesso transitório em memória, só para a moldura de mesma origem. Nunca usa arquivo, senha ou token na URL. */
export default function ImportadorDespesasRemoto(props:ImportadorHostProps){
 const current=useRef(props);current.current=props;const frame=useRef<HTMLIFrameElement>(null),listeners=useRef(new Set<()=>void>());
 const [aberto,setAberto]=useState(false),[ponte,setPonte]=useState(''),[pronto,setPronto]=useState(false),[erro,setErro]=useState(false),[tentativa,setTentativa]=useState(0);
 useEffect(()=>{if(props.arquivo||props.retomarRascunho)setAberto(true)},[props.arquivo,props.retomarRascunho]);
 useEffect(()=>{for(const notify of listeners.current)notify()},[props]);
 useEffect(()=>{if(!aberto)return;setPronto(false);setErro(false);const id=crypto.randomUUID();const host=window as unknown as Record<string,Map<string,ImportadorHostEntry>|undefined>;const registry=host[importadorBridgeKey]||(host[importadorBridgeKey]=new Map());const timer=setTimeout(()=>setErro(true),60000);
  const entry:ImportadorHostEntry={empresaId:props.empresaId,frameWindow:()=>frame.current?.contentWindow||null,getClient:()=>supabase,getProps:()=>({...current.current,onFechar:()=>{setAberto(false);setPonte('');current.current.onFechar()}}),subscribe:fn=>{listeners.current.add(fn);return()=>{listeners.current.delete(fn)}},ready:()=>{clearTimeout(timer);setPronto(true);setErro(false)}};
  registry.set(id,entry);setPonte(id);return()=>{clearTimeout(timer);registry.delete(id);listeners.current.clear()};
 },[aberto,props.empresaId,tentativa]);
 if(!aberto)return null;
 return <section role="dialog" aria-label="Importador de Despesas" className="fixed inset-0 z-[1500]">{!pronto&&!erro&&<TransicaoNavegacaoInterna destino="Importador de Despesas"/>}{erro&&<div role="alert" className="m-auto max-w-md rounded-xl bg-white p-6 text-slate-900"><p>Não foi possível abrir o importador.</p><BotaoAcaoCompacto onClick={()=>setTentativa(v=>v+1)}>Tentar novamente</BotaoAcaoCompacto><BotaoAcaoCompacto onClick={()=>{setAberto(false);setPonte('');props.onFechar()}}>Voltar</BotaoAcaoCompacto></div>}{ponte&&<iframe ref={frame} key={ponte} title="Conferência de despesas" src={'/importador-despesas/incorporado?'+new URLSearchParams({empresaId:props.empresaId,ponte})} style={{height:'100%',width:'100%',border:0,visibility:pronto&&!erro?'visible':'hidden'}}/>}</section>;
}
