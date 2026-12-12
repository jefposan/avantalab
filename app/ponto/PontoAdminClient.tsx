'use client';
import {useCallback,useEffect,useState} from 'react';
import {supabase} from '@/app/lib/supabase';
import PontoAdminWorkspace from './PontoAdminWorkspace';
import type {AbaPontoAdmin} from '@/app/components/PontoAdminModal';
import TransicaoNavegacaoInterna from '@/app/components/TransicaoNavegacaoInterna';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import {destinoInicioModulo} from '@/app/lib/retorno-modulos';
import {pontoAdminAccessAllowed} from '@/services/ponto-web/admin-bridge.mjs';
type Props={empresaId:string;ponte:string;aba:AbaPontoAdmin;relatorioInicial:{funcionarioUserId:string;data:string}|null};
export default function PontoAdminClient({empresaId,ponte,aba,relatorioInicial}:Props){
 const [acesso,setAcesso]=useState<{id:string;darkMode:boolean}|null>(null),[erro,setErro]=useState('');
 const emitir=useCallback((action:'ready'|'close')=>{if(window.parent!==window&&/^[0-9a-f-]{36}$/i.test(ponte))window.parent.postMessage({type:'avanta:ponto:admin:v1',empresaId,ponte,action},window.location.origin)},[empresaId,ponte]);
 const voltar=()=>{if(window.parent!==window)emitir('close');else window.location.assign(destinoInicioModulo(empresaId))};
 useEffect(()=>{let ativo=true;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);let usuarioId='';setAcesso(null);setErro('');
  const subscription=supabase.auth.onAuthStateChange((e,session)=>{if(e==='SIGNED_OUT'||(usuarioId&&session?.user.id&&session.user.id!==usuarioId)){controller.abort();setAcesso(null);setErro('Sua sessão foi encerrada. Volte ao AvantaLab.');emitir('ready')}});
  void(async()=>{try{
   if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(empresaId))throw Error('Perfil não identificado.');
   const {data}=await supabase.auth.getSession();if(!data.session)throw Error('Sua sessão não está disponível. Volte ao AvantaLab.');usuarioId=data.session.user.id;
   const r=await fetch('/api/modulos/acesso?'+new URLSearchParams({empresaId,moduloId:'ponto'}),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store',signal:controller.signal});const json=await r.json();
   if(!r.ok||!pontoAdminAccessAllowed(json,empresaId))throw Error(json.mensagem||'Seu perfil não pode administrar o Controle de Ponto.');
   const vinculo=await supabase.from('usuarios_empresa').select('id').eq('user_id',data.session.user.id).eq('empresa_id',empresaId).eq('status','ativo').maybeSingle();
   if(vinculo.error||!vinculo.data)throw Error('Não foi possível conferir seu vínculo com este perfil.');
   if(ativo&&!controller.signal.aborted)setAcesso({id:vinculo.data.id,darkMode:json.empresa.temaEscuro===true});
  }catch(e){if(ativo){setErro(e instanceof Error?e.message:'Não foi possível abrir o Controle de Ponto.');emitir('ready')}}finally{clearTimeout(timer)}})();
  return()=>{ativo=false;controller.abort();clearTimeout(timer);subscription.data.subscription.unsubscribe()};
 },[empresaId,emitir]);
 if(erro)return <main role="alert" className="grid min-h-screen place-content-center gap-4 bg-slate-100 p-6 text-slate-900"><p>{erro}</p><BotaoAcaoCompacto onClick={voltar}>Voltar</BotaoAcaoCompacto></main>;
 if(!acesso)return <TransicaoNavegacaoInterna destino="Controle de Ponto"/>;
 return <PontoAdminWorkspace key={empresaId+':'+acesso.id} empresaId={empresaId} acessoUsuarioAtualId={acesso.id} darkMode={acesso.darkMode} abaInicial={aba} relatorioInicial={relatorioInicial} onFechar={voltar} onPronto={()=>emitir('ready')}/>;
}
