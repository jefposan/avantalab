'use client';
import {type CSSProperties,type FormEvent,useCallback,useEffect,useId,useState} from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import ModalConfirmacao from '@/app/components/ModalConfirmacao';
import {corTextoSobreFundo} from '@/app/lib/cores-avanta';
import type {PriceSettingsRequest} from './usePriceSettings';
import styles from './marketplaces.module.css';
const endpoint='/api/modulos/marketplaces/recebimento-pix';
export default function RecebimentoPixSettings({companyId,request}:{companyId:string;request:PriceSettingsRequest}){
 const titulo=useId();
 const [ajuda,setAjuda]=useState(false);
 const [corAjuda,setCorAjuda]=useState('#003e73');
 const [disponivel,setDisponivel]=useState(false),[ambiente,setAmbiente]=useState('producao');
 const [carteira,setCarteira]=useState(''),[chave,setChave]=useState(''),[ocupado,setOcupado]=useState(false),[erro,setErro]=useState(''),[mensagem,setMensagem]=useState('');
 const [situacao,setSituacao]=useState<{pix:boolean;cartao:boolean}|null>(null),[confirmarExclusao,setConfirmarExclusao]=useState(false);
 const [troca,setTroca]=useState<{nova:string;anterior:string}|null>(null);
 const conferir=useCallback(async(signal?:AbortSignal)=>{
  const resultado=await request('/api/modulos/marketplaces/recebimento-pwa-status?'+new URLSearchParams({empresaId:companyId}),{signal:signal??AbortSignal.timeout(15000)}) as {pix?:unknown;cartao?:unknown};
  if(signal?.aborted)return;
  if(typeof resultado.pix!=='boolean'||typeof resultado.cartao!=='boolean')throw Error('Não foi possível confirmar a disponibilidade das compras.');
  setSituacao({pix:resultado.pix,cartao:resultado.cartao});
 },[companyId,request]);
 useEffect(()=>{const controller=new AbortController();void request(endpoint+'?'+new URLSearchParams({empresaId:companyId}),{signal:controller.signal}).then(async resultado=>{
  if(controller.signal.aborted)return;
  const dados=resultado as {ambiente?:string;conta?:{carteira_id?:string}};
  setAmbiente(dados.ambiente??'producao');setCarteira(dados.conta?.carteira_id??'');setDisponivel(true);
  if(dados.ambiente==='producao')try{await conferir(controller.signal);}catch{if(!controller.signal.aborted)setSituacao(null);}
 }).catch(e=>{if(!controller.signal.aborted&&e?.status!==404)setErro(e instanceof Error?e.message:'Não foi possível consultar a conta.');});return()=>controller.abort();},[companyId,request,conferir]);
 async function ativar(nova:string,anterior:string){
  const ativacao=await request(endpoint,{method:'PATCH',body:JSON.stringify({empresaId:companyId,acao:'ativar-conta',carteira:nova,carteiraAtual:anterior||null})}) as {conta?:{carteira_id?:string}};
  if(ativacao.conta?.carteira_id!==nova)throw Error('Não foi possível confirmar a conta validada.');
  setCarteira(nova);setChave('');setTroca(null);setMensagem('Conta validada.');
  await conferir().catch(()=>setSituacao(null));
 }
 async function validar(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(ocupado||!chave.trim())return;setOcupado(true);setErro('');setMensagem('');
  try{
   const validacao=await request(endpoint,{method:'POST',body:JSON.stringify({empresaId:companyId,chave:chave.trim()})}) as {jaAtiva?:boolean;conta?:{carteira_id?:string};preparada?:{carteira_id?:string}};
   if(validacao.jaAtiva){setChave('');setMensagem('Conta já ativa.');await conferir().catch(()=>setSituacao(null));return;}
   const nova=validacao.preparada?.carteira_id??validacao.conta?.carteira_id;
   if(!nova)throw Error('O Asaas não confirmou a conta.');
   if(ambiente==='producao'&&carteira&&nova!==carteira){setTroca({nova,anterior:carteira});return;}
   if(ambiente==='producao')await ativar(nova,carteira);else{setCarteira(nova);setChave('');setMensagem('Conta validada.');}
  }catch(e){setErro(e instanceof Error?e.message:'Não foi possível validar e salvar a conta.');}finally{setOcupado(false);}
 }
 async function confirmarTroca(){if(!troca||ocupado)return;setOcupado(true);setErro('');try{await ativar(troca.nova,troca.anterior);}catch(e){setErro(e instanceof Error?e.message:'Não foi possível alterar a conta.');}finally{setOcupado(false);}}
 async function excluir(){
  if(ocupado||!carteira)return;setOcupado(true);setErro('');setMensagem('');
  try{
   await request(endpoint,{method:'PATCH',body:JSON.stringify({empresaId:companyId,acao:'excluir-conta',carteira})});
   setCarteira('');setChave('');setSituacao({pix:false,cartao:false});setMensagem('Conta removida do APP. Novas compras pelo Asaas estão desativadas.');setConfirmarExclusao(false);
  }catch(e){setErro(e instanceof Error?e.message:'Não foi possível excluir o vínculo da conta.');}finally{setOcupado(false);}
 }
 if(!disponivel)return erro?<p role="alert">{erro}</p>:null;
 return <section className={styles.priceUsersSector} aria-labelledby={titulo}>
  <div className={styles.priceUsersHeading}><h3 id={titulo}>Conta de recebimento do APP</h3></div>
  <p className={styles.appReceivingStatus} data-active={!!(carteira&&situacao?.pix&&situacao.cartao)} role="status"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{color:carteira&&situacao?.pix&&situacao.cartao?'#15803d':'#64748b'}}><circle cx="12" cy="12" r="9"/>{carteira&&situacao?.pix&&situacao.cartao?<path d="m8 12 3 3 5-6"/>:<path d="M8 12h8"/>}</svg><span>{carteira&&situacao?.pix&&situacao.cartao?'Conta Ativa, compras por Pix e cartão disponíveis no APP.':!carteira?'Conta inativa. Vincule uma conta para habilitar as compras no APP.':situacao?'Conta vinculada. Compras temporariamente indisponíveis no APP.':'Conferindo a disponibilidade das compras no APP…'}</span></p>
  <form className={styles.appReceivingForm} onSubmit={validar}>
   <label>Chave de produção do Asaas<input required type="password" autoComplete="new-password" value={chave} onChange={e=>setChave(e.target.value)} disabled={ocupado}/></label>
   <div className={styles.appReceivingActions}>
    <BotaoAcaoCompacto type="button" somenteIcone variante="discreto" className={styles.appReceivingInfo} aria-label="Como obter a chave de produção do Asaas" onClick={e=>{setCorAjuda(getComputedStyle(e.currentTarget).getPropertyValue('--brand').trim()||'#003e73');setAjuda(true);}}><span aria-hidden="true">ⓘ</span></BotaoAcaoCompacto>
    <BotaoAcaoCompacto type="submit" variante="primario" disabled={ocupado||!chave.trim()}>{ocupado?'Aguarde…':'Validar e salvar conta'}</BotaoAcaoCompacto>
    <BotaoAcaoCompacto type="button" disabled={ocupado} onClick={()=>window.open('https://www.asaas.com/conta-digital','_blank','noopener,noreferrer')}>Criar conta</BotaoAcaoCompacto>
    <BotaoAcaoCompacto type="button" variante="destrutivo" disabled={ocupado||!carteira} onClick={()=>setConfirmarExclusao(true)}>Excluir conta</BotaoAcaoCompacto>
   </div>
  </form>
  {mensagem&&<p role="status">{mensagem}</p>}{erro&&<p role="alert">{erro}</p>}
  {ajuda&&<CardExpandidoModal aberto rotulo="Como vincular sua conta Asaas" variante="compacto" onFechar={()=>setAjuda(false)}><section className={styles.appReceivingHelp} style={{'--brand':corAjuda,'--av-action-on-brand':corTextoSobreFundo(corAjuda)} as CSSProperties} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setAjuda(false);}}}><header><h3>Como vincular sua conta Asaas</h3><BotaoAcaoCompacto somenteIcone aria-label="Fechar instruções" onClick={()=>setAjuda(false)}>×</BotaoAcaoCompacto></header><div className={styles.appReceivingHelpBody}><ol><li><strong>Acesse sua conta.</strong> Entre no Asaas pelo navegador com um usuário administrador.</li><li><strong>Encontre as chaves.</strong> No menu do usuário, acesse <strong>Integrações → Chaves de API</strong>.</li><li><strong>Gere a chave.</strong> Escolha o ambiente de <strong>Produção</strong> para o APP, sem permissão de saques.</li><li><strong>Autorize a criação.</strong> Confirme pelo Token App ou SMS, se solicitado.</li><li><strong>Copie e guarde.</strong> O Asaas exibe a chave somente uma vez.</li><li><strong>Vincule ao APP.</strong> Cole no campo e toque em <strong>Validar e salvar conta</strong>.</li></ol><p className={styles.appReceivingHelpNote}>Se a conta já estiver ativa, o vínculo será mantido. Uma conta diferente só será ativada após sua confirmação.</p><a href="https://central.ajuda.asaas.com/hc/pt-br/articles/33618186066331-Como-gerar-uma-nova-chave-de-API-no-Asaas" target="_blank" rel="noopener noreferrer">Ver instruções oficiais do Asaas ↗</a></div></section></CardExpandidoModal>}
  <ModalConfirmacao aberto={!!troca} titulo="Alterar conta de recebimento?" mensagem="O Asaas confirmou uma conta diferente da atual. Deseja usá-la para receber os próximos pedidos? Os pedidos anteriores continuarão vinculados à conta original." textoConfirmar="Alterar conta" carregando={ocupado} variante="primaria" aoConfirmar={confirmarTroca} aoCancelar={()=>{setTroca(null);setChave('');}}/>
  <ModalConfirmacao aberto={confirmarExclusao} titulo="Excluir conta de recebimento do APP?" mensagem="Os botões de compra pelo Asaas deste perfil ficarão cinza e sem clique. A conta bancária não será encerrada; os pedidos existentes continuarão sendo acompanhados." textoConfirmar="Excluir conta do APP" carregando={ocupado} variante="destrutiva" aoConfirmar={excluir} aoCancelar={()=>setConfirmarExclusao(false)}/>
 </section>;
}
