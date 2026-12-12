'use client';
import {useEffect,useRef,useState,type ComponentProps} from 'react';
import type PontoAdminModal from './PontoAdminModal';
export type {AbaPontoAdmin,DocumentoRepP,EstadoAssinaturaPonto,EventoAuditoriaPonto,FuncionarioFacialPonto,FuncionarioPonto,PontoConfig,PontoDiaNaoUtil,ResultadoCobrancaFacial} from './PontoAdminModal';
import TransicaoNavegacaoInterna from './TransicaoNavegacaoInterna';
import BotaoAcaoCompacto from './BotaoAcaoCompacto';
import {readPontoBridge} from '@/services/ponto-web/admin-bridge.mjs';
type Props=ComponentProps<typeof PontoAdminModal>;
/** Apenas apresentação: nenhuma sessão, senha ou callback financeiro é enviado à moldura. */
export default function PontoAdminRemoto(props:Props){
 const empresaId=props.rascunhoEscopo.split(':').at(-1)||'';const frame=useRef<HTMLIFrameElement>(null);const callbacks=useRef(props);callbacks.current=props;
 const [tentativa,setTentativa]=useState(0),[pronto,setPronto]=useState(false),[erro,setErro]=useState(false);
 const [ponte,setPonte]=useState('');
 useEffect(()=>{setPonte(props.aberto?crypto.randomUUID():'')},[empresaId,tentativa,props.aberto]);
 useEffect(()=>{if(!props.aberto||!ponte)return;setPronto(false);setErro(false);const timer=setTimeout(()=>setErro(true),60000);
  const receber=(e:MessageEvent)=>{const d=readPontoBridge(e,{origin:window.location.origin,source:frame.current?.contentWindow,empresaId,ponte});if(!d)return;if(d.action==='ready'){clearTimeout(timer);setPronto(true);setErro(false)}else callbacks.current.onFechar()};
  window.addEventListener('message',receber);return()=>{clearTimeout(timer);window.removeEventListener('message',receber)};
 },[props.aberto,empresaId,ponte]);
 if(!props.aberto)return null;
 const params=new URLSearchParams({empresaId,ponte,aba:props.abaInicial||'lista'});if(props.relatorioInicial){params.set('funcionario',props.relatorioInicial.funcionarioUserId);params.set('data',props.relatorioInicial.data)}
 return <section role="dialog" aria-label="Controle de Ponto" className="fixed inset-0 z-[3000]">{!pronto&&!erro&&<TransicaoNavegacaoInterna destino="Controle de Ponto"/>}{erro&&<div role="alert" className="m-auto max-w-md rounded-xl bg-white p-6 text-slate-900"><p>Não foi possível abrir o Controle de Ponto.</p><BotaoAcaoCompacto onClick={()=>setTentativa(v=>v+1)}>Tentar novamente</BotaoAcaoCompacto><BotaoAcaoCompacto onClick={props.onFechar}>Voltar</BotaoAcaoCompacto></div>}{ponte&&<iframe ref={frame} key={ponte} title="Administração do Controle de Ponto" src={'/ponto/administracao?'+params} allow="geolocation" style={{height:'100%',width:'100%',border:0,visibility:pronto&&!erro?'visible':'hidden'}}/>}</section>;
}
