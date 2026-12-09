'use client';
import { SellerReputationDot } from './SellerReputation';
import {forwardRef,useEffect,useImperativeHandle,useRef,useState,type ReactNode} from 'react';
import {listingSaleState} from '@/app/modules/marketplaces/listing-sale-state';
import BotaoExpandirCard from '@/app/components/BotaoExpandirCard';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import Tooltip from '@/app/components/Tooltip';
import { Icon } from '@/app/projetos/components/Icon';
import CampoMoeda from '@/app/components/CampoMoeda';
import PublicationShipping,{ShippingDimensions} from './PublicationShipping';
import {moedaDigitadaParaNumero} from '@/app/lib/formatters';
import {publicationErrors,publicationFormatFor,type PublicationForm,type PublicationFormat} from '@/app/modules/marketplaces/services/catalog-publication';
import {existingDestination,listingBlocksNewPublication,commercialPublicationKey,type PublicationDestination} from '@/app/modules/marketplaces/multi-publication';
import {marketplaceClientRequest,type MarketplaceAccount} from './Anunciados';
import {accountDisplayName} from './account-identification';
import {destinationErrors,destinationFieldId,focusPublicationField,validateDestinations,type DestinationReview} from './multi-publication-validation';
import styles from './marketplaces.module.css';

function PublicationFormatField({id,catalogAvailable,value,disabled,onChange}:{id:string;catalogAvailable:boolean;value?:PublicationFormat;disabled:boolean;onChange:(value:PublicationFormat)=>void}){
 return <label className={`${styles.catalogField} ${styles.publicationFormatField}`} htmlFor={id}>
  Formato do anúncio
  <select id={id} value={value ?? (catalogAvailable ? 'catalog' : 'own')} disabled={disabled||!catalogAvailable}
    onChange={event=>onChange(event.target.value==='catalog'?'catalog':'own')}>
   {(catalogAvailable||value==='catalog')&&<option value="catalog" disabled={!catalogAvailable}>Catálogo do Mercado Livre</option>}
   <option value="own">Anúncio próprio</option>
  </select>
 </label>;
}

