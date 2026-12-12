'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/app/lib/supabase';
import CarregamentoDadosModulo from '@/app/components/CarregamentoDadosModulo';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
export default function AbrirPreview({companyId,exit}:{companyId:string;exit:boolean}){
 const [error,setError]=useState('');
 useEffect(()=>{const controller=new AbortController();void(async()=>{try{
  const {data}=await supabase.auth.getSession();
  if(!data.session)throw Error('Abra a Gestão com sua sessão existente para validar AvantaVendas.');
  const response=await fetch('/api/validacao/avantavendas',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({companyId,mode:exit?'exit':'enter'}),signal:controller.signal,cache:'no-store'});
  if(!response.ok){const body=await response.json();throw Error(body.message||'Não foi possível abrir a validação.');}
  if(!controller.signal.aborted)window.location.assign(exit?'/gestao':'/conteudo-avantavendas?'+new URLSearchParams({empresaId:companyId}));
 }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Não foi possível abrir a validação.');}})();return()=>controller.abort();},[companyId,exit]);
 return <main className="grid min-h-dvh place-items-center p-6">{error?<div role="alert"><p>{error}</p><BotaoAcaoCompacto onClick={()=>window.location.assign('/gestao')}>Voltar à Gestão</BotaoAcaoCompacto></div>:<CarregamentoDadosModulo ativo titulo="Validação de AvantaVendas" variante="local" mensagem="Preparando validação de AvantaVendas…"/>}</main>;
}
