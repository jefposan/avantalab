'use client';
import {useEffect,useState} from 'react';
import ImportadorDespesasModal from '../components/ImportadorDespesasModal';
import type {ImportadorHostEntry} from '../lib/host-contract';
import {supabase} from '@/app/lib/supabase';
import {importadorBridgeFor,importadorAccessAllowed} from '@/services/importador-web/host-bridge.mjs';
import TransicaoNavegacaoInterna from '@/app/components/TransicaoNavegacaoInterna';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
export default function ImportadorIncorporado(){
 const [entry,setEntry]=useState<ImportadorHostEntry|null>(null),[liberado,setLiberado]=useState(false),[erro,setErro]=useState('');const [,setRevision]=useState(0);
 useEffect(()=>{const source=importadorBridgeFor(window) as ImportadorHostEntry|null;if(!source){setErro('Abra a importação pelo financeiro da Gestão.');return}setEntry(source);return source.subscribe(()=>setRevision(v=>v+1))},[]);
 useEffect(()=>{if(!entry)return;let ativo=true,usuarioId='';setLiberado(false);const timeout=setTimeout(()=>{if(ativo){setErro('A conferência do acesso demorou. Volte e tente novamente.');entry.ready()}},30000);
  const subscription=supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(usuarioId&&session?.user.id&&usuarioId!==session.user.id)){setLiberado(false);setErro('Sua sessão foi encerrada. Volte ao AvantaLab.');entry.ready()}});
  void(async()=>{try{const {data,error}=await supabase.auth.getUser();if(error||!data.user)throw Error('Sua sessão não está disponível. Volte ao AvantaLab.');usuarioId=data.user.id;
   const v=await supabase.from('usuarios_empresa').select('perfil,status,dashboard_liberada').eq('empresa_id',entry.empresaId).eq('user_id',usuarioId).eq('status','ativo').maybeSingle();if(v.error||!importadorAccessAllowed(v.data))throw Error('Seu usuário não pode importar despesas neste perfil.');
   if(ativo)setLiberado(true);
  }catch(e){if(ativo){setErro(e instanceof Error?e.message:'Não foi possível conferir o acesso.');entry.ready()}}finally{clearTimeout(timeout)}})();return()=>{ativo=false;clearTimeout(timeout);subscription.data.subscription.unsubscribe()};
 },[entry]);
 useEffect(()=>{if(liberado)entry?.ready()},[liberado,entry]);
 if(erro)return <main role="alert" className="grid min-h-screen place-content-center gap-4 bg-slate-100 p-6 text-slate-900"><p>{erro}</p><BotaoAcaoCompacto onClick={()=>entry?entry.getProps().onFechar():window.location.assign('/gestao')}>Voltar</BotaoAcaoCompacto></main>;
 if(!entry||!liberado)return <TransicaoNavegacaoInterna destino="Importador de Despesas"/>;
 return <ImportadorDespesasModal {...entry.getProps()}/>;
}