export type AccountPublicationOutcome = {
  accountId: string;
  account: string;
  status: 'Publicado' | 'Não publicado' | 'Validado' | 'Aguardando confirmação' | 'Já anunciado' | 'Atualizado' | 'Atualização não confirmada';
  message?: string;
  details?: string;
  fields?: Record<string, string>;
  packageDimensions?: PublicationForm['packageDimensions'];
};
export type MultiAccountPublicationHandle={publish:()=>Promise<void>; focusPackaging:(id:string)=>void; focusIssue:(id:string,field:string)=>void; packageDimensionsToSave:()=>PublicationForm['packageDimensions']; reviewFailedAccounts:(ids:string[])=>void};
type Review=DestinationReview;
type Props={catalogAvailable?:boolean;newAccountsOnly?:boolean;onlyConnectionId?:string;companyId:string;form:PublicationForm;unitCostCents?:number|null;productRevision?:number;accounts:MarketplaceAccount[];confirmed:boolean;productConfirmation?:ReactNode;disabled:boolean;onBusyChange:(busy:boolean)=>void;onCompleted:(summary:string)=>void;onReviewResult:(summary:string, outcomes:AccountPublicationOutcome[])=>void;onPendingChange?:(outcomes:AccountPublicationOutcome[])=>void;onPackageDraftChange?:(changed:boolean)=>void;onSharedPackageEdit?:(dimensions:PublicationForm['packageDimensions'])=>void;sourceConnectionId?:string;sourceListingId?:string;request?:typeof marketplaceClientRequest};
export default forwardRef<MultiAccountPublicationHandle,Props>(function MultiAccountPublication({catalogAvailable=false,newAccountsOnly=false,onlyConnectionId,companyId,form,unitCostCents,productRevision,accounts,confirmed,productConfirmation,disabled,onBusyChange,onCompleted,onReviewResult,onPendingChange,onPackageDraftChange,onSharedPackageEdit,sourceConnectionId,sourceListingId,request=marketplaceClientRequest},ref){
 const [links,setLinks]=useState<PublicationDestination[]>([]),[loaded,setLoaded]=useState(false),[error,setError]=useState(''),[selected,setSelected]=useState<string[]>(()=>onlyConnectionId?[onlyConnectionId]:[]),[reviews,setReviews]=useState<Record<string,Review>>({}),[publicationMode,setPublicationMode]=useState<'same'|'different'|''>(''),[updateChoice,setUpdateChoice]=useState(''),[busy,setBusy]=useState(false),[results,setResults]=useState<Record<string,string>>({}),[refresh,setRefresh]=useState(0);
 const [coverAccount, setCoverAccount] = useState('');
 const [collapsedShipping, setCollapsedShipping] = useState<Record<string, boolean>>({});
 function shippingToggle(id:string, label:string){
  return <BotaoExpandirCard variante="cabecalho" modo="lista" contexto={label}
    expandido={!collapsedShipping[id]} controlsId={`shipping-panel-${id}`}
    onClick={()=>setCollapsedShipping(current=>({...current,[id]:!current[id]}))}/>;
 }
 const packageScope = JSON.stringify([form.localProductId, form.productId, productRevision, form.packageDimensions]);
 const [shippingOverrides,setShippingOverrides]=useState<Pick<PublicationForm,'freeShipping'|'packageDimensions'|'publicationFormat'> & {scope?:string}>({});
 const sharedShipping: Pick<PublicationForm,'freeShipping'|'packageDimensions'|'publicationFormat'> = shippingOverrides.scope === packageScope ? shippingOverrides : {};
 function setSharedShipping(update:Pick<PublicationForm,'freeShipping'|'packageDimensions'|'publicationFormat'>) {
  setShippingOverrides(current=>({...(current.scope === packageScope ? current : {}),...update,scope:packageScope}));
 }
 const sharedForm={...form,publicationFormat:sharedShipping.publicationFormat,freeShipping:sharedShipping.freeShipping,packageDimensions:sharedShipping.packageDimensions??form.packageDimensions};
 const draftForm=publicationMode==='same'?sharedForm:form;
 const signature=JSON.stringify([draftForm,productRevision]);
 const batch=useRef(crypto.randomUUID()),lock=useRef(false),baseline=useRef(commercialPublicationKey(form));
 const [technical,setTechnical]=useState<Record<string,string>>({});
 const root=useRef<HTMLElement>(null),reviewsRef=useRef(reviews),[validating,setValidating]=useState(false),[validationRetry,setValidationRetry]=useState(0);
 reviewsRef.current=reviews;
 const eligible=accounts.filter(account=>account.provider==='mercado_livre'&&account.status==='connected'&&(!onlyConnectionId||account.id===onlyConnectionId));
 const lockedLinks=sourceConnectionId&&!links.some(link=>link.connectionId===sourceConnectionId)?[...links,{connectionId:sourceConnectionId,listingId:sourceListingId||'',status:'active',provider:'mercado_livre'}]:links;
 const selectableAccounts=eligible.filter(account=>!existingDestination(lockedLinks,account.id)&&!['published','pending'].includes(reviews[account.id]?.status||''));
 const allSelectableAccountsSelected=selectableAccounts.length>0&&selectableAccounts.every(account=>selected.includes(account.id));
 const someSelectableAccountsSelected=selectableAccounts.some(account=>selected.includes(account.id));
 const selectAllRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(selectAllRef.current)selectAllRef.current.indeterminate=someSelectableAccountsSelected&&!allSelectableAccountsSelected;},[someSelectableAccountsSelected,allSelectableAccountsSelected]);
 useEffect(()=>{const controller=new AbortController();setLoaded(false);setError('');void request('publicacao-multiconta',{action:'context',empresaId:companyId,productId:form.localProductId},controller.signal).then(data=>{if(!controller.signal.aborted){setLinks(data.links.filter((link:PublicationDestination)=>link.provider==='mercado_livre'&&listingBlocksNewPublication(link)));setLoaded(true);}}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Não foi possível conferir anúncios vinculados.');});return()=>controller.abort();},[companyId,form.localProductId,request,refresh]);
 useEffect(()=>{setReviews(current=>Object.fromEntries(Object.entries(current).filter(([,review])=>review.status==='published'||review.status==='pending')));setUpdateChoice('');},[signature]);
 function patch(id:string,change:Partial<PublicationForm>,costUnavailable?:boolean,missingPackaging?:boolean){setError('');setReviews(current=>{const row=current[id];if(!row||row.status==='published'||row.status==='pending')return current;const next={...row.form,...change};const errors={...row.errors};for(const key of Object.keys(change))delete errors[key];if('shippingQuoteToken'in change){delete errors.freeShipping;delete errors.shippingAcknowledgement;}if(missingPackaging)errors.packageDimensions='Informe altura, largura, comprimento e peso da embalagem pronta para envio.';return{...current,[id]:{...row,form:next,costUnavailable:costUnavailable??row.costUnavailable,status:undefined,message:undefined,errors:{...errors,...publicationErrors(next,row.prepared)}}};});}
 function choosePublicationMode(next:'same'|'different'){
  setPublicationMode(next);
  if(next!=='same')return;
  setReviews(current=>Object.fromEntries(Object.entries(current).map(([id,row])=>{
   if(!selected.includes(id)||row.status==='published'||row.status==='pending')return[id,row];
   const resetForm={...sharedForm,shippingQuoteToken:undefined,acknowledgeUnavailableShippingCost:false};
   return[id,{...row,form:resetForm,errors:publicationErrors(resetForm,row.prepared),costUnavailable:undefined,sourceKey:undefined,draftKey:undefined,reviewKey:crypto.randomUUID(),status:undefined,message:undefined}];
  })));
  setValidationRetry(value=>value+1);
 }
 const selectionKey=JSON.stringify(selected),linksKey=JSON.stringify(lockedLinks),eligibleKey=eligible.map(a=>a.id).join('|');
 useEffect(()=>{
  if(disabled||!loaded||busy){setValidating(false);return;}
  const controller=new AbortController();
  const targets=selected.filter(id=>eligible.some(a=>a.id===id)&&!existingDestination(lockedLinks,id)&&!['published','pending'].includes(reviewsRef.current[id]?.status||'')&&(reviewsRef.current[id]?.sourceKey!==signature||validationRetry>0));
  if(!targets.length){setValidating(false);return;}
  const drafts=Object.fromEntries(targets.map(id=>[id,publicationMode!=='same'&&reviewsRef.current[id]?.draftKey===signature?reviewsRef.current[id].form:draftForm]));
  setReviews(current=>Object.fromEntries(Object.entries(current).map(([id,row])=>[id,targets.includes(id)?{...row,sourceKey:undefined}:row])));
  setValidating(true);setError('');
  void validateDestinations<Review>(targets,controller.signal,async(id,signal)=>{
   const draft=drafts[id];
   return await request('publicacao-multiconta',{action:'review',empresaId:companyId,connectionId:id,form:{...draft,shippingQuoteToken:undefined,acknowledgeUnavailableShippingCost:false}},signal) as Review;
  },(id,data,failure)=>{
   if(data){setReviews(current=>({...current,[id]:{...data,costUnavailable:true,sourceKey:signature,draftKey:signature,reviewKey:crypto.randomUUID()}}));setResults(current=>({...current,[id]:''}));setTechnical(current=>({...current,[id]:''}));}
   else {setResults(current=>({...current,[id]:failure instanceof Error?failure.message:'Não foi possível validar esta conta. Clique em Revalidar contas.'}));setTechnical(current=>({...current,[id]:(failure as {details?:string}|undefined)?.details||''}));}
  }).finally(()=>{if(!controller.signal.aborted)setValidating(false);});
  return()=>controller.abort();
  // Somente mudança de rascunho/seleção ou tentativa explícita: nunca polling ou token de frete.
 },[companyId,signature,selectionKey,linksKey,eligibleKey,loaded,disabled,validationRetry,request]);
 const accountsToReview=selected.filter(id=>!existingDestination(lockedLinks,id)&&!['published','pending'].includes(reviews[id]?.status||''));
 const errorsFor=(row:Review)=>{
  const pending=destinationErrors(row);
  if(publicationMode==='same'&&row.form.shippingMode==='me2'&&row.form.shippingQuoteToken&&sharedShipping.freeShipping!==undefined&&row.form.freeShipping!==sharedShipping.freeShipping){
   pending.freeShipping=row.form.freeShipping?'Esta conta exige frete grátis. Revise a configuração compartilhada ou ajuste esta conta separadamente.':'Esta conta não permite frete grátis. Revise a configuração compartilhada ou ajuste esta conta separadamente.';
  }
  return pending;
 };
 const pendingCallback=useRef(onPendingChange);
 pendingCallback.current=onPendingChange;
 const pendingReady=accountsToReview.every(id=>reviews[id]?.sourceKey===signature||!!results[id]);
 const pendingRows=JSON.stringify(accountsToReview.flatMap<AccountPublicationOutcome>(id=>{
  const row=reviews[id];
  if(!row||row.sourceKey!==signature){
   return results[id]?[{accountId:id,account:accountDisplayName(eligible.find(account=>account.id===id)),status:'Não publicado',fields:{form:results[id]},details:technical[id]}]:[];
  }
  const fields=errorsFor(row);
  if(!Object.keys(fields).length&&row.status==='failed'&&row.message)fields.form=row.message;
  return [{accountId:id,account:accountDisplayName(eligible.find(account=>account.id===id)),status:Object.keys(fields).length?'Não publicado':'Validado',fields,details:technical[id],packageDimensions:row.form.packageDimensions}];
 }));
 useEffect(()=>{
  if(!busy&&!disabled&&!validating&&loaded&&pendingReady)pendingCallback.current?.(JSON.parse(pendingRows));
 },[pendingRows,busy,disabled,validating,loaded,pendingReady]);
 const pendingPackagingFocus=useRef<string|null>(null);
 function focusField(id:string,field:string,focusInput=false){
  if(['packageDimensions','freeShipping','shippingAcknowledgement'].includes(field)){
   const panel=['packageDimensions','publicationFormat'].includes(field)&&publicationMode==='same'?'shared':id;
   if(collapsedShipping[panel])setCollapsedShipping(current=>({...current,[panel]:false}));
  }
  requestAnimationFrame(()=>{
   const packaging=field==='packageDimensions';
   const target=field==='publicationFormat'&&publicationMode==='same'?'shared-publicationFormat':packaging&&publicationMode==='same'?'shared-packageDimensions':destinationFieldId(id,field);
   const document = root.current?.ownerDocument;
   const fieldTarget = target === 'new-local-ean' && !document?.getElementById(target) ? 'new-registered-ean' : target;
   const exists=!!document?.getElementById(fieldTarget);
   if(packaging&&(!exists||disabled||busy||(publicationMode==='different'&&validating))){
    pendingPackagingFocus.current=id;
    if(form.shippingMode!=='me2') focusPublicationField('new-shippingMode',root.current);
    return;
   }
   pendingPackagingFocus.current=null;
   focusPublicationField(exists?fieldTarget:`destination-${id}-review`,root.current,focusInput);
  });
 }
 useEffect(()=>{
  const id=pendingPackagingFocus.current;
  if(id&&!disabled&&!busy&&(publicationMode==='same'||!validating)) focusField(id,'packageDimensions',true);
 },[busy,disabled,publicationMode,validating,reviews,form.shippingMode]);
 async function publish(validateOnly=false){
  if(lock.current||disabled||!loaded)return;
  if(validating){setError('Aguarde a validação automática das contas selecionadas. Nenhum anúncio foi enviado.');return;}
  if(!confirmed){setError('Marque Confirmo o produto e os dados desta publicação para continuar.');requestAnimationFrame(()=>focusPublicationField('catalog-match',root.current));return;}
  if(selected.length&&!publicationMode){setError('Informe se as publicações serão iguais ou distintas antes de publicar.');requestAnimationFrame(()=>focusPublicationField('publication-mode',root.current));return;}
  const targets=selected.filter(id=>(!onlyConnectionId||id===onlyConnectionId)&&!existingDestination(lockedLinks,id)&&reviews[id]?.status!=='published'&&reviews[id]?.status!=='pending');
  const retryUpdates=!validateOnly&&!newAccountsOnly&&!onlyConnectionId&&updateChoice==='yes'&&selected.some(id=>reviews[id]?.status==='published')&&lockedLinks.some(link=>!results[`${link.connectionId}:${link.listingId}`]?.startsWith('Atualizado'));
  if(!targets.length&&!retryUpdates){setError('Selecione novas contas e valide suas condições antes de publicar.');return;}
  const accountName = (id: string) => accountDisplayName(eligible.find(account=>account.id===id));
  const outcomes:AccountPublicationOutcome[] = [];
  const addOutcome = (accountId:string,status:AccountPublicationOutcome['status'],message?:string,fields?:Record<string,string>,details?:string) =>
   outcomes.push({accountId,account:accountName(accountId),status,message,fields,details,packageDimensions:reviews[accountId]?.form.packageDimensions});
  const summary = () => outcomes.map(row=>[row.account,row.status,row.message].filter(Boolean).join(' · ')).join('\n');
  const localIssues = targets.map(id=>{
   const row=reviews[id];
   const fields = row?.sourceKey===signature ? errorsFor(row) : {form:results[id]||'Clique em Revalidar contas para concluir a validação.'};
   return {id,fields};
  });
  const blocked = localIssues.filter(({fields})=>Object.keys(fields).length);
  const candidates = localIssues.filter(({fields})=>!Object.keys(fields).length).map(({id})=>id);
  for(const id of selected)if(reviews[id]?.status==='published'&&results[id])addOutcome(id,'Publicado',results[id]);
  for(const {id,fields} of blocked)addOutcome(id,'Não publicado',Object.values(fields)[0],fields);
  if(!candidates.length&&!retryUpdates){
   const issue=blocked[0];
   if(issue){const field=Object.keys(issue.fields)[0];setError(`${accountName(issue.id)}: ${issue.fields[field]}`);focusField(issue.id,field);}
   for(const link of lockedLinks)addOutcome(link.connectionId,'Já anunciado',`${link.listingId} · sem alteração.`);
   onReviewResult(summary(),outcomes);
   return;
  }
  if(!validateOnly&&!newAccountsOnly&&!onlyConnectionId&&lockedLinks.length&&!updateChoice){setError('Informe se os anúncios existentes devem receber o novo preço.');return;}
  lock.current=true;setBusy(true);if(!validateOnly)onBusyChange(true);setError('');
  let failed=blocked.length>0;
  let failedField=blocked[0] ? {id:blocked[0].id,field:Object.keys(blocked[0].fields)[0]} : undefined;
  let approved:string[]=[];
  const priceAttempts = new Set<string>();
  try{
   if (candidates.length) {
    const preflightFailures = new Map<string, Error & { fields?: Record<string,string>; details?: string }>();
    const preflightDetails = new Map<string,string>();
    await validateDestinations(candidates, new AbortController().signal,
      (id, signal)=>request('publicacao-multiconta',{action:'preflight',empresaId:companyId,connectionId:id,form:reviews[id].form,...(validateOnly?{validationOnly:true}:{})},signal),
      (id, value, failure)=>{
        if(typeof value?.details==='string' && value.details) preflightDetails.set(id,value.details);
        if(failure) preflightFailures.set(id, failure instanceof Error ? failure : new Error('Não foi possível validar esta conta.'));
      }, true);
    approved=candidates.filter(id=>!preflightFailures.has(id));
    for(const id of candidates){
     const detail=preflightFailures.get(id);
     if(!detail){
      if(validateOnly)addOutcome(id,'Validado','Ficha aceita na validação do Mercado Livre.',undefined,preflightDetails.get(id));
      continue;
     }
     failed=true;
     const fields=detail.fields||{};
     addOutcome(id,'Não publicado',detail.message,fields,detail.details);
     if(!failedField)failedField={id,field:Object.keys(fields)[0]||'form'};
     setReviews(current=>({...current,[id]:{...current[id],status:'failed',message:detail.message,errors:{...current[id].errors,...fields}}}));
     setResults(current=>({...current,[id]:detail.message}));
     setTechnical(current=>({...current,[id]:detail.details||''}));
    }
    if(validateOnly){
     for(const link of lockedLinks)addOutcome(link.connectionId,'Já anunciado',`${link.listingId} · sem alteração.`);
     onReviewResult('Validação concluída. Nenhum anúncio foi enviado.',outcomes);
     return;
    }
    if(!approved.length){
     for(const link of lockedLinks)addOutcome(link.connectionId,'Já anunciado',`${link.listingId} · sem alteração.`);
     onReviewResult(summary(),outcomes);
     return;
    }
    try {
     await request('publicacao-multiconta',{action:'begin_review',empresaId:companyId,productId:form.localProductId,batchKey:batch.current,
      targets:approved.map(connectionId=>({connectionId,form:reviews[connectionId].form}))});
    } catch (failure) {
     setError(failure instanceof Error ? failure.message : 'Não foi possível registrar os destinos. Nenhum anúncio foi enviado.');
     return;
    }
   }
   for(const id of approved){try{const row=reviews[id];const response=await request('publicacao-multiconta',{action:'publish',empresaId:companyId,connectionId:id,batchKey:batch.current,form:row.form});if(response.status!=='published'||!response.listing?.id)throw Object.assign(Error('A publicação não foi confirmada.'),{code:'publication_uncertain'});const message = `${response.listing.id} · ${listingSaleState(response.listing)}`;
    addOutcome(id,'Publicado',`${message}.`);
    setReviews(current=>({...current,[id]:{...current[id],status:'published',message}}));
    setResults(current=>({...current,[id]:message}));}
    catch(reason){failed=true;const detail=reason as Error&{code?:string;fields?:Record<string,string>;details?:string};setTechnical(current=>({...current,[id]:detail.details||''}));const uncertain=['publication_uncertain','publication_partial','duplicate_publish'].includes(detail.code||'');const fields=Object.fromEntries(Object.entries(detail.fields||{}).filter(([,value])=>typeof value==='string'&&value));addOutcome(id,uncertain?'Aguardando confirmação':'Não publicado',detail.message||'O Mercado Livre não confirmou o envio.',uncertain?undefined:fields,detail.details);if(!failedField)failedField={id,field:uncertain?'form':Object.keys(fields)[0]||'form'};setReviews(current=>({...current,[id]:{...current[id],status:uncertain?'pending':'failed',message:detail.message,errors:{...current[id].errors,...fields}}}));setResults(current=>({...current,[id]:detail.message||'Falha nesta conta; as outras continuam.'}));}}
   if(!newAccountsOnly&&!onlyConnectionId&&updateChoice==='yes')for(const link of lockedLinks){const key=`${link.connectionId}:${link.listingId}`;priceAttempts.add(key);if(results[key]?.startsWith('Atualizado')){
    addOutcome(link.connectionId,'Atualizado',`${link.listingId} · ${results[key]}`);
    continue;
   }
    try{const response=await request('publicacao-multiconta',{action:'update',empresaId:companyId,connectionId:link.connectionId,listingId:link.listingId,form,fields:['price'],confirmUpdate:true,batchKey:batch.current});if(response.status!=='updated')throw Error('Atualização pendente de confirmação.');const message = `Atualizado. ${listingSaleState(response.listing)}.`;
    addOutcome(link.connectionId,'Atualizado',`${link.listingId} · ${message}`);
    setResults(current=>({...current,[key]:message}));
    if(response.availabilityChanged === true){
     failed=true;
     outcomes[outcomes.length-1].message += ' Situação de venda mudou. Confira o anúncio.';
     setError(`O preço foi confirmado, mas a situação de venda mudou em ${accountName(link.connectionId)}. Confira o resultado antes de continuar.`);
     break;
    }}
    catch(reason){failed=true;addOutcome(link.connectionId,'Atualização não confirmada',reason instanceof Error?reason.message:'Confira o anúncio.');setResults(current=>({...current,[key]:reason instanceof Error?reason.message:'Atualização não confirmada.'}));}}
   for (const link of lockedLinks) {
    if (!priceAttempts.has(`${link.connectionId}:${link.listingId}`)) addOutcome(link.connectionId,'Já anunciado',`${link.listingId} · sem alteração.`);
   }
   for (const id of selected.filter(id=>reviews[id]?.status==='pending')) addOutcome(id,'Aguardando confirmação');
   if(blocked[0])setError(`${accountName(blocked[0].id)}: ${Object.values(blocked[0].fields)[0]}`);
   if(!failed&&!selected.some(id=>reviews[id]?.status==='pending'))onCompleted(summary());
   else {
    onReviewResult(summary(),outcomes);
    window.dispatchEvent(new CustomEvent('avanta:publication-review-changed',{detail:{companyId}}));
   }
  }finally{lock.current=false;setBusy(false);if(!validateOnly)onBusyChange(false);if(failedField&&!validateOnly){const target=failedField;if(!blocked.length&&target.field!=='packageDimensions')setPublicationMode('different');requestAnimationFrame(()=>focusField(target.id,target.field));}}
 }
 function packageDimensionsToSave(){
  if(publicationMode==='same')return sharedForm.packageDimensions;
  if(publicationMode!=='different')return form.packageDimensions;
  const dimensionKey = (d:PublicationForm['packageDimensions']) => JSON.stringify([d?.height,d?.width,d?.length,d?.weightKg]);
  const baseline = dimensionKey(form.packageDimensions);
  const edits = new Map(accountsToReview.flatMap(id=>{
   const row = reviews[id];
   if(row?.sourceKey!==signature||!row.form.packageDimensions)return [];
   const dimensions = row.form.packageDimensions;
   const key = dimensionKey(dimensions);
   return key===baseline ? [] : [[key,dimensions] as const];
  }));
  if(edits.size>1)throw Error('As contas têm medidas diferentes. Deixe as mesmas medidas para salvar uma única embalagem no cadastro.');
  return edits.values().next().value ?? form.packageDimensions;
 }
 let packageDraftChanged = false;
 try {
  const draft = packageDimensionsToSave();
  const key = (d: PublicationForm['packageDimensions']) => JSON.stringify([d?.height,d?.width,d?.length,d?.weightKg]);
  packageDraftChanged = key(draft) !== key(form.packageDimensions);
 } catch {
  packageDraftChanged = true;
 }
 useEffect(() => { onPackageDraftChange?.(packageDraftChanged); }, [onPackageDraftChange,packageDraftChanged]);
 function reviewFailedAccounts(ids: string[]) {
  if (disabled || busy || lock.current) return;
  const accountsToFix = eligible.filter(account=>ids.includes(account.id)
    && !existingDestination(lockedLinks,account.id)
    && reviews[account.id]?.status !== 'published' && reviews[account.id]?.status !== 'pending');
  if (!accountsToFix.length) return;
  setSelected(accountsToFix.map(account=>account.id));
  setUpdateChoice('no');
  setError('');
  requestAnimationFrame(()=>focusPublicationField('publication-mode',root.current));
 }
 useImperativeHandle(ref,()=>({publish,focusPackaging:id=>focusField(id,'packageDimensions',true),focusIssue:(id,field)=>focusField(id,field,field==='packageDimensions'),packageDimensionsToSave,reviewFailedAccounts}));
 return <section ref={root} className={styles.multiPublication} aria-label="Contas de destino da publicação" aria-busy={busy||validating}>
  <h3>Onde anunciar</h3><p className={styles.help}>Escolha as novas contas. O conteúdo, as fotos, a ficha, o EAN e o saldo Online vêm do mesmo cadastro; o formato, o preço e as opções de frete podem variar em Publicações distintas.</p>
  {!loaded&&<p role="status">Conferindo anúncios vinculados…</p>}
  <div className={styles.multiAccountGrid} role="group" aria-label="Contas disponíveis">
  <label className={styles.multiAccountOption}><input ref={selectAllRef} type="checkbox" checked={allSelectableAccountsSelected} aria-checked={someSelectableAccountsSelected&&!allSelectableAccountsSelected?'mixed':allSelectableAccountsSelected} disabled={disabled||busy||!loaded||!selectableAccounts.length} onChange={event=>setSelected(current=>event.target.checked?[...new Set([...current,...selectableAccounts.map(account=>account.id)])]:current.filter(id=>!selectableAccounts.some(account=>account.id===id)))}/><span>Todos<small>Selecionar todas as novas contas</small></span></label>
  {eligible.map(account=>{const existing=existingDestination(lockedLinks,account.id)||reviews[account.id]?.status==='published';return <label key={account.id} className={styles.multiAccountOption}><input type="checkbox" checked={existing||selected.includes(account.id)} disabled={existing||disabled||busy||!loaded||reviews[account.id]?.status==='pending'} onChange={event=>setSelected(current=>event.target.checked?[...current,account.id]:current.filter(id=>id!==account.id))}/><span>{accountDisplayName(account)}<small>{existing?'Já anunciado · seleção bloqueada':reviews[account.id]?.status==='pending'?'Envio pendente · confira antes de repetir':'Nova publicação'}</small></span></label>;})}
  </div>
  <p role="status">{validating?'Validando as contas selecionadas e consultando o frete conforme cada uma fica pronta…':selected.length?'As contas selecionadas são validadas automaticamente. Confira abaixo as pendências e o frete de cada destino.':'Selecione as contas para iniciar a validação automática.'}</p>
  {!loaded&&error&&<Tooltip texto="Tenta carregar novamente as contas e os anúncios vinculados."><BotaoAcaoCompacto onClick={()=>setRefresh(value=>value+1)}>Tentar novamente</BotaoAcaoCompacto></Tooltip>}
  {!!selected.length&&<fieldset id="publication-mode" className={styles.multiPublicationMode}><legend>Como serão as publicações?</legend><p className={styles.help}>Escolha se o formato, o preço e o frete serão definidos em conjunto ou por conta.</p>
   <label className={styles.multiAccountOption}><input type="radio" name={`publication-mode-${form.localProductId}`} checked={publicationMode==='same'} disabled={busy||disabled} onChange={()=>choosePublicationMode('same')}/><span>Publicações iguais<small>Usar o preço e as condições do formulário principal em todas as contas.</small></span></label>
   <label className={styles.multiAccountOption}><input type="radio" name={`publication-mode-${form.localProductId}`} checked={publicationMode==='different'} disabled={busy||disabled} onChange={()=>choosePublicationMode('different')}/><span>Publicações distintas<small>Exibir um card para ajustar o preço e conferir o frete de cada conta.</small></span></label>
  </fieldset>}
  {publicationMode==='same'&&<>
    <PublicationFormatField id="shared-publicationFormat" catalogAvailable={catalogAvailable} value={sharedShipping.publicationFormat}
      disabled={disabled||busy} onChange={publicationFormat=>setSharedShipping({publicationFormat})}/>
    <section className={styles.publicationShipping} aria-label="Configuração de frete compartilhada">
      <div className={styles.shippingHeading}>
        <strong>Frete compartilhado</strong>
        <div className={styles.sharedShippingToggle}>{shippingToggle('shared','frete compartilhado')}</div>
        {form.shippingMode==='me2' && <Tooltip texto="Consulta novamente os valores de frete de cada conta."><BotaoAcaoCompacto disabled={disabled||busy||validating||!accountsToReview.length} onClick={()=>setValidationRetry(n=>n+1)}>Atualizar estimativas</BotaoAcaoCompacto></Tooltip>}
      </div>
      <div hidden={!!collapsedShipping.shared} id="shipping-panel-shared">{form.shippingMode==='me2' ? <>
        <p className={styles.help}>Configure uma vez e confira a regra e o custo de cada conta abaixo.</p>
        <label className={styles.catalogField}>Frete grátis para o comprador
          <select value={sharedShipping.freeShipping===undefined?'automatic':String(sharedShipping.freeShipping)} disabled={disabled||busy}
            onChange={event=>{const choice=event.target.value;setSharedShipping({freeShipping:choice==='automatic'?undefined:choice==='true'});}}>
            <option value="automatic">Seguir a regra de cada conta</option><option value="true">Oferecer frete grátis</option><option value="false">Não oferecer frete grátis</option>
          </select>
        </label>
        <ShippingDimensions id="shared-packageDimensions" dimensions={sharedShipping.packageDimensions??form.packageDimensions} disabled={disabled||busy} onChange={packageDimensions=>{setSharedShipping({packageDimensions});onSharedPackageEdit?.(packageDimensions);}} />
      </> : <p className={styles.help}>Selecione Mercado Envios em Venda e entrega para consultar o frete por conta.</p>}</div>
    </section>
    {accountsToReview.map(id=>{
      const row=reviews[id];
      const accountName=accountDisplayName(eligible.find(account=>account.id===id));
      const current=row?.sourceKey===signature?row:undefined;
      const errors=current?Object.entries(errorsFor(current)):[];
      return <section key={id} id={`destination-${id}-review`} tabIndex={-1} className={styles.multiAccountReview} aria-label={`Revisão de ${accountName}`}>
        <div className={styles.multiAccountReviewHeading}><h4>{accountName}<SellerReputationDot accountId={id} /></h4>{current&&shippingToggle(id,`frete de ${accountName}`)}</div>
        {current ? <>
          <div id={`shipping-panel-${id}`} hidden={!!collapsedShipping[id]}><PublicationShipping unitCostCents={unitCostCents} shared idPrefix={`destination-${id}`} companyId={companyId} accountId={id}
            reviewId={`${batch.current}:${current.reviewKey||''}`} form={current.form} disabled={busy||disabled} packagingPending={!!current.errors.packageDimensions}
            onReview={(change,costUnavailable,missingPackaging)=>patch(id,change,costUnavailable,missingPackaging)} request={request}/></div>
          {!!errors.length && <ul className={styles.catalogErrors}>{errors.map(([field,message])=><li key={field}>{message}</li>)}</ul>}
        </> : <>
          <p role="status">{results[id]||'Aguardando validação automática…'}</p>

        </>}
      </section>;
    })}
  </>}
  {publicationMode==='different'&&selected.filter(id=>!existingDestination(lockedLinks,id)).map(id=>{const row=reviews[id],account=eligible.find(account=>account.id===id);if(!row)return <section key={id} id={`destination-${id}-review`} tabIndex={-1} className={styles.multiAccountReview} aria-label={`Preparação de ${accountDisplayName(account)}`}><h4 className={styles.multiAccountReviewHeading}>{accountDisplayName(account)}<SellerReputationDot accountId={id} /></h4><p role="status">{results[id]||'Aguardando validação automática…'}</p></section>;return <section key={id} id={`destination-${id}-review`} tabIndex={-1} className={styles.multiAccountReview} aria-label={`Preparação de ${accountDisplayName(account)}`}><div className={styles.multiAccountReviewHeading}><h4>{accountDisplayName(account)}<SellerReputationDot accountId={id} /></h4>{!row.status?.match(/published|pending/)&&shippingToggle(id,`frete de ${accountDisplayName(account)}`)}</div>
   {(results[id]||row?.message)&&<p role="status">{results[id]||row?.message}</p>}
   {!row.status?.match(/published|pending/)&&<>
    <div className={styles.distinctPublicationFields}>
     <PublicationFormatField id={`destination-${id}-publicationFormat`}
       catalogAvailable={row.prepared.product?.source==='mercadolivre_catalog'} value={row.form.publicationFormat}
       disabled={disabled||busy||validating} onChange={publicationFormat=>patch(id,{publicationFormat,
         pictureUrl:form.pictureUrl,useAccountCover:false,shippingQuoteToken:undefined,acknowledgeUnavailableShippingCost:false})}/>
     <label className={styles.catalogField}>Preço nesta conta<CampoMoeda id={`destination-${id}-price`} value={row.form.price>0?row.form.price.toFixed(2).replace('.',','):''} aria-invalid={!!row.errors.price} aria-describedby={row.errors.price?`destination-${id}-error-price`:undefined} disabled={busy||disabled||validating} onChange={value=>patch(id,{price:moedaDigitadaParaNumero(value)??0,shippingQuoteToken:undefined,acknowledgeUnavailableShippingCost:false})}/></label>
     <div id={`destination-${id}-pictureUrl`} tabIndex={-1}>
      <BotaoAcaoCompacto className={styles.publicationCoverButton} disabled={busy || disabled || validating || publicationFormatFor(row.form,row.prepared.product?.source) === 'catalog' || (row.prepared.product?.pictures.length ?? 0) < 2}
        aria-expanded={coverAccount === id} onClick={() => setCoverAccount(current => current === id ? '' : id)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
         <rect x="3" y="4" width="18" height="16" rx="3" />
         <circle cx="9" cy="9" r="1.5" />
         <path d="m4 17 5-5 3 3 4-4 4 4" />
        </svg>
        Trocar capa</BotaoAcaoCompacto>
     </div>
    </div>
    {coverAccount === id && publicationFormatFor(row.form,row.prepared.product?.source) === 'own' && <div className={styles.catalogFields}>
      {row.prepared.product?.pictures.map((url, index) => <BotaoAcaoCompacto key={url} disabled={busy || disabled || validating}
        aria-pressed={row.form.pictureUrl === url} onClick={() => { patch(id,{pictureUrl:url,useAccountCover:true});setCoverAccount(''); }}>
        <img src={url} width={48} height={48} alt="" /> Usar foto {index + 1}
      </BotaoAcaoCompacto>)}
    </div>}
   <p className={styles.help}>Descrição, ficha, garantia, tipo, modalidade de envio e condição seguem o formulário principal.</p>{Object.keys(destinationErrors(row)).length>0&&<ul className={styles.catalogErrors} aria-label={`Pendências de ${accountDisplayName(account)}`}>{Object.entries(destinationErrors(row)).map(([key,message])=><li key={key}><span id={`destination-${id}-error-${key}`}>{message}</span> <Tooltip texto="Leva ao campo relacionado a esta pendência."><BotaoAcaoCompacto variante="discreto" disabled={busy||disabled||validating} onClick={()=>focusField(id,key)}>Conferir cadastro</BotaoAcaoCompacto></Tooltip></li>)}</ul>}</>}
   {technical[id]&&<details><summary>Detalhes técnicos (última tentativa)</summary><p className={styles.publicationDiagnostic}>{technical[id]}</p></details>}
   {!row.status?.match(/published|pending/)&&<div id={`shipping-panel-${id}`} hidden={!!collapsedShipping[id]}><PublicationShipping unitCostCents={unitCostCents} idPrefix={`destination-${id}`} companyId={companyId} accountId={id} reviewId={`${batch.current}:${row.reviewKey||''}`} form={row.form} disabled={busy||disabled||row.sourceKey!==signature} packagingPending={!!row.errors.packageDimensions} onReview={(change,costUnavailable,missingPackaging)=>patch(id,change,costUnavailable,missingPackaging)} request={request}/></div>}
  </section>;})}
  {!newAccountsOnly&&!onlyConnectionId&&lockedLinks.length>0&&<fieldset className={styles.multiUpdateChoice}><legend>Preço nos anúncios já publicados</legend><p className={styles.help}>{baseline.current!==commercialPublicationKey(form)?'O preço foi alterado. ':''}O conteúdo existente será preservado. Atualizar o preço é uma decisão separada.</p>
   <label className={styles.multiAccountOption}><input type="radio" name={`existing-${form.localProductId}`} value="no" checked={updateChoice==='no'} disabled={busy||disabled} onChange={()=>setUpdateChoice('no')}/>Somente publicar nas novas contas; manter os existentes</label>
   <label className={styles.multiAccountOption}><input type="radio" name={`existing-${form.localProductId}`} value="yes" checked={updateChoice==='yes'} disabled={busy||disabled} onChange={()=>setUpdateChoice('yes')}/>Também atualizar somente o preço dos anúncios existentes</label>
   {updateChoice==='yes'&&lockedLinks.map(link=><p key={`${link.connectionId}:${link.listingId}`} className={styles.help}>{accountDisplayName(eligible.find(account=>account.id===link.connectionId))} · {link.listingId}{results[`${link.connectionId}:${link.listingId}`]?` — ${results[`${link.connectionId}:${link.listingId}`]}`:''}</p>)}
  </fieldset>}
  <div className={styles.multiValidationActions} role="group" aria-label="Ações de validação">
   <Tooltip texto="Confere novamente os requisitos e o frete das contas selecionadas.">
    <BotaoAcaoCompacto variante="primario" className={styles.multiValidationReview} disabled={disabled||busy||validating||!loaded||!selected.length} onClick={()=>setValidationRetry(n=>n+1)}>
     <Icon name="refresh" />Revalidar contas
    </BotaoAcaoCompacto>
   </Tooltip>
   <Tooltip texto="Pede ao Mercado Livre para validar o anúncio sem colocá-lo no ar.">
    <BotaoAcaoCompacto variante="primario" className={styles.multiValidationPreflight} disabled={disabled||busy||validating||!loaded||!accountsToReview.length} onClick={()=>void publish(true)}>
     <Icon name="check" />{busy?'Validando contas…':'Validar no Mercado Livre sem publicar'}
    </BotaoAcaoCompacto>
   </Tooltip>
  </div>
  {productConfirmation}
  {error&&<p className={styles.connectionMessage} role="alert">{error}</p>}
 </section>;
});
