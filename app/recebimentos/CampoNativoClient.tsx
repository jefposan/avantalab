'use client';
import {useCallback,useEffect,useMemo,useState} from 'react';
import {supabase} from '@/app/lib/supabase';
import RecebimentosClient from './RecebimentosClient';
import {criarRepoSupabase} from './data/repo';
import TransicaoNavegacaoInterna from '@/app/components/TransicaoNavegacaoInterna';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import {campoAdminAccessAllowed} from '@/services/campo-web/native-session.mjs';
type Acesso={empresa:{id:string;nome:string;corPrimaria:string;temaEscuro:boolean};perfil:string};
export default function CampoNativoClient({empresaId,ponte}:{empresaId:string;ponte:string}){
 const [acesso,setAcesso]=useState<Acesso|null>(null),[erro,setErro]=useState('');
 const emitir=useCallback((action:'ready'|'close')=>{if(window.parent!==window&&/^[0-9a-f-]{36}$/i.test(ponte))window.parent.postMessage({type:'avanta:campo:nativo:v1',empresaId,ponte,action},window.location.origin)},[empresaId,ponte]);
 const repo=useMemo(()=>acesso?criarRepoSupabase(acesso.empresa.id):null,[acesso]);
 const voltar=()=>{if(window.parent!==window)emitir('close');else window.location.assign('/recebimentos?empresaId='+encodeURIComponent(empresaId))};
 useEffect(()=>{let ativo=true,usuarioId='';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);setAcesso(null);setErro('');
  const subscription=supabase.auth.onAuthStateChange((e,session)=>{if(e==='SIGNED_OUT'||(usuarioId&&session?.user.id&&session.user.id!==usuarioId)){controller.abort();setAcesso(null);setErro('Sua sessão foi encerrada. Volte ao AvantaLab.');emitir('ready')}});
  void(async()=>{try{
   if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(empresaId))throw Error('Perfil não identificado.');
   const {data}=await supabase.auth.getSession();if(!data.session)throw Error('Sua sessão não está disponível. Volte ao AvantaLab.');usuarioId=data.session.user.id;
   const r=await fetch('/api/modulos/acesso?'+new URLSearchParams({empresaId,moduloId:'recebimentos_presencial'}),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store',signal:controller.signal});const json=await r.json();
   if(!r.ok||!campoAdminAccessAllowed(json,empresaId))throw Error(json.mensagem||'Seu perfil não pode administrar Operações de Campo.');
   if(ativo&&!controller.signal.aborted)setAcesso(json as Acesso);
  }catch(e){if(ativo){setErro(e instanceof Error?e.message:'Não foi possível abrir Operações de Campo.');emitir('ready')}}finally{clearTimeout(timer)}})();
  return()=>{ativo=false;controller.abort();clearTimeout(timer);subscription.data.subscription.unsubscribe()};
 },[empresaId,emitir]);
 if(erro)return <main role="alert" className="grid min-h-screen place-content-center gap-4 bg-slate-100 p-6 text-slate-900"><p>{erro}</p><BotaoAcaoCompacto onClick={voltar}>Voltar</BotaoAcaoCompacto></main>;
 if(!acesso||!repo)return <TransicaoNavegacaoInterna destino="Operações de Campo"/>;
 return <RecebimentosClient key={empresaId} repo={repo} integrado perfilInicial={acesso.perfil==='gestor_master'?'gestor':'administrador'} darkMode={acesso.empresa.temaEscuro} corPrimaria={acesso.empresa.corPrimaria} nomeEmpresa={acesso.empresa.nome} rascunhoEscopo={`app:${empresaId}`} onAberturaConcluida={()=>emitir('ready')}/>;
}
