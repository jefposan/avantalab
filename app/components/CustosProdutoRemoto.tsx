'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import type CustosClient from '@/app/custos/CustosClient';
import type {ComponentProps} from 'react';
import CarregamentoDadosModulo from './CarregamentoDadosModulo';
import BotaoAcaoCompacto from './BotaoAcaoCompacto';
import {readProductBridgeMessage} from '@/services/custos-web/product-bridge.mjs';
type Props=ComponentProps<typeof CustosClient>;
/** Ponte de apresentação. A tela oficial reconfirma sessão, vínculo e permissão; mensagens não concedem acesso. */
export default function CustosProdutoRemoto({companyId,initialProductId,initialNewType,onProductSaved,onProductCancel,onProductDirtyChange,onProductBusyChange}:Props){
 const frame=useRef<HTMLIFrameElement>(null);const [tentativa,setTentativa]=useState(0),[pronto,setPronto]=useState(false),[erro,setErro]=useState(false);
 const ponte=useMemo(()=>crypto.randomUUID(),[companyId,initialProductId,initialNewType,tentativa]);
 const callbacks=useRef({onProductSaved,onProductCancel,onProductDirtyChange,onProductBusyChange});callbacks.current={onProductSaved,onProductCancel,onProductDirtyChange,onProductBusyChange};
 useEffect(()=>{setPronto(false);setErro(false);const timer=setTimeout(()=>setErro(true),60000);const receber=(e:MessageEvent)=>{
  const event=readProductBridgeMessage(e,{origin:window.location.origin,source:frame.current?.contentWindow,companyId,bridgeId:ponte});if(!event)return;
  if(event.action==='ready'){clearTimeout(timer);setPronto(true);setErro(false);return;}
  const c=callbacks.current;
  if(event.action==='alterado')c.onProductDirtyChange?.(event.value);
  if(event.action==='ocupado')c.onProductBusyChange?.(event.value);
  if(event.action==='cancelar')c.onProductCancel?.();
  if(event.action==='salvo')c.onProductSaved?.(event.value);
 };window.addEventListener('message',receber);return()=>{clearTimeout(timer);window.removeEventListener('message',receber);};},[companyId,ponte]);
 const params=new URLSearchParams({empresaId:companyId,ponte});if(initialProductId)params.set('produtoId',initialProductId);if(initialNewType)params.set('novo',initialNewType);
 return <section aria-label="Cadastro de produto" style={{height:'min(70dvh, 760px)',minHeight:320,position:'relative'}}>{!pronto&&!erro&&<CarregamentoDadosModulo ativo variante="local" titulo="Cadastro de produto" mensagem="Carregando cadastro do produto…"/>}{erro&&<div role="alert"><p>Não foi possível concluir a abertura. Tente novamente.</p><BotaoAcaoCompacto onClick={()=>setTentativa(v=>v+1)}>Tentar novamente</BotaoAcaoCompacto><BotaoAcaoCompacto onClick={()=>callbacks.current.onProductCancel?.()}>Voltar</BotaoAcaoCompacto></div>}<iframe key={ponte} ref={frame} title="Cadastro de produto — Custos" src={'/custos/produto?'+params} style={{width:'100%',height:'100%',border:0,visibility:pronto&&!erro?'visible':'hidden'}}/></section>;
}
