'use client';

import { useEffect, useRef, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import ModalConfirmacao from '@/app/components/ModalConfirmacao';
import CampoMoeda from '@/app/components/CampoMoeda';
import { moedaDigitadaParaNumero } from '@/app/lib/formatters';
import { Icon } from '@/app/projetos/components/Icon';
import { checkSavedPackage, packageDimensionFields, packageWeightInKg, productPackageDimensions } from '@/app/modules/marketplaces/publication-shipping';
import { validEan, type CatalogPreparation } from '@/app/modules/marketplaces/services/catalog-publication';
import type { marketplaceClientRequest } from './Anunciados';
import MarketplaceSelect from './MarketplaceSelect';
import ProductPhotoInput from './ProductPhotoInput';
import CatalogCandidateChooser from './CatalogCandidateChooser';
import styles from './marketplaces.module.css';

type CategoryLevel = {
  id: string;
  name: string;
  options: Array<{ id: string; name: string }>;
  selectable: boolean;
};
type SuggestedFact = { field: string; name: string; value: string; valueId?: string; sourceUrl: string };
type Attribute = NonNullable<CatalogPreparation['product']>['attributes'][number];
type Draft = {
  name: string; sku: string; ean: string; description: string; pictures: string; price: string; unitCost: string; initialOnlineStock: string;
  categoryId: string; catalogProductId: string; attributes: Attribute[];
  condition: string; warrantyType: string; warrantyTime: string; shippingMode: string; listingType: string;
};
const empty: Draft = {
  name: '', sku: '', ean: '', description: '', pictures: '', price: '', unitCost: '', initialOnlineStock: '', categoryId: '', catalogProductId: '', attributes: [],
  condition: '', warrantyType: '', warrantyTime: '', shippingMode: '', listingType: '',
};
const dimensions = ['Altura da embalagem', 'Largura da embalagem', 'Comprimento da embalagem', 'Peso da embalagem'];
type Props = {
  companyId: string; accountId: string; brand?: string; dark: boolean; disabled: boolean; request: typeof marketplaceClientRequest;
  onSave: (command: { action: string; [key: string]: unknown }) => void; onCancel: () => void;
};

export default function NewProductRegistration({companyId, accountId, brand, dark, disabled, request, onSave, onCancel}: Props) {
  const [identification, setIdentification] = useState('');
  const [draft, setDraft] = useState<Draft>(empty);
  const [aiSearch, setAiSearch] = useState<{ ean: string; ticket: unknown }>();
  const [aiFacts, setAiFacts] = useState<SuggestedFact[]>([]);
  const [aiCategory, setAiCategory] = useState<{ id: string; name: string; path?: string }>();
  const [aiCategoryFieldIds, setAiCategoryFieldIds] = useState<string[]>([]);
  const [aiPendingFields, setAiPendingFields] = useState<Array<{ id: string; name: string; required: boolean }>>([]);
  const [eanDialog, setEanDialog] = useState<'loading' | 'not_found'>();
  const showAi = !eanDialog && Boolean(aiSearch && aiSearch.ean === draft.ean && !draft.catalogProductId);
  const [manual, setManual] = useState(false);
  const [officialAttributes, setOfficialAttributes] = useState<string[]>([]);
  const [officialText, setOfficialText] = useState({ description: false, pictures: false });
  const catalogLocked = Boolean(draft.catalogProductId);
  const [schema, setSchema] = useState<CatalogPreparation>();
  const [editingAttributeFields, setEditingAttributeFields] = useState<CatalogPreparation['requiredAttributes']>();
  const [candidates, setCandidates] = useState<CatalogPreparation['candidates']>();
  const [categoryOptions, setCategoryOptions] = useState<CatalogPreparation['categories']>();
  const [categoryBrowserOpen, setCategoryBrowserOpen] = useState(false);
  const [categoryTrail, setCategoryTrail] = useState<CategoryLevel[]>([]);
  const [categoryError, setCategoryError] = useState('');
  const currentCategory = categoryTrail.at(-1);
  const [retryUntil, setRetryUntil] = useState(0);
  const [now, setNow] = useState(0);
  const remaining = Math.max(0, Math.ceil((retryUntil - now) / 1000));
  useEffect(() => {
    if (!retryUntil) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= retryUntil) setRetryUntil(0);
    }, 250);
    return () => window.clearInterval(timer);
  }, [retryUntil]);
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [armed, setArmed] = useState(false);
  const [requestKey] = useState(() => crypto.randomUUID());
  const active = useRef<AbortController | null>(null);
  const eanInput = useRef<HTMLInputElement>(null);
  useEffect(() => () => active.current?.abort(), []);

  const busy = disabled || loading || uploadingPhoto;
  const patch = (change: Partial<Draft>) => setDraft(current => ({ ...current, ...change }));
  function changeAttribute(id: string, name: string, value: string, valueId?: string) {
    setDraft(current => ({
      ...current, attributes: [...current.attributes.filter(item => item.id !== id), ...(value.trim() ? [{ id, name, value, valueId }] : [])],
    }));
  }
  function addPhotoUrl(url: string) {
    setDraft(current => ({ ...current, pictures: [...new Set([...current.pictures.split('\n').filter(Boolean), url])].join('\n') }));
  }
  async function addPhotoFile(file: File) {
    if (file.size > 2_621_440) throw Error('Use uma foto de até 2,5 MB.');
    if (draft.pictures.split('\n').filter(Boolean).length >= 12) throw Error('Use até 12 fotos.');
    setUploadingPhoto(true);
    try {
      const base64 = await new Promise<string>((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = () => reject(Error('Não foi possível ler a foto.'));
        reader.readAsDataURL(file);
      });
      const photo = await request('produtos', { action:'upload_product_photo', empresaId:companyId, requestKey, mime:file.type, base64 }, AbortSignal.timeout(30_000));
      if (typeof photo.url !== 'string' || !photo.url.startsWith('https://')) throw Error('Não foi possível armazenar a foto.');
      addPhotoUrl(photo.url);
      return 'Foto adicionada.';
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function readSupplierInvoice(file: File | undefined) {
    const ean = validEan(draft.ean);
    if (!file || !ean || file.size > 5_000_000 || catalogLocked) return;
    const xml = await file.text().catch(() => '');
    if (!xml || /<!DOCTYPE|<!ENTITY/i.test(xml)) {
      setFeedback('Selecione um XML válido de nota fiscal.');
      return;
    }
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    const rows = Array.from(document.getElementsByTagNameNS('*', 'prod'));
    const read = (row: Element, field: string) => row.getElementsByTagNameNS('*', field)[0]?.textContent?.trim() || '';
    const names = [...new Set(rows.filter(row => validEan(read(row, 'cEAN')) === ean).map(row => read(row, 'xProd')).filter(Boolean))];
    if (names.length !== 1) {
      setFeedback('O XML precisa conter uma descrição única para o EAN da unidade consultada.');
      return;
    }
    setDraft(current => current.ean === ean ? { ...current, name: current.name || names[0].slice(0, 220) } : current);
    setManual(true);
    setFeedback('Dados da nota preenchidos. Revise a ficha antes de salvar.');
  }

  async function fillWithAI() {
    if (!showAi || !aiSearch || disabled || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setLoading(true);
    setFeedback('Consultando a categoria e os campos em branco…');
    setAiPendingFields([]);
    try {
      const response = await request('produtos/qualidade/ia', {
        mode: 'registration', empresaId: companyId, ean: aiSearch.ean, name: draft.name, categoryId: draft.categoryId, connectionId: accountId, registrationTicket: aiSearch.ticket,
        filledFieldIds: [...draft.attributes.filter(item => item.value.trim()).map(item => item.id),
          ...(draft.name.trim() ? ['NAME'] : []), ...(draft.description.trim() ? ['DESCRIPTION'] : []), ...(draft.pictures.trim() ? ['PICTURES'] : [])],
      }, AbortSignal.any([controller.signal, AbortSignal.timeout(115_000)]));
      if (controller.signal.aborted || response.ean !== aiSearch.ean || !Array.isArray(response.facts)) return;
      const suggested = response.categorySuggestion as { id: string; name: string; path?: string } | undefined;
      const suggestedSchema = response.categorySchema as CatalogPreparation | undefined;
      if (draft.categoryId && suggestedSchema?.categoryId === draft.categoryId) setSchema(suggestedSchema);
      if (!draft.categoryId && suggested && suggestedSchema?.categoryId === suggested.id) {
        setAiCategory(suggested);
        setSchema(suggestedSchema);
        setCategoryOptions(Array.isArray(response.categoryOptions) ? response.categoryOptions : [suggested]);
        patch({ categoryId: suggested.id });
      }
      if (Array.isArray(response.categoryFieldIds)) setAiCategoryFieldIds(previous => [...new Set([...previous, ...response.categoryFieldIds])]);
      const missingCategory = !draft.categoryId && !suggested;
      const categoryNotice = missingCategory ? ' Escolha a categoria para conferir os campos obrigatórios.' : '';
      const facts = response.facts as SuggestedFact[];
      if (Array.isArray(response.pendingFields)) setAiPendingFields(response.pendingFields);
      if (!facts.length) {
        setFeedback(suggested ? 'Categoria sugerida. Confira a categoria e complete os campos em branco.'
          : (response.pendingFields?.length === 0 ? 'Os campos pesquisáveis já estão preenchidos.' : 'A IA não confirmou dados para este EAN.') + categoryNotice);
        return;
      }
      const applied = facts.filter(fact => fact.field === 'NAME' ? !draft.name.trim()
        : fact.field === 'DESCRIPTION' ? !draft.description.trim() : fact.field === 'PICTURES' ? !draft.pictures.trim() : !draft.attributes.some(item => item.id === fact.field && item.value.trim()));
      if (!applied.length) { setFeedback('Os dados confirmados já estão na ficha.' + categoryNotice); return; }
      const description = applied.find(fact => fact.field === 'DESCRIPTION')?.value;
      const attributes = applied.filter(fact => !['NAME','DESCRIPTION','PICTURES'].includes(fact.field));
      setDraft(current => ({
        ...current,
        name: current.name || applied.find(fact => fact.field === 'NAME')?.value || '',
        description: current.description || description || '',
        pictures: current.pictures || applied.find(fact => fact.field === 'PICTURES')?.value || '',
        attributes: [...current.attributes.filter(item => !attributes.some(fact => fact.field === item.id)), ...attributes.map(fact => ({ id: fact.field, name: fact.name, value: fact.value, valueId: fact.valueId }))],
      }));
      setAiFacts(previous => [...new Map([...previous, ...applied].map(fact => [fact.field, fact])).values()]);
      setFeedback(`${applied.length} ${applied.length === 1 ? 'campo preenchido' : 'campos preenchidos'}. ${suggested ? 'Revise a categoria e os dados' : 'Revise os dados'} antes de salvar.` + categoryNotice);
    } catch (error) {
      if (!controller.signal.aborted) setFeedback(error instanceof Error ? error.message : 'Não foi possível consultar a IA.');
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  async function browseCategory(parent: string) {
    if (!accountId || disabled || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setCategoryError('');
    setLoading(true);
    try {
      const response = await request('preparar', { empresaId: companyId, connectionId: accountId, categoryParent: parent },
        AbortSignal.any([controller.signal, AbortSignal.timeout(25_000)]));
      if (controller.signal.aborted) return;
      const level = response.level as CategoryLevel;
      setCategoryTrail(trail => parent ? [...trail, level] : [level]);
    } catch (error) {
      if (!controller.signal.aborted) setCategoryError(error instanceof Error ? error.message : 'Não foi possível carregar as categorias.');
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  async function lookup(operation: 'ean' | 'category' | 'categories', selection = '', term = identification) {
    const query = term.trim();
    const byName = /[^\d\s.-]/.test(query);
    const code = byName ? '' : validEan(query) || '';
    if (!accountId || disabled || active.current || (operation === 'ean' && Date.now() < retryUntil)) return;
    setRetryUntil(0);
    if (operation === 'ean') setAiSearch(undefined);
    if (operation === 'ean' && !code && (!byName || query.length < 3)) { setFeedback(byName ? 'Informe pelo menos três caracteres do nome.' : 'Confira o EAN informado.'); return; }
    const controller = new AbortController();
    active.current = controller;
    setLoading(true); setArmed(false); setFeedback('');
    if (operation === 'ean') setEanDialog('loading');
    const input = operation === 'categories' ? { categorySearch: draft.name }
      : operation === 'category' ? { registrationCategory: selection, ean: draft.ean }
      : { ...(byName ? { registrationName: query } : { ean: code }), productId: selection || undefined, registrationLookup: true };
    try {
      const response = await request('preparar', { empresaId: companyId, connectionId: accountId, ...input }, AbortSignal.any([controller.signal, AbortSignal.timeout(50_000)]));
      if (controller.signal.aborted) return;
      if (operation === 'categories') {
        setCategoryOptions(response.categories || []);
        if (!response.categories?.length) setFeedback('Nenhuma categoria sugerida. Você pode informar o código da categoria.');
        return;
      }
      const result = response.result as CatalogPreparation;
      if (operation === 'category') {
        if (result.categoryId !== selection || result.blockingIssues?.some(issue => ['category_unavailable', 'attributes_unavailable', 'category_not_allowed'].includes(issue.code))) {
          throw new Error(result.blockingIssues?.[0]?.message || 'Não foi possível confirmar os campos desta categoria.');
        }
        if (draft.categoryId !== selection) {
          const currentFields = new Set([...(result.requiredAttributes || []), ...(result.optionalAttributes || [])].map(field => field.id));
          const unrelated = new Set(aiFacts.filter(fact => aiCategoryFieldIds.includes(fact.field) && !currentFields.has(fact.field)).map(fact => fact.field));
          setDraft(current => ({ ...current, attributes: current.attributes.filter(item =>
            !unrelated.has(item.id) || aiFacts.find(fact => fact.field === item.id)?.value !== item.value) }));
          setAiFacts(previous => previous.filter(fact => !unrelated.has(fact.field)));
          setAiCategory(undefined);
          setAiPendingFields([]);
        }
        setSchema(result);
        if (categoryBrowserOpen && currentCategory?.selectable && currentCategory.id === selection) {
          const option = { id: selection, name: currentCategory.name, path: categoryTrail.slice(1).map(level => level.name).join(' → ') };
          setCategoryOptions(options => [...(options || []).filter(item => item.id !== selection), option]);
          setCategoryBrowserOpen(false);
        }
        patch({categoryId: selection});
        return;
      }
      if (!result.product || result.status !== 'found') {
        setCandidates(result.candidates);
        if (!result.candidates?.length) {
          setManual(true);
          if (byName) setDraft(current => ({ ...current, name: current.name || query }));
          if (code && response.registrationTicket) setAiSearch({ ean: code, ticket: response.registrationTicket });
          const previous = response.registrationDraft;
          if (previous) setDraft(current => ({
            ...current,
            name: current.name || previous.name,
            description: current.description || previous.description,
            pictures: current.pictures || previous.pictures.join('\n'),
            attributes: current.attributes.length ? current.attributes : previous.attributes,
          }));
          if (previous) setFeedback('Dados anteriores encontrados. Revise a ficha e complete os campos.');
          else setEanDialog('not_found');
        } else setFeedback(result.notice || 'Selecione a ficha correspondente.');
        return;
      }
      setAiFacts([]); setAiCategory(undefined); setAiCategoryFieldIds([]); setAiPendingFields([]);
      const product = result.product;
      const box = productPackageDimensions(result);
      const confirmedEan = code || validEan(result.ean) || '';
      const exactCatalog = product.source === 'mercadolivre_catalog' && Boolean(confirmedEan);
      setManual(!exactCatalog);
      setOfficialAttributes(exactCatalog ? product.attributes.map(item => item.id) : []);
      setOfficialText({ description: exactCatalog && Boolean(product.description), pictures: exactCatalog && product.pictures.length > 0 });
      const attributes = new Map([...product.attributes, ...(result.presetAttributes || [])]
        .filter(item => !['GTIN','EAN','GTIN14','PRODUCT_GTIN','ITEM_CONDITION'].includes(item.id)).map(item => [item.id, item]));
      for (const [index, [key, id, unit]] of packageDimensionFields.entries()) {
        const amount = box?.[key];
        if (amount != null) attributes.set(id, {id, name: dimensions[index], value: `${amount} ${key === 'weightKg' ? 'kg' : unit}`});
      }
      setSchema(result); setCategoryOptions(result.categories); setCandidates(undefined);
      patch({
        ean: confirmedEan, name: product.name, description: product.description, pictures: product.pictures.join('\n'),
        categoryId: result.categoryId || '', catalogProductId: exactCatalog ? product.id : '',
        attributes: [...attributes.values()],
      });
      if (confirmedEan) setIdentification(confirmedEan);
      setFeedback(result.notice || 'Ficha localizada. Revise os dados e complete os campos que faltam.');
    } catch (error) {
      if (controller.signal.aborted) return;
      if (operation === 'category' && categoryBrowserOpen) setCategoryError(error instanceof Error ? error.message : 'Não foi possível carregar os campos.');
      if (operation === 'ean') setManual(true);
      const seconds = (error as { retryAfterSeconds?: number } | null)?.retryAfterSeconds;
      if (operation === 'ean' && seconds && seconds > 0) {
        const current = Date.now();
        setNow(current);
        setRetryUntil(current + seconds * 1000);
        setFeedback('Consulta inconclusiva. Você pode pesquisar novamente.');
      } else setFeedback(operation === 'ean' ? 'Não foi possível concluir a consulta. Pesquise novamente.' : error instanceof Error ? error.message : 'Não foi possível consultar agora.');
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) {
        setLoading(false);
        if (operation === 'ean') setEanDialog(current => current === 'loading' ? undefined : current);
      }
    }
  }

  const attribute = (id: string) => draft.attributes.find(item => item.id === id);
  const field = (label: string, key: keyof Pick<Draft,'name'|'sku'|'categoryId'|'warrantyTime'>, maxLength: number) =>
    <label className={styles.catalogField}>{label}<input maxLength={maxLength} value={draft[key]} required={key === 'name'} readOnly={catalogLocked && key === 'name'} onChange={event => patch({ [key]: event.target.value })} /></label>;
  const basics = [['BRAND','Marca'],['MODEL','Modelo'],['COLOR','Cor']];
  const attributeFields = [...new Map([
    ...draft.attributes.map(item => ({ id:item.id,name:item.name,values:[] })),
    ...(schema?.optionalAttributes || []), ...(schema?.requiredAttributes || []),
  ].map(item => [item.id,item])).values()].filter(item =>
    !basics.some(([id]) => id === item.id) && !packageDimensionFields.some(([,id]) => id === item.id) && !['GTIN','ITEM_CONDITION'].includes(item.id),
  );
  const pick = (label: string, key: 'condition'|'shippingMode'|'listingType'|'warrantyType', options: Array<{id:string;name:string}>) =>
    <MarketplaceSelect label={label} value={draft[key]} options={options.map(option => ({value:option.id,label:option.name}))} placeholder="Selecione" disabled={busy} onChange={value => patch({[key]:value})} />;

  return <section className={`${styles.productDetailSection} ${styles.productDetailCard} ${styles.productRegistration}`} aria-label="Novo produto">
    <header className={styles.productSectionHeader}><h3>Novo produto</h3>
      <BotaoAcaoCompacto disabled={disabled || uploadingPhoto} onClick={onCancel}>‹ Voltar à lista</BotaoAcaoCompacto></header>
    <form onSubmit={event => {
      event.preventDefault();
      if (busy || !draft.name.trim()) return;
      const warning = checkSavedPackage(draft.attributes);
      if (warning) { setFeedback(warning); return; }
      const {condition, warrantyTime, warrantyType, shippingMode, listingType, initialOnlineStock, ...product} = draft;
      const submitter = (event.nativeEvent as SubmitEvent).submitter;
      onSave({...product, action:'create', validateAfterSave: submitter?.getAttribute('value') === 'validate', requestKey, price: draft.price ? moedaDigitadaParaNumero(draft.price) : null,
        unitCost: draft.unitCost ? moedaDigitadaParaNumero(draft.unitCost) : null,
        ...(initialOnlineStock !== '' ? { stockQuantity: Number(initialOnlineStock), physicalConfirmation: true } : {}),
        pictures: draft.pictures.split('\n').map(url => url.trim()).filter(Boolean),
        publicationDefaults: {condition, warrantyTime, warrantyType, shippingMode, listingType}});
    }}>
      <fieldset disabled={busy} className={styles.newProductFields}>
        <div className={styles.productDetailDisclosures}>
          <h4>Identificar o produto</h4>
          <div className={showAi ? styles.newProductEanWithAi : styles.newProductEan}>
            <label className={styles.catalogField}>Nome ou EAN<input ref={eanInput} inputMode={armed ? "numeric" : "search"} autoComplete="off" maxLength={120} readOnly={catalogLocked} value={identification} onChange={event => {
              setAiSearch(undefined); setAiFacts([]); setAiCategory(undefined); setAiCategoryFieldIds([]); setAiPendingFields([]);
              const value = event.target.value;
              setIdentification(value);
              const ean = /^[0-9\s.-]+$/.test(value) ? value.replace(/\D/g, '').slice(0,14) : '';
              if (schema?.product?.id) {
                setDraft({...empty,ean}); setSchema(undefined); setCategoryOptions(undefined);
              } else patch({ean});
              setCandidates(undefined); setFeedback('');
            }} onKeyDown={event => {
              if (event.key === 'Enter') { event.preventDefault(); void lookup('ean','',event.currentTarget.value); }
              if (event.key === 'Escape') setArmed(false);
            }} /></label>
            {catalogLocked ? <BotaoAcaoCompacto onClick={() => {
              setIdentification(''); setDraft(empty); setAiSearch(undefined); setAiFacts([]); setAiCategory(undefined); setAiCategoryFieldIds([]); setAiPendingFields([]); setSchema(undefined); setOfficialAttributes([]); setOfficialText({ description: false, pictures: false }); setCategoryOptions(undefined); setFeedback(''); setManual(false);
              requestAnimationFrame(() => eanInput.current?.focus());
            }}>Consultar outro produto</BotaoAcaoCompacto> : <BotaoAcaoCompacto variante="primario" aria-pressed={armed} onClick={() => {
              setArmed(true); eanInput.current?.focus(); eanInput.current?.select();
            }}><Icon name="barcode" size={16} />Ler EAN</BotaoAcaoCompacto>}
            <BotaoAcaoCompacto disabled={catalogLocked || !accountId || !identification.trim() || remaining > 0} onClick={() => void lookup('ean')}>Pesquisar e preencher</BotaoAcaoCompacto>
            {showAi && <BotaoAcaoCompacto variante="primario" className={styles.registrationAiButton} onClick={() => void fillWithAI()}>Preencher com IA</BotaoAcaoCompacto>}
          </div>
          {!eanDialog && <p className={styles.help} role="status">{remaining ? `Mercado Livre · nova consulta em ${remaining} s.` : loading ? (feedback || 'Consultando a categoria…') : feedback || (armed ? 'Passe o código no leitor e pressione Enter se o leitor não enviar a confirmação.' : !accountId ? 'Conecte uma conta do Mercado Livre para pesquisar a ficha por nome ou EAN. O cadastro manual está disponível.' : 'Revise os dados encontrados e complete os campos que faltarem.')}</p>}
        </div>
        {manual && validEan(draft.ean) && <label className={styles.catalogField}>Preencher pelo XML da nota de entrada
          <input type="file" accept=".xml,application/xml,text/xml" onChange={event => void readSupplierInvoice(event.target.files?.[0])} />
        </label>}
        <h4>{catalogLocked ? 'Dados do catálogo do Mercado Livre' : 'Dados do produto'}</h4>
        <div className={styles.catalogFields}>
          {field('Nome do produto','name',220)}
          {basics.map(([id,label]) => <label key={id} className={styles.catalogField}>{label}<input value={attribute(id)?.value || ''} readOnly={officialAttributes.includes(id)} onChange={event => changeAttribute(id,label,event.target.value)} /></label>)}
          {field('Código interno (opcional)','sku',80)}
          <label className={styles.catalogField}>Preço de referência<CampoMoeda value={draft.price} onChange={price => patch({price})} /></label>
          <label className={styles.catalogField}>Custo unitário<CampoMoeda value={draft.unitCost} onChange={unitCost => patch({unitCost})} /></label>
          <label className={styles.catalogField}>Saldo inicial Online (opcional)
            <input inputMode="numeric" value={draft.initialOnlineStock} aria-describedby="new-product-initial-stock-help"
              onChange={event => patch({initialOnlineStock:event.target.value.replace(/\D/g, '').slice(0, 5)})} />
            <small id="new-product-initial-stock-help">Ao salvar, a quantidade física informada será confirmada no estoque Online.</small>
          </label>
          {pick('Condição','condition',schema?.conditions?.length ? schema.conditions : [{id:'new',name:'Novo'},{id:'used',name:'Usado'},{id:'refurbished',name:'Recondicionado'},{id:'open_box',name:'Caixa aberta'}])}
        </div>
        {aiFacts.length > 0 && <aside className={styles.registrationSources} aria-label="Fontes da pesquisa">
          <h4><Icon name="link" size={16} />Fontes da pesquisa</h4>
          <ul className={styles.registrationSourceList}>
            {[...new Set(aiFacts.map(fact => fact.sourceUrl))].map(url => {
              const hostname = new URL(url).hostname;
              const fields = [...new Set(aiFacts.filter(fact => fact.sourceUrl === url).map(fact => fact.name))];
              return <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${hostname}, abre em nova aba`}>
                  <span>{hostname}</span><span aria-hidden="true">↗</span>
                </a>
                <ul className={styles.registrationSourceFields} aria-label="Campos consultados">
                  {fields.map(field => <li key={field}>{field}</li>)}
                </ul>
              </li>;
            })}
          </ul>
        </aside>}
        {aiPendingFields.length > 0 && <details className={styles.productDetailDisclosures}>
          <summary>Campos sem confirmação ({aiPendingFields.length})</summary>
          <ul>{aiPendingFields.map(field => <li key={field.id}>{field.name}{field.required ? ' · obrigatório para publicar' : ''}</li>)}</ul>
        </details>}
        <h4>Ficha para publicação · Mercado Livre</h4>
        {aiCategory?.id === draft.categoryId && aiCategory && <aside className={styles.registrationSources} aria-label="Categoria sugerida">
          <h4>Categoria sugerida</h4>
          <p>{aiCategory.path || aiCategory.name}</p>
          <p className={styles.help}>Confira a categoria antes de salvar. Você pode trocar a seleção abaixo.</p>
        </aside>}
        <div className={styles.registrationCategory}>
          {categoryOptions?.length
            ? <MarketplaceSelect label="Categoria" value={draft.categoryId} options={categoryOptions.map(option => ({value:option.id,label:option.path || option.name}))} placeholder="Selecione" disabled={busy} onChange={id=>void lookup('category',id)} />
            : field('Código da categoria','categoryId',30)}
          <div className={styles.registrationCategoryActions}>
            <BotaoAcaoCompacto disabled={!accountId || draft.name.trim().length < 3} onClick={() => void lookup('categories')}>Buscar categoria</BotaoAcaoCompacto>
            <BotaoAcaoCompacto disabled={!accountId} aria-expanded={categoryBrowserOpen} aria-controls="registration-category-tree" onClick={() => {
              setCategoryBrowserOpen(open => !open);
              if (!categoryBrowserOpen && !categoryTrail.length) void browseCategory('');
            }}>Navegar por categorias</BotaoAcaoCompacto>
            <BotaoAcaoCompacto disabled={!accountId || !/^MLB\d+$/.test(draft.categoryId)} onClick={() => void lookup('category',draft.categoryId)}>Carregar campos</BotaoAcaoCompacto>
          </div>
        </div>
        {categoryBrowserOpen && <section id="registration-category-tree" className={styles.productDetailDisclosures} aria-label="Navegar por categorias" aria-busy={loading}>
          <h4>{categoryTrail.map(level => level.name).join(' → ') || 'Todas as categorias'}</h4>
          {categoryError && <p role="alert">{categoryError}</p>}
          {loading && <p role="status">Carregando categorias ou campos…</p>}
          {categoryTrail.length > 1 && <BotaoAcaoCompacto onClick={() => {
            setCategoryTrail(trail => trail.slice(0, -1));
            setCategoryError('');
          }}>‹ Voltar um nível</BotaoAcaoCompacto>}
          {currentCategory?.options.length ? <MarketplaceSelect label="Abrir categoria" value="" placeholder="Selecione para avançar"
            options={currentCategory.options.map(option => ({ value: option.id, label: option.name }))}
            disabled={busy} onChange={id => void browseCategory(id)} />
          : currentCategory?.selectable ? <BotaoAcaoCompacto variante="primario" onClick={() => void lookup('category', currentCategory.id)}>Usar esta categoria</BotaoAcaoCompacto>
          : currentCategory ? <p role="status">Esta categoria não aceita anúncios.</p>
          : !loading && <BotaoAcaoCompacto onClick={() => void browseCategory('')}>Tentar novamente</BotaoAcaoCompacto>}
        </section>}
        <div className={styles.productDetailDisclosures}>
          <details open={manual || undefined}><summary>Descrição e fotos</summary><div className={styles.catalogFields}>
            <label className={styles.catalogField}>Descrição<textarea rows={5} maxLength={50000} readOnly={officialText.description} value={draft.description} onChange={event => patch({description:event.target.value})} /></label>
            {!officialText.pictures && <ProductPhotoInput disabled={disabled || loading} onFile={addPhotoFile} onUrl={url => {
              if (draft.pictures.split('\n').filter(Boolean).length >= 12) throw Error('Use até 12 fotos.');
              addPhotoUrl(url);
              return 'Link adicionado. A foto será copiada ao salvar.';
            }} />}
            <label className={styles.catalogField}>Fotos · um endereço HTTPS por linha<textarea rows={5} readOnly={officialText.pictures} value={draft.pictures} onChange={event => patch({pictures:event.target.value})} /></label>
          </div></details>
          <details open={manual || undefined}><summary>Características da categoria</summary><div className={styles.catalogFields}>
            {!attributeFields.length && <p className={styles.help}>Selecione a categoria para carregar suas características.</p>}
            {(editingAttributeFields ?? attributeFields).map(item => {
              const label = item.name + (schema?.requiredAttributes?.some(required => required.id === item.id) ? ' (exigido para publicar)' : '');
              return item.values.length
                ? <MarketplaceSelect key={item.id} label={label} value={attribute(item.id)?.valueId || item.values.find(option => option.name.toLocaleLowerCase('pt-BR') === attribute(item.id)?.value.toLocaleLowerCase('pt-BR'))?.id || ''} options={item.values.map(option => ({value:option.id,label:option.name}))} placeholder="Selecione" disabled={busy || officialAttributes.includes(item.id)} onChange={id => changeAttribute(item.id,item.name,item.values.find(option => option.id === id)?.name || '',id)} />
                : <label key={item.id} className={styles.catalogField}>{label}<input maxLength={1000} value={attribute(item.id)?.value || ''} readOnly={officialAttributes.includes(item.id)}
                    onFocus={() => setEditingAttributeFields(attributeFields)}
                    onBlur={() => setEditingAttributeFields(undefined)}
                    onChange={event => changeAttribute(item.id,item.name,event.target.value)} /></label>;
            })}
          </div></details>
          <details open={manual || undefined}><summary>Embalagem, garantia e envio</summary><div className={styles.catalogFields}>
            {packageDimensionFields.map(([key,id,unit], index) => {
              const inputUnit = key === 'weightKg' ? 'kg' : unit;
              const saved = attribute(id)?.value || '';
              const value = key === 'weightKg' && /g$/i.test(saved) && !/kg$/i.test(saved)
                ? String(packageWeightInKg(saved) ?? '').replace('.', ',')
                : saved.replace(/\s*(?:cm|kg)$/i, '');
              return <label key={id} className={styles.catalogField}>{dimensions[index]} ({inputUnit})<input inputMode="decimal" value={value} onChange={event => {
                const digits = event.target.value.replace(/[^\d,.]/g,'');
                changeAttribute(id, dimensions[index], digits ? digits + ' ' + inputUnit : '');
              }} /></label>;
            })}
            {pick('Garantia','warrantyType',[{id:'none',name:'Sem garantia'},{id:'seller',name:'Do vendedor'},{id:'factory',name:'De fábrica'}])}
            {(manual || draft.warrantyType) && draft.warrantyType !== 'none' && field('Prazo de garantia','warrantyTime',40)}
            {pick('Forma de envio','shippingMode',schema?.shippingModes?.length ? schema.shippingModes : [{id:'me2',name:'Mercado Envios'},{id:'me1',name:'Mercado Envios 1'},{id:'custom',name:'Envio por conta própria'},{id:'not_specified',name:'A combinar'}])}
            {pick('Tipo de anúncio','listingType',schema?.listingTypes?.length ? schema.listingTypes : [{id:'free',name:'Grátis'},{id:'gold_special',name:'Clássico'},{id:'gold_pro',name:'Premium'}])}
          </div></details>
        </div>
      </fieldset>
      <footer className={styles.newProductFooter}><p className={styles.help}>O cadastro salvo fica disponível em Novo anúncio.</p>
        <BotaoAcaoCompacto disabled={disabled || uploadingPhoto} onClick={onCancel}>Cancelar</BotaoAcaoCompacto>
        {accountId && <BotaoAcaoCompacto type="submit" value="validate" disabled={busy || !draft.name.trim()}>Salvar e preparar validação</BotaoAcaoCompacto>}
        <BotaoAcaoCompacto variante="primario" type="submit" disabled={busy || !draft.name.trim()}>Salvar produto</BotaoAcaoCompacto>
      </footer>
    </form>
    <ModalConfirmacao aberto={!!eanDialog}
      titulo="Consulta de produto"
      mensagem={eanDialog === 'not_found' ? 'Ficha não localizada. Você pode preencher com IA, pesquisar novamente ou completar o cadastro manualmente.' : 'Consultando o produto…'}
      carregando={eanDialog === 'loading'} mostrarProgresso centralizarTexto ocultarCancelar
      textoConfirmar="OK" corPrimaria={brand} darkMode={dark} variante="primaria"
      aoCancelar={() => setEanDialog(undefined)} aoConfirmar={() => setEanDialog(undefined)} />
    <CatalogCandidateChooser aberto={!!candidates?.length} ean={draft.ean} candidates={candidates || []} dark={dark} onClose={() => setCandidates(undefined)} onChoose={id => { setCandidates(undefined); void lookup('ean',id); }} />
  </section>;
}
