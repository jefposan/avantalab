'use client';

import {listingSaleState} from '@/app/modules/marketplaces/listing-sale-state';
import { useCallback, useEffect, useRef, useState } from 'react';
import ProductPhotoInput from './ProductPhotoInput';
import { preparationDraftFields, readPreparationResume, restorePreparationDraft, writePreparationResume, type PublicationAttempt } from './preparation-resume';
import { failedPublicationAccounts, publicationAttemptCsv } from './publication-attempt-report';
import {publicationContentReadiness} from '@/app/modules/marketplaces/publication-content-readiness';
import { formatarMoedaDigitada, moedaDigitadaParaNumero } from '@/app/lib/formatters';
import { publicationErrors, type CatalogPreparation, type PublicationForm } from '@/app/modules/marketplaces/services/catalog-publication';
import { Icon } from '@/app/projetos/components/Icon';
import { marketplaceClientRequest, type MarketplaceAccount } from './Anunciados';
import CampoBusca from '@/app/components/CampoBusca';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import Tooltip from '@/app/components/Tooltip';
import ModalConfirmacao from '@/app/components/ModalConfirmacao';
import CarregamentoDadosModulo from '@/app/components/CarregamentoDadosModulo';
import MarketplaceAccountPicker from './MarketplaceAccountPicker';
import MarketplaceSelect from './MarketplaceSelect';
import { PRODUCT_PRICING_INVALIDATED, PRODUCT_REFERENCE_CHANGED, type ProductPricingInvalidation } from './product-stock-events';
import PublicationShipping from './PublicationShipping';
import { packageDimensionFields, packageMeasureInBaseUnit, productPackageDimensions } from '@/app/modules/marketplaces/publication-shipping';
import PublicationOptionalAttributes from './PublicationOptionalAttributes';
import ProductThumbnail from './ProductThumbnail';
import MultiAccountPublication,{type AccountPublicationOutcome,type MultiAccountPublicationHandle} from './MultiAccountPublication';
import {copiedSelectionOptions,copiedSelectionValue,copiedAttributeValues} from '@/app/modules/marketplaces/publication-prefill';
import { publicationRequest } from './publication-request';
import styles from './marketplaces.module.css';
import { accountDisplayName, accountReferenceDetail } from './account-identification';
import type { LocalProduct } from '@/app/modules/marketplaces/services/local-product-model';

export type ListingCopyRequest = { id: string; targetConnectionId: string; publicationReview?:boolean; newAccountsOnly?:boolean; additionalOffer?:boolean; reviewField?:string|null } & ({ sourceConnectionId: string; listingId: string; localProductId?: never } | { localProductId: string; sourceConnectionId?: never; listingId?: never });
type Props = { preparationScope?: string; multiAccountEnabled?: boolean; companyId: string; brand?: string; dark?: boolean; marketplaceName?: string; marketplaceAvailable?: boolean; accountId: string; accounts: MarketplaceAccount[]; accountSelectionLocked: boolean; onSelectAccount: (id: string) => void; onBusyChange: (busy: boolean) => void; onPriceReferenceChange?: (reference: number | null | undefined) => void; canManage: boolean; onPublished: () => void; copyRequest: ListingCopyRequest | null; onCopyHandled: () => void; onClosePreparation?: () => void; simulation?: { request: typeof marketplaceClientRequest } };
const initial = (): PublicationForm => ({ ean: '', productId: '', categoryId: '', price: 0, stock: -1, listingType: '', shippingMode: '', condition: '', warrantyType: '', description: '', attributes: {} });
const routineLocalNotices = new Set([
  'Dados do cadastro preparados para a conta selecionada.',
  'Dados do cadastro preparados para a conta selecionada. Selecione a categoria correta para consultar as condições de venda.',
]);

function PublicationInfo({ id, title, buttonLabel, message, messageId }: {
  id: string;
  title: string;
  buttonLabel: string;
  message: string;
  messageId?: string;
}) {
  return <>
    <button type="button" className={styles.conditionInfoButton} popoverTarget={id} aria-label={buttonLabel}>
      <span aria-hidden="true">ⓘ</span>
    </button>
    <div id={id} popover="auto" role="region" aria-labelledby={`${id}-heading`} className={styles.conditionInfoCard}>
      <h4 id={`${id}-heading`} className={styles.conditionInfoHeading}>{title}</h4>
      <p id={messageId}>{message}</p>
      <div className={styles.conditionInfoActions}>
        <BotaoAcaoCompacto popoverTarget={id} popoverTargetAction="hide">Fechar</BotaoAcaoCompacto>
      </div>
    </div>
  </>;
}

function fichaAlterada(form: PublicationForm, name: string, additionalOffer=false) {
  return JSON.stringify([name.trim(), form.categoryId, form.description || '',
    Object.entries(form.attributes || {}).filter(([, value]) => value).sort(([a], [b]) => a.localeCompare(b)),
    form.pictureUrl, form.additionalPictures || [], form.packageDimensions, ...(additionalOffer ? [] : [form.listingType, form.shippingMode, form.condition, form.warrantyType, form.warrantyTime])]);
}

