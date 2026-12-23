'use client';
import {legendaCompartilhamento} from './compartilhar-oferta';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import usePuxarParaAtualizar from '@/app/hooks/usePuxarParaAtualizar';
import IndicadorPuxarAtualizar from '@/app/components/IndicadorPuxarAtualizar';
import LoadingPontos from '@/app/components/LoadingPontos';
import CampoBusca from '@/app/components/CampoBusca';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import DestaqueDialog from './DestaqueDialog';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import InstalarPwa from '@/app/components/InstalarPwa';
import useInstalacaoPwa from '@/app/hooks/useInstalacaoPwa';
import {encontrarNovoDestaque, ofertaEmDestaque} from '@/app/modules/ofertas/destaques';
import {normalizarTexto} from '@/app/lib/formatters';
import {OFFERS_CONTACTS,OFFERS_GROUP,offerMoney,offerSharePrice,offerContactUrl,type Offer} from '@/app/modules/ofertas/catalog';
import styles from './catalog.module.css';
import GaleriaProduto from './GaleriaProduto';
import PixModal from './PixModal';
import ContaComprador, { intencaoComprador, type PerfilComprador, type RascunhoComprador } from './ContaComprador';
import { apiComprador, authComprador } from './comprador-cliente';
import type { Session } from '@supabase/supabase-js';
import type { TaxaCartao } from '@/app/modules/ofertas/parcelamento-cartao';
import RodapeCompra from './RodapeCompra';
import type { VendedorPublico } from './vendedorPublico';
type Metodo = 'PIX' | 'CREDIT_CARD';
type Compra = {oferta: Offer; canal: 'online' | 'saldao'; total: number};
type Data={offers:Offer[];updatedAt:string;pixAtivo?:boolean;pagamentoOficial?:boolean;pagamentoTeste?:boolean;contaComprador?:boolean;faturaCartao?:boolean;pagamentoIndisponivel?:boolean;taxasCartao?:{ateSeis: TaxaCartao; ateDez: TaxaCartao};taxasCartaoTeste?:{ateSeis: TaxaCartao; ateDez: TaxaCartao}};
export default function Catalog({vendedor,ofertaInicial=''}: {vendedor: VendedorPublico | null; ofertaInicial?: string}){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name'),[limit,setLimit]=useState(12),[selected,setSelected]=useState<{id:string;name:string;marketplace:string;shareUrl?:string}|null>(null),[contacts,setContacts]=useState<{offerId?:string}|null>(null);
 const seenFeatured=useRef(new Set<string>());
 const featuredSnapshotSeen=useRef(false);
 const [promoId,setPromoId]=useState<string>();
 const [pix,setPix]=useState<(Compra & {metodo: Metodo})|null>(null);
 const [compra,setCompra]=useState<Compra|null>(null);
 const [metodo,setMetodo]=useState<Metodo|null>(null);
 const [sessao,setSessao]=useState<Session|null>(null);
 const [perfil,setPerfil]=useState<PerfilComprador|null>(null);
 const [contaModal,setContaModal]=useState<'comprar'|'historico'|'retorno'|null>(null);
 const [checandoConta,setChecandoConta]=useState(false);
 const [erroConta,setErroConta]=useState('');
 const rascunhoComprador=useRef<RascunhoComprador|null>(null);
 const contaAtiva=data?.contaComprador===true;
 const usuarioId=sessao?.user.id;
 const token=sessao?.access_token;
 const checkoutAtivo = Boolean(data?.pixAtivo || data?.pagamentoOficial);
 const checkoutVisivel=checkoutAtivo||data?.pagamentoIndisponivel===true;
 const formasDisponiveis = data?.pixAtivo && data?.pagamentoOficial ? 'Pix ou cartão' : data?.pixAtivo ? 'Pix' : 'Cartão de crédito';
 function abrirCompra(oferta: Offer, canal: Compra['canal'], total: number) {
  setMetodo(null);
  setCompra({oferta, canal, total});
 }
 function continuarPagamento(compraAtual: Compra, forma: Metodo) {
  if (!contaAtiva || perfil?.verificado) {
   setPix({...compraAtual, metodo:forma});
   return;
  }
  const url=new URL(window.location.href);
  url.searchParams.set('oferta',compraAtual.oferta.id);
  url.searchParams.set('compra',compraAtual.canal);
  url.searchParams.set('metodo',forma);
  history.replaceState(history.state,'',url);
  setFocusId(compraAtual.oferta.id);
  setContaModal('comprar');
 }
 const [pedidoRetorno,setPedidoRetorno]=useState('');
 const [metodoRetorno,setMetodoRetorno]=useState<Metodo>('CREDIT_CARD');
 const [showBackTop,setShowBackTop]=useState(false);
 const rodape=useRef<HTMLElement>(null);
 const [espacoRodape,setEspacoRodape]=useState(0);
 const [focusId,setFocusId]=useState(ofertaInicial),[shareMessage,setShareMessage]=useState(''),[shareFallback,setShareFallback]=useState('');
 const cabecalho=useRef<HTMLElement>(null);
 const install=useInstalacaoPwa();
 const [instalacaoOculta,setInstalacaoOculta]=useState(false);
 const mostrarInstalacao=install.ready&&!install.installed&&!instalacaoOculta;
 useEffect(()=>{
  let frame=0;
  const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   setShowBackTop(window.scrollY>300);
   const caixa=rodape.current?.getBoundingClientRect();
   setEspacoRodape(caixa?Math.max(0,Math.min(caixa.height,window.innerHeight-caixa.top)):0);
  });};
  update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
  const observer=new ResizeObserver(update);observer.observe(document.body);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
 },[]);
 useEffect(()=>{
  const parametros=new URLSearchParams(location.search);
  setFocusId(parametros.get('oferta')||'');
  const pedido=parametros.get('pagamento');
  if(pedido&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(pedido))setPedidoRetorno(pedido);
 },[]);
 useEffect(()=>{
  if(!contaAtiva)return;
  let ativo=true;
  const auth=authComprador().auth;
  const url=new URL(window.location.href);
  const codigo=url.searchParams.get('code');
  const retorno=url.searchParams.get('acesso')==='comprador';
  const inscricao=auth.onAuthStateChange((_evento,atual)=>{
   if(ativo)setSessao(atual);
  }).data.subscription;
  setChecandoConta(true);
  void (async()=>{
   try{
    if(retorno){
     let intencao: { destino?: string; expiracao?: number; oferta?: string; pagamento?: string; compra?: string; metodo?: string } = {};
     try { intencao=JSON.parse(sessionStorage.getItem(intencaoComprador) ?? '{}') ?? {}; } catch {}
     sessionStorage.removeItem(intencaoComprador);
     const parametrosOriginais=new URLSearchParams(window.location.search);
     for(const chave of ['acesso','code','error','error_code','error_description'])url.searchParams.delete(chave);
     const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
     if((intencao.expiracao ?? 0)>Date.now()){
      if(intencao.oferta&&uuid.test(intencao.oferta))url.searchParams.set('oferta',intencao.oferta);
      if(intencao.pagamento&&uuid.test(intencao.pagamento))url.searchParams.set('pagamento',intencao.pagamento);
      if(url.searchParams.has('oferta') && (intencao.compra==='online'||intencao.compra==='saldao')){
       url.searchParams.set('compra',intencao.compra);
       if(intencao.metodo==='PIX'||intencao.metodo==='CREDIT_CARD')url.searchParams.set('metodo',intencao.metodo);
      }
     }
     url.hash='';
     history.replaceState(history.state,'',url);
     const pedido=url.searchParams.get('pagamento');
     const pendente=pedido?'retorno':url.searchParams.has('compra')?'comprar':'historico';
     if(ativo){
      setFocusId(url.searchParams.get('oferta') ?? '');
      if(pedido&&uuid.test(pedido))setPedidoRetorno(pedido);
      setContaModal(pendente);
     }
     if(!codigo||parametrosOriginais.has('error'))throw new Error('O login foi interrompido. Tente entrar novamente.');
     const troca=await auth.exchangeCodeForSession(codigo);
     if(troca.error)throw new Error('Não foi possível concluir o login. Tente novamente.');
     if(ativo)setSessao(troca.data.session);
    }else{
     const atual=await auth.getSession();
     if(atual.error)throw atual.error;
     if(ativo)setSessao(atual.data.session);
    }
   }catch(e){if(ativo)setErroConta(e instanceof Error?e.message:'Sua sessão está indisponível. Tente entrar novamente.');}
   finally{if(ativo)setChecandoConta(false);}
  })();
  return()=>{ativo=false;inscricao.unsubscribe();};
 },[contaAtiva]);

 const contaToken=useRef(token);
 contaToken.current=token;
 useEffect(()=>{
  setPerfil(null);
  if(!contaAtiva||!usuarioId||!contaToken.current)return;
  const controller=new AbortController();
  setChecandoConta(true);
  setErroConta('');
  void apiComprador<PerfilComprador>('/conta',contaToken.current,{signal:controller.signal})
   .then(p=>{if(!controller.signal.aborted)setPerfil(p);})
   .catch(e=>{if(!controller.signal.aborted)setErroConta(e.message);})
   .finally(()=>{if(!controller.signal.aborted)setChecandoConta(false);});
  return()=>controller.abort();
 },[contaAtiva,usuarioId]);

 useEffect(()=>{
  if(!contaAtiva||!pedidoRetorno||checandoConta)return;
  if(!perfil?.verificado)setContaModal('retorno');
 },[contaAtiva,pedidoRetorno,checandoConta,perfil]);

 useEffect(()=>{
  if(!contaAtiva||!perfil?.verificado)return;
  if(contaModal==='retorno'){setContaModal(null);return;}
  if(contaModal!=='comprar')return;
  const url=new URL(window.location.href);
  const canal=url.searchParams.get('compra');
  const oferta=data?.offers.find(item=>item.id===url.searchParams.get('oferta'));
  const total=canal==='saldao' ? oferta?.clearance?.priceCents :
   canal==='online'&&oferta?.online?.links.length ? Math.min(...oferta.online.links.map(link=>link.priceCents)) : null;
  const forma=url.searchParams.get('metodo');
  if(oferta&&total&&(canal==='online'||canal==='saldao')&&checkoutAtivo){
   const retomada={oferta,canal,total} satisfies Compra;
   setCompra(retomada);
   const formaDisponivel=(forma==='PIX'&&data?.pixAtivo)||(forma==='CREDIT_CARD'&&data?.pagamentoOficial);
   if(formaDisponivel) {
    setMetodo(forma);
    setPix({...retomada,metodo:forma});
   }
  }else{
   setCompra(null);
   setShareMessage('A oferta mudou ou está indisponível. Confira o catálogo antes de pagar.');
  }
  url.searchParams.delete('compra');
  url.searchParams.delete('metodo');
  history.replaceState(history.state,'',url);
  setContaModal(null);
 },[contaAtiva,perfil,contaModal,data,checkoutAtivo]);

 const requestVersion=useRef(0);
 const [atualizando,setAtualizando]=useState(false),[avisoAtualizacao,setAvisoAtualizacao]=useState('');
 const atualizacaoEmCurso=useRef(false);
 useEffect(()=>{if('serviceWorker' in navigator)void navigator.serviceWorker.register('/ofertas/saldao-aline/sw.js',{scope:'/ofertas/saldao-aline'}).catch(()=>{});},[]);
 const load=useCallback(async(signal?:AbortSignal)=>{const ticket=++requestVersion.current;try{const r=await fetch('/api/ofertas/saldao-aline',{cache:'no-store',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});if(!r.ok)throw new Error();const body=await r.json() as Data;if(!Array.isArray(body.offers))throw new Error();if(signal?.aborted||ticket!==requestVersion.current)return;setData(body);setError('');return true;}catch{if(!signal?.aborted&&ticket===requestVersion.current)setError('Não foi possível atualizar as ofertas. Tente novamente.');return false;}},[]);
 const atualizar=useCallback(async()=>{if(atualizacaoEmCurso.current)return;atualizacaoEmCurso.current=true;setAtualizando(true);setAvisoAtualizacao('Atualizando ofertas…');try{const sucesso=await load();setAvisoAtualizacao(sucesso?'Ofertas atualizadas.':'Não foi possível atualizar. Tente novamente.');}finally{atualizacaoEmCurso.current=false;setAtualizando(false);}},[load]);
 const featuredOffers=useMemo(()=>(data?.offers||[]).filter(ofertaEmDestaque)
  .sort((a,b)=>Date.parse(b.featuredAt!)-Date.parse(a.featuredAt!)), [data]);
 const promoOpen=featuredOffers.some(offer=>offer.id===promoId);
 const distanciaAtualizacao=usePuxarParaAtualizar(atualizar,atualizando||!!pix||!!compra||!!contacts||!!selected||!!pedidoRetorno||!!contaModal||!!shareFallback||install.instructions||promoOpen);
 useEffect(()=>{
  const controller=new AbortController();
  let consultando=false;
  const refresh=async()=>{
   if(document.visibilityState!=='visible'||consultando||atualizacaoEmCurso.current)return;
   consultando=true;
   try{await load(controller.signal);}finally{consultando=false;}
  };
  void refresh();
  const timer=setInterval(refresh,5000);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[load]);
 useEffect(()=>{
  if (!data || error) return;
  const firstLoad = !featuredSnapshotSeen.current;
  featuredSnapshotSeen.current = true;
  const newOffer = encontrarNovoDestaque(featuredOffers, seenFeatured.current);
  const params = new URLSearchParams(location.search);
  const specificPage = focusId || pedidoRetorno || params.has('pagamento') || params.has('oferta');
  if (newOffer && (!firstLoad || !specificPage)) {
   setPromoId(newOffer.id);
  } else if (promoId && !promoOpen) {
   setPromoId(undefined);
  }
 },[data,error,featuredOffers,focusId,pedidoRetorno,promoId,promoOpen]);
 const shown=useMemo(()=>{const q=normalizarTexto(query);const entries=data?.offers||[];if(focusId)return entries.filter(o=>o.id===focusId);const offers=entries.filter(o=>(filter==='all'||filter==='online'&&o.online||filter==='clearance'&&o.clearance||filter==='promo'&&!error&&ofertaEmDestaque(o))&&normalizarTexto([o.name,o.description,o.condition,o.details,o.clearance?.priceCents?offerMoney(o.clearance.priceCents):'',...(o.online?.links.map(l=>offerMoney(l.priceCents))||[])].join(' ')).includes(q));return sort==='name'?offers:[...offers].sort((a,b)=>price(a)-price(b));},[data,query,filter,sort,focusId,error]);
 const contactOffer=contacts?.offerId?data?.offers.find(offer=>offer.id===contacts.offerId&&offer.clearance):undefined;
 const selectedOffer=selected?data?.offers.find(offer=>offer.id===selected.id):undefined;
 const selectingToShare=selected?.shareUrl!==undefined;
 const selectedLinks=selectedOffer?.online?.links.filter(link=>selectingToShare||link.marketplace===selected?.marketplace);
 const selectedShareLink=selectingToShare?selectedLinks?.find(link=>link.url===selected?.shareUrl):undefined;
 function price(o:Offer){return Math.min(...(filter!=='clearance'&&filter!=='promo'?o.online?.links.map(l=>l.priceCents)||[]:[]),...(filter!=='online'&&o.clearance?.priceCents?[o.clearance.priceCents]:[]),Infinity);}
 const shareLock=useRef(false),preparedArt=useRef<{key:string;file:File}|null>(null);
 const [settledArtKey,setSettledArtKey]=useState('');
 const focusedOffer=data?.offers.find(o=>o.id===focusId);
 const [fotoPronta,setFotoPronta]=useState('');
 const capa=focusedOffer?.images?.[0]||focusedOffer?.image||'';
 const chaveFoto=focusId+':'+capa;
 const preparando=!error&&(!data||Boolean(focusId&&capa&&fotoPronta!==chaveFoto));
 const confirmarFoto=useCallback(()=>setFotoPronta(chaveFoto),[chaveFoto]);
 function abrirProduto(evento: React.MouseEvent<HTMLAnchorElement>,id:string){
  if(evento.button!==0||evento.metaKey||evento.ctrlKey||evento.shiftKey||evento.altKey)return;
  evento.preventDefault();setFocusId(id);setFotoPronta('');setShareMessage('');
  const url=new URL(location.href);url.searchParams.set('oferta',id);history.pushState(history.state,'',url);
  window.scrollTo({top:0,behavior:'instant'});
 }
 useEffect(()=>{const voltar=()=>{setFocusId(new URLSearchParams(location.search).get('oferta')||'');setFotoPronta('');};window.addEventListener('popstate',voltar);return()=>window.removeEventListener('popstate',voltar);},[]);
 const artKey=focusedOffer?JSON.stringify([focusedOffer.id,focusedOffer.image,offerSharePrice(focusedOffer),focusedOffer.referenceCents]):'';
 useEffect(()=>{
  preparedArt.current=null;
  if(!focusedOffer?.image||!navigator.canShare)return;
  const controller=new AbortController();
  void (async()=>{try{
   const response=await fetch(`/ofertas/saldao-aline/imagem?${new URLSearchParams({oferta:focusedOffer.id,preco:String(offerSharePrice(focusedOffer)),referencia:String(focusedOffer.referenceCents)})}`,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]),redirect:'error'});
   if(response.ok&&response.headers.get('content-type')?.startsWith('image/')){const blob=await response.blob();if(!controller.signal.aborted&&blob.size<=10*1024*1024)preparedArt.current={key:artKey,file:new File([blob],'oferta.png',{type:blob.type})};}
  }catch{/* A legenda completa permanece disponível sem a foto. */}finally{if(!controller.signal.aborted)setSettledArtKey(artKey);}})();
  return()=>controller.abort();
 // A chave representa os dados usados na arte, sem refazer a foto a cada consulta de estoque.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[artKey]);
 const preparingArt=Boolean(focusedOffer?.image)&&typeof navigator!=='undefined'&&Boolean(navigator.canShare)&&settledArtKey!==artKey;
 async function share(o:Offer,includeArt=true){
  if(shareLock.current)return;shareLock.current=true;
  const text=legendaCompartilhamento(o);setShareMessage('Preparando compartilhamento…');
  try{
   if(navigator.share){
    const file=includeArt&&preparedArt.current?.key===artKey?preparedArt.current.file:null;
    const payload={title:o.name,text};
    const withArt=file?{...payload,files:[file]}:null;
    await navigator.share(withArt&&navigator.canShare?.(withArt)?withArt:payload);setShareMessage('');return;
   }
   if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);setShareMessage('Link e descrição copiados. Envie para quem quiser.');}else{setShareMessage('');setShareFallback(text);}
  }catch(e){setShareMessage('');if(e instanceof Error&&e.name==='AbortError')return;setShareFallback(text);}
  finally{shareLock.current=false;}
 }

 async function copiarCompartilhamento() {
  try {
   await navigator.clipboard.writeText(shareFallback);
   setShareFallback('');
   setShareMessage('Link e descrição copiados. Envie para quem quiser.');
  } catch {
   const campo = document.getElementById('texto-compartilhamento') as HTMLTextAreaElement | null;
   campo?.focus();
   campo?.select();
  }
 }
 function clearFocus(){setFocusId('');history.replaceState(history.state,'',location.pathname);}
 function goToTop(){document.getElementById('offers-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 function online(oferta: Offer, marketplace: string) {
  const links = oferta.online?.links.filter(link => link.marketplace === marketplace);
  if (!links?.length || error) return;
  if (links.length === 1) window.open(links[0].url, '_blank', 'noopener,noreferrer');
  else setSelected({id: oferta.id, name: oferta.name, marketplace});
 }
 const botaoMinhasCompras = (
  <BotaoAcaoCompacto variante="discreto" onClick={()=>{setErroConta('');setContaModal('historico');}}>
   Minhas compras
  </BotaoAcaoCompacto>
 );
 return <main data-preparing={preparando} data-ofertas-viewport="ready" className={`${styles.page} ${styles.catalogPage}`} style={{'--brand':'#cf0201','--footer-visible':`${espacoRodape}px`} as React.CSSProperties}>
  {preparando&&<div className={styles.productLoading} role="status" aria-label="Carregando produto" aria-busy="true"><LoadingPontos cor="var(--brand)"/></div>}
  <header ref={cabecalho} className={styles.header}><a className={styles.logo} href="/ofertas/saldao-aline"><img src="/ofertas/aline-logo.png" alt="Saldão Aline" width="120" height="80"/></a><div className={`${styles.headerActions} ${!mostrarInstalacao?styles.headerActionsSolo:''}`}><a className={styles.groupButton} href={OFFERS_GROUP} target="_blank" rel="noopener noreferrer"><span><svg className={styles.groupIcon} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.198.297-.767.966-.94 1.164-.174.199-.347.224-.644.075-.298-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.654-2.06-.173-.297-.018-.458.131-.606.134-.133.298-.347.447-.521.149-.173.198-.297.298-.496.099-.198.05-.372-.025-.521-.075-.149-.67-1.612-.918-2.207-.242-.579-.487-.5-.67-.51h-.57c-.199 0-.521.075-.794.372-.272.298-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.214 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.871.117.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.174-1.413-.075-.124-.273-.198-.57-.347M12 21.5a9.5 9.5 0 0 1-4.84-1.32l-.35-.21-3.62.95.97-3.53-.23-.36A9.5 9.5 0 1 1 12 21.5M12 0A12 12 0 0 0 1.6 18L0 24l6.15-1.61A12 12 0 1 0 12 0"/></svg>Entrar no grupo ↗</span></a><BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.refreshOffers} aria-label="Atualizar ofertas" title="Atualizar ofertas" aria-busy={atualizando} disabled={atualizando} onClick={()=>void atualizar()}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></BotaoAcaoCompacto>{mostrarInstalacao&&<div className={styles.installRow}><BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.installDismiss} aria-label="Ocultar aviso de instalação" disabled={install.busy} onClick={()=>{install.closeInstructions();setInstalacaoOculta(true);}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></BotaoAcaoCompacto><InstalarPwa nome="Saldão Aline" estado={install} rotuloBotao="Instalar"/></div>}</div></header>
  {!focusId&&contaAtiva&&<nav className={styles.menuComprador} aria-label="Conta de compras">
    {botaoMinhasCompras}
  </nav>}
  {data?.pagamentoTeste&&<p className={styles.notice} role="note">Simulação local: produtos e estoque de teste. Nenhuma cobrança real.</p>}
  <IndicadorPuxarAtualizar distancia={distanciaAtualizacao} atualizando={atualizando} cabecalhoRef={cabecalho}/>
  <p className={styles.refreshStatus} role="status" aria-live="polite">{avisoAtualizacao}</p>
  <div className={`${styles.container} ${styles.catalogContent}`}>
  <header className={styles.intro}>
   <h1 className="sr-only" id="offers-title" tabIndex={-1}>Ofertas Saldão Aline</h1>
   {focusId&&<nav className={styles.productHeader} aria-label="Navegação da oferta">
    <BotaoAcaoCompacto variante="secundario" aria-label="Voltar às ofertas" onClick={clearFocus}>‹ Voltar</BotaoAcaoCompacto>
    {contaAtiva&&botaoMinhasCompras}
   </nav>}
  </header>
  {!focusId&&<>
  <div className={styles.search}><svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><CampoBusca aria-label="Pesquisar produtos" value={query} onChange={v=>{setQuery(v);setLimit(12);}} placeholder="Buscar produto, marca ou detalhe"/></div>
  <div className={styles.filters}>
   <div className={styles.conditionFilters} role="group" aria-label="Condição do produto">
    {([
     {id:'all',label:'Todos'},
     {id:'online',label:'Novos'},
     {id:'clearance',label:'Saldão'},
     {id:'promo',label:'Promo'},
    ] as const).map(({id,label})=><BotaoAcaoCompacto key={id} className={styles.conditionFilter} data-condition={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setLimit(12);}}>
     {label}
    </BotaoAcaoCompacto>)}
   </div>
  </div>
  <div className={styles.metaRow}><p className={`${styles.status} ${error?styles.unavailable:''}`} role="status">{error?'Atualização indisponível':data?`● Estoque consultado às ${new Date(data.updatedAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:'Consultando estoque…'}</p><label className={styles.sort}><select aria-label="Ordenar ofertas" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Nome: A–Z</option><option value="price">Menor preço</option></select></label></div>
  </>}
  {error&&<div className={styles.notice} role="alert">{error} <button onClick={()=>void load()}>Tentar novamente</button><p>As compras ficam indisponíveis até a atualização do estoque.</p></div>}
  {shareMessage&&<p role="status" className={styles.status}>{shareMessage}</p>}{data&&!shown.length&&<div className={styles.empty}>{focusId?'Esta oferta não está disponível no momento. Veja as demais ofertas.':'Nenhuma oferta encontrada. Experimente outra busca.'}</div>}
  {!focusId&&<section className={styles.previewGrid} aria-label="Vitrine de ofertas">
   {shown.slice(0,limit).map(offer=>{
    const online=filter==='clearance'||filter==='promo'?null:offer.online;
    const clearance=filter==='online'?null:offer.clearance;
    const prices=[...(online?.links.map(link=>link.priceCents)??[]),...(clearance?.priceCents?[clearance.priceCents]:[])];
    const amount=prices.length?Math.min(...prices):null;
    return <article key={offer.id} className={styles.previewCard} data-promo={filter==='promo' || undefined}><a className={styles.previewOpen} onClick={evento=>abrirProduto(evento,offer.id)} href={`?oferta=${encodeURIComponent(offer.id)}`}>
     <div className={styles.previewPhoto}>{filter==='promo' && ofertaEmDestaque(offer) && <span className={styles.promoRibbon}>Oferta</span>}{offer.image?<img src={offer.image} alt="" loading="lazy" referrerPolicy="no-referrer"/>:<span>Foto indisponível</span>}</div>
     <div className={styles.previewBody}>
      <h2>{offer.name}</h2>
      <div className={styles.badges}>
       {online&&<span className={styles.online}>Produto novo · {online.quantity} un.</span>}
       {clearance&&<span>Produto de saldo · {clearance.quantity} un.</span>}
      </div>
      <div className={styles.previewPrices}>
       {amount!==null&&offer.referenceCents!==null&&offer.referenceCents>amount&&<span>De <del>{offerMoney(offer.referenceCents)}</del></span>}
       <strong>{amount===null?'Consulte o valor':`${new Set(prices).size>1?'A partir de ':'Por '}${offerMoney(amount)}`}</strong>
      </div>
      <span className={styles.previewDetails}>Ver detalhes <span aria-hidden="true">›</span></span>
     </div>
    </a>

    </article>;
   })}
  </section>}
  {focusId&&<section className={styles.list} aria-label="Produtos disponíveis">{shown.slice(0,limit).map(o=><article key={o.id} className={styles.card}>
   <GaleriaProduto onPronta={confirmarFoto} nome={o.name} imagens={o.images?.length?o.images:o.image?[o.image]:[]}/>
   <div className={styles.content}><div className={styles.offerTitle}><h2>{o.name}</h2>
    <BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.shareIcon} aria-label="Compartilhar oferta" title="Compartilhar oferta" aria-busy={preparingArt} disabled={preparingArt} onClick={()=>{
      if (!o.online?.links.length) { void share(o); return; }
      const marketplaces=[...new Set(o.online.links.map(link=>link.marketplace))];
      setSelected({id:o.id,name:o.name,marketplace:marketplaces.length===1?marketplaces[0]:'Anúncios online',shareUrl:''});
    }}>
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/></svg>
    </BotaoAcaoCompacto>
   </div>{o.online&&<div className={styles.badges}><span className={styles.online}>Produto novo · {o.online.quantity} un.</span></div>}
   <p className={styles.description}>{o.description!==o.name?o.description:''}</p><p className={styles.detail}><strong>Condição:</strong> {o.condition}{o.voltage&&o.voltage!=='Não se aplica'&&<><br/><strong>Voltagem:</strong> {o.voltage}</>}{o.details&&<><br/><strong>Detalhe:</strong> {o.details}</>}</p>
   {o.online&&<div className={styles.offer}>
    <h3 className={styles.offerLabel}>Produto novo</h3>
    <Price reference={o.referenceCents} value={o.online.links.length?Math.min(...o.online.links.map(l=>l.priceCents)):null} range={new Set(o.online.links.map(l=>l.priceCents)).size>1}/>
    {(checkoutVisivel||o.online.links.length>0)&&<div className={styles.offerActions} role="group" aria-label="Opções de compra online">
     {checkoutVisivel&&<div className={styles.purchaseOption}><BotaoAcaoCompacto variante="primario" className={styles.checkoutButton} disabled={!checkoutAtivo||!!error||!o.online.links.length} onClick={()=>abrirCompra(o,'online',Math.min(...o.online!.links.map(l=>l.priceCents)))}>Comprar aqui</BotaoAcaoCompacto><small>{formasDisponiveis}</small></div>}
     {[...new Set(o.online.links.map(link=>link.marketplace))].map(marketplace=>
      <div className={styles.purchaseOption} key={marketplace}>
      <BotaoAcaoCompacto className={styles.marketplaceButton} data-marketplace={marketplace} aria-label={`Comprar no ${marketplace}`} disabled={!!error} onClick={()=>online(o,marketplace)}>
       {marketplace==='Mercado Livre'
        ? <img src="/images/marketplaces/mercado-livre.png" alt="" width={92} height={24}/>
        : <>{marketplace} <span aria-hidden="true">↗</span></>}
      </BotaoAcaoCompacto>
      <small>Comprar no marketplace ↗</small>
      </div>
     )}
    </div>}
   </div>}
   {o.clearance&&<div className={styles.offer}>
    <div className={styles.clearanceHeader}>
     <h3 className={styles.offerLabel}>Oferta Saldão</h3>
     <div className={styles.badges}><span>Produto de saldo · {o.clearance.quantity} un.</span></div>
    </div>
    <Price reference={o.referenceCents} value={o.clearance.priceCents}/>
    <div className={styles.offerActions} role="group" aria-label="Opções de compra no Saldão">
     {checkoutVisivel?<div className={styles.purchaseOption}><BotaoAcaoCompacto variante="primario" className={styles.checkoutButton} disabled={!checkoutAtivo||!!error||!o.clearance.priceCents} onClick={()=>abrirCompra(o,'saldao',o.clearance!.priceCents!)}>Comprar aqui</BotaoAcaoCompacto><small>{formasDisponiveis}</small></div>:<button className={styles.whatsapp} disabled={!!error} onClick={()=>setContacts({offerId:o.id})}>Falar pelo WhatsApp ↗</button>}
    </div>
   </div>}
   </div></article>)}</section>}
  {shown.length>limit&&<button className={styles.more} onClick={()=>setLimit(n=>n+12)}>Mostrar mais produtos ({shown.length-limit})</button>}
  </div>
  <div className={styles.floatingActions}>{showBackTop&&<BotaoAcaoCompacto className={styles.backTop} somenteIcone aria-label="Voltar ao topo" onClick={goToTop}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></BotaoAcaoCompacto>}<button className={styles.floating} aria-label="Falar pelo WhatsApp: escolher contato" onClick={()=>setContacts({})}>WhatsApp</button></div>
  {contaModal&&<ContaComprador key={usuarioId??'visitante'} sessao={sessao} perfil={perfil} inicializando={checandoConta}
   erroAcesso={erroConta} rascunho={rascunhoComprador} destino={contaModal} aoAtualizar={setPerfil} aoAbrirPedido={(id,forma)=>{setContaModal(null);setMetodoRetorno(forma);setPedidoRetorno(id);}}
   aoFechar={()=>{
    rascunhoComprador.current=null;
    const url=new URL(window.location.href);
    if(contaModal==='comprar'){url.searchParams.delete('compra');url.searchParams.delete('metodo');setCompra(null);}
    if(contaModal==='retorno'){url.searchParams.delete('pagamento');setPedidoRetorno('');}
    history.replaceState(history.state,'',url);
    setContaModal(null);
   }}/>}
  {data&&pedidoRetorno&&!contaModal&&(!contaAtiva||perfil?.verificado)&&<PixModal acessoToken={contaAtiva?token:undefined} teste={data?.pagamentoTeste} pedidoRetorno={pedidoRetorno} oferta={focusId} nome="Pedido do Saldão Aline" canal="saldao" metodo={metodoRetorno} oficial onFechar={()=>{
    setPedidoRetorno('');
    const url=new URL(location.href);url.searchParams.delete('pagamento');history.replaceState(history.state,'',url);
  }}/>}
  {compra&&!pix&&!contaModal&&<CardExpandidoModal aberto rotulo="Forma de pagamento" onFechar={()=>setCompra(null)} variante="compacto">
   <section className={`${styles.dialog} ${styles.paymentSelector}`}>
    <header><h2>Forma de pagamento</h2><button type="button" aria-label="Fechar formas de pagamento" onClick={()=>setCompra(null)}>×</button></header>
    <div className={styles.paymentSummary}><p>{compra.oferta.name}</p><div><span>Total</span><strong>{offerMoney(compra.total)}</strong></div></div>
    <p>Antes de pagar, confirme com o Saldão a modalidade, o prazo e eventual custo de retirada ou envio.</p>
    <fieldset className={styles.paymentMethods} aria-label="Selecione a forma de pagamento">
     {data?.pixAtivo&&<label><input type="radio" name="forma-pagamento" checked={metodo==='PIX'} onChange={()=>setMetodo('PIX')}/><span><strong>Pix</strong><small>QR Code ou Pix Copia e Cola</small></span></label>}
     {data?.pagamentoOficial&&<label><input type="radio" name="forma-pagamento" checked={metodo==='CREDIT_CARD'} onChange={()=>setMetodo('CREDIT_CARD')}/><span><strong>Cartão de crédito</strong><small>Pagamento processado pelo Asaas</small></span></label>}
    </fieldset>
    <footer><BotaoAcaoCompacto variante="primario" disabled={!metodo||!!error} onClick={()=>{
     if (!metodo) return;
     continuarPagamento(compra,metodo);
    }}>Continuar <span aria-hidden="true">→</span></BotaoAcaoCompacto></footer>
   </section>
  </CardExpandidoModal>}
  {pix&&!contaModal&&(!contaAtiva||perfil?.verificado)&&<PixModal onVerPedidos={contaAtiva ? ()=>{setPix(null);setErroConta('');setContaModal('historico');} : undefined} acessoToken={contaAtiva?token:undefined} nomeVerificado={perfil?.nome} teste={data?.pagamentoTeste} oferta={pix.oferta.id} nome={pix.oferta.name} imagem={pix.oferta.image} valorCentavos={pix.total} faturaCartao={data?.faturaCartao} taxasCartao={data?.taxasCartao ?? data?.taxasCartaoTeste} canal={pix.canal} oficial={data?.pagamentoOficial} metodo={pix.metodo} onFechar={()=>setPix(null)}/>}
  {selected&&<CardExpandidoModal aberto rotulo={selectingToShare?'Escolher anúncio para compartilhar':'Escolher anúncio para comprar'} onFechar={()=>setSelected(null)} variante="compacto">
   <section className={styles.dialog}>
    <header><h2>{selected.marketplace}</h2><button type="button" aria-label="Fechar seleção de anúncio" onClick={()=>setSelected(null)}>×</button></header>
    <p>{selected.name}</p>
    {selectedLinks?.length&&!error ? selectingToShare ? <>
     <fieldset className={styles.listingChoices}>
      <legend className={styles.listingInstruction}>Selecione qual anúncio compartilhar</legend>
      {selectedLinks.map((link,index)=><label className={styles.account} key={link.url}>
       <span><input type="radio" name="anuncio-compartilhar" checked={selected.shareUrl===link.url} onChange={()=>setSelected({...selected,shareUrl:link.url})}/>{link.marketplace} · Anúncio {index+1}</span>
       <strong>{offerMoney(link.priceCents)}</strong>
      </label>)}
     </fieldset>
     <BotaoAcaoCompacto variante="primario" className={styles.shareListingButton} disabled={!selectedShareLink} onClick={()=>{
      if(!selectedOffer?.online||!selectedShareLink)return;
      const ofertaAnuncio={...selectedOffer,clearance:null,online:{...selectedOffer.online,links:[selectedShareLink]}};
      setSelected(null);
      void share(ofertaAnuncio,offerSharePrice(selectedOffer)===selectedShareLink.priceCents);
     }}>Compartilhar</BotaoAcaoCompacto>
    </> : <>
     <p className={styles.listingInstruction}>Selecione qual anúncio acessar para compra</p>
     {selectedLinks.map((link,index)=><a className={styles.account} key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><span>{link.marketplace} · Anúncio {index+1}</span><strong>{offerMoney(link.priceCents)} ↗</strong></a>)}
    </> : <p role="status">Oferta indisponível. Atualize o catálogo para tentar novamente.</p>}
   </section>
  </CardExpandidoModal>}
  {shareFallback&&<CardExpandidoModal aberto rotulo="Compartilhar esta oferta" onFechar={()=>setShareFallback('')} variante="compacto"><section className={styles.dialog}><header><h2>Compartilhar esta oferta</h2><button aria-label="Fechar compartilhamento" onClick={()=>setShareFallback('')}>×</button></header><p>Copie o texto abaixo e envie para quem quiser:</p><textarea id="texto-compartilhamento" className={styles.shareLink} rows={6} readOnly aria-label="Link e descrição desta oferta" value={shareFallback} onFocus={e=>e.currentTarget.select()}/><BotaoAcaoCompacto onClick={()=>void copiarCompartilhamento()}>Copiar link e descrição</BotaoAcaoCompacto></section></CardExpandidoModal>}
  {contacts&&<CardExpandidoModal aberto rotulo="Falar pelo WhatsApp" onFechar={()=>setContacts(null)} variante="compacto">
   <section className={`${styles.dialog} ${contacts.offerId?styles.offerContactsDialog:''}`}>
    <header><h2>Falar pelo WhatsApp</h2><button aria-label="Fechar contatos" onClick={()=>setContacts(null)}>×</button></header>
    {contacts.offerId&&(error||!contactOffer)
     ?<p role="status">Esta oferta está indisponível no momento.</p>
     :<>
      <p>Escolha com quem deseja falar.</p>
      {OFFERS_CONTACTS.map(contact=><a className={styles.whatsapp} key={contact.url} href={offerContactUrl(contact.url,contactOffer)} target="_blank" rel="noopener noreferrer">{contact.label} ↗</a>)}
     </>}
   </section>
  </CardExpandidoModal>}
  {promoOpen&&!error&&<DestaqueDialog offers={featuredOffers} activeId={promoId} onSelect={setPromoId}
    onClose={()=>setPromoId(undefined)} onOpen={abrirProduto} preservePage={!!(compra||pix||pedidoRetorno)} />}
  <footer ref={rodape} className={styles.footer}><RodapeCompra vendedor={vendedor}/></footer>
 </main>;
}
function Price({reference,value,range=false}:{reference:number|null;value:number|null;range?:boolean}) {
 const temPrecoAnterior = reference !== null && value !== null && reference > value;
 if (!value) return <div className={styles.price}>Consulte o valor</div>;
 return <div className={styles.price}>
  {temPrecoAnterior && <span>De <del>{offerMoney(reference)}</del></span>}
  <div className={styles.currentPrice}>
   {range ? <span>A partir de</span> : temPrecoAnterior && <span>Por</span>}
   <strong>{offerMoney(value)}</strong>
  </div>
 </div>;
}
