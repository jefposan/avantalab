'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import usePuxarParaAtualizar from '@/app/hooks/usePuxarParaAtualizar';
import IndicadorPuxarAtualizar from '@/app/components/IndicadorPuxarAtualizar';
import LoadingPontos from '@/app/components/LoadingPontos';
import CampoBusca from '@/app/components/CampoBusca';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import InstalarPwa from '@/app/components/InstalarPwa';
import useInstalacaoPwa from '@/app/hooks/useInstalacaoPwa';
import {normalizarTexto} from '@/app/lib/formatters';
import {OFFERS_CONTACTS,OFFERS_GROUP,offerMoney,offerSharePrice,offerShareCaption,offerContactUrl,type Offer} from '@/app/modules/ofertas/catalog';
import styles from './catalog.module.css';
import GaleriaProduto from './GaleriaProduto';
import PixModal from './PixModal';
import type { TaxaCartao } from '@/app/modules/ofertas/parcelamento-cartao';
import RodapeCompra from './RodapeCompra';
import type { VendedorPublico } from './vendedorPublico';
type Metodo = 'PIX' | 'CREDIT_CARD';
type Compra = {oferta: Offer; canal: 'online' | 'saldao'; total: number};
type Data={offers:Offer[];updatedAt:string;pixAtivo?:boolean;pagamentoOficial?:boolean;pagamentoTeste?:boolean;faturaCartao?:boolean;pagamentoIndisponivel?:boolean;taxasCartao?:{ateSeis: TaxaCartao; ateDez: TaxaCartao};taxasCartaoTeste?:{ateSeis: TaxaCartao; ateDez: TaxaCartao}};
export default function Catalog({vendedor,ofertaInicial=''}: {vendedor: VendedorPublico | null; ofertaInicial?: string}){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name'),[limit,setLimit]=useState(12),[selected,setSelected]=useState<{id:string;name:string;marketplace:string}|null>(null),[contacts,setContacts]=useState<{offerId?:string}|null>(null);
 const [promoDismissed,setPromoDismissed]=useState(false);
 const [promoId,setPromoId]=useState<string>();
 const promoTouch=useRef<{x:number;y:number}|null>(null);
 const [pix,setPix]=useState<(Compra & {metodo: Metodo})|null>(null);
 const [compra,setCompra]=useState<Compra|null>(null);
 const [metodo,setMetodo]=useState<Metodo|null>(null);
 const checkoutAtivo = Boolean(data?.pixAtivo || data?.pagamentoOficial);
 const checkoutVisivel=checkoutAtivo||data?.pagamentoIndisponivel===true;
 const formasDisponiveis = data?.pixAtivo && data?.pagamentoOficial ? 'Pix ou cartão' : data?.pixAtivo ? 'Pix' : 'Cartão de crédito';
 function abrirCompra(oferta: Offer, canal: Compra['canal'], total: number) {
  setMetodo(null);
  setCompra({oferta, canal, total});
 }
 const [pedidoRetorno,setPedidoRetorno]=useState('');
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
 const requestVersion=useRef(0);
 const [atualizando,setAtualizando]=useState(false),[avisoAtualizacao,setAvisoAtualizacao]=useState('');
 const atualizacaoEmCurso=useRef(false);
 useEffect(()=>{if('serviceWorker' in navigator)void navigator.serviceWorker.register('/ofertas/saldao-aline/sw.js',{scope:'/ofertas/saldao-aline'}).catch(()=>{});},[]);
 const load=useCallback(async(signal?:AbortSignal)=>{const ticket=++requestVersion.current;try{const r=await fetch('/api/ofertas/saldao-aline',{cache:'no-store',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});if(!r.ok)throw new Error();const body=await r.json() as Data;if(!Array.isArray(body.offers))throw new Error();if(signal?.aborted||ticket!==requestVersion.current)return;setData(body);setError('');return true;}catch{if(!signal?.aborted&&ticket===requestVersion.current)setError('Não foi possível atualizar as ofertas. Tente novamente.');return false;}},[]);
 const atualizar=useCallback(async()=>{if(atualizacaoEmCurso.current)return;atualizacaoEmCurso.current=true;setAtualizando(true);setAvisoAtualizacao('Atualizando ofertas…');try{const sucesso=await load();setAvisoAtualizacao(sucesso?'Ofertas atualizadas.':'Não foi possível atualizar. Tente novamente.');}finally{atualizacaoEmCurso.current=false;setAtualizando(false);}},[load]);
 const distanciaAtualizacao=usePuxarParaAtualizar(atualizar,atualizando||!!pix||!!compra||!!contacts||!!selected||!!pedidoRetorno||!!shareFallback||install.instructions);
 useEffect(()=>{const controller=new AbortController();void load(controller.signal);const refresh=()=>{if(document.visibilityState==='visible'&&!atualizacaoEmCurso.current)void load(controller.signal);};const timer=setInterval(refresh,5000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[load]);
 const featuredOffers=useMemo(()=>(data?.offers||[]).filter(o=>o.featuredAt&&o.clearance?.priceCents)
  .sort((a,b)=>Date.parse(b.featuredAt!)-Date.parse(a.featuredAt!)), [data]);
 const currentPromo=Math.max(0,featuredOffers.findIndex(offer=>offer.id===promoId));
 const featuredOffer=featuredOffers[currentPromo];
 function changePromo(direction: number) {
  if (featuredOffers.length < 2) return;
  setPromoId(featuredOffers[(currentPromo+direction+featuredOffers.length)%featuredOffers.length].id);
 }
 const shown=useMemo(()=>{const q=normalizarTexto(query);const entries=data?.offers||[];if(focusId)return entries.filter(o=>o.id===focusId);const offers=entries.filter(o=>(filter==='all'||filter==='online'&&o.online||filter==='clearance'&&o.clearance||filter==='promo'&&o.featuredAt&&o.clearance?.priceCents)&&normalizarTexto([o.name,o.description,o.condition,o.details,o.clearance?.priceCents?offerMoney(o.clearance.priceCents):'',...(o.online?.links.map(l=>offerMoney(l.priceCents))||[])].join(' ')).includes(q));return sort==='name'?offers:[...offers].sort((a,b)=>price(a)-price(b));},[data,query,filter,sort,focusId]);
 const contactOffer=contacts?.offerId?data?.offers.find(offer=>offer.id===contacts.offerId&&offer.clearance):undefined;
 const selectedLinks=selected?data?.offers.find(o=>o.id===selected.id)?.online?.links.filter(link=>link.marketplace===selected.marketplace):null;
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
 async function share(o:Offer){
  if(shareLock.current)return;shareLock.current=true;
  const text=offerShareCaption(o);setShareMessage('Preparando compartilhamento…');
  try{
   if(navigator.share){
    const file=preparedArt.current?.key===artKey?preparedArt.current.file:null;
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
 return <main data-preparing={preparando} data-ofertas-viewport="ready" className={`${styles.page} ${styles.catalogPage}`} style={{'--brand':'#cf0201','--footer-visible':`${espacoRodape}px`} as React.CSSProperties}>
  {preparando&&<div className={styles.productLoading} role="status" aria-label="Carregando produto" aria-busy="true"><LoadingPontos cor="var(--brand)"/></div>}
  <header ref={cabecalho} className={styles.header}><a className={styles.logo} href="/ofertas/saldao-aline"><img src="/ofertas/aline-logo.png" alt="Saldão Aline" width="120" height="80"/></a><div className={`${styles.headerActions} ${!mostrarInstalacao?styles.headerActionsSolo:''}`}><a className={styles.groupButton} href={OFFERS_GROUP} target="_blank" rel="noopener noreferrer"><span><svg className={styles.groupIcon} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.198.297-.767.966-.94 1.164-.174.199-.347.224-.644.075-.298-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.654-2.06-.173-.297-.018-.458.131-.606.134-.133.298-.347.447-.521.149-.173.198-.297.298-.496.099-.198.05-.372-.025-.521-.075-.149-.67-1.612-.918-2.207-.242-.579-.487-.5-.67-.51h-.57c-.199 0-.521.075-.794.372-.272.298-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.214 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.871.117.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.174-1.413-.075-.124-.273-.198-.57-.347M12 21.5a9.5 9.5 0 0 1-4.84-1.32l-.35-.21-3.62.95.97-3.53-.23-.36A9.5 9.5 0 1 1 12 21.5M12 0A12 12 0 0 0 1.6 18L0 24l6.15-1.61A12 12 0 1 0 12 0"/></svg>Entrar no grupo ↗</span></a><BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.refreshOffers} aria-label="Atualizar ofertas" title="Atualizar ofertas" aria-busy={atualizando} disabled={atualizando} onClick={()=>void atualizar()}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></BotaoAcaoCompacto>{mostrarInstalacao&&<div className={styles.installRow}><BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.installDismiss} aria-label="Ocultar aviso de instalação" disabled={install.busy} onClick={()=>{install.closeInstructions();setInstalacaoOculta(true);}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></BotaoAcaoCompacto><InstalarPwa nome="Saldão Aline" estado={install} rotuloBotao="Instalar"/></div>}</div></header>
  {data?.pagamentoTeste&&<p className={styles.notice} role="note">Simulação local: produtos e estoque de teste. Nenhuma cobrança real.</p>}
  <IndicadorPuxarAtualizar distancia={distanciaAtualizacao} atualizando={atualizando} cabecalhoRef={cabecalho}/>
  <p className={styles.refreshStatus} role="status" aria-live="polite">{avisoAtualizacao}</p>
  <div className={`${styles.container} ${styles.catalogContent}`}><section className={`${styles.intro} ${focusId?styles.productHeader:''}`}>{focusId&&<BotaoAcaoCompacto variante="secundario" aria-label="Voltar às ofertas" onClick={clearFocus}>‹ Voltar</BotaoAcaoCompacto>}<h1 className="sr-only" id="offers-title" tabIndex={-1}>Ofertas Saldão Aline</h1></section>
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
     <div className={styles.previewPhoto}>{filter==='promo' && offer.featuredAt && offer.clearance?.priceCents && <span className={styles.promoRibbon}>Oferta</span>}{offer.image?<img src={offer.image} alt="" loading="lazy" referrerPolicy="no-referrer"/>:<span>Foto indisponível</span>}</div>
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
    <BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.shareIcon} aria-label="Compartilhar oferta" title="Compartilhar oferta" aria-busy={preparingArt} disabled={preparingArt} onClick={()=>void share(o)}>
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/></svg>
    </BotaoAcaoCompacto>
   </div><div className={styles.badges}>{o.online&&<span className={styles.online}>Produto novo · {o.online.quantity} un.</span>}{o.clearance&&<span>Produto de saldo · {o.clearance.quantity} un.</span>}</div>
   <p className={styles.description}>{o.description!==o.name?o.description:''}</p><p className={styles.detail}><strong>Condição:</strong> {o.condition}{o.details&&<><br/><strong>Detalhe:</strong> {o.details}</>}</p>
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
    <h3 className={styles.offerLabel}>Oferta Saldão</h3>
    <Price reference={o.referenceCents} value={o.clearance.priceCents}/>
    <div className={styles.offerActions} role="group" aria-label="Opções de compra no Saldão">
     {checkoutVisivel?<div className={styles.purchaseOption}><BotaoAcaoCompacto variante="primario" className={styles.checkoutButton} disabled={!checkoutAtivo||!!error||!o.clearance.priceCents} onClick={()=>abrirCompra(o,'saldao',o.clearance!.priceCents!)}>Comprar aqui</BotaoAcaoCompacto><small>{formasDisponiveis}</small></div>:<button className={styles.whatsapp} disabled={!!error} onClick={()=>setContacts({offerId:o.id})}>Falar pelo WhatsApp ↗</button>}
    </div>
   </div>}
   </div></article>)}</section>}
  {shown.length>limit&&<button className={styles.more} onClick={()=>setLimit(n=>n+12)}>Mostrar mais produtos ({shown.length-limit})</button>}
  </div>
  <div className={styles.floatingActions}>{showBackTop&&<BotaoAcaoCompacto className={styles.backTop} somenteIcone aria-label="Voltar ao topo" onClick={goToTop}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></BotaoAcaoCompacto>}<button className={styles.floating} aria-label="Falar pelo WhatsApp: escolher contato" onClick={()=>setContacts({})}>WhatsApp</button></div>
  {pedidoRetorno&&<PixModal teste={data?.pagamentoTeste} pedidoRetorno={pedidoRetorno} oferta={focusId} nome="Pedido do Saldão Aline" canal="saldao" metodo="CREDIT_CARD" oficial onFechar={()=>{
    setPedidoRetorno('');
    const url=new URL(location.href);url.searchParams.delete('pagamento');history.replaceState(history.state,'',url);
  }}/>}
  {!promoDismissed&&filter==='all'&&!focusId&&!error&&!pix&&!compra&&!pedidoRetorno&&!contacts&&!selected&&!shareFallback&&!install.instructions&&featuredOffer?.clearance?.priceCents&&
    <CardExpandidoModal aberto rotulo="Oferta em destaque" onFechar={()=>setPromoDismissed(true)} variante="compacto">
      <div className={styles.promoPopup}>
        <section className={styles.promoCard}
          onTouchStart={event=>{
            const touch=event.touches[0];
            promoTouch.current=event.touches.length===1 && touch ? {x:touch.clientX,y:touch.clientY} : null;
          }}
          onTouchCancel={()=>{promoTouch.current=null;}}
          onTouchEnd={event=>{
            const start=promoTouch.current;
            promoTouch.current=null;
            const end=event.changedTouches[0];
            if (!start || !end) return;
            const dx=end.clientX-start.x;
            const dy=end.clientY-start.y;
            if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) changePromo(dx<0?1:-1);
          }}>
          <div className={styles.promoImage}>
            {featuredOffer.image&&<img src={featuredOffer.image} alt="" referrerPolicy="no-referrer"/>}
            <span className={styles.promoRibbon}>Oferta</span>
          </div>
          <div className={styles.promoContent}>
            <h2>{featuredOffer.name}</h2>
            <div className={styles.promoPrices}>
              {featuredOffer.referenceCents !== null && featuredOffer.referenceCents > featuredOffer.clearance.priceCents &&
                <span>De <del>{offerMoney(featuredOffer.referenceCents)}</del></span>}
              <strong><small>Por</small> {offerMoney(featuredOffer.clearance.priceCents)}</strong>
            </div>
            <a className={styles.promoOfferLink} href={`?oferta=${encodeURIComponent(featuredOffer.id)}`}
              onClick={event=>{setPromoDismissed(true);abrirProduto(event,featuredOffer.id);}}>Ver oferta <span aria-hidden="true">›</span></a>
          </div>
        </section>
        <div className={styles.promoControls}>
        {featuredOffers.length>1&&<nav className={styles.promoNavigation} aria-label="Navegar pelas ofertas em destaque">
          <BotaoAcaoCompacto somenteIcone variante="discreto" aria-label="Oferta anterior" onClick={()=>changePromo(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
          </BotaoAcaoCompacto>
          <span role="status" aria-live="polite">{currentPromo+1} de {featuredOffers.length}</span>
          <BotaoAcaoCompacto somenteIcone variante="discreto" aria-label="Próxima oferta" onClick={()=>changePromo(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
          </BotaoAcaoCompacto>
        </nav>}
        <BotaoAcaoCompacto somenteIcone variante="discreto" className={styles.promoClose} aria-label="Fechar oferta em destaque" onClick={()=>setPromoDismissed(true)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </BotaoAcaoCompacto>
        </div>
      </div>
    </CardExpandidoModal>}
  {compra&&!pix&&<CardExpandidoModal aberto rotulo="Forma de pagamento" onFechar={()=>setCompra(null)} variante="compacto">
   <section className={`${styles.dialog} ${styles.paymentSelector}`}>
    <header><h2>Forma de pagamento</h2><button type="button" aria-label="Fechar formas de pagamento" onClick={()=>setCompra(null)}>×</button></header>
    <div className={styles.paymentSummary}><p>{compra.oferta.name}</p><div><span>Total</span><strong>{offerMoney(compra.total)}</strong></div></div>
    <p>Antes de pagar, confirme com o Saldão a modalidade, o prazo e eventual custo de retirada ou envio.</p>
    <fieldset className={styles.paymentMethods} aria-label="Selecione a forma de pagamento">
     {data?.pixAtivo&&<label><input type="radio" name="forma-pagamento" checked={metodo==='PIX'} onChange={()=>setMetodo('PIX')}/><span><strong>Pix</strong><small>QR Code ou Pix Copia e Cola</small></span></label>}
     {data?.pagamentoOficial&&<label><input type="radio" name="forma-pagamento" checked={metodo==='CREDIT_CARD'} onChange={()=>setMetodo('CREDIT_CARD')}/><span><strong>Cartão de crédito</strong><small>Pagamento pelo Asaas</small></span></label>}
    </fieldset>
    <footer><BotaoAcaoCompacto variante="primario" disabled={!metodo||!!error} onClick={()=>{
     if (!metodo) return;
     setPix({...compra,metodo});
    }}>Continuar <span aria-hidden="true">→</span></BotaoAcaoCompacto></footer>
   </section>
  </CardExpandidoModal>}
  {pix&&<PixModal teste={data?.pagamentoTeste} oferta={pix.oferta.id} nome={pix.oferta.name} valorCentavos={pix.total} faturaCartao={data?.faturaCartao} taxasCartao={data?.taxasCartao ?? data?.taxasCartaoTeste} canal={pix.canal} oficial={data?.pagamentoOficial} metodo={pix.metodo} onFechar={()=>setPix(null)}/>}
  {selected&&<CardExpandidoModal aberto rotulo="Escolher anúncio para comprar" onFechar={()=>setSelected(null)} variante="compacto"><section className={styles.dialog}><header><h2>{selected.marketplace}</h2><button aria-label="Fechar seleção de anúncio" onClick={()=>setSelected(null)}>×</button></header><p>{selected.name}</p>{selectedLinks?.length&&!error?selectedLinks.map(l=><a className={styles.account} key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"><span>{l.marketplace}</span><strong>{offerMoney(l.priceCents)} ↗</strong></a>):<p role="status">Oferta indisponível. Atualize o catálogo antes de comprar.</p>}</section></CardExpandidoModal>}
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