export default function NewListing({ multiAccountEnabled=false, preparationScope, companyId, brand, dark = false, marketplaceName = 'Mercado Livre', marketplaceAvailable = true, accountId: selectedAccountId, accounts, accountSelectionLocked, onSelectAccount, onBusyChange, onPriceReferenceChange, canManage, onPublished, copyRequest, onCopyHandled, onClosePreparation, simulation }: Props) {
  // O adaptador de teste substitui TODAS as operações, inclusive a cotação de frete.
  const request = simulation ? simulation.request : marketplaceClientRequest;
  const accountId=selectedAccountId||accounts.find(account=>account.status==='connected')?.id||'';
  const [newAccountsProduct, setNewAccountsProduct] = useState<string>();
  const [reviewDestination,setReviewDestination]=useState<{productId:string;accountId:string}>();
  const multiRef=useRef<MultiAccountPublicationHandle>(null);
  const activeRef = useRef(true);
  const [form, setForm] = useState<PublicationForm>(initial);
  const [additionalOfferProduct,setAdditionalOfferProduct]=useState<string>();
  const additionalOffer=!!additionalOfferProduct&&additionalOfferProduct===form.localProductId;
  const draftScope=preparationScope&&additionalOffer?`${preparationScope}:offer:${accountId}`:preparationScope;
  const multiAccount=multiAccountEnabled&&!!form.localProductId&&!additionalOffer;
  const [searchDescription, setSearchDescription] = useState('');
  const [priceText, setPriceText] = useState('');
  const [stockText, setStockText] = useState('');
  const [prepared, setPrepared] = useState<CatalogPreparation | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [searchingProducts, setSearchingProducts] = useState(false);
  const [productResults, setProductResults] = useState<{products: LocalProduct[]; page: number; total: number}>();
  const searchRequest = useRef<AbortController | null>(null);
  useEffect(() => () => searchRequest.current?.abort(), []);
  const [publishing, setPublishing] = useState(false);
  const [publicationSucceeded, setPublicationSucceeded] = useState(false);
  const [publicationNeedsReview, setPublicationNeedsReview] = useState(false);
  const [publicationSummary, setPublicationSummary] = useState('');
  const [livePending, setLivePending] = useState<AccountPublicationOutcome[]>([]);
  const [pendingPanelOpen, setPendingPanelOpen] = useState(false);
  const [publicationOutcomes, setPublicationOutcomes] = useState<AccountPublicationOutcome[]>([]);
  const [lastAttempt, setLastAttempt] = useState<PublicationAttempt>();
  useEffect(() => {
    if (!publicationSucceeded || publicationSummary || pendingPanelOpen) return;
    const timer = setTimeout(() => setPublicationSucceeded(false), 2500);
    return () => clearTimeout(timer);
  }, [publicationSucceeded, publicationSummary, pendingPanelOpen]);
  const [matched, setMatched] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', existingListingUrl: '' });
  const { message, existingListingUrl } = feedback;
  const setMessage = (message: string) => setFeedback({ message, existingListingUrl: '' });
  function showPublicationFailure(failure: unknown) {
    const feedbackError = failure as Error & { code?: string; existingListingUrl?: string };
    setFeedback({
      message: feedbackError.message || 'Não foi possível conferir a oferta.',
      existingListingUrl: feedbackError.code === 'identical_offer' ? feedbackError.existingListingUrl || '' : '',
    });
  }
  async function revalidateOffer() {
    setPreparing(true);
    setTechnicalDetails('');
    setMessage('');
    try {
      await request('publicar', { empresaId: companyId, connectionId: accountId, validationOnly: true, form }, AbortSignal.timeout(60_000));
      setMessage('Nenhuma oferta idêntica nesta conta. Você pode continuar a preparação.');
    } catch (failure) {
      showPublicationFailure(failure);
    } finally {
      setPreparing(false);
      requestAnimationFrame(() => document.getElementById('new-publication-error')?.focus());
    }
  }
  const [publishedId, setPublishedId] = useState('');
  const [submittedErrors, setErrors] = useState<Record<string, string>>({});
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const [copyTargetId, setCopyTargetId] = useState('');
  const [categoryQuery, setCategoryQuery] = useState('');
  const [categoryResults, setCategoryResults] = useState<CatalogPreparation['categories']>(undefined);
  const [categorySearchStatus, setCategorySearchStatus] = useState('');
  const [categorySearching, setCategorySearching] = useState(false);
  const [showCategorySearch, setShowCategorySearch] = useState(false);
  const categorySearchRequest = useRef<AbortController | null>(null);
  const [preserveCopiedFields, setPreserveCopiedFields] = useState(false);
  const [technicalDetails, setTechnicalDetails] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const contentSavingRef = useRef(false);
  const [savedContent, setSavedContent] = useState<{ key: string; value: string; attributes: PublicationForm['attributes'] }>();
  const [resumedAccountId, setResumedAccountId] = useState('');
  const [sharedDraft, setSharedDraft] = useState<{ dimensions: PublicationForm['packageDimensions'] }>();
  const [packageDraftChanged, setPackageDraftChanged] = useState(false);
  const [contentSaved, setContentSaved] = useState(false);
  const pricingProductId = form.localProductId;
  useEffect(() => {
    if (!pricingProductId) return;
    let pending: AbortController | undefined;
    const changed = (event: Event) => {
      const detail = (event as CustomEvent<ProductPricingInvalidation>).detail;
      if (detail?.companyId !== companyId || detail.productId !== pricingProductId) return;
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const query = new URLSearchParams({ empresaId: companyId, productId: pricingProductId });
      void request(`produtos?${query}`, undefined, controller.signal)
        .then(({ product }) => {
          if (controller.signal.aborted || product?.id !== pricingProductId || product.empresa_id !== companyId) return;
          setPrepared(current => current && (current.localProductRevision ?? 0) <= product.revision
            ? { ...current, referencePriceCents: product.price_cents, unitCostCents: product.unit_cost_cents }
            : current);
        }).catch(() => {});
    };
    const saved = (event: Event) => {
      const detail = (event as CustomEvent<{ companyId: string; product: { id: string; price_cents: number | null; unit_cost_cents?: number | null; revision: number } }>).detail;
      if (detail?.companyId !== companyId || detail.product?.id !== pricingProductId) return;
      const product = detail.product;
      setPrepared(current => current && (current.localProductRevision ?? 0) <= product.revision
        ? { ...current, referencePriceCents: product.price_cents, unitCostCents: product.unit_cost_cents ?? null }
        : current);
    };
    window.addEventListener(PRODUCT_PRICING_INVALIDATED, changed);
    window.addEventListener(PRODUCT_REFERENCE_CHANGED, saved);
    return () => {
      window.removeEventListener(PRODUCT_PRICING_INVALIDATED, changed);
      window.removeEventListener(PRODUCT_REFERENCE_CHANGED, saved);
      pending?.abort();
    };
  }, [companyId, pricingProductId, request]);
  const savedContentKey = form.localProductId && prepared?.localProductRevision
    ? `${form.localProductId}:${prepared.localProductRevision}` : '';
  useEffect(() => {
    if (!savedContentKey) { setSavedContent(undefined); return; }
    setSavedContent(current => current?.key === savedContentKey ? current : {
      key: savedContentKey, value: fichaAlterada(form, nameDraft, additionalOffer), attributes: form.attributes,
    });
  }, [savedContentKey, form, nameDraft, additionalOffer]);
  const hasLocalChanges = !!savedContentKey && savedContent?.key === savedContentKey
    && (savedContent.value !== fichaAlterada(form, nameDraft, additionalOffer) || (multiAccount && packageDraftChanged));

  useEffect(() => {
    if (!draftScope || !canManage || resumedAccountId !== accountId || !form.localProductId || !prepared?.localProductRevision
        || prepared.localProductId !== form.localProductId) return;
    const fields = preparationDraftFields(form);
    if (sharedDraft) fields.packageDimensions = sharedDraft.dimensions;
    writePreparationResume(draftScope, form.localProductId, {
      draft: { accountId, revision: prepared.localProductRevision, categoryId: form.categoryId, name: nameDraft, fields },
    });
  }, [draftScope, canManage, form, prepared, accountId, resumedAccountId, nameDraft, sharedDraft]);

  const [shippingCostUnavailable, setShippingCostUnavailable] = useState(true);
  const [photoUploading,setPhotoUploading]=useState(false);
  const hasCancellableDraft = !!prepared || !!form.ean.trim() || !!searchDescription.trim() || !!form.productId || !!form.localProductId || !!form.copySource;
  const reviewShipping = useCallback((patch: Partial<PublicationForm>, costUnavailable?: boolean, missingPackaging?: boolean) => {
    setForm(current => ({ ...current, ...patch }));
    if (missingPackaging || 'packageDimensions' in patch) setErrors(current => ({...current,packageDimensions:missingPackaging ? 'Informe altura, largura, comprimento e peso da embalagem pronta para envio.' : ''}));
    if (costUnavailable !== undefined) setShippingCostUnavailable(costUnavailable);
    if ('freeShipping' in patch) setMatched(false);
  }, []);
  const handledCopy = useRef('');

  useEffect(() => { activeRef.current = true; return () => { activeRef.current = false; }; }, []);
  useEffect(() => { onBusyChange(preparing || publishing || !!prepared); return () => onBusyChange(false); }, [preparing, publishing, prepared, onBusyChange]);

  async function searchCategories(query: string) {
    const term = query.trim();
    if (term.length < 3 || !accountId) return;
    categorySearchRequest.current?.abort();
    const controller = new AbortController();
    categorySearchRequest.current = controller;
    setCategorySearching(true);
    setCategorySearchStatus('');
    setCategoryResults(undefined);
    try {
      const result = await request('preparar', { empresaId: companyId, connectionId: accountId, categorySearch: term }, AbortSignal.any([controller.signal, AbortSignal.timeout(20000)])) as { categories: NonNullable<CatalogPreparation['categories']> };
      if (activeRef.current && !controller.signal.aborted) {
        setCategoryResults(result.categories);
        if (!result.categories.length) setCategorySearchStatus('Nenhuma categoria sugerida. Tente o nome do tipo de produto.');
      }
    } catch {
      if (activeRef.current && !controller.signal.aborted) setCategorySearchStatus('Não foi possível buscar categorias. Tente novamente.');
    } finally {
      if (activeRef.current && !controller.signal.aborted) setCategorySearching(false);
    }
  }

  function applyPreparation(result: CatalogPreparation, preferred?: PublicationForm, preserve = preserveCopiedFields) {
    setPrepared(result);
    setNameDraft(result.product?.name || '');
    if (!result.query) setSearchDescription('');
    setForm((current) => {
      const base = preferred ? { ...current, ...preferred, attributes: preferred.attributes || {} } : current;
      const sameProduct = !!result.product && base.productId === result.product.id;
      const copied=!!base.copySource;
      const allowed = <T extends { id: string }>(options: T[] | undefined, value: string) => copiedSelectionValue(options,value,copied);
      const profilePicture = result.product?.source === 'profile_catalog'
        ? result.product.pictures.includes(base.pictureUrl || '') ? base.pictureUrl : result.product.pictures[0] || ''
        : sameProduct ? base.pictureUrl || result.product?.pictures[0] || '' : result.product?.pictures[0] || base.pictureUrl || '';
      return { ...base, ean: result.ean, productId: result.product?.id || '',
        packageDimensions: ((preferred || sameProduct) ? base.packageDimensions : undefined) ?? productPackageDimensions(result), categoryId: result.categoryId || (copied?base.categoryId:''),
        listingType: allowed(result.listingTypes, base.listingType), shippingMode: allowed(result.shippingModes, base.shippingMode), condition: allowed(result.conditions, base.condition),
        description: result.product && !sameProduct && !preserve ? result.product.description || '' : base.description ?? result.product?.description ?? '', pictureUrl: profilePicture,additionalPictures:sameProduct?base.additionalPictures||[]:[],
        attributes: copied ? copiedAttributeValues(result,base) : (preferred || sameProduct ? base.attributes || {} : {}), shippingQuoteToken: undefined, acknowledgeUnavailableShippingCost: false };
    });
    setPreserveCopiedFields(preserve || !!preferred);
    if (preferred) {
      setPriceText(Number.isFinite(preferred.price) && preferred.price > 0 ? formatarMoedaDigitada(String(Math.round(preferred.price * 100))) : '');
      setStockText(Number.isSafeInteger(preferred.stock) && preferred.stock >= 0 ? String(preferred.stock) : '');
    }
    setRequestKey(crypto.randomUUID());
  }

  function openPreparation(result: CatalogPreparation, base: PublicationForm, connectionId: string, separateTerms=additionalOffer) {
    const productId = base.localProductId;
    const scope = preparationScope&&separateTerms?`${preparationScope}:offer:${connectionId}`:preparationScope;
    const saved = scope && productId ? readPreparationResume(scope, productId) : {};
    const restored = restorePreparationDraft(saved, result, base, connectionId);
    applyPreparation(result, base);
    setResumedAccountId(connectionId);
    setSharedDraft(undefined);
    setLastAttempt(saved.result?.attempt);
    setPublicationOutcomes(saved.result?.outcomes ?? []);
    if (restored && productId && result.localProductRevision) {
      setForm(current => ({ ...current, ...preparationDraftFields(restored.form) }));
      setNameDraft(restored.name);
      const baselineForm = { ...base, packageDimensions: base.packageDimensions ?? productPackageDimensions(result) };
      setSavedContent({
        key: productId + ':' + result.localProductRevision,
        value: fichaAlterada(baselineForm, result.product?.name || '', separateTerms),
        attributes: base.attributes,
      });
    }
  }

  function recordReview(summary: string, outcomes: AccountPublicationOutcome[]) {
    const productId = form.localProductId;
    if (!productId || !product) return;
    const attempt = { productId, product: product.name, ean: form.ean, date: new Date().toISOString(), summary };
    setPublicationSummary(summary);
    setPublicationOutcomes(outcomes);
    setLastAttempt(attempt);
    setPublicationNeedsReview(true);
    setPublicationSucceeded(true);
    if (draftScope) writePreparationResume(draftScope, productId, { result: { attempt, outcomes } });
  }

  function completePreparation() {
    if (draftScope && form.localProductId) {
      writePreparationResume(draftScope, form.localProductId, { draft: undefined, result: undefined });
    }
    clearPreparation();
  }

  async function prepare(ean = form.ean, productId = '', categoryId = '', connectionId = accountId, preferred?: PublicationForm) {
    if (!canManage || !connectionId || preparing || publishing || !form.localProductId) return;
    setTechnicalDetails('');
    setPreparing(true); setMessage(''); setErrors({}); setPublishedId(''); setMatched(false);
    try {
      const response = await publicationRequest(signal => request('preparar', { empresaId: companyId, connectionId, ean, productId, categoryId, localProductId: form.localProductId, pictureUrl: form.pictureUrl, copySource: form.copySource }, signal), 'prepare') as { result: CatalogPreparation };
      if (!activeRef.current) return;
      if (categoryId && response.result.categoryId !== categoryId) {
        setMessage(response.result.blockingIssues?.[0]?.message || 'O Mercado Livre não confirmou essa categoria. Escolha outra opção.');
        return;
      }
      applyPreparation(response.result, preferred);
    } catch (failure) { if (activeRef.current) { if (!productId && !categoryId) setPrepared(null); setMessage(failure instanceof Error ? failure.message : 'Não foi possível pesquisar o produto.'); } }
    finally { setPreparing(false); }
  }

  useEffect(() => {
    if (!copyRequest || copyRequest.targetConnectionId !== accountId || handledCopy.current === copyRequest.id) return;
    const currentCopy = copyRequest;
    handledCopy.current = currentCopy.id;
    async function copyListing() {
      if (!canManage || preparing || publishing) return;
      setTechnicalDetails('');
      setPreparing(true); setMessage(''); setErrors({}); setPublishedId(''); setMatched(false);
      try {
        const response = await publicationRequest(signal => currentCopy.localProductId
          ? request('produtos/preparar', { empresaId: companyId, connectionId: currentCopy.targetConnectionId, productId: currentCopy.localProductId }, signal)
          : request('preparar-copia', { empresaId: companyId, sourceConnectionId: currentCopy.sourceConnectionId, targetConnectionId: currentCopy.targetConnectionId, listingId: currentCopy.listingId, multiAccount:true }, signal), 'prepare') as { result: CatalogPreparation; form: PublicationForm; sourceTitle: string };
        if (!activeRef.current) return;
        openPreparation(response.result, response.form, currentCopy.targetConnectionId, currentCopy.additionalOffer === true);
        setAdditionalOfferProduct(currentCopy.additionalOffer ? currentCopy.localProductId : undefined);
        setNewAccountsProduct(currentCopy.newAccountsOnly ? currentCopy.localProductId : undefined);
        setReviewDestination(currentCopy.publicationReview&&currentCopy.localProductId?
          {productId:currentCopy.localProductId,accountId:currentCopy.targetConnectionId}:undefined);
        if(currentCopy.reviewField)requestAnimationFrame(()=>{
          document.getElementById(`new-${currentCopy.reviewField}`)?.focus();
        });
      } catch (failure) {
        if (activeRef.current) setMessage(failure instanceof Error ? failure.message : 'Não foi possível preparar a cópia do anúncio.');
      } finally {
        if (activeRef.current) setPreparing(false);
        onCopyHandled();
      }
    }
    void copyListing();
  }, [accountId, canManage, companyId, copyRequest, onCopyHandled, preparationScope, preparing, publishing, request]);

  async function uploadPreparationPhoto(file:File|string){
    if(preparing||publishing||!prepared?.product||!accountId)return;
    const photos=[...new Set([...prepared.product.pictures,...form.additionalPictures||[]])];
    if(photos.length>=12)throw Error('Use até 12 fotos.');
    if(typeof file!=='string'&&(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>2_621_440))throw Error('Use JPG, PNG, WebP ou AVIF de até 2,5 MB.');
    setPhotoUploading(true);setPreparing(true);setMessage('');
    try{const payload=typeof file==='string'?{url:file}:{mime:file.type,base64:await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(Error('Não foi possível ler a foto.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.readAsDataURL(file);})};
      const photo=await request('preparar/foto',{empresaId:companyId,connectionId:accountId,...payload},AbortSignal.timeout(55_000));
      if(typeof photo.url!=='string'||!/^https:\/\//.test(photo.url))throw Error('O Mercado Livre não confirmou a foto.');
      if(activeRef.current){change('additionalPictures',[...new Set([...form.additionalPictures||[],photo.url])]);return 'Foto adicionada à preparação. Confira antes de publicar.';}
    }finally{if(activeRef.current){setPhotoUploading(false);setPreparing(false);}}
  }
  async function saveProductContent(forPublication = false){
    if(!canManage||!accountId||contentSavingRef.current||preparing||publishing||!prepared?.localProductRevision||!form.localProductId)return;
    if (prepared.product?.source === 'local_product' && pendingFields.title) {
      setErrors(current=>({...current,title:pendingFields.title}));
      focusFirstError({title:pendingFields.title});
      return;
    }
    contentSavingRef.current=true;
    setPreparing(true);setMessage('');setContentSaved(false);
    try{
      const shippingDraft = multiRef.current?.packageDimensionsToSave() ?? form.packageDimensions;
      const dimensionsFromFields = { ...productPackageDimensions(prepared), ...form.packageDimensions };
      for (const [key,id] of packageDimensionFields) {
        const value = form.attributes?.[id];
        if (value && value !== savedContent?.attributes?.[id]) dimensionsFromFields[key] = packageMeasureInBaseUnit(value, key === 'weightKg');
      }
      const packageDimensions = packageDraftChanged
        ? shippingDraft : Object.values(dimensionsFromFields).some(value => value != null) ? dimensionsFromFields : undefined;
      const editedAttributes = Object.fromEntries(Object.entries(form.attributes || {}).filter(([id, value]) =>
        value !== savedContent?.attributes?.[id] && (!packageDimensions || !packageDimensionFields.some(([, packageId]) => packageId === id))));
      const response=await request('preparar/conteudo',{empresaId:companyId,connectionId:accountId,productId:form.localProductId,revision:prepared.localProductRevision,requestKey:crypto.randomUUID(),form:{...(prepared.product?.source==='local_product'?{name:nameDraft}:{}),categoryId:form.categoryId,description:form.description||'',attributes:editedAttributes,additionalPictures:form.additionalPictures||[],pictureUrl:form.pictureUrl||undefined,...(!additionalOffer?{commercialTerms:{listingType:form.listingType,shippingMode:form.shippingMode,condition:form.condition,warrantyType:form.warrantyType,warrantyTime:form.warrantyTime}}:{}),packageDimensions}},AbortSignal.timeout(60_000));
      if(activeRef.current){applyPreparation(response.result,{...form,attributes:response.form?.attributes ?? form.attributes,additionalPictures:[],packageDimensions:response.form?.packageDimensions ?? packageDimensions ?? form.packageDimensions});setErrors(current=>({...current,title:''}));if(!forPublication)setMatched(false);setContentSaved(true);if(forPublication)setMessage('Alterações salvas no cadastro. Confira o frete e clique em Publicar para enviar.');setPackageDraftChanged(false);setSharedDraft(undefined);}
    }catch(error){if(activeRef.current){
      setMessage(error instanceof Error?error.message:'Não foi possível salvar a ficha.');
      const fields=(error as {fields?:Record<string,string>})?.fields;
      if(fields){setErrors(current=>({...current,...fields}));focusFirstError(fields);}
    }}finally{contentSavingRef.current=false;if(activeRef.current)setPreparing(false);}
  }
  function focusContent(id: string) {
    const node = document.getElementById(id);
    const details = node instanceof HTMLDetailsElement ? node : node?.closest('details');
    if (details) details.open = true;
    node?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    node?.focus();
  }
  async function publish() {
    if(contentSavingRef.current||preparing||publishing)return;
    if(hasLocalChanges){
      if(pendingFields.title){setErrors(current=>({...current,title:pendingFields.title}));focusFirstError({title:pendingFields.title});return;}
      await saveProductContent(true);return;
    }
    if (multiAccount && !matched) { setErrors(current => ({ ...current, match: 'Marque a confirmação para continuar com a publicação.' })); requestAnimationFrame(() => focusFirstError({ match: 'Confirmação pendente' })); return; }
    if(multiAccount){await multiRef.current?.publish();return;}
    if (!prepared?.product || !canManage || !accountId || preparing || publishing || publishedId) return;
    setTechnicalDetails('');
    const current = { ...form, productId: prepared.product.id };
    const validation = publicationErrors(current, prepared);
    if (current.shippingMode === 'me2' && (!current.shippingQuoteToken || (shippingCostUnavailable && !current.acknowledgeUnavailableShippingCost))) validation.freeShipping = 'Confira a estimativa e as condições de frete antes de publicar.';
    if (!matched) validation.match = 'Confirme que a ficha corresponde exatamente ao produto.';
    setErrors(validation); setMessage('');
    if (Object.keys(validation).length) { focusFirstError(validation); return; }
    setPublishing(true);
    try {
      const result = await publicationRequest(signal => request('publicar', { empresaId: companyId, connectionId: accountId, requestKey, form: current }, signal), 'publish') as { status: string; listing: { id: string; title: string; status?: string; substatus?: string[]; stock?: number | null }; localProductId: string };
      if (result.status !== 'published' || !/^MLB\d+$/.test(result.listing?.id || '')) throw Object.assign(new Error('A publicação não foi confirmada. Seus dados foram mantidos; confira Anunciados e o Mercado Livre antes de repetir.'), { code: 'publication_uncertain' });
      completePreparation();
      setPublishedId(result.listing.id); setPublicationSummary(`Anúncio criado · ${result.listing.id}. ${listingSaleState(result.listing)}.`); setPublicationSucceeded(true); onPublished();
    } catch (failure) {
      const detail = failure as Error & { code?: string; fields?: Record<string, string>; details?: string };
      setTechnicalDetails(detail.details || '');
      setErrors(detail.fields || {});
      requestAnimationFrame(() => {
        if (Object.values(detail.fields || {}).some(Boolean)) focusFirstError(detail.fields || {});
        else { const diagnostic = document.getElementById('new-publication-error'); diagnostic?.scrollIntoView({ block: 'center', behavior: 'auto' }); diagnostic?.focus(); }
      });
      showPublicationFailure(failure);
      // Só recusa explícita permite nova tentativa. Timeout, resultado parcial ou erro
      // desconhecido mantêm a chave: uma resposta perdida pode ter criado o anúncio.
      if (['invalid_fields', 'identical_offer', 'inventory_disabled', 'publication_links'].includes(detail.code || '')) setRequestKey(crypto.randomUUID());
    } finally { setPublishing(false); }
  }

  const product = prepared?.product;
  useEffect(() => {
    onPriceReferenceChange?.(product ? prepared?.referencePriceCents ?? null : undefined);
    return () => onPriceReferenceChange?.(undefined);
  }, [onPriceReferenceChange, prepared?.referencePriceCents, product]);
  const previewAttributes = Array.from(new Map([
    ...(product?.attributes || []).map(attribute => [attribute.id, { name: attribute.name, value: attribute.value }] as const),
    ...Object.entries(form.attributes || {}).map(([id, value]) => {
      const field = [...prepared?.requiredAttributes||[],...prepared?.optionalAttributes||[]].find(attribute => attribute.id === id);
      return [id, { name: field?.name || product?.attributes.find(attribute => attribute.id === id)?.name || id, value: field?.values.find(option => option.id === value)?.name || value || 'A informar' }] as const;
    }),
  ]).values());
  function clearPreparation() {
    setAdditionalOfferProduct(undefined);
    setNewAccountsProduct(undefined);
    setResumedAccountId('');
    setLastAttempt(undefined);setPublicationOutcomes([]);
    setPackageDraftChanged(false);setContentSaved(false);setSharedDraft(undefined);
    setLivePending([]); setPendingPanelOpen(false); setProductResults(undefined);
    setPrepared(null); setForm(initial()); setPriceText(''); setStockText(''); setSearchDescription(''); setNameDraft('');
    categorySearchRequest.current?.abort(); setCategorySearching(false); setCategoryQuery(''); setCategoryResults(undefined); setCategorySearchStatus(''); setShowCategorySearch(false); setCopyTargetId(''); setMatched(false); setPublishedId(''); setMessage('');
    setTechnicalDetails(''); setErrors({}); setPreserveCopiedFields(false);
    setShippingCostUnavailable(true); setRequestKey(crypto.randomUUID());
  }
  const connectedAccounts = accounts.filter((account) => account.status === 'connected');
  const selectedAccount = connectedAccounts.find((account) => account.id === accountId);
  const ready = !!product && !!prepared?.categoryId && !prepared.blockingIssues?.length && !!prepared.listingTypes?.length && !!prepared.shippingModes?.length && !!prepared.conditions?.length;
  useEffect(()=>{if(!prepared?.localProductId)return;const qty=form.condition==='open_box'?prepared.saldaoStock?.quantity??0:prepared.onlineStock===null?0:prepared.onlineStock;if(qty==null)return;setForm(current=>current.stock===qty?current:{...current,stock:qty,shippingQuoteToken:undefined});setStockText(String(qty));},[form.condition,prepared?.localProductId,prepared?.saldaoStock?.quantity,prepared?.onlineStock]);
  const change = <K extends keyof PublicationForm>(key: K, value: PublicationForm[K]) => {
    const changedAttributes = key === 'attributes' ? Object.entries(value as Record<string, string> || {}).filter(([id, next]) => form.attributes?.[id] !== next).map(([id]) => id) : [];
    const affectsShipping = ['price', 'listingType', 'shippingMode', 'condition', 'categoryId', 'attributes', 'ean', 'productId', 'packageDimensions', 'freeShipping'].includes(key);
    setForm((current) => ({ ...current, [key]: value, ...(affectsShipping ? { shippingQuoteToken: undefined, acknowledgeUnavailableShippingCost: false } : {}) }));
    if (affectsShipping) setMatched(false);
    setErrors((current) => {
      const next = { ...current, [key]: '' };
      for (const id of changedAttributes) delete next[`attribute:${id}`];
      return next;
    });
  };
  const pendingFields = prepared?.localProductId ? publicationErrors(form, prepared.product?.source==='local_product'?{...prepared,product:{...prepared.product,name:nameDraft.trim()}}:prepared) : {};
  if(prepared?.product?.source==='local_product'&&!nameDraft.trim())pendingFields.title='Informe o nome do produto.';
  const errors = { ...pendingFields, ...Object.fromEntries(Object.entries(submittedErrors).filter(([, value]) => value)) };
  const fieldErrors = errors;
  const preparationNotice = prepared?.localProductId && routineLocalNotices.has(prepared.notice || '') ? '' : prepared?.notice;
  const registeredEan = prepared?.registeredEan ?? prepared?.ean ?? '';
  const showEanInput = !!prepared?.localProductId && !registeredEan;
  const eanHelp = multiAccount ? 'Para usar um EAN em várias contas, informe o código em Produtos cadastrados e abra a preparação novamente.'
    : !form.ean ? 'Produto sem EAN? Confira o motivo de ausência, quando disponível nesta categoria. Não informe um código fictício.' : '';
  const publicationGuidance = preparing ? 'Validando os dados. Aguarde a conclusão.'
    : publishing ? simulation ? 'Executando a simulação local. Nenhum anúncio será enviado.' : 'Enviando a publicação. Não repita a operação.'
    : !matched ? 'Confira se os dados do anúncio correspondem ao produto que você vai vender e se a quantidade informada confere com o estoque. Em seguida, marque a caixa de confirmação. Ao clicar em Publicar, o sistema verifica os dados. Se houver pendências, o anúncio só será enviado depois que você corrigir o que falta e clicar em Publicar novamente.'
    : form.shippingMode === 'me2' && !form.shippingQuoteToken ? 'Confira ou atualize a estimativa do frete. Publicar indica as pendências sem enviar o anúncio.'
    : form.shippingMode === 'me2' && shippingCostUnavailable && !form.acknowledgeUnavailableShippingCost ? 'Confirme que está ciente do custo de envio indisponível, ou tente atualizar a estimativa.'
    : 'Se houver algum erro, Publicar indicará o campo para ajuste sem apagar seus dados.';

  function focusFirstError(currentErrors: Record<string, string>) {
    const first = Object.keys(currentErrors).find((key) => currentErrors[key]);
    if (!first) return;
    // Erros desta função são do anúncio; a busca new-ean nunca é um destino.
    const isEan = ['ean', 'attribute:GTIN', 'attribute:EAN'].includes(first);
    const target = isEan ? 'new-local-ean' : first === 'match' ? 'catalog-match' : first === 'attributes' ? 'new-attributes' : `new-${first}`;
    const element = document.getElementById(target) || (isEan ? document.getElementById('new-registered-ean') || document.getElementById('new-gtin') || document.getElementById('new-attributes') : first.startsWith('attribute:') ? document.getElementById('new-attributes') : null) || document.getElementById('catalog-errors');
    if (element?.tagName === 'DETAILS') (element as HTMLDetailsElement).open = true;
    element?.closest('details')?.setAttribute('open', '');
    element?.scrollIntoView({ block: 'center', behavior: 'auto' });
    element?.focus();
  }

  async function searchLocalProducts(page = 1) {
    const query = searchDescription.trim();
    if (!canManage || !accountId || preparing || publishing || !query || searchRequest.current) return;
    const controller = new AbortController();
    searchRequest.current = controller;
    setSearchingProducts(true); setMessage('');
    try {
      const result = await request(`produtos?${new URLSearchParams({empresaId:companyId, q:query, page:String(page)})}`, undefined, AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]));
      if (!controller.signal.aborted) setProductResults({products:result.products, total:result.total, page});
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Não foi possível pesquisar os cadastros.');
    } finally {
      if (searchRequest.current === controller) searchRequest.current = null;
      if (!controller.signal.aborted) setSearchingProducts(false);
    }
  }

  async function selectLocalProduct(productId: string) {
    if (!canManage || !accountId || prepared || preparing || publishing || !productResults?.products.some(product => product.id === productId)) return;
    setPreparing(true); setMessage(''); setErrors({}); setMatched(false);
    try {
      const response = await publicationRequest(signal => request('produtos/preparar', {empresaId:companyId, connectionId:accountId, productId}, signal), 'prepare') as {result:CatalogPreparation; form:PublicationForm};
      if (!activeRef.current) return;
      if (response.result.localProductId !== productId || response.form.localProductId !== productId) throw new Error('Não foi possível confirmar o cadastro selecionado.');
      setAdditionalOfferProduct(undefined); setNewAccountsProduct(undefined); setReviewDestination(undefined); setProductResults(undefined);
      openPreparation(response.result,response.form,accountId);
    } catch (error) {
      if (activeRef.current) setMessage(error instanceof Error ? error.message : 'Não foi possível preparar este cadastro.');
    } finally { if (activeRef.current) setPreparing(false); }
  }

  async function prepareForAnotherAccount() {
    const target = connectedAccounts.find((account) => account.id === copyTargetId);
    if (!target || target.status !== 'connected' || preparing || publishing) return;
    setTechnicalDetails('');
    const copiedForm = { ...form, attributes: { ...form.attributes } };
    setPreparing(true); setMessage(''); setErrors({}); setPublishedId(''); setMatched(false);
    try {
      let response: { result: CatalogPreparation };
      try {
        response = await publicationRequest(signal => request('preparar', { empresaId: companyId, connectionId: target.id, ean: copiedForm.ean, productId: copiedForm.productId, categoryId: copiedForm.categoryId, copySource: copiedForm.copySource, localProductId: copiedForm.localProductId }, signal), 'prepare') as { result: CatalogPreparation };
      } catch (failure) {
        const detail = failure as Error & { code?: string };
        if (detail.code !== 'category_mismatch') throw failure;
        response = await publicationRequest(signal => request('preparar', { empresaId: companyId, connectionId: target.id, ean: copiedForm.ean, productId: copiedForm.productId, categoryId: '', copySource: copiedForm.copySource, localProductId: copiedForm.localProductId }, signal), 'prepare') as { result: CatalogPreparation };
      }
      if (!activeRef.current) return;
      onSelectAccount(target.id);
      applyPreparation(response.result, copiedForm);
      setCopyTargetId('');
    } catch (failure) {
      if (activeRef.current) setMessage(failure instanceof Error ? failure.message : 'Não foi possível preparar a publicação na outra conta.');
    } finally { setPreparing(false); }
  }

  const activeAttempt = lastAttempt?.productId === form.localProductId ? lastAttempt : undefined;
  const failedAccounts = activeAttempt ? failedPublicationAccounts(publicationOutcomes) : [];
  const displayedOutcomes = pendingPanelOpen ? livePending : publicationOutcomes;
  function downloadAttempt() {
    if (!activeAttempt || !publicationOutcomes.length) return;
    const csv = publicationAttemptCsv({...activeAttempt,outcomes:publicationOutcomes});
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `publicacao-${activeAttempt.ean || 'marketplace'}-${activeAttempt.date.slice(0,10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const showOutcomes = !publishing && (pendingPanelOpen || (publicationNeedsReview && displayedOutcomes.length > 0));
  function groupIssues(outcomes:AccountPublicationOutcome[]) {
    const issueGroups = new Map<string, {field:string; message:string; accounts:AccountPublicationOutcome[]; title:string; action:string}>();
    for (const row of outcomes) {
      for (const [field, reason] of Object.entries(row.fields || {})) {
        const packaging = field === 'packageDimensions';
        const missing = packaging ? (Object.entries({height:'altura',width:'largura',length:'comprimento',weightKg:'peso'}) as
          Array<[keyof NonNullable<PublicationForm['packageDimensions']>,string]>).filter(([key]) => !(Number(row.packageDimensions?.[key]) > 0)) : [];
        const measurement = missing.length === 1 ? missing[0][1] : '';
        const message = measurement ? `Falta informar ${measurement === 'peso' ? 'o' : 'a'} ${measurement} da caixa pronta para envio.` : reason;
        const key = JSON.stringify([field,message]);
        const group = issueGroups.get(key);
        if (group) group.accounts.push(row);
        else issueGroups.set(key,{field,message,accounts:[row],title:packaging?'Embalagem':'',action:measurement?`Preencher ${measurement}`:packaging?'Conferir embalagem':field==='form'?'Conferir conta':'Ir para o ajuste'});
      }
    }
    return issueGroups;
  }
  const issueGroups = groupIssues(displayedOutcomes);
  const pendingCount = groupIssues(livePending).size;
  const affectedAccounts = new Set(Array.from(issueGroups.values()).flatMap(group=>group.accounts.map(row=>row.accountId)));
  const otherOutcomes = displayedOutcomes.filter(row=>!affectedAccounts.has(row.accountId));
  function closePublicationResult() {
    if (publishing) return;
    setPendingPanelOpen(false);
    setPublicationSummary('');
    setPublicationSucceeded(false);
    setPublicationNeedsReview(false);
    if (publicationSucceeded && !publicationNeedsReview && !pendingPanelOpen) onClosePreparation?.();
  }

  const productConfirmation = (
    <div className={styles.catalogMatchArea} data-invalid={!!errors.match || undefined}>
        <div className={styles.catalogMatchRow}>
          <label className={styles.catalogMatch}><input id="catalog-match" type="checkbox" checked={matched} aria-invalid={!!errors.match} aria-describedby={errors.match ? 'catalog-match-error' : undefined} onChange={(event) => { setMatched(event.target.checked); setErrors((current) => ({ ...current, match: '' })); }} />{form.localProductId ? 'Confirmo o produto e os dados desta publicação.' : 'Confirmo o produto e a quantidade física informada. Este será o estoque inicial do cadastro local.'}</label>
          {!publishedId && <PublicationInfo id="new-publication-match-info" title="Confirmação do produto"
            buttonLabel="Informações sobre a confirmação do produto" message={publicationGuidance} messageId="new-publication-readiness" />}
        </div>
        {errors.match && <p id="catalog-match-error" className={styles.catalogMatchError} role="alert">{errors.match}</p>}
      </div>
  );
  return <>
    <ModalConfirmacao aberto={publishing || publicationSucceeded || pendingPanelOpen}
      titulo={publishing ? (simulation ? 'Simulando publicação…' : 'Publicando…') : showOutcomes && (pendingPanelOpen || issueGroups.size) ? 'Pendências da publicação' : simulation ? 'Simulação concluída' : publicationNeedsReview ? 'Resultado da publicação' : 'Publicação concluída'}
      rotuloCabecalho="Publicação" centralizarTexto={!publishing && !showOutcomes}
      mensagem={publishing ? '' : simulation ? 'Nenhum anúncio foi enviado ao marketplace.' : (publicationSummary || 'Publicação confirmada pelo marketplace.')}
      conteudo={showOutcomes ? <div className={styles.publicationOutcome}>
        {pendingPanelOpen && issueGroups.size===0 && <p>Nenhuma pendência identificada nas contas selecionadas.</p>}
        {issueGroups.size > 0 && <strong>{issueGroups.size} {issueGroups.size===1?'pendência':'pendências'} · {affectedAccounts.size} {affectedAccounts.size===1?'conta afetada':'contas afetadas'}</strong>}
        {Array.from(issueGroups, ([key,group]) => <section key={key} className={styles.publicationOutcomeWarning}>
          {group.title && <strong>{group.title}</strong>}
          <p>{group.message}</p>
          <div className={styles.publicationIssueAccounts} aria-label="Contas afetadas">
            {group.accounts.map(row=><span key={row.accountId}>{row.account}</span>)}
          </div>
          <div className={styles.publicationIssueAction}><BotaoAcaoCompacto variante="primario" onClick={()=>{
            closePublicationResult();
            // O modal e a trava global de rolagem precisam liberar a página antes do salto.
            requestAnimationFrame(() => multiRef.current?.focusIssue(group.accounts[0].accountId,group.field));
          }}>{group.action}</BotaoAcaoCompacto></div>
        </section>)}
        {activeAttempt && !pendingPanelOpen && <div className={styles.publicationIssueAction}>
          {failedAccounts.length > 0 && <BotaoAcaoCompacto onClick={()=>{
            closePublicationResult();
            multiRef.current?.reviewFailedAccounts(failedAccounts);
          }}>Revisar contas com falha</BotaoAcaoCompacto>}
          <BotaoAcaoCompacto onClick={downloadAttempt}>Baixar resultado</BotaoAcaoCompacto>
        </div>}
        {displayedOutcomes.some(row=>row.details) && <details>
          <summary>Detalhes técnicos por conta</summary>
          {displayedOutcomes.filter(row=>row.details).map(row=><section key={row.accountId}>
            <strong>{row.account}</strong>
            <p className={styles.publicationDiagnostic}>{row.details}</p>
          </section>)}
        </details>}
        {otherOutcomes.length>0 && <ul className={styles.publicationOutcomeList}>
          {otherOutcomes.map((row, index) => {
            const status = row.status==='Validado' ? 'Validado · Sem envio' : row.status;
            return <li key={`${row.accountId}-${index}`}>
              <strong>{row.account}</strong>
              <span className={styles.publicationOutcomeStatus} data-status={row.status}>{status}</span>
              {row.status!=='Validado' && row.message && <p>{row.message}</p>}
            </li>;
          })}
        </ul>}
      </div> : undefined}
      carregando={publishing} mostrarProgresso ocultarCancelar textoConfirmar="Fechar"
      variante="primaria" corPrimaria={brand} darkMode={dark} aoCancelar={closePublicationResult}
      aoConfirmar={closePublicationResult} />
    <CarregamentoDadosModulo ativo={preparing&&!photoUploading} titulo="Preparando anúncio…" mensagem="Carregando os dados do produto e as opções da conta. Aguarde um instante." corPrimaria={brand} temaEscuro={dark} />
    <div className={styles.newListing} inert={preparing&&!photoUploading || publishing} aria-busy={preparing&&!photoUploading || publishing}>
    <div className={`${styles.form} ${styles.preparationSearch}`} data-preparation-search data-multi-account={multiAccount || undefined}>
      {!multiAccount&&<MarketplaceAccountPicker label="Conta" value={accountId} options={connectedAccounts.map((account) => ({ id: account.id, name: accountDisplayName(account), detail: accountReferenceDetail(account) }))} placeholder={connectedAccounts.length ? 'Selecione uma conta' : 'Nenhuma conta conectada'} disabled={accountSelectionLocked || preparing || publishing || !!prepared} onChange={onSelectAccount} />}
      {!onClosePreparation && !prepared && <div className={styles.eanField}>
        <label htmlFor="new-search-description">Produto cadastrado</label>
        <CampoBusca id="new-search-description" autoComplete="off" maxLength={120} disabled={preparing || publishing || searchingProducts} value={searchDescription}
          onChange={value => { setSearchDescription(value); setProductResults(undefined); setMessage(''); }}
          onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void searchLocalProducts(); } }}
          placeholder="Nome, código interno ou EAN" rotuloLimpar="Limpar pesquisa de produto" />
      </div>}
      <div className={styles.newListingTopActions}>
        {!onClosePreparation && !prepared && <BotaoAcaoCompacto variante="primario" aria-busy={searchingProducts} disabled={!canManage || !selectedAccount || preparing || publishing || searchingProducts || !searchDescription.trim()} onClick={() => void searchLocalProducts()}>{searchingProducts ? 'Pesquisando…' : 'Pesquisar'}</BotaoAcaoCompacto>}
      </div>
      {!onClosePreparation && !prepared && productResults && <div className={`${styles.catalogWide} ${styles.newListingLocalResults}`}>
        {productResults.products.length ? <><MarketplaceSelect label="Selecione o produto cadastrado" placeholder="Selecione" value="" disabled={preparing || searchingProducts} onChange={id => void selectLocalProduct(id)}
          options={productResults.products.map(product => ({value:product.id,label:product.name,detail:[product.sku,product.ean].filter(Boolean).join(' · ')}))} />
          {productResults.total > 25 && <div className={styles.localPagination}>
            <BotaoAcaoCompacto disabled={searchingProducts || productResults.page <= 1} onClick={() => void searchLocalProducts(productResults.page - 1)}>Anterior</BotaoAcaoCompacto>
            <BotaoAcaoCompacto disabled={searchingProducts || productResults.page * 25 >= productResults.total} onClick={() => void searchLocalProducts(productResults.page + 1)}>Próxima</BotaoAcaoCompacto>
          </div>}
        </> : <p role="status" className={styles.help}>Nenhum produto encontrado. Use Novo produto em Produtos cadastrados para incluir a ficha.</p>}
      </div>}
      {!marketplaceAvailable && <p className={styles.help} role="status">Publicação no {marketplaceName} ainda não disponível.</p>}
      {marketplaceAvailable && !selectedAccount && <p className={styles.help}>{accountId ? 'Esta conta não está conectada. Reconecte-a ou selecione outra conta para publicar.' : `Conecte ou selecione uma conta do ${marketplaceName} para pesquisar o produto.`}</p>}
      {marketplaceAvailable && accountId && !canManage && <p className={styles.help}>Seu perfil pode consultar anúncios, mas não preparar publicações.</p>}
    </div>

    {prepared?.status === 'not_found' && <p className={styles.catalogNotice} role="status">{prepared.notice || 'EAN não localizado. Confira o código; nenhum anúncio foi criado.'}</p>}
    {prepared?.status === 'found' && !product && prepared.notice && <p className={styles.catalogNotice} role="status">{prepared.notice}</p>}

    {product && <div className={`${styles.catalogResult} ${styles.preparationLayout} ${styles.narrowPreparationPreview}`} data-local-draft={!!prepared.localProductId} aria-live="polite">
      <section aria-label="Dados do produto para preparar anúncio" className={styles.preparationMain}>
      <div className={styles.catalogIdentity} id={prepared.localProductId&&product.source==='local_product'?'new-product-identity':'new-title'} tabIndex={-1} data-validation-error={!!errors.title}>{product.picture && <img src={product.picture} alt={product.name} />}<div><strong>{product.name}</strong><small>{product.source === 'local_product' ? 'Cadastro local da empresa' : product.source === 'profile_catalog' ? 'Cadastro do perfil' : product.source === 'marketplace_listing' ? `Anúncio de origem · ${product.id}` : `Catálogo ML · ${product.id}`}</small><small id="new-registered-ean" tabIndex={-1} data-validation-error={!!errors.ean}>{registeredEan ? `EAN ${registeredEan}` : prepared.copySource || prepared.localProductId ? 'Produto sem EAN cadastrado' : 'EAN a confirmar'}</small>
      {!showEanInput && errors.ean && <small id="new-local-ean-error" role="alert">{errors.ean} Para anunciar outro EAN, cadastre o produto em Produtos cadastrados e prepare um novo anúncio.</small>}</div></div>
      {prepared.localProductId&&product.source==='local_product'&&<label className={`${styles.catalogField} ${styles.catalogWide}`} htmlFor="new-title">Nome do produto<input id="new-title" value={nameDraft} maxLength={220} disabled={preparing||publishing} aria-invalid={!!errors.title} aria-describedby={`new-title-help${errors.title?' new-title-error':''}`} onChange={event=>{setNameDraft(event.target.value);setMatched(false);setErrors(current=>({...current,title:''}));}}/><span id="new-title-help" className={styles.help}>{Array.from(nameDraft).length}{prepared.constraints?.maxTitleLength?` / ${prepared.constraints.maxTitleLength} caracteres`: ' caracteres'}. Use Salvar alterações para atualizar o nome no cadastro.</span></label>}
      {errors.title&&<p id="new-title-error" className={styles.connectionMessage} role="alert">{errors.title}</p>}
      <section className={styles.preparationGroup} aria-labelledby="new-category-heading">
        <h4 id="new-category-heading" className={styles.preparationSectionHeading}>Categoria</h4>
        <div className={styles.preparationCategoryActions}>
          <MarketplaceSelect id="new-categoryId" className={styles.catalogField} label="" ariaLabel="Categoria" value={form.categoryId}
            options={copiedSelectionOptions(prepared.categories, form.categoryId, 'Categoria da origem', Boolean(form.copySource))
              .map(category => ({ value: category.id, label: category.name, detail: ('path' in category ? category.path : undefined) || 'Caminho indisponível' }))}
            placeholder="Selecione" error={errors.categoryId}
            onChange={value => void prepare(prepared.ean, product.id, value)} />
          <BotaoAcaoCompacto disabled={preparing || publishing} onClick={() => {
            setShowCategorySearch(true);
            const title = nameDraft.trim() || product.name;
            if (!showCategorySearch) { setCategoryQuery(title); void searchCategories(title); }
          }}>Buscar outra categoria</BotaoAcaoCompacto>
        </div>
        {showCategorySearch && <div className={styles.preparationCategorySearch}>
          <CampoBusca classNameControle={styles.catalogField} aria-label="Buscar categoria por nome" placeholder="Ex.: Ventilador de mesa e parede" value={categoryQuery}
            onChange={setCategoryQuery} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void searchCategories(categoryQuery); } }} />
          <BotaoAcaoCompacto disabled={categorySearching || categoryQuery.trim().length < 3 || preparing} onClick={() => void searchCategories(categoryQuery)}>Buscar</BotaoAcaoCompacto>
          {categorySearching && <p role="status">Buscando categorias…</p>}
          {categorySearchStatus && <p role="status">{categorySearchStatus}</p>}
          {!!categoryResults?.length && <MarketplaceSelect id="new-category-result" className={styles.catalogField} label="Categorias sugeridas"
            value="" placeholder="Escolha pelo nome e caminho" options={categoryResults.map(category => ({ value: category.id, label: category.name, detail: category.path }))}
            onChange={value => void prepare(prepared.ean, product.id, value)} />}
        </div>}
      </section>
      <section className={styles.preparationGroup} id="new-photos" tabIndex={-1} aria-label="Fotos da preparação"><h4 className={styles.preparationSectionHeading}>Fotos do produto</h4><div className={styles.catalogPictures}>{[...new Set([...product.pictures,...form.additionalPictures||[]])].map((url,index)=><img key={url} src={url} alt={`Foto ${index+1} de ${product.name}`}/>)}</div>{[...new Set([...product.pictures,...form.additionalPictures||[]])].length > 0 && <MarketplaceSelect
          id="new-pictureUrl" className={styles.catalogField} label="Foto de capa" value={form.pictureUrl || product.pictures[0] || ''}
          options={[...new Set([...product.pictures,...form.additionalPictures||[]])].map((url, index) => ({ value: url, label: `Foto ${index + 1}` }))}
          placeholder="Selecione" disabled={preparing || publishing || !!publishedId} error={errors.pictureUrl} onChange={value => change('pictureUrl', value)} />}
        {product.source === 'mercadolivre_catalog' && <p className={styles.help}>A capa vale para o cadastro e a divulgação. O anúncio usa as fotos oficiais do catálogo do Mercado Livre.</p>}
        <ProductPhotoInput key={product.id} disabled={preparing||publishing||!!publishedId} onFile={uploadPreparationPhoto} onUrl={uploadPreparationPhoto}/></section>
      {preparationNotice && <p className={styles.catalogNotice}>{preparationNotice}</p>}
      {!!prepared.blockingIssues?.length && <ul className={styles.catalogErrors} role="alert">{prepared.blockingIssues.map((issue) => <li key={issue.code}>{issue.message}</li>)}</ul>}
      {!!prepared.warnings?.length && <ul className={styles.catalogWarnings}>{prepared.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>}
      {!prepared.ean && !!prepared.gtins?.length && <MarketplaceSelect id="new-gtin" className={styles.catalogField} label="EAN da embalagem" value="" disabled={preparing || publishing} options={prepared.gtins.map((code) => ({ value: code, label: code }))} placeholder="Selecione o código do seu produto" onChange={(value) => void prepare(value, product.id)} />}

      {(prepared.ean || prepared.copySource || prepared.localProductId) && <><div className={styles.catalogFields}>
        {prepared.localProductId && !product.pictures.length && <div className={styles.catalogField}><label htmlFor="new-pictureUrl">Foto do produto (URL HTTPS)<input id="new-pictureUrl" type="url" value={form.pictureUrl || ''} aria-invalid={!!fieldErrors.pictureUrl} onChange={event => change('pictureUrl', event.target.value)} placeholder="https://…" /></label><BotaoAcaoCompacto disabled={preparing || publishing || !form.pictureUrl} onClick={() => void prepare(form.ean, product.id, form.categoryId)}>Validar foto</BotaoAcaoCompacto>{fieldErrors.pictureUrl && <small>{fieldErrors.pictureUrl}</small>}</div>}
        {showEanInput && <div className={styles.catalogField} data-validation-error={!!errors.ean}>
          <label htmlFor="new-local-ean">EAN do produto no anúncio<input id="new-local-ean" inputMode="numeric" value={form.ean} readOnly={multiAccount||additionalOffer||!prepared.localProductId} disabled={preparing || publishing} aria-invalid={!!errors.ean} aria-describedby={[eanHelp ? 'new-local-ean-help' : '', errors.ean ? 'new-local-ean-error' : ''].filter(Boolean).join(' ') || undefined} onChange={event => change('ean', event.target.value.replace(/\D/g, '').slice(0, 14))} /></label>
          {eanHelp && <small id="new-local-ean-help">{eanHelp}</small>}
          {errors.ean && <small id="new-local-ean-error" role="alert">{errors.ean}</small>}
          {prepared.localProductId && form.ean && (form.ean !== prepared.ean || errors.ean) && <BotaoAcaoCompacto disabled={preparing || publishing} onClick={() => void prepare(form.ean, product.id, form.categoryId)}>Validar EAN</BotaoAcaoCompacto>}
          {!form.ean && prepared.requiredAttributes?.some(field => field.id === 'EMPTY_GTIN_REASON') && <BotaoAcaoCompacto variante="discreto" onClick={() => focusFirstError({ 'attribute:EMPTY_GTIN_REASON': 'Confira o motivo da ausência de EAN.' })}>Conferir motivo de ausência</BotaoAcaoCompacto>}
        </div>}
        <section className={`${styles.catalogFields} ${styles.catalogWide}`} aria-labelledby="new-technical-sheet-heading">
        <h4 id="new-technical-sheet-heading" className={`${styles.catalogWide} ${styles.preparationSectionHeading}`}>Ficha técnica e descrição</h4>
        <details id="new-attributes" className={styles.catalogWide} tabIndex={-1} open={errors.attributes || Object.keys(errors).some(key => key.startsWith('attribute:') && errors[key]) ? true : undefined} data-validation-error={!!errors.attributes || Object.keys(errors).some(key => key.startsWith('attribute:') && errors[key])}><summary>Características localizadas ({product.attributes.length})</summary>{errors.attributes && <p className={styles.connectionMessage}>{errors.attributes}</p>}<dl className={styles.catalogAttributes}>{product.attributes.map((attribute) => <div key={attribute.id} data-validation-error={!!errors[`attribute:${attribute.id}`]}><dt>{attribute.name}</dt><dd>{attribute.value}</dd>{errors[`attribute:${attribute.id}`] && <p className={styles.connectionMessage}>{errors[`attribute:${attribute.id}`]} Revise esta característica no cadastro de origem e prepare novamente.</p>}</div>)}</dl></details>
        {prepared.requiredAttributes?.map((attribute) => attribute.values.length ? <MarketplaceSelect key={attribute.id} id={`new-attribute:${attribute.id}`} className={styles.catalogField} label={attribute.name} value={form.attributes?.[attribute.id] || ''} options={copiedSelectionOptions(attribute.values,form.attributes?.[attribute.id]||'',form.attributes?.[attribute.id]||'',!!form.copySource).map((option) => ({ value: option.id, label: option.name }))} placeholder="Selecione" error={errors[`attribute:${attribute.id}`]} onChange={(value) => change('attributes', { ...form.attributes, [attribute.id]: value })} /> : <label key={attribute.id} className={styles.catalogField} htmlFor={`new-attribute:${attribute.id}`}>{attribute.name}<input id={`new-attribute:${attribute.id}`} aria-invalid={!!errors[`attribute:${attribute.id}`]} value={form.attributes?.[attribute.id] || ''} onChange={(event) => change('attributes', { ...form.attributes, [attribute.id]: event.target.value })} />{errors[`attribute:${attribute.id}`] && <small role="alert">{errors[`attribute:${attribute.id}`]}</small>}</label>)}
        <PublicationOptionalAttributes fields={prepared.optionalAttributes} values={form.attributes} errors={errors} prefix="new" disabled={publishing||preparing} onChange={values=>change('attributes',values)}/>
        <label className={`${styles.catalogField} ${styles.catalogWide}`} htmlFor="new-description">Descrição<textarea id="new-description" rows={5} value={form.description || ''} onChange={(event) => change('description', event.target.value)} placeholder="Informações adicionais do produto" />{errors.description && <small role="alert">{errors.description}</small>}</label>
        </section>
        <h4 className={`${styles.catalogWide} ${styles.preparationSectionHeading}`}>Venda e entrega</h4>
        <div className={`${styles.catalogWide} ${styles.preparationSaleFields}`}>
          <div className={`${styles.preparationInlineFields} ${styles.preparationSaleGrid}`}>
            <label className={styles.catalogField} htmlFor="new-price">Preço de venda<input id="new-price" className={styles.preparationPriceInput} aria-invalid={!!errors.price} inputMode="decimal" value={priceText} onChange={(event) => { const text = formatarMoedaDigitada(event.target.value); setPriceText(text); change('price', moedaDigitadaParaNumero(text) ?? 0); }} placeholder="R$ 0,00" />{errors.price && <small role="alert">{errors.price}</small>}</label>
            <label className={styles.catalogField} htmlFor="new-stock">{form.condition==='open_box'?'Saldo Saldão disponível':'Saldo disponível'}<input id="new-stock" className={styles.preparationStockInput} readOnly={multiAccount||additionalOffer||form.condition==='open_box'} aria-invalid={!!errors.stock} inputMode="numeric" value={stockText} onChange={(event) => { const text = event.target.value.replace(/\D/g, '').slice(0, 5); setStockText(text); change('stock', text ? Number(text) : -1); }} placeholder="Quantidade" />{errors.stock && <small role="alert">{errors.stock}{prepared.localProductId ? " Ajuste o saldo no cadastro/estoque antes de publicar; preencher este anúncio não cria saldo." : ""}</small>}</label>
            <MarketplaceSelect id="new-listingType" className={styles.catalogField} label="Tipo de anúncio" value={form.listingType} options={copiedSelectionOptions(prepared.listingTypes,form.listingType,({gold_special:'Clássico',gold_pro:'Premium',free:'Grátis'} as Record<string,string>)[form.listingType]||form.listingType,!!form.copySource).map((option) => ({ value: option.id, label: option.name }))} placeholder="Selecione" error={errors.listingType} onChange={(value) => change('listingType', value)} />
            <MarketplaceSelect id="new-shippingMode" className={styles.catalogField} label="Forma de envio" value={form.shippingMode} options={copiedSelectionOptions(prepared.shippingModes,form.shippingMode,({me2:'Mercado Envios',me1:'Mercado Envios 1',custom:'Envio personalizado',not_specified:'A combinar'} as Record<string,string>)[form.shippingMode]||form.shippingMode,!!form.copySource).map((option) => ({ value: option.id, label: option.name }))} placeholder="Selecione" error={errors.shippingMode} onChange={(value) => change('shippingMode', value)} />
          </div>
        </div>
        {!multiAccount&&<PublicationShipping unitCostCents={prepared.unitCostCents} companyId={companyId} accountId={accountId} reviewId={requestKey} form={form} disabled={preparing || publishing || !!publishedId} onReview={reviewShipping} packagingPending={!!errors.packageDimensions} error={errors.freeShipping} request={request} />}
        <div className={`${styles.catalogWide} ${styles.preparationInlineFields}`}>
          <div className={styles.preparationConditionField}>
            <MarketplaceSelect id="new-condition" className={styles.catalogField} label="Condição"
              labelAction={<PublicationInfo id="new-condition-stock-info" title="Estoque do anúncio"
                buttonLabel="Informações sobre o estoque do anúncio"
                message="Somente o estoque Online alimenta os anúncios. Publicar em outra conta não acrescenta unidades ao estoque." />} value={form.condition} options={copiedSelectionOptions(prepared.conditions,form.condition,({new:'Novo',used:'Usado',refurbished:'Recondicionado',open_box:'Caixa aberta'} as Record<string,string>)[form.condition]||form.condition,!!form.copySource).map((option) => ({ value: option.id, label: option.name }))} placeholder="Selecione" error={errors.condition} onChange={(value) => change('condition', value)} />
            {!prepared.conditions?.some(option => option.id === 'open_box') && <p className={styles.help}>A categoria selecionada não oferece Caixa aberta.</p>}
          </div>
          <MarketplaceSelect id="new-warrantyType" className={styles.catalogField} label="Garantia" value={form.warrantyType} options={[{ value: 'none', label: 'Sem garantia' }, { value: 'seller', label: 'Garantia do vendedor' }, { value: 'factory', label: 'Garantia de fábrica' }]} placeholder="Selecione" error={errors.warrantyType} onChange={(value) => change('warrantyType', value)} />
          {form.warrantyType && form.warrantyType !== 'none' && <label className={styles.catalogField} htmlFor="new-warrantyTime">Prazo da garantia<input id="new-warrantyTime" aria-invalid={!!errors.warrantyTime} aria-describedby={`new-warrantyTime-help${errors.warrantyTime ? ' new-warrantyTime-error' : ''}`} value={form.warrantyTime || ''} onChange={(event) => change('warrantyTime', event.target.value)} placeholder="Ex.: 3 meses" /><small id="new-warrantyTime-help">Quantidade + unidade. Ex.: 3 meses. Use dias, meses ou anos.</small>{errors.warrantyTime && <small id="new-warrantyTime-error" role="alert">{errors.warrantyTime}</small>}</label>}
        </div>
        {form.condition==='open_box'&&!prepared.saldaoStock&&<p role="alert" className={`${styles.help} ${styles.catalogWide}`}>Estoque indisponível para esse tipo de anúncio. Confira o saldo do produto no Saldão.</p>}
        {form.condition==='open_box'&&<p className={`${styles.help} ${styles.catalogWide}`}>Condição enviada ao Mercado Livre: Caixa aberta. Informe na descrição se a embalagem original não acompanha o produto. A disponibilidade depende da categoria e da validação do Mercado Livre.</p>}

      </div>
      {Object.values(errors).filter(Boolean).length > 0 && <ul id="catalog-errors" className={styles.catalogErrors} role="alert" tabIndex={-1} aria-label="Campos que precisam de ajuste">{Object.entries(errors).filter(([, error]) => error).map(([field, error]) => <li key={field}><span>{error}</span> <BotaoAcaoCompacto variante="discreto" onClick={() => focusFirstError({ [field]: error })}>Conferir campo</BotaoAcaoCompacto></li>)}</ul>}
      {!multiAccount && productConfirmation}
      {multiAccount&&<MultiAccountPublication key={reviewDestination?.accountId ?? 'multiconta'} ref={multiRef} newAccountsOnly={!!newAccountsProduct && newAccountsProduct === form.localProductId} onlyConnectionId={reviewDestination?.productId===form.localProductId?reviewDestination?.accountId:undefined} companyId={companyId} form={form} unitCostCents={prepared.unitCostCents} productRevision={prepared.localProductRevision} accounts={accounts} catalogAvailable={prepared.product?.source==='mercadolivre_catalog'} confirmed={matched} productConfirmation={productConfirmation} disabled={preparing} onBusyChange={setPublishing} onPendingChange={setLivePending} onPackageDraftChange={setPackageDraftChanged} onSharedPackageEdit={dimensions=>setSharedDraft({dimensions})} onReviewResult={recordReview} onCompleted={summary=>{completePreparation();setPublicationSummary(summary);setPublicationSucceeded(true);onPublished();}} sourceConnectionId={form.copySource?.connectionId} sourceListingId={form.copySource?.listingId} request={request}/>}
      {publishedId && connectedAccounts.filter((account) => account.id !== accountId).length > 0 && <div className={styles.publishAnotherAccount}>
        <MarketplaceAccountPicker label="Publicar esta ficha em outra conta" value={copyTargetId} options={connectedAccounts.filter((account) => account.id !== accountId).map((account) => ({ id: account.id, name: accountDisplayName(account), detail: accountReferenceDetail(account) }))} placeholder="Selecione a conta de destino" disabled={preparing || publishing} onChange={setCopyTargetId} />
        <button type="button" disabled={!copyTargetId || preparing || publishing} onClick={() => void prepareForAnotherAccount()}>Preparar em outra conta</button>
        <p>Os dados são copiados apenas para revisão. A nova conta só recebe o anúncio após uma confirmação separada.</p>
      </div>}
      {!ready && <p className={styles.help}>Antes do envio, confirme a categoria e as opções de venda permitidas pelo Mercado Livre. Publicar indica as pendências sem enviar o anúncio.</p>}
      <section className={styles.preparationContentCheck} aria-labelledby="new-content-check-title">
        <h4 id="new-content-check-title">O que falta preencher</h4>
        <ul>
          {publicationContentReadiness(prepared, form).sort((a, b) => Number(a.ready) - Number(b.ready)).map(task => (
            <li key={task.field}>
              <span>
                {task.ready && <span className={styles.preparationContentCheckmark} aria-label="Concluído">✓ </span>}
                <strong>{task.title}</strong>
                {task.detail && <small> · {task.detail}</small>}
              </span>
              {!task.ready && <BotaoAcaoCompacto disabled={preparing || publishing} onClick={() => focusContent(task.target)}>{task.action}</BotaoAcaoCompacto>}
            </li>
          ))}
        </ul>
      </section>
      </>}
      </section>
      <div data-preparation-summary-rail className={styles.preparationSummaryRail}><div className={styles.preparationSummaryFloat}>
      <aside className={styles.preparationSummary} aria-labelledby="new-preparation-summary-title" tabIndex={0}>
        <h3 id="new-preparation-summary-title">Prévia do anúncio</h3>
        <div className={styles.preparationPreviewIdentity}>
          <div className={styles.preparationPreviewPhoto}><ProductThumbnail key={form.pictureUrl || product.picture || ''} url={form.pictureUrl || product.picture || undefined} name={product.name} /></div>
          <div><p className={styles.preparationSummaryProduct}>{product.name}</p></div>
        </div>
        <dl className={styles.preparationPreviewFinance}>
          <div><dt>Preço de venda</dt><dd className={styles.preparationPreviewPrice}>{Number.isFinite(form.price) && form.price > 0 ? `R$ ${priceText}` : 'A informar'}</dd></div>
          <div><dt>Quantidade</dt><dd>{Number.isSafeInteger(form.stock) && form.stock >= 0 ? `${form.stock} un.` : 'A informar'}</dd></div>
        </dl>
        <dl className={styles.preparationPreviewMetadata}>
          <div><dt>Marketplace</dt><dd>{marketplaceName}</dd></div>
          <div><dt>Contas</dt><dd>{multiAccount ? 'Selecionar ao final' : selectedAccount ? accountDisplayName(selectedAccount) : 'Conta indisponível'}</dd></div>
          <div><dt>Categoria</dt><dd>{prepared.categories?.find(category => category.id === form.categoryId)?.name || 'A confirmar'}</dd></div>
          <div><dt>Tipo de anúncio</dt><dd>{prepared.listingTypes?.find(option => option.id === form.listingType)?.name || 'A escolher'}</dd></div>
          <div><dt>Condição</dt><dd>{prepared.conditions?.find(option => option.id === form.condition)?.name || 'A escolher'}</dd></div>
          <div><dt>Envio</dt><dd>{prepared.shippingModes?.find(option => option.id === form.shippingMode)?.name || 'A escolher'}{form.shippingMode === 'me2' && form.freeShipping === true ? ' · Frete grátis' : ''}</dd></div>
          <div><dt>Garantia</dt><dd>{form.warrantyType === 'none' ? 'Sem garantia' : form.warrantyType ? `${form.warrantyType === 'factory' ? 'De fábrica' : 'Do vendedor'}${form.warrantyTime ? ` · ${form.warrantyTime}` : ''}` : 'A informar'}</dd></div>
        </dl>
        <details className={styles.preparationPreviewDetails}><summary>Descrição e características</summary><p>{form.description || 'Descrição ainda não preenchida.'}</p><dl><div><dt>Categoria completa</dt><dd>{prepared.categories?.find(category => category.id === form.categoryId)?.path || prepared.categories?.find(category => category.id === form.categoryId)?.name || 'A confirmar'}</dd></div></dl>{previewAttributes.length > 0 && <dl>{previewAttributes.map(attribute => <div key={attribute.name}><dt>{attribute.name}</dt><dd>{attribute.value}</dd></div>)}</dl>}</details>
      </aside>
      <div className={styles.preparationActions} role="group" aria-label="Ações do anúncio">
        <Tooltip texto="Fecha o formulário do anúncio."><BotaoAcaoCompacto className={styles.preparationCancel} disabled={!hasCancellableDraft || publishing || preparing} onClick={onClosePreparation ?? clearPreparation}>Cancelar anúncio</BotaoAcaoCompacto></Tooltip>
        <Tooltip texto="Consulta novamente os dados e requisitos do produto."><BotaoAcaoCompacto id="new-preparation" className={styles.preparationReview} disabled={!canManage || !selectedAccount || preparing || publishing || !!publishedId} onClick={() => additionalOffer ? void revalidateOffer() : void prepare(form.ean, product.id, form.categoryId)}>{additionalOffer ? 'Conferir oferta' : 'Revalidar dados'}</BotaoAcaoCompacto></Tooltip>
        {multiAccount && <Tooltip texto="Mostra o que falta e indica onde corrigir."><BotaoAcaoCompacto disabled={publishing || preparing} onClick={() => setPendingPanelOpen(true)}>{`Pendências (${pendingCount})`}</BotaoAcaoCompacto></Tooltip>}
        {activeAttempt && publicationOutcomes.length > 0 && <Tooltip texto="Mostra o resultado da última tentativa e o motivo de cada pendência."><BotaoAcaoCompacto className={styles.preparationReview} disabled={preparing || publishing} onClick={()=>{setPublicationSummary(activeAttempt.summary);setPublicationNeedsReview(true);setPublicationSucceeded(true);}}>Último resultado</BotaoAcaoCompacto></Tooltip>}
        {form.localProductId && <Tooltip texto="Grava a ficha e a embalagem no cadastro local."><BotaoAcaoCompacto className={styles.preparationReview} disabled={!canManage || !hasLocalChanges || preparing || publishing || !!publishedId} onClick={() => void saveProductContent()}>Salvar alterações</BotaoAcaoCompacto></Tooltip>}
        <Tooltip texto={simulation ? "Simula o fluxo de publicação." : hasLocalChanges
          ? "Salva a ficha. Confira o frete antes de clicar novamente para enviar."
          : "Envia o anúncio às contas selecionadas."}><BotaoAcaoCompacto className={styles.preparationPublish} aria-describedby={publishedId ? undefined : "new-publication-readiness"} disabled={!canManage || !selectedAccount || publishing || preparing || !!publishedId} onClick={() => void publish()}>{simulation ? publishing ? 'Simulando…' : 'Simular publicação' : publishing ? 'Publicando…' : publishedId ? 'Publicado' : 'Publicar'}</BotaoAcaoCompacto></Tooltip>
      </div>
      </div></div>
    </div>}
    {!product && (onClosePreparation || hasCancellableDraft) && <div className={styles.preparationActions}>
        <BotaoAcaoCompacto disabled={(!onClosePreparation && !hasCancellableDraft) || publishing || preparing || searchingProducts} onClick={onClosePreparation ?? clearPreparation}>Cancelar anúncio</BotaoAcaoCompacto>
    </div>}
    {contentSaved && !hasLocalChanges && <p role="status" className={styles.catalogSuccess}>Alterações salvas no cadastro do produto.</p>}
    {(message || technicalDetails) && <section className={styles.newListingFooter} aria-label="Retorno da preparação">
      {message && <p id="new-publication-error" tabIndex={-1} className={`${publishedId ? styles.catalogSuccess : styles.connectionMessage} ${styles.publicationDiagnostic}`} role={publishedId ? 'status' : 'alert'}>{message}</p>}
      {existingListingUrl && <a href={existingListingUrl} target="_blank" rel="noopener noreferrer">Abrir anúncio existente no Mercado Livre ↗</a>}
      {technicalDetails && <details><summary>Detalhes técnicos (última tentativa)</summary><p className={styles.publicationDiagnostic}>{technicalDetails}</p></details>}
    </section>}
  </div></>;
}
