'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import CampoBusca from '@/app/components/CampoBusca';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import InstalarPwa from '@/app/components/InstalarPwa';
import useInstalacaoPwa from '@/app/hooks/useInstalacaoPwa';
import {normalizarTexto} from '@/app/lib/formatters';
import {OFFERS_CONTACTS,OFFERS_GROUP,offerMoney,offerSharePrice,offerShareCaption,offerContactUrl,type Offer} from '@/app/modules/ofertas/catalog';
import styles from './catalog.module.css';
import PixModal from './PixModal';
type Data={offers:Offer[];updatedAt:string;pixAtivo?:boolean;pagamentoOficial?:boolean};
export default function Catalog(){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name'),[limit,setLimit]=useState(12),[selected,setSelected]=useState<Offer|null>(null),[contacts,setContacts]=useState<{offerId?:string}|null>(null);
 const [pix,setPix]=useState<{oferta:Offer;canal:'online'|'saldao';metodo:'PIX'|'CREDIT_CARD'}|null>(null);
 const [showBackTop,setShowBackTop]=useState(false);
 const [copiedId,setCopiedId]=useState('');
 const [focusId,setFocusId]=useState(''),[shareMessage,setShareMessage]=useState(''),[shareFallback,setShareFallback]=useState('');
 const install=useInstalacaoPwa();
 useEffect(()=>{let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>setShowBackTop(window.scrollY>300));};update();window.addEventListener('scroll',update,{passive:true});return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);};},[]);
 useEffect(()=>{setFocusId(new URLSearchParams(location.search).get('oferta')||'');},[]);
 const requestVersion=useRef(0);
 useEffect(()=>{if('serviceWorker' in navigator)void navigator.serviceWorker.register('/ofertas/saldao-aline/sw.js',{scope:'/ofertas/saldao-aline'}).catch(()=>{});},[]);
 const load=useCallback(async(signal?:AbortSignal)=>{const ticket=++requestVersion.current;try{const r=await fetch('/api/ofertas/saldao-aline',{cache:'no-store',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});if(!r.ok)throw new Error();const body=await r.json() as Data;if(!Array.isArray(body.offers))throw new Error();if(signal?.aborted||ticket!==requestVersion.current)return;setData(body);setError('');}catch{if(!signal?.aborted&&ticket===requestVersion.current)setError('Não foi possível atualizar as ofertas. Tente novamente.');}},[]);
 useEffect(()=>{const controller=new AbortController();void load(controller.signal);const refresh=()=>{if(document.visibilityState==='visible')void load(controller.signal);};const timer=setInterval(refresh,5000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[load]);
 const shown=useMemo(()=>{const q=normalizarTexto(query);const entries=data?.offers||[];if(focusId)return entries.filter(o=>o.id===focusId);const offers=entries.filter(o=>(filter==='all'||filter==='online'&&o.online||filter==='clearance'&&o.clearance)&&normalizarTexto([o.name,o.description,o.condition,o.details,o.clearance?.priceCents?offerMoney(o.clearance.priceCents):'',...(o.online?.links.map(l=>offerMoney(l.priceCents))||[])].join(' ')).includes(q));return sort==='name'?offers:[...offers].sort((a,b)=>price(a)-price(b));},[data,query,filter,sort,focusId]);
 const contactOffer=contacts?.offerId?data?.offers.find(offer=>offer.id===contacts.offerId&&offer.clearance):undefined;
 const current=selected?data?.offers.find(o=>o.id===selected.id):null;
 function price(o:Offer){return Math.min(...(filter!=='clearance'?o.online?.links.map(l=>l.priceCents)||[]:[]),...(filter!=='online'&&o.clearance?.priceCents?[o.clearance.priceCents]:[]),Infinity);}
 const shareLock=useRef(false),preparedArt=useRef<{key:string;file:File}|null>(null);
 const [settledArtKey,setSettledArtKey]=useState('');
 const focusedOffer=data?.offers.find(o=>o.id===focusId);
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

 async function copy(o:Offer){const url=offerShareCaption(o);try{if(!navigator.clipboard?.writeText){setShareFallback(url);return;}await navigator.clipboard.writeText(url);setCopiedId(o.id);setShareMessage('Link e descrição copiados. Envie para quem quiser.');}catch{setShareFallback(url);}}
 function clearFocus(){setFocusId('');history.replaceState(history.state,'',location.pathname);}
 function goToTop(){document.getElementById('offers-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 function online(o:Offer){if(!o.online?.links.length||error)return;if(o.online.links.length===1)window.open(o.online.links[0].url,'_blank','noopener,noreferrer');else setSelected(o);}
 return <main data-ofertas-viewport="ready" className={styles.page} style={{'--brand':'#cf0201'} as React.CSSProperties}>
  <header className={styles.header}><a className={styles.logo} href="/ofertas/saldao-aline"><img src="/ofertas/aline-logo.png" alt="Saldão Aline" width="120" height="80"/></a><div className={`${styles.headerActions} ${!install.ready||install.installed?styles.headerActionsSolo:''}`}><a className={styles.groupButton} href={OFFERS_GROUP} target="_blank" rel="noopener noreferrer"><span>Entrar no grupo ↗</span></a><InstalarPwa nome="Saldão Aline" estado={install} rotuloBotao="Instalar"/></div></header>
  <div className={styles.container}><section className={styles.intro}><h1 id="offers-title" tabIndex={-1}>Ofertas Saldão Aline</h1></section>
  {!focusId&&<>
  <div className={styles.search}><svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><CampoBusca aria-label="Pesquisar produtos" value={query} onChange={v=>{setQuery(v);setLimit(12);}} placeholder="Buscar produto, marca ou detalhe"/></div>
  <div className={styles.filters}>
   <div className={styles.conditionFilters} role="group" aria-label="Condição do produto">
    {([
     {id:'all',label:'Todos',icon:'▦'},
     {id:'online',label:'Produto novo',icon:'✦'},
     {id:'clearance',label:'Produto com detalhe',icon:null},
    ] as const).map(({id,label,icon})=><BotaoAcaoCompacto key={id} className={styles.conditionFilter} data-condition={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setLimit(12);}}>
     {icon?<span aria-hidden="true">{icon}</span>:<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="6.6" cy="6.6" r="4"/><path d="m9.6 9.6 4 4"/></svg>}
     {label}<span className={styles.conditionCheck} aria-hidden="true">✓</span>
    </BotaoAcaoCompacto>)}
   </div>
  </div>
  <div className={styles.metaRow}><p className={`${styles.status} ${error?styles.unavailable:''}`} role="status">{error?'Atualização indisponível':data?`● Estoque consultado às ${new Date(data.updatedAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:'Consultando estoque…'}</p><label className={styles.sort}><select aria-label="Ordenar ofertas" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Nome: A–Z</option><option value="price">Menor preço</option></select></label></div>
  </>}
  {error&&<div className={styles.notice} role="alert">{error} <button onClick={()=>void load()}>Tentar novamente</button><p>As compras ficam indisponíveis até a atualização do estoque.</p></div>}
  {!data&&!error&&<div className={styles.empty} aria-busy="true">Carregando os produtos disponíveis…</div>}
  {focusId&&<div className={styles.sharedOffer}><button onClick={clearFocus}>‹ Voltar às ofertas</button></div>}{shareMessage&&<p role="status" className={styles.status}>{shareMessage}</p>}{data&&!shown.length&&<div className={styles.empty}>{focusId?'Esta oferta não está disponível no momento. Veja as demais ofertas.':'Nenhuma oferta encontrada. Experimente outra busca.'}</div>}
  {!focusId&&<section className={styles.previewGrid} aria-label="Vitrine de ofertas">
   {shown.slice(0,limit).map(offer=>{
    const online=filter==='clearance'?null:offer.online;
    const clearance=filter==='online'?null:offer.clearance;
    const prices=[...(online?.links.map(link=>link.priceCents)??[]),...(clearance?.priceCents?[clearance.priceCents]:[])];
    const amount=prices.length?Math.min(...prices):null;
    return <a key={offer.id} className={styles.previewCard} href={`?oferta=${encodeURIComponent(offer.id)}`}>
     <div className={styles.previewPhoto}>{offer.image?<img src={offer.image} alt="" loading="lazy" referrerPolicy="no-referrer"/>:<span>Foto indisponível</span>}</div>
     <div className={styles.previewBody}>
      <h2>{offer.name}</h2>
      <div className={styles.badges}>
       {online&&<span className={styles.online}>Produto novo · {online.quantity} un.</span>}
       {clearance&&<span>Produto com detalhe · {clearance.quantity} un.</span>}
      </div>
      <div className={styles.previewPrices}>
       {amount!==null&&offer.referenceCents!==null&&offer.referenceCents>amount&&<span>De <del>{offerMoney(offer.referenceCents)}</del></span>}
       <strong>{amount===null?'Consulte o valor':`${new Set(prices).size>1?'A partir de ':'Por '}${offerMoney(amount)}`}</strong>
      </div>
      <span className={styles.previewDetails}>Ver detalhes <span aria-hidden="true">›</span></span>
     </div>
    </a>;
   })}
  </section>}
  {focusId&&<section className={styles.list} aria-label="Produtos disponíveis">{shown.slice(0,limit).map(o=><article key={o.id} className={styles.card}>
   <div className={styles.photo}>{o.image?<img src={o.image} alt={o.name} loading="lazy" referrerPolicy="no-referrer"/>:<span>Foto indisponível</span>}</div>
   <div className={styles.content}><h2>{o.name}</h2><div className={styles.badges}>{o.online&&<span className={styles.online}>Produto novo · {o.online.quantity} un.</span>}{o.clearance&&<span>Produto com detalhe · {o.clearance.quantity} un.</span>}</div>
   <p className={styles.description}>{o.description!==o.name?o.description:''}</p><p className={styles.detail}><strong>Condição:</strong> {o.condition}{o.details&&<><br/><strong>Detalhe:</strong> {o.details}</>}</p>
   {o.online&&<div className={styles.offer}><span className={styles.offerLabel}>Compra Online</span><Price reference={o.referenceCents} value={o.online.links.length?Math.min(...o.online.links.map(l=>l.priceCents)):null} range={new Set(o.online.links.map(l=>l.priceCents)).size>1}/><button className={styles.buy} disabled={!!error||!o.online.links.length} onClick={()=>online(o)}>{o.online.links.length?'Comprar online ↗':'Compra online indisponível'}</button>{data?.pixAtivo&&<button className={styles.buy} disabled={!!error||!o.online.links.length} onClick={()=>setPix({oferta:o,canal:'online',metodo:'PIX'})}>Pagar por Pix</button>}{data?.pagamentoOficial&&<button className={styles.buy} disabled={!!error||!o.online.links.length} onClick={()=>setPix({oferta:o,canal:'online',metodo:'CREDIT_CARD'})}>Pagar com cartão</button>}</div>}
   {o.clearance&&<div className={styles.offer}><span className={styles.offerLabel}>Oferta Saldão</span><Price reference={o.referenceCents} value={o.clearance.priceCents}/>{data?.pixAtivo?<button className={styles.buy} disabled={!!error||!o.clearance.priceCents} onClick={()=>setPix({oferta:o,canal:'saldao',metodo:'PIX'})}>Pagar por Pix</button>:<button className={styles.whatsapp} disabled={!!error} onClick={()=>setContacts({offerId:o.id})}>Falar pelo WhatsApp ↗</button>}{data?.pagamentoOficial&&<button className={styles.buy} disabled={!!error||!o.clearance.priceCents} onClick={()=>setPix({oferta:o,canal:'saldao',metodo:'CREDIT_CARD'})}>Pagar com cartão</button>}</div>}
   <div className={styles.shareActions}><button className={styles.shareButton} disabled={preparingArt} onClick={()=>void share(o)}>{preparingArt?'Preparando imagem…':'Compartilhar esta oferta ↗'}</button><button className={`${styles.shareButton} ${styles.copyButton}`} onClick={()=>void copy(o)}>{copiedId===o.id?'Link copiado ✓':'Copiar link e descrição'}</button></div></div></article>)}</section>}
  {shown.length>limit&&<button className={styles.more} onClick={()=>setLimit(n=>n+12)}>Mostrar mais produtos ({shown.length-limit})</button>}
  <footer className={styles.footer}>Preços e disponibilidade sujeitos à confirmação no anúncio ou com o vendedor.<br/><a href={OFFERS_GROUP} target="_blank" rel="noopener noreferrer">Entre no nosso grupo de ofertas ↗</a></footer></div>
  <div className={styles.floatingActions}>{showBackTop&&<BotaoAcaoCompacto className={styles.backTop} somenteIcone aria-label="Voltar ao topo" onClick={goToTop}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></BotaoAcaoCompacto>}<button className={styles.floating} aria-label="Falar pelo WhatsApp: escolher contato" onClick={()=>setContacts({})}>WhatsApp</button></div>
  {pix&&<PixModal oferta={pix.oferta.id} nome={pix.oferta.name} canal={pix.canal} oficial={data?.pagamentoOficial} metodo={pix.metodo} onFechar={()=>setPix(null)}/>}
  {selected&&<CardExpandidoModal aberto rotulo="Escolher anúncio para comprar" onFechar={()=>setSelected(null)} variante="compacto"><section className={styles.dialog}><header><h2>Comprar online</h2><button aria-label="Fechar seleção de anúncio" onClick={()=>setSelected(null)}>×</button></header><p>{selected.name}</p>{current?.online&&!error?current.online.links.map(l=><a className={styles.account} key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"><span>{l.marketplace}</span><strong>{offerMoney(l.priceCents)} ↗</strong></a>):<p role="status">Oferta indisponível. Atualize o catálogo antes de comprar.</p>}</section></CardExpandidoModal>}
  {shareFallback&&<CardExpandidoModal aberto rotulo="Compartilhar esta oferta" onFechar={()=>setShareFallback('')} variante="compacto"><section className={styles.dialog}><header><h2>Compartilhar esta oferta</h2><button aria-label="Fechar compartilhamento" onClick={()=>setShareFallback('')}>×</button></header><p>Copie o texto abaixo e envie para quem quiser:</p><textarea className={styles.shareLink} rows={12} readOnly aria-label="Link e descrição desta oferta" value={shareFallback} onFocus={e=>e.currentTarget.select()}/></section></CardExpandidoModal>}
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
 </main>;
}
function Price({reference,value,range=false}:{reference:number|null;value:number|null;range?:boolean}){return <div className={styles.price}>{reference&&value&&reference>value?<span>De: <del>{offerMoney(reference)}</del></span>:null}{value?<><small>{range?'ONLINE A PARTIR DE':'POR APENAS'}</small><strong>{offerMoney(value)}</strong></>:<strong>Consulte o valor</strong>}</div>;}
