'use client';
import {useEffect,useState} from 'react';
import type {PerfilModulos} from '@/app/modulos/MeusModulos';
import {atualizarAcessosNavegacao} from '@/app/lib/navegacao-acessos-cliente';
import {validarSessaoDoDispositivo} from '@/app/lib/sessao-acesso-cliente';
import {solicitarRetornoAoModuloHospedeiro} from '@/app/lib/navegacao-modulos';
import AberturaModulo,{useAvisarModuloPronto} from '@/app/components/AberturaModulo';
import ModuloHeader from '@/app/components/ModuloHeader';
import NovidadesVendasModal from '@/app/components/NovidadesVendasModal';
import CarregamentoDadosModulo from '@/app/components/CarregamentoDadosModulo';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
export default function ConteudoAvantaVendas({empresaId,permitirColagem}:{empresaId:string;permitirColagem?:boolean}){
 const [perfil,setPerfil]=useState<PerfilModulos|null>(null),[erro,setErro]=useState(''),[pronto,setPronto]=useState(false),[tentativa,setTentativa]=useState(0);
 useAvisarModuloPronto('vendas_mobile',empresaId,Boolean(erro));
 const voltar=()=>{if(!solicitarRetornoAoModuloHospedeiro())window.location.assign('/gestao?empresaId='+encodeURIComponent(empresaId));};
 useEffect(()=>{let ativo=true;setPerfil(null);setErro('');setPronto(false);void(async()=>{try{
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(empresaId))throw Error('Abra o módulo pelo perfil selecionado na Gestão.');
  const dispositivo=await validarSessaoDoDispositivo(empresaId,'verificar');if(!dispositivo.ok||!dispositivo.ativa)throw Error(dispositivo.mensagem||'Confirme o acesso pela Gestão.');
  const perfis=await atualizarAcessosNavegacao(empresaId,undefined,true);const p=perfis.find(p=>p.empresa.id===empresaId&&p.modulos.some(m=>m.id==='vendas_mobile'));
  if(!p)throw Error('Conteúdo AvantaVendas não está liberado neste perfil.');if(ativo)setPerfil(p);
 }catch(e){if(ativo)setErro(e instanceof Error?e.message:'Não foi possível confirmar o acesso.');}})();return()=>{ativo=false};},[empresaId,tentativa]);
 if(erro)return <main className="grid min-h-dvh place-items-center p-6"><div role="alert"><p>{erro}</p><div className="mt-4 flex gap-3"><BotaoAcaoCompacto onClick={()=>setTentativa(v=>v+1)}>Tentar novamente</BotaoAcaoCompacto><BotaoAcaoCompacto onClick={voltar}>Voltar</BotaoAcaoCompacto></div></div></main>;
 if(!perfil)return <CarregamentoDadosModulo ativo titulo="Conteúdo AvantaVendas" mensagem="Confirmando seu acesso…"/>;
 const e=perfil.empresa;
 return <AberturaModulo modulo="vendas_mobile" titulo="Conteúdo AvantaVendas" empresaId={empresaId} pronta={pronto}>
  <main className={e.temaEscuro?'min-h-dvh bg-slate-950 text-white':'min-h-dvh bg-slate-50 text-slate-900'}>
   <ModuloHeader moduleTitle="Conteúdo AvantaVendas" empresa={{nome:e.nome,corPrimaria:e.corPrimaria,temaEscuro:e.temaEscuro,logoUrl:e.logoUrl}} onBack={voltar}/>
   <NovidadesVendasModal aberto permitirColagem={permitirColagem} empresaId={empresaId} nomeEmpresa={e.nome} darkMode={e.temaEscuro} corPrimaria={e.corPrimaria} onFechar={voltar} rotuloFechar="Início" onAberturaConcluida={id=>{if(id===empresaId)setPronto(true)}}/>
  </main>
 </AberturaModulo>;
}
