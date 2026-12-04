'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import CampoMoeda from '@/app/components/CampoMoeda';
import {formatarMoedaDigitada} from '@/app/lib/formatters';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import MarketplaceSelect from './MarketplaceSelect';
import {DirectDialog} from './DirectSaleActions';
import {productPostDestinations,productShoppingCaption,shoppingLinkPriceIssue,validProductPostPrice,type ProductShoppingContext} from '@/app/modules/marketplaces/product-shopping-link';
import {postPrimaryColor,postSummary,suggestedPostVoltage,POST_CONDITIONS,productPostConditionIssue} from '@/app/modules/marketplaces/product-post';
import {renderProductPostArt} from './product-post-image';
import {baixarImagem} from '@/app/lib/compartilhar-imagem';
import type {ProductPostProps} from './ProductPost';
import styles from './product-post.module.css';
import marketplaceStyles from './marketplaces.module.css';
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
export default function ProductPostFlow({product,companyName,storageScope,request,onClose,onBusyChange,dark,primaryColor,renderImage}:ProductPostProps&{renderImage:(back?:()=>void)=>ReactNode}){
 const [context,setContext]=useState<ProductShoppingContext|null>(null),[mode,setMode]=useState<'choose'|'online'|'image'>('choose'),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [condition,setCondition]=useState('');
 const [selected,setSelected]=useState(''),[description,setDescription]=useState(()=>postSummary(product.name)),[details,setDetails]=useState(product.internalNotes||''),[caption,setCaption]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const [referenceOverride,setReferenceOverride]=useState<string|null>(null);
 const referenceInput=useRef<HTMLInputElement>(null);
 const [art,setArt]=useState<File|null>(null);
 const alive=useRef(true),operation=useRef<AbortController|null>(null),locked=useRef(false);
 const destinations=context?productPostDestinations(context.stock):{online:false,image:false};
 const both=destinations.online&&destinations.image;
 const link=context?.links.find(l=>l.id===selected);
 async function read(signal:AbortSignal){
  if(!storageScope||!request)throw Error('Reabra o produto para consultar os anúncios.');
  return await request(`/api/modulos/marketplaces/precos/post/links?${new URLSearchParams({empresaId:storageScope.companyId,...(storageScope.productId?{productId:storageScope.productId}:{historyId:storageScope.historyId||''})})}`,{signal:AbortSignal.any([signal,AbortSignal.timeout(20_000)])}) as ProductShoppingContext;
 }
 useEffect(()=>{alive.current=true;onBusyChange?.(true);return()=>{alive.current=false;operation.current?.abort();onBusyChange?.(false);};},[onBusyChange]);
 useEffect(()=>{
  if(!storageScope||!request){setMode('image');setLoading(false);return;}
  const controller=new AbortController();operation.current=controller;setLoading(true);setError('');
  void read(controller.signal).then(data=>{
   if(controller.signal.aborted||!alive.current)return;
   if(!data.stock?.warehousesReady)throw Error(data.stock?.warehouseError||'Não foi possível confirmar os estoques. Reabra o produto.');
   setReferenceOverride(null);setContext(data);if(data.caption){setDescription(data.caption.description);setDetails(data.caption.details);}const d=productPostDestinations(data.stock);
   setMode(d.online&&d.image?'choose':d.online?'online':'image');
  }).catch(reason=>{if(!controller.signal.aborted&&alive.current)setError(reason instanceof Error?reason.message:'Não foi possível consultar os estoques.');}).finally(()=>{if(!controller.signal.aborted&&alive.current)setLoading(false);});
  return()=>controller.abort();
 },[storageScope?.companyId,storageScope?.productId,storageScope?.historyId,request]);
 const back=()=>{setMode('choose');setCaption('');setError('');setNotice('');};
 async function generate(){
  if(locked.current)return;
  if(!selected){setError('Escolha a conta e o anúncio para gerar o link.');return;}
  if(!description.trim()||description.length>180||details.length>160){setError('Informe a descrição em até 180 caracteres e os detalhes em até 160.');return;}
  const conditionIssue=productPostConditionIssue(condition,details);if(conditionIssue){setError(conditionIssue.message);return;}
  const overrideCents=referenceOverride===null?null:Number(referenceOverride.replace(/\D/g,''));
  if(overrideCents!==null&&!validProductPostPrice(overrideCents)){
   setError('Informe um valor de referência válido no campo De.');
   referenceInput.current?.focus();
   return;
  }
  locked.current=true;setBusy(true);setError('');setNotice('');
  const controller=new AbortController();operation.current=controller;
  try{
   const current=await read(controller.signal);if(!alive.current||controller.signal.aborted)return;
   setContext(current);const chosen=current.links.find(l=>l.id===selected);
   if(!productPostDestinations(current.stock).online||!chosen)throw Error('Este anúncio não está disponível para compra. Atualize ou selecione outra conta.');
   const referencePriceCents=overrideCents??current.referencePriceCents;
   if(!validProductPostPrice(referencePriceCents)){
    referenceInput.current?.focus();
    throw Error('Informe um valor de referência válido no campo De.');
   }
   const priceIssue=shoppingLinkPriceIssue(referencePriceCents,chosen);if(priceIssue)throw Error(priceIssue);
   let image: File | null = null;
   if (product.image) {
    try {
     const blob = await renderProductPostArt({image:product.image,company:companyName,primaryColor:postPrimaryColor(primaryColor),priceCents:chosen.priceCents,originalPriceCents:referencePriceCents},controller.signal);
     image = new File([blob],'oferta.png',{type:'image/png'});
    } catch {
     if (!controller.signal.aborted && alive.current) setNotice('A foto não pôde ser preparada. O link de compra está disponível.');
    }
   }
   if (!alive.current || controller.signal.aborted) return;
   setArt(image);
   setCaption(productShoppingCaption({description,details,condition,voltage:suggestedPostVoltage(product.name,product.attributes),priceCents:chosen.priceCents,referencePriceCents:referencePriceCents,url:chosen.url},storageScope?.companyId));
  }catch(reason){if(alive.current&&!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Não foi possível gerar o link.');}
  finally{locked.current=false;if(alive.current)setBusy(false);}
 }
 async function copy(){try{await navigator.clipboard.writeText(caption);setNotice('Link e descrição copiados.');}catch{setError('Não foi possível copiar. Selecione e copie o texto da prévia.');}}
 async function share(){
  if(locked.current||!caption)return;locked.current=true;setBusy(true);setError('');setNotice('');
  try{if(navigator.share){const payload = {title:product.name,text:caption};
    const withArt = art ? {...payload,files:[art]} : null;
    await navigator.share(withArt && navigator.canShare?.(withArt) ? withArt : payload);if(alive.current)setNotice('Compartilhamento concluído.');}else await copy();}
  catch(reason){if(alive.current&&!(reason instanceof Error&&reason.name==='AbortError'))setError('Não foi possível compartilhar. Use Copiar link e descrição.');}
  finally{locked.current=false;if(alive.current)setBusy(false);}
 }
 if(!loading&&mode==='image'&&!error)return renderImage(both?back:undefined);
 return <DirectDialog title={mode==='online'?'Link de compra':'Criar post'} onClose={onClose} dark={dark} brand={postPrimaryColor(primaryColor)} className={styles.shoppingDialog}>
  <div className={`${styles.body} ${styles.shoppingBody} ${dark?marketplaceStyles.dark:''}`} data-dark={dark||undefined}>
   {(mode!=='online'||Boolean(caption))&&<strong>{product.name}</strong>}
   {loading?<p role="status">Consultando estoques e anúncios…</p>:mode==='choose'&&!error?<div className={styles.actions}>
    <BotaoAcaoCompacto variante="primario" onClick={()=>setMode('online')}>Online · Link de compra</BotaoAcaoCompacto>
    <BotaoAcaoCompacto onClick={()=>setMode('image')}>{context?.stock.warehouses.filter(w=>!w.is_online&&w.quantity!==null&&w.quantity>0).map(w=>w.name).join(' / ')||'Saldão'} · Imagem</BotaoAcaoCompacto>
   </div>:mode==='online'?<>
    {both&&(Boolean(caption)||!context?.links.length)&&<BotaoAcaoCompacto disabled={busy} onClick={back}>Escolher outro estoque</BotaoAcaoCompacto>}
    {!context?.links.length?<p role="status">Não há anúncio ativo com link de compra disponível. Confira a publicação do produto no módulo Anúncios.</p>:caption?<>
     <label className={styles.form}>Link e descrição<textarea aria-label="Link e descrição" readOnly value={caption} rows={9}/></label>
     <div className={styles.actions}><BotaoAcaoCompacto disabled={busy} onClick={()=>{setCaption('');setNotice('');}}>Editar dados do post</BotaoAcaoCompacto><BotaoAcaoCompacto disabled={busy} onClick={()=>void copy()}>Copiar link e descrição</BotaoAcaoCompacto>{art&&<BotaoAcaoCompacto disabled={busy} onClick={()=>baixarImagem(art)}>Baixar imagem</BotaoAcaoCompacto>}<BotaoAcaoCompacto variante="primario" disabled={busy} onClick={()=>void share()}>Compartilhar link</BotaoAcaoCompacto></div>
    </>:<div className={styles.form}>
     <MarketplaceSelect id="post-shopping-account" label="Conta e anúncio" value={selected} options={context.links.map(l=>({value:l.id,label:`${l.accountName} · ${l.marketplace}`,detail:`${l.listingId} · ${money.format(l.priceCents/100)}`}))} placeholder="Escolha a conta" disabled={busy} onChange={setSelected}/>
     <label>Descrição<textarea rows={2} value={description} maxLength={180} disabled={busy} onChange={e=>setDescription(e.target.value)}/></label>
     <MarketplaceSelect id="post-shopping-condition" className={styles.shoppingCondition} label="Condição do produto" value={condition} options={Object.entries(POST_CONDITIONS).map(([value,label])=>({value,label}))} placeholder="Escolha a condição" disabled={busy} onChange={setCondition}/>
     <label>Detalhes<textarea rows={1} value={details} maxLength={160} required={condition==='damaged'||condition==='detailed'} disabled={busy} onChange={e=>setDetails(e.target.value)}/></label>
     <div className={styles.shoppingPrices}>
      <label htmlFor="post-shopping-reference">De · Referência do post
       <span className={styles.shoppingReference}><span aria-hidden="true">R$</span><CampoMoeda id="post-shopping-reference" inputRef={referenceInput} value={referenceOverride??(context.referencePriceCents==null?'':formatarMoedaDigitada(String(context.referencePriceCents)))} disabled={busy} aria-describedby="post-shopping-reference-help" onChange={setReferenceOverride}/></span>
      </label>
      <div className={styles.shoppingSalePrice}><span>Por · Preço do anúncio</span><strong>{link?money.format(link.priceCents/100):'—'}</strong></div>
      <small className={styles.shoppingReferenceHelp} id="post-shopping-reference-help">Somente para este post</small>
     </div>
     <div className={`${styles.actions} ${both?styles.shoppingActions:''}`}><BotaoAcaoCompacto onClick={onClose} disabled={busy}>Cancelar</BotaoAcaoCompacto>{both&&<BotaoAcaoCompacto disabled={busy} onClick={back}>Estoque</BotaoAcaoCompacto>}<BotaoAcaoCompacto variante="primario" disabled={busy||!selected||!condition} onClick={()=>void generate()}>{busy?'Conferindo…':'Gerar link'}</BotaoAcaoCompacto></div>
    </div>}
   </>:null}
   {error&&<p className={styles.error} role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
   {!loading&&error&&mode==='choose'&&<BotaoAcaoCompacto onClick={onClose}>Fechar</BotaoAcaoCompacto>}
  </div>
 </DirectDialog>;
}
