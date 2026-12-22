import 'server-only';
import {saldaoPublicationStock} from './publication-stock';
import {mercadoLivreConditionNames as conditionNames,mercadoLivreConditionValueIds as conditionValueIds,mercadoLivreItemCondition} from '../item-condition';
import { categoryDisplay } from '../category-display';
import {RECOMMENDED_PRODUCT_PICTURES} from '../product-picture-policy';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MarketplaceError } from './management-access';
import {readPriceSettings} from './price-settings';
import {suggestedPriceCents} from '../price-settings';
import { confirmPublicationCatalogByEan, loadConnection, mlRequest, recordPublishedListing, type SellerConnection } from './mercadolivre-management';
import { catalogAttributes, catalogCandidate, catalogPictures, catalogGtins, publicationErrors, publicationFormatFor, safeHttpsImage, safeText, validEan, warrantyDuration, type CatalogPreparation, type PublicationForm } from './catalog-publication';
import { normalizarTexto } from '@/app/lib/formatters';
import { identifyMercadoLivreCatalog } from './mercadolivre-catalog';
import { lookupProfileCatalogByEan } from './profile-catalog';
import { listingIdIsValid, objectValue, uuidIsValid } from './listing-model';
import { getLocalProduct, importLocalListing, productCommand } from './local-products';
import { productFromPreparation } from './local-product-model';
import { publicationPackageIntegers, publicationPackageDimensions, productPackageDimensions, packageDimensionFields, mercadoLivrePackageWeight, packageWeightAttributeId, packageMeasureInBaseUnit } from '../publication-shipping';
import { estimatePublicationShipping, reviewPublicationShipping } from './mercadolivre-publication-shipping';

const listingTypeIds = new Set(['free', 'gold_special', 'gold_pro']);
const shippingNames: Record<string, string> = { me2: 'Mercado Envios', not_specified: 'A combinar com o comprador' };
const safeArray = (value: unknown): unknown[] => Array.isArray(value) ? value : [];

function preparationIssue(error: unknown, code: string, denied: string, unavailable: string) {
  return { code, message: error instanceof MarketplaceError && error.code === 'provider_403' ? denied : unavailable };
}

type PreparationInput = { exactEanOnly?: boolean; includeInactiveForRegistration?: boolean; eanSearchQuery?: unknown; ean?: unknown; query?: unknown; productId?: unknown; categoryId?: unknown };
/** Sugestões oficiais pelo nome, com caminho completo para escolha humana. */
export async function searchPublicationCategories(db: SupabaseClient, connection: SellerConnection, input: unknown, finalOnly = false) {
  const query = safeText(input, 220);
  if (query.length < 3) throw new MarketplaceError(400, 'category_query_short', 'Digite pelo menos três caracteres.');
  const response = await mlRequest(db, connection, `/sites/MLB/domain_discovery/search?${new URLSearchParams({ q: query, limit: finalOnly ? '4' : '8', target: 'core' })}`);
  if (!Array.isArray(response)) throw new MarketplaceError(503, 'category_search_unavailable', 'Não foi possível consultar as categorias.');
  const candidates = new Map<string, string>();
  for (const entry of response.slice(0, finalOnly ? 4 : 8)) {
    const row = objectValue(entry);
    const id = safeText(row.category_id, 30);
    const name = safeText(row.category_name, 120);
    if (/^MLB\d+$/.test(id) && name) candidates.set(id, name);
  }
  return Promise.all([...candidates].map(async ([id, name]) => {
    try {
      const detail = objectValue(await mlRequest(db, connection, `/categories/${id}`));
      const settings = objectValue(detail.settings);
      if (settings.listing_allowed === false || (finalOnly && (settings.listing_allowed !== true ||
          settings.status === 'disabled' || !Array.isArray(detail.children_categories) || detail.children_categories.length > 0))) return null;
      return categoryDisplay(id, name, detail);
    } catch { return finalOnly ? null : categoryDisplay(id, name, null); }
  })).then(results => results.filter(option => option !== null));
}

export async function browsePublicationCategories(db: SupabaseClient, connection: SellerConnection, parent: unknown) {
  if (typeof parent !== 'string' || (parent !== '' && !/^MLB[0-9]{1,20}$/.test(parent))) {
    throw new MarketplaceError(400, 'invalid_category', 'Categoria inválida.');
  }
  const result = await mlRequest(db, connection, parent ? `/categories/${parent}` : '/sites/MLB/categories');
  const detail = objectValue(result);
  const children = parent ? detail.children_categories : result;
  if (!Array.isArray(children) || (parent && detail.id !== parent)) {
    throw new MarketplaceError(503, 'category_tree_unavailable', 'Não foi possível consultar este nível de categorias.');
  }
  const options = children.map(entry => {
    const row = objectValue(entry);
    return { id: safeText(row.id, 30), name: safeText(row.name, 120) };
  }).filter(row => /^MLB[0-9]{1,20}$/.test(row.id) && row.name);
  const settings = objectValue(detail.settings);
  return {
    id: parent,
    name: parent ? safeText(detail.name, 120) : 'Todas as categorias',
    options,
    selectable: Boolean(parent && children.length === 0 && settings.listing_allowed === true && settings.status !== 'disabled'),
  };
}

type CopySeed = { product: NonNullable<CatalogPreparation['product']>; categoryId: string; source?: NonNullable<PublicationForm['copySource']>; localProductId?: string };

export async function prepareMercadoLivreCatalog(db: SupabaseClient, connection: SellerConnection, input: PreparationInput): Promise<CatalogPreparation> {
  return prepareCatalog(db, connection, input);
}

export async function registrationMarketplaceFields(db: SupabaseClient, connection: SellerConnection, category: unknown, rawEan: unknown) {
  const categoryId = safeText(category, 30);
  if (!/^MLB\d+$/.test(categoryId)) throw new MarketplaceError(400, 'invalid_category', 'Selecione uma categoria válida do Mercado Livre.');
  return prepareCatalog(db, connection, {categoryId, ean: validEan(rawEan) || ''}, {
    categoryId,
    product: {id:'', name:'', source:'local_product', domainId:'', picture:null, description:'', pictures:[], attributes:[]},
  });
}

// Semente disponível somente depois de reler e validar o anúncio de origem no servidor.
async function prepareCatalog(db: SupabaseClient, connection: SellerConnection, input: PreparationInput, seed?: CopySeed): Promise<CatalogPreparation> {
  const query = normalizarTexto(safeText(input.query, 120));
  if (query && !seed) {
    const identification = await identifyMercadoLivreCatalog(db, connection, { query, productId: input.productId });
    if (identification.status === 'not_found') return { status: 'not_found', ean: '', query, notice: identification.notice };
    // Mesmo um resultado único deve ser escolhido antes de preencher o anúncio.
    if (!safeText(input.productId, 30) || !identification.product) return { status: 'found', ean: '', query, candidates: identification.candidates, notice: 'Selecione o produto que você quer anunciar.' };
    const { raw, ...product } = identification.product;
    const gtins = catalogGtins(raw.attributes);
    const suppliedEan = input.ean != null && String(input.ean).trim() ? validEan(input.ean) : null;
    if (input.ean != null && String(input.ean).trim() && (!suppliedEan || !gtins.includes(suppliedEan))) throw new MarketplaceError(400, 'gtin_mismatch', 'Este código não está na ficha selecionada. Confira o produto e o EAN.');
    const selectedEan = suppliedEan || (gtins.length === 1 ? gtins[0] : '');
    if (!selectedEan) return { status: 'found', ean: '', query, product, gtins, candidates: identification.candidates,
      notice: gtins.length ? 'Selecione o EAN que aparece na embalagem do seu produto.' : 'Esta ficha não informa um EAN válido. Digite ou leia o código da embalagem no campo acima.',
      blockingIssues: [{ code: 'gtin_required', message: 'Confirme o EAN antes de preparar a publicação.' }] };
    const preparation = await prepareMercadoLivreCatalog(db, connection, { ean: selectedEan, productId: product.id, categoryId: input.categoryId });
    if (preparation.product?.id !== product.id) throw new MarketplaceError(409, 'catalog_changed', 'Não foi possível confirmar o código desta ficha. Confira o EAN na embalagem e pesquise novamente.');
    return { ...preparation, query };
  }
  const ean = validEan(input.ean) || '';
  if (!ean && !seed) throw new MarketplaceError(400, 'invalid_ean', 'Informe um EAN/GTIN válido com dígito verificador.');
  const identification = seed ? { status: 'found' as const, candidates: [], product: seed.product, notice: seed.product.source === 'local_product' ? 'Dados do cadastro preparados para a conta selecionada.' : 'Dados do anúncio original. Revise antes de publicar nesta conta.' } : await identifyMercadoLivreCatalog(db, connection, { ean, productId: input.productId, eanSearchQuery: input.eanSearchQuery, exactEanOnly: input.exactEanOnly, includeInactiveForRegistration: input.includeInactiveForRegistration });
  const candidates = identification.candidates;
  let sourceNotice = identification.notice;
  let externalCategories: Array<{ id: string; name: string; domainId: string; attributes: Array<{ id: string; name: string; value: string }> }> = [];
  let fullProduct: CatalogPreparation['product'] = identification.product;
  if (identification.status === 'not_found') {
    const profile = await lookupProfileCatalogByEan(db, connection.empresa_id, ean, input.productId);
    if (profile.status === 'choose') return { status: 'found', ean, candidates: profile.candidates, notice: profile.notice };
    if (profile.status !== 'found' || !profile.product) return { status: 'not_found', ean, notice: profile.notice };
    fullProduct = profile.product;
    sourceNotice = profile.notice;
    const predicted = await mlRequest(db, connection, `/sites/MLB/domain_discovery/search?${new URLSearchParams({ q: profile.product.name, limit: '3', target: 'core' })}`);
    externalCategories = safeArray(predicted).map(objectValue).flatMap((row) => {
      const id = safeText(row.category_id, 30), name = safeText(row.category_name, 120), domainId = safeText(row.domain_id, 100);
      if (!/^MLB\d+$/.test(id) || !name || !domainId.startsWith('MLB-')) return [];
      const attributes = safeArray(row.attributes).map(objectValue).flatMap((attribute) => {
        const attributeId = safeText(attribute.id, 80), value = safeText(attribute.value_name, 300), valueId = safeText(attribute.value_id, 80);
        return attributeId && value ? [{ id: attributeId, name: safeText(attribute.name, 120) || attributeId, value, ...(valueId ? { valueId } : {}) }] : [];
      });
      return [{ id, name, domainId, attributes }];
    });
    if (!externalCategories.length) return { status: 'found', ean, product: fullProduct, blockingIssues: [{ code: 'category_prediction_empty', message: 'Produto localizado no cadastro do perfil, mas o Mercado Livre não sugeriu uma categoria. Revise o nome do produto ou cadastre-o diretamente no Mercado Livre.' }], notice: sourceNotice };
  }
  if (identification.status === 'choose') return { status: 'found', ean, candidates, notice: identification.notice };
  if (!fullProduct) return { status: 'not_found', ean, notice: identification.notice };
  let product = fullProduct;

  const categoryCandidates = new Map<string, { id: string; name: string; domainId: string; attributes: Array<{ id: string; name: string; value: string }> }>();
  if (product.source === 'local_product' && seed && !seed.categoryId) {
    const predicted = await mlRequest(db, connection, `/sites/MLB/domain_discovery/search?${new URLSearchParams({ q: product.name, limit: '3', target: 'core' })}`);
    for (const raw of safeArray(predicted)) {
      const row = objectValue(raw), id = safeText(row.category_id, 30);
      if (/^MLB\d+$/.test(id)) categoryCandidates.set(id, { id, name: safeText(row.category_name, 120) || id, domainId: safeText(row.domain_id, 100), attributes: [] });
    }
  } else if (['marketplace_listing', 'local_product'].includes(product.source || '') && seed) {
    categoryCandidates.set(seed.categoryId, { id: seed.categoryId, name: seed.categoryId, domainId: product.domainId, attributes: [] });
  } else if (product.source === 'profile_catalog') {
    for (const category of externalCategories) categoryCandidates.set(category.id, category);
  } else {
    const domainCategories = await mlRequest(db, connection, `/catalog_domains/${encodeURIComponent(product.domainId)}/categories`);
    if (!Array.isArray(domainCategories)) throw new MarketplaceError(503, 'catalog_unavailable', 'O catálogo não retornou as categorias do produto. Tente novamente.');
    for (const raw of domainCategories) {
      const row = objectValue(raw), id = safeText(row.id, 30);
      if (/^MLB\d+$/.test(id)) categoryCandidates.set(id, { id, name: safeText(row.name, 120) || id, domainId: product.domainId, attributes: [] });
    }
  }
  const requestedCategory = safeText(input.categoryId, 30);
  if (/^MLB\d+$/.test(requestedCategory) && !categoryCandidates.has(requestedCategory)) {
    categoryCandidates.set(requestedCategory, { id: requestedCategory, name: requestedCategory, domainId: product.domainId, attributes: [] });
  }
  const candidatesToDescribe = [...categoryCandidates.values()];
  const categoryDetails = new Map<string, PromiseSettledResult<Record<string, unknown>>>();
  // Duas consultas simultâneas; reutilizar o detalhe selecionado na validação.
  for (let offset = 0; offset < candidatesToDescribe.length; offset += 2) {
    const group = candidatesToDescribe.slice(offset, offset + 2);
    const details = await Promise.allSettled(group.map(({ id }) => mlRequest(db, connection, `/categories/${id}`).then(objectValue)));
    group.forEach(({ id }, index) => categoryDetails.set(id, details[index]));
  }
  const categories = candidatesToDescribe.map(({ id, name }) => {
    const detail = categoryDetails.get(id);
    return categoryDisplay(id, name, detail?.status === 'fulfilled' ? detail.value : null);
  });
  const categoryId = requestedCategory && categoryCandidates.has(requestedCategory) ? requestedCategory : categories.length === 1 ? categories[0].id : '';
  if (!categoryId) return { status: 'found', ean, product, candidates, categories, notice: categories.length ? `${sourceNotice ? `${sourceNotice} ` : ''}Selecione a categoria correta para consultar as condições de venda.` : 'Não foi possível confirmar a categoria do produto. Não publique sem revisar a ficha no Mercado Livre.' };
  const selectedCategory = categoryCandidates.get(categoryId)!;
  if (product.source === 'profile_catalog') product = { ...product, domainId: selectedCategory.domainId };

  const [categoryResult, availableResult, sellerShippingResult, categoryAttributesResult] = await Promise.allSettled([
    (() => { const detail = categoryDetails.get(categoryId); return detail?.status === 'fulfilled' ? Promise.resolve(detail.value) : Promise.reject(detail?.status === 'rejected' ? detail.reason : new Error('Categoria indisponível')); })(),
    mlRequest(db, connection, `/users/${connection.seller_reference}/available_listing_types?category_id=${categoryId}`).then(objectValue),
    mlRequest(db, connection, `/users/${connection.seller_reference}/shipping_preferences`).then(objectValue),
    mlRequest(db, connection, `/categories/${categoryId}/attributes`),
  ]);
  const blockingIssues = [] as Array<{ code: string; message: string }>;
  const warnings: string[] = [];
  const category = categoryResult.status === 'fulfilled' ? categoryResult.value : null;
  const available = availableResult.status === 'fulfilled' ? availableResult.value : null;
  const sellerShipping = sellerShippingResult.status === 'fulfilled' ? sellerShippingResult.value : null;
  const categoryAttributes = categoryAttributesResult.status === 'fulfilled' && Array.isArray(categoryAttributesResult.value) ? categoryAttributesResult.value : [];
  if (!category) blockingIssues.push(preparationIssue(categoryResult.status === 'rejected' ? categoryResult.reason : null, 'category_unavailable', 'O aplicativo não tem permissão para confirmar esta categoria.', 'Não foi possível confirmar a categoria agora. Tente novamente.'));
  if (!available) blockingIssues.push(preparationIssue(availableResult.status === 'rejected' ? availableResult.reason : null, 'listing_types_unavailable', 'O aplicativo não tem permissão para consultar os tipos de anúncio desta conta.', 'Não foi possível consultar os tipos de anúncio agora. Tente novamente.'));
  if (categoryAttributesResult.status === 'rejected') blockingIssues.push(preparationIssue(categoryAttributesResult.reason, 'attributes_unavailable', 'O aplicativo não tem permissão para consultar os campos obrigatórios desta categoria.', 'Não foi possível consultar os campos obrigatórios agora. Tente novamente.'));
  if (!sellerShipping) warnings.push(sellerShippingResult.status === 'rejected' && sellerShippingResult.reason instanceof MarketplaceError && sellerShippingResult.reason.code === 'provider_403'
    ? 'O Mercado Livre não liberou a consulta prévia dos envios desta conta. A opção escolhida será confirmada na validação antes de publicar.'
    : 'Não foi possível consultar os envios da conta agora. A opção escolhida será confirmada na validação antes de publicar.');

  if(new Set(product.pictures).size<RECOMMENDED_PRODUCT_PICTURES)warnings.push('Foram encontradas menos de '+RECOMMENDED_PRODUCT_PICTURES+' fotos deste produto. Complete com imagens reais de outros ângulos para atender às recomendações de qualidade do Mercado Livre.');
  const settings = objectValue(category?.settings);
  if (['profile_catalog', 'marketplace_listing', 'local_product'].includes(product.source || '') && typeof settings.catalog_domain === 'string') product = { ...product, domainId: settings.catalog_domain };
  if (category && !['profile_catalog', 'marketplace_listing', 'local_product'].includes(product.source || '') && safeText(settings.catalog_domain, 100) !== product.domainId) throw new MarketplaceError(409, 'category_mismatch', 'A categoria selecionada não corresponde ao domínio do produto. Confira a ficha no Mercado Livre.');
  if (category && (settings.listing_allowed === false || safeText(settings.status, 30) === 'disabled')) blockingIssues.push({ code: 'category_not_allowed', message: 'O Mercado Livre não permite criar anúncios nesta categoria.' });
  const listingTypes = safeArray(available?.available).map(objectValue).flatMap((row) => {
    const id = safeText(row.id, 40);
    return listingTypeIds.has(id) && (row.remaining_listings == null || Number(row.remaining_listings) > 0) ? [{ id, name: safeText(row.name, 100) || id }] : [];
  });
  const categoryModes = new Set(safeArray(settings.shipping_modes).filter((value): value is string => typeof value === 'string'));
  const accountModes = sellerShipping ? new Set(safeArray(sellerShipping.modes).filter((value): value is string => typeof value === 'string')) : new Set<string>();
  // Algumas categorias de catálogo não expõem shipping_modes e a consulta logística da conta
  // pode ser protegida por permissão funcional. Nesse caso exibimos somente os modos canônicos
  // que este fluxo sabe publicar e deixamos /items/validate confirmar a escolha antes do POST /items.
  const fallbackModes = !sellerShipping && !categoryModes.size ? new Set(Object.keys(shippingNames)) : new Set<string>();
  const shippingModes = Object.entries(shippingNames).filter(([id]) => {
    const accountAllows = accountModes.size ? accountModes.has(id) : fallbackModes.has(id) || categoryModes.has(id);
    const categoryAllows = categoryModes.size ? categoryModes.has(id) : true;
    return accountAllows && categoryAllows;
  }).map(([id, name]) => ({ id, name }));
  const configuredConditions = new Set(safeArray(settings.item_conditions).filter((value): value is string => typeof value === 'string'));
  const itemCondition = categoryAttributes.map(objectValue).find((row) => row.id === 'ITEM_CONDITION');
  const attributeConditions = new Set(safeArray(itemCondition?.values).map((value) => safeText(objectValue(value).id, 30)));
  const conditions = Object.entries(conditionNames).filter(([id]) => (id!=='open_box'&&configuredConditions.has(id)) || attributeConditions.has(conditionValueIds[id])).map(([id, name]) => ({ id, name }));
  const knownAttributeIds = new Set(safeArray(categoryAttributes).map(objectValue)
    .filter(row => objectValue(row.tags).read_only !== true && objectValue(row.tags).inferred !== true)
    .map(row => safeText(row.id, 80)).filter(Boolean));
  const brand = categoryAttributes.map(objectValue).find(row => row.id === 'BRAND');
  const editableBrand = brand?.value_type === 'string' && objectValue(brand.tags).fixed !== true;
  const suggestedBrands = safeArray(brand?.values).map(objectValue);
  const presetAttributes = [...product.attributes, ...selectedCategory.attributes]
    .filter((attribute, index, all) => !['GTIN', 'ITEM_CONDITION'].includes(attribute.id) && knownAttributeIds.has(attribute.id) && all.findIndex((candidate) => candidate.id === attribute.id) === index)
    .map(attribute => {
      if (attribute.id !== 'BRAND' || !editableBrand) return attribute;
      const suggestion = suggestedBrands.find(value => safeText(value.name).toLowerCase() === attribute.value.trim().toLowerCase());
      return { ...attribute, valueId: safeText(suggestion?.id, 80) || undefined };
    });
  const present = new Set(presetAttributes.map((attribute) => attribute.id));
  const requiredAttributes = safeArray(categoryAttributes).map(objectValue).filter((row) => {
    const tags = objectValue(row.tags), id = safeText(row.id, 80);
    return id && knownAttributeIds.has(id) && !present.has(id) && !['GTIN', 'ITEM_CONDITION'].includes(id)
      && (tags.required === true || tags.new_required === true || (product.source === 'profile_catalog' && tags.catalog_required === true)
        || (seed && !ean && ['marketplace_listing', 'local_product'].includes(product.source || '') && id === 'EMPTY_GTIN_REASON' && objectValue(categoryAttributes.map(objectValue).find((attr) => attr.id === 'GTIN')?.tags).conditional_required === true));
  }).map((row) => ({
    id: safeText(row.id, 80), name: safeText(row.name, 120) || safeText(row.id, 80),
    values: row.id === 'BRAND' && editableBrand ? [] : safeArray(row.values).slice(0, 50).map(objectValue).flatMap((value) => {
      const id = safeText(value.id, 80), name = safeText(value.name, 120);
      return id && name ? [{ id, name }] : [];
    }),
  }));
  const gtinTags = objectValue(categoryAttributes.map(objectValue).find((attr) => attr.id === 'GTIN')?.tags);
  const requiredIds=new Set(requiredAttributes.map(a=>a.id));
  const optionalAttributes=safeArray(categoryAttributes).map(objectValue).filter(row=>{
    const id=safeText(row.id,80),tags=objectValue(row.tags);
    return id&&knownAttributeIds.has(id)&&!present.has(id)&&!requiredIds.has(id)&&!['GTIN','ITEM_CONDITION','EMPTY_GTIN_REASON'].includes(id)&&!tags.fixed&&!tags.multivalued&&!tags.parent_pk&&!tags.child_pk&&!tags.product_pk&&!tags.variation_attribute&&!tags.defines_picture&&['string','number','number_unit','list','boolean'].includes(String(row.value_type));
  }).map(row=>({id:safeText(row.id,80),name:safeText(row.name,120)||safeText(row.id,80),maxLength:Math.min(1000,Number(row.value_max_length)||255),units:safeArray(row.allowed_units).map(unit=>safeText(objectValue(unit).id,40)).filter(Boolean),values:safeArray(row.values).map(objectValue).flatMap(value=>typeof value.id==='string'&&typeof value.name==='string'?[{id:value.id,name:value.name}]:[])}));
  if (seed && !ean && ['marketplace_listing', 'local_product'].includes(product.source || '') && (gtinTags.required === true || gtinTags.new_required === true)) blockingIssues.push({ code: 'provider_gtin_required', message: 'O Mercado Livre exige EAN nesta categoria para uma nova publicação. Informe o código real do produto para continuar.' });
  if (available && !listingTypes.length) blockingIssues.push({ code: 'listing_types_empty', message: 'Esta conta não possui um tipo de anúncio disponível para a categoria.' });
  if (!shippingModes.length) blockingIssues.push({ code: 'shipping_modes_empty', message: 'Nenhuma forma de envio compatível foi encontrada para esta conta e categoria.' });
  if (category && !conditions.length) blockingIssues.push({ code: 'conditions_empty', message: 'A categoria não retornou uma condição de produto compatível.' });
  if (product.source === 'profile_catalog' && !product.pictures.length) blockingIssues.push({ code: 'picture_required', message: 'O produto cadastrado no perfil não possui uma imagem HTTPS utilizável. Adicione uma imagem ao cadastro antes de publicar.' });
  const minimumPrice = Number(settings.minimum_price), maximumPrice = Number(settings.maximum_price), descriptionLimit = Number(settings.max_description_length), titleLimit = Number(settings.max_title_length);
  return { status: 'found', ean, ...(seed?.source ? { copySource: seed.source } : {}), ...(seed?.localProductId ? { localProductId: seed.localProductId } : {}), product, candidates, categories, categoryId, listingTypes, shippingModes, conditions, requiredAttributes, optionalAttributes, presetAttributes,
    constraints: { ...(Number.isFinite(minimumPrice) && minimumPrice > 0 ? { minimumPrice } : {}), ...(Number.isFinite(maximumPrice) && maximumPrice > 0 ? { maximumPrice } : {}), ...(Number.isSafeInteger(titleLimit) && titleLimit > 0 ? { maxTitleLength: titleLimit } : {}), maxDescriptionLength: Number.isSafeInteger(descriptionLimit) && descriptionLimit > 0 ? descriptionLimit : 50000 },
    ...(blockingIssues.length ? { blockingIssues } : {}), ...(warnings.length ? { warnings } : {}),
    notice: blockingIssues.length ? 'Revise as pendências abaixo antes de publicar.' : sourceNotice };
}

function copiedWarranty(saleTerms: unknown[]) {
  const terms = saleTerms.map(objectValue);
  const type = safeText(terms.find((term) => term.id === 'WARRANTY_TYPE')?.value_name, 120).toLocaleLowerCase('pt-BR');
  const time = safeText(terms.find((term) => term.id === 'WARRANTY_TIME')?.value_name, 40);
  return {
    warrantyType: /fábrica|fabrica/.test(type) ? 'factory' : /vendedor/.test(type) ? 'seller' : 'none',
    ...(time ? { warrantyTime: time } : {}),
  } as Pick<PublicationForm, 'warrantyType' | 'warrantyTime'>;
}

function copiedAttributes(attributes: unknown[]) {
  const values: Record<string, string> = {};
  for (const raw of attributes.slice(0, 80)) {
    const attribute = objectValue(raw);
    const id = safeText(attribute.id, 80);
    const valueId = safeText(attribute.value_id, 300);
    const value = valueId || safeText(attribute.value_name, 300);
    if (/^[A-Z0-9_]{1,80}$/.test(id) && value) values[id] = value;
  }
  return values;
}

/**
 * Reabre um anúncio atual como rascunho em outra conta da mesma empresa.
 * A cópia nunca publica: o destino recebe uma preparação própria e o cliente
 * ainda precisa revisar, confirmar a ficha e acionar Publicar explicitamente.
 */
export async function prepareMercadoLivreListingCopy(db: SupabaseClient, source: SellerConnection, target: SellerConnection, listingId: unknown, options?: { categoryId?: unknown; allowSameAccount?: boolean }) {
  if (source.empresa_id !== target.empresa_id) throw new MarketplaceError(403, 'cross_company_copy', 'A conta de destino precisa pertencer à mesma empresa.');
  if (!listingIdIsValid(listingId)) throw new MarketplaceError(400, 'invalid_item', 'Identificador de anúncio inválido.');
  if (source.id === target.id && !options?.allowSameAccount) throw new MarketplaceError(400, 'same_account_copy', 'Selecione outra conta para preparar esta publicação.');

  const item = objectValue(await mlRequest(db, source, `/items/${listingId}`));
  if (!listingIdIsValid(item.id) || item.id !== listingId || String(item.seller_id) !== source.seller_reference) {
    throw new MarketplaceError(404, 'listing_not_found', 'O anúncio não pertence à conta de origem selecionada.');
  }
  if (safeArray(item.variations).length) throw new MarketplaceError(409, 'variants_pending', 'Este anúncio tem variações. Nesta etapa, é necessário cadastrar cada variação separadamente; a cópia não foi preparada.');
  const attributes = safeArray(item.attributes).map(objectValue);
  const ean = validEan(attributes.find((attribute) => attribute.id === 'GTIN')?.value_name) || '';

  const description = await mlRequest(db, source, `/items/${listingId}/description`).then(objectValue).catch((error: unknown) => {
    // Ausência confirmada de descrição é diferente de consulta negada ou indisponível.
    if (error instanceof MarketplaceError && error.code === 'provider_404') return {} as Record<string, unknown>;
    throw error;
  });
  const pictures = safeArray(item.pictures).map(objectValue);
  const pictureUrl = pictures.map((picture) => safeHttpsImage(picture.secure_url || picture.url)).find(Boolean) || '';
  const shipping = objectValue(item.shipping);
  const catalogProductId = safeText(item.catalog_product_id, 90);
  const sourceForm: PublicationForm = {
    ean,
    productId: /^MLB\d+$/.test(catalogProductId) ? catalogProductId : '',
    categoryId: safeText(item.category_id, 30),
    price: typeof item.price === 'number' ? item.price : 0,
    stock: typeof item.available_quantity === 'number' ? item.available_quantity : -1,
    listingType: safeText(item.listing_type_id, 40),
    shippingMode: safeText(shipping.mode, 40),
    freeShipping: shipping.free_shipping === true,
    condition: mercadoLivreItemCondition(item),
    ...copiedWarranty(safeArray(item.sale_terms)),
    description: safeText(description.plain_text, 50000),
    ...(pictureUrl ? { pictureUrl } : {}),
    attributes: copiedAttributes(attributes),
    copySource: { connectionId: source.id, listingId },
  };

  let seed: CopySeed | undefined;
  {
    if (!/^MLB\d+$/.test(sourceForm.categoryId)) throw new MarketplaceError(409, 'copy_category_unavailable', 'Não foi possível confirmar a categoria do anúncio original.');
    let product: NonNullable<CatalogPreparation['product']>;
    if (sourceForm.productId) {
      const detail = objectValue(await mlRequest(db, target, `/products/${sourceForm.productId}`));
      const candidate = catalogCandidate(detail);
      if (!candidate || candidate.id !== sourceForm.productId) throw new MarketplaceError(409, 'catalog_changed', 'A ficha original não está disponível no catálogo. Confira o anúncio no Mercado Livre.');
      const officialCatalogPictures = catalogPictures(detail.pictures);
      product = { ...candidate, source: 'mercadolivre_catalog', attributes: catalogAttributes(detail.attributes), pictures: officialCatalogPictures, officialCatalogPictures, description: sourceForm.description || '' };
    } else {
      const urls = pictures.map((picture) => safeHttpsImage(picture.secure_url || picture.url)).filter((url): url is string => !!url);
      product = { id: listingId, name: safeText(item.title, 220), domainId: safeText(item.domain_id, 100), picture: urls[0] || null, source: 'marketplace_listing', pictures: urls, description: sourceForm.description || '', attributes: attributes.flatMap(attribute => {
        const id = safeText(attribute.id, 80), value = safeText(attribute.value_name, 300), valueId = safeText(attribute.value_id, 80);
        return id && value ? [{ id, name: safeText(attribute.name, 120) || id, value, ...(valueId ? { valueId } : {}) }] : [];
      }) };
      if (!product.name || !urls.length) throw new MarketplaceError(409, 'copy_product_unavailable', 'O anúncio original precisa ter título e imagens válidos para preparar a cópia.');
      sourceForm.productId = product.id;
    }
    const urls = pictures.map(picture=>safeHttpsImage(picture.secure_url||picture.url)).filter((url):url is string=>!!url);
    const originalAttributes=attributes.flatMap(attribute=>{
      const id=safeText(attribute.id,80),value=safeText(attribute.value_name,300),valueId=safeText(attribute.value_id,80);
      return id&&value?[{id,name:safeText(attribute.name,120)||id,value,...(valueId?{valueId}:{})}]:[];
    });
    product={...product,name:safeText(item.title,220)||product.name,description:sourceForm.description||'',
      pictures:urls.length?urls:product.pictures,picture:urls[0]||product.picture,
      attributes:[...originalAttributes,...product.attributes.filter(attribute=>!originalAttributes.some(original=>original.id===attribute.id))]};
    seed = { product, categoryId: sourceForm.categoryId, source: sourceForm.copySource! };
  }

  sourceForm.packageDimensions = productPackageDimensions(seed!);
  let result: CatalogPreparation;
  try {
    result = await prepareCatalog(db, target, { ...sourceForm, categoryId: options?.categoryId ?? sourceForm.categoryId }, seed);
  } catch (error) {
    // A categoria que a origem aceitou pode não pertencer ao domínio vigente no destino.
    // Nesse caso, preservamos a ficha e deixamos a pessoa escolher a categoria novamente.
    if (!(error instanceof MarketplaceError) || error.code !== 'category_mismatch') throw error;
    result = await prepareCatalog(db, target, { ean, productId: sourceForm.productId }, seed);
  }
  result = { ...result, copySource: sourceForm.copySource };
  return { result, form: sourceForm, sourceTitle: safeText(item.title, 220) || listingId };
}

async function publicationModel(db: SupabaseClient, connection: SellerConnection): Promise<'legacy' | 'user_products'> {
  // A origem do produto/anúncio não define o contrato da conta de destino.
  // Consulta fresca: a ativação do novo modelo pode ocorrer após a conexão.
  const seller = objectValue(await mlRequest(db, connection, `/users/${encodeURIComponent(connection.seller_reference)}`));
  if (String(seller.id) !== connection.seller_reference || !Array.isArray(seller.tags) || !seller.tags.every(tag => typeof tag === 'string')) {
    throw new MarketplaceError(503, 'publication_model_unconfirmed', 'Não foi possível confirmar o modelo de publicação da conta selecionada. Nenhum anúncio foi enviado. Tente novamente.');
  }
  return seller.tags.includes('user_product_seller') ? 'user_products' : 'legacy';
}

function publicationBody(form: PublicationForm, prepared: CatalogPreparation, model: 'legacy' | 'user_products') {
  const product = prepared.product!;
  const attrs: Array<Record<string, string>> = [...(prepared.ean ? [{ id: 'GTIN', value_name: prepared.ean }] : []), { id: 'ITEM_CONDITION', value_id: conditionValueIds[form.condition], value_name: conditionNames[form.condition] }];
  for (const attribute of prepared.presetAttributes || []) attrs.push(attribute.valueId
    ? { id: attribute.id, value_id: attribute.valueId, value_name: attribute.value }
    : { id: attribute.id, value_name: attribute.value });
  for (const field of [...prepared.requiredAttributes||[],...prepared.optionalAttributes||[]]) {
    const value = form.attributes?.[field.id]?.trim() || '';
    if(!value)continue;
    const option = field.values.find((choice) => choice.id === value);
    attrs.push(option ? { id: field.id, value_id: option.id } : { id: field.id, value_name: value });
  }
  // Converte também o atributo textual quando a modalidade não usa a
  // embalagem ME2. O formulário e a ficha continuam expressos em kg.
  const weightIndex = attrs.findIndex(attribute => attribute.id === packageWeightAttributeId);
  const weight = form.attributes?.[packageWeightAttributeId] || attrs[weightIndex]?.value_name || '';
  const weightForProvider = mercadoLivrePackageWeight(weight);
  if (weightIndex >= 0 && weightForProvider) {
    attrs[weightIndex] = { id: packageWeightAttributeId, value_name: weightForProvider };
  }
  const dimensions = publicationPackageIntegers(publicationPackageDimensions(form, prepared));
  if (form.shippingMode === 'me2' && dimensions) {
    for (const [key, id, unit] of packageDimensionFields) {
      const previous = attrs.findIndex(attribute => attribute.id === id);
      const value = key === 'weightKg' ? dimensions.weightGrams : dimensions[key];
      const attribute = { id, value_name: `${value} ${unit}` };
      if (previous < 0) attrs.push(attribute);
      else attrs[previous] = attribute;
    }
  }
  const catalogListing = publicationFormatFor(form, product.source) === 'catalog';
  const title = catalogListing ? product.name : product.ownTitle || product.name;
  const publicationPictures = catalogListing
    ? product.officialCatalogPictures ?? product.pictures
    : [form.pictureUrl, ...product.pictures, ...form.additionalPictures || []];
  const warranty = form.warrantyType === 'none' ? 'Sem garantia' : form.warrantyType === 'seller' ? 'Garantia do vendedor' : 'Garantia de fábrica';
  return {
    site_id: 'MLB', ...(catalogListing ? { catalog_product_id: product.id, catalog_listing: true } : {}), category_id: form.categoryId,
    ...(model === 'user_products' ? { family_name: title } : { title }),
    price: form.price, currency_id: 'BRL', available_quantity: form.stock, buying_mode: 'buy_it_now',
    listing_type_id: form.listingType, ...(form.condition === 'new' || form.condition === 'used' ? { condition: form.condition } : {}),
    shipping: { mode: form.shippingMode, local_pick_up: false, free_shipping: form.freeShipping === true },
    sale_terms: [{ id: 'WARRANTY_TYPE', value_name: warranty }, ...(form.warrantyType !== 'none' ? [{ id: 'WARRANTY_TIME', value_name: warrantyDuration(form.warrantyTime)!.text }] : [])],
    attributes: attrs, pictures: [...new Set(publicationPictures.filter((url): url is string => !!safeHttpsImage(url)))].slice(0, 12).map(source => ({ source })),
  };
}

function parsePublicationForm(raw: unknown): PublicationForm {
  const value = objectValue(raw), suppliedAttributes = objectValue(value.attributes);
  const attributes: Record<string, string> = {};
  for (const [id, choice] of Object.entries(suppliedAttributes).slice(0, 50)) {
    if (/^[A-Z0-9_]{1,80}$/.test(id) && typeof choice === 'string') attributes[id] = choice.trim().slice(0, 301);
  }
  return {
    ean: safeText(value.ean, 14), productId: safeText(value.productId, 90), categoryId: safeText(value.categoryId, 30),
    price: typeof value.price === 'number' ? value.price : NaN,
    stock: typeof value.stock === 'number' ? value.stock : NaN,
    listingType: safeText(value.listingType, 40), shippingMode: safeText(value.shippingMode, 40), condition: safeText(value.condition, 20),
    warrantyType: safeText(value.warrantyType, 20), warrantyTime: safeText(value.warrantyTime, 41),
    freeShipping: value.freeShipping === true,
    shippingQuoteToken: safeText(value.shippingQuoteToken, 2048),
    acknowledgeUnavailableShippingCost: value.acknowledgeUnavailableShippingCost === true,
    packageDimensions: Object.fromEntries(['height', 'width', 'length', 'weightKg'].flatMap(key => {
      const dimension = objectValue(value.packageDimensions)[key];
      return dimension == null ? [] : [[key, typeof dimension === 'number' ? dimension : NaN]];
    })),
    description: typeof value.description === 'string' ? value.description.slice(0, 50001) : '',
    publicationFormat: value.publicationFormat === 'catalog' || value.publicationFormat === 'own' ? value.publicationFormat : undefined,
    pictureUrl: safeText(value.pictureUrl, 2048), useAccountCover: value.useAccountCover === true, additionalPictures:Array.isArray(value.additionalPictures)?value.additionalPictures.slice(0,12).map(safeHttpsImage).filter((url):url is string=>!!url):[],attributes,
    ...(value.localProductId != null ? { localProductId: safeText(value.localProductId, 36) } : {}),
    ...(value.copySource != null ? { copySource: { connectionId: safeText(objectValue(value.copySource).connectionId, 36), listingId: safeText(objectValue(value.copySource).listingId, 30) } } : {}),
  };
}

/** Revalida a origem no servidor; um identificador vindo do navegador não dispensa autorização. */
export async function prepareMercadoLivrePublication(db: SupabaseClient, connection: SellerConnection, raw: unknown) {
  const form = objectValue(raw);
  if (form.localProductId != null && form.copySource == null) return (await prepareLocalProductPublication(db, connection, form.localProductId, form)).result;
  if (form.copySource != null) {
    const sourceRef = objectValue(form.copySource);
    if (!uuidIsValid(sourceRef.connectionId) || !listingIdIsValid(sourceRef.listingId)) throw new MarketplaceError(400, 'invalid_copy_source', 'A origem da cópia é inválida. Prepare o anúncio novamente.');
    const source = await loadConnection(db, connection.empresa_id, sourceRef.connectionId);
    let referencePriceCents:number|null|undefined;
    let unitCostCents:number|null|undefined;
    if(form.localProductId!=null){
      const local = await getLocalProduct(db, connection.empresa_id, form.localProductId);
      referencePriceCents = local.price_cents;
      unitCostCents = local.unit_cost_cents;
      const link=await db.from('marketplace_product_links').select('id').eq('empresa_id',connection.empresa_id).eq('product_id',form.localProductId).eq('connection_id',source.id).eq('provider_listing_id',sourceRef.listingId).maybeSingle();
      if(link.error||!link.data)throw new MarketplaceError(409,'invalid_copy_source','O anúncio de origem não está vinculado a este produto. Prepare novamente.');
    }
    return {...(await prepareMercadoLivreListingCopy(db, source, connection, sourceRef.listingId, { categoryId: form.categoryId,allowSameAccount:form.localProductId!=null })).result,...(form.localProductId!=null?{localProductId:String(form.localProductId),referencePriceCents,unitCostCents}:{})};
  }
  const result = await prepareMercadoLivreCatalog(db, connection, { ...form, includeInactiveForRegistration: false });
  if (!result.ean || !result.product || productPackageDimensions(result)) return result;
  const variants = [...new Set([result.ean, result.ean.padStart(14, '0'), result.ean.replace(/^0+/, '')])];
  const { data, error } = await db.from('marketplace_products').select('attributes')
    .eq('empresa_id', connection.empresa_id).is('archived_at', null).in('ean', variants).limit(2);
  if (error || data?.length !== 1 || !Array.isArray(data[0].attributes)) return result;
  const savedPackageDimensions = productPackageDimensions({ product: { ...result.product, attributes: data[0].attributes } });
  return { ...result, savedPackageDimensions };
}

/** Cadastro relido no servidor e condições confirmadas na conta de destino. Não publica. */
export async function prepareLocalProductPublication(db: SupabaseClient, connection: SellerConnection, productId: unknown, draft: Record<string, unknown> = {}) {
  const local = await getLocalProduct(db, connection.empresa_id, productId);
  const categoryId = /^MLB\d+$/.test(safeText(draft.categoryId, 30)) ? safeText(draft.categoryId, 30) : local.category_id;
  const ean = local.ean || validEan(draft.ean) || '';
  const pictureUrl = safeHttpsImage(draft.pictureUrl) || local.pictures[0] || '';
  const pictures = [...new Set([pictureUrl, ...local.pictures].filter(Boolean))];
  let catalogProductId = local.catalog_product_id;
  let researchedDetail: Record<string, unknown> | undefined;
  if (!catalogProductId && local.ean) {
    // A pesquisa de preços registra a procedência sem reescrever o cadastro.
    // Recuperar somente uma origem inequívoca da mesma empresa e reconfirmá-la.
    const origins = await db.from('marketplace_price_product_sources').select('source_key').eq('empresa_id', connection.empresa_id).eq('product_id', local.id).limit(20);
    if (origins.error) throw new MarketplaceError(503, 'catalog_origin_unavailable', 'Não foi possível conferir a origem do catálogo. Tente preparar o anúncio novamente.');
    const rows = Array.isArray(origins.data) ? origins.data : [];
    const ids = [...new Set(rows.flatMap(row => /^mercado_livre:MLB\d+$/.test(row.source_key) ? [row.source_key.slice('mercado_livre:'.length)] : []))];
    if (rows.length < 20 && ids.length === 1) {
      const detail = objectValue(await mlRequest(db, connection, `/products/${ids[0]}`));
      const candidate = catalogCandidate(detail), attributes = catalogAttributes(detail.attributes);
      const normalize = (value: string) => normalizarTexto(value).replace(/[^a-z0-9]/g, '');
      const variantIds = new Set(['BRAND', 'MODEL', 'MPN', 'VOLTAGE', 'COLOR', 'SIZE', 'CAPACITY', 'STORAGE_CAPACITY']);
      const variantMatches = local.attributes.filter(attribute => variantIds.has(attribute.id)).every(attribute => {
        const official = attributes.find(item => item.id === attribute.id);
        return !official || normalize(official.value) === normalize(attribute.value);
      });
      const gtins = catalogGtins(detail.attributes);
      let sameEan = gtins.some(code => code.replace(/^0+/, '') === local.ean!.replace(/^0+/, ''));
      if (!gtins.length && candidate && variantMatches) {
        // Algumas fichas oficiais omitem GTIN, conforme diagnóstico em produção.
        // Reconfirmar a procedência pela busca exata atual; nunca por título.
        const search = objectValue(await confirmPublicationCatalogByEan(db, connection, local.ean));
        const matches = safeArray(search.results);
        const only = matches.length === 1 ? catalogCandidate(matches[0]) : null;
        const total = objectValue(search.paging).total;
        const reportedEan = search.product_identifier == null ? local.ean : validEan(search.product_identifier);
        const hasIdentity = ['BRAND', 'MODEL'].every(id => {
          const saved = local.attributes.find(attribute => attribute.id === id);
          const official = attributes.find(attribute => attribute.id === id);
          return saved && official && normalize(saved.value) && normalize(saved.value) === normalize(official.value);
        });
        const confirmedVariants = local.attributes.filter(attribute => variantIds.has(attribute.id)).every(saved => {
          const official = attributes.find(attribute => attribute.id === saved.id);
          return official && normalize(official.value) === normalize(saved.value);
        });
        sameEan = !!only && only.id === candidate.id && only.domainId === candidate.domainId && (total === undefined || total === 1) && !!reportedEan && reportedEan.replace(/^0+/, '') === local.ean.replace(/^0+/, '') && hasIdentity && confirmedVariants;
      }
      if (candidate && candidate.id === ids[0] && sameEan && variantMatches) { catalogProductId = candidate.id; researchedDetail = detail; }
    }
  }
  let product: NonNullable<CatalogPreparation['product']>;
  if (catalogProductId) {
    const detail = researchedDetail || objectValue(await mlRequest(db, connection, `/products/${catalogProductId}`));
    const candidate = catalogCandidate(detail);
    if (!candidate || candidate.id !== catalogProductId) throw new MarketplaceError(409, 'catalog_changed', 'A ficha não está mais disponível no Mercado Livre.');
    const gtins = catalogGtins(detail.attributes);
    if (local.ean && gtins.length && !gtins.includes(local.ean)) throw new MarketplaceError(409, 'gtin_mismatch', 'O EAN do cadastro não corresponde à ficha do Mercado Livre. Confira o produto.');
    const officialCatalogPictures = catalogPictures(detail.pictures);
    product = { ...candidate, source: 'mercadolivre_catalog', attributes: catalogAttributes(detail.attributes),
      pictures: pictures.length ? pictures : officialCatalogPictures, officialCatalogPictures,
      picture: pictureUrl || candidate.picture, ownTitle: local.name, description: local.description };
  } else product = { id: local.id, name: local.name, domainId: '', picture: pictureUrl || null, source: 'local_product', pictures, description: local.description, attributes: local.attributes };
  let result: CatalogPreparation;
  try {
    result = await prepareCatalog(db, connection, { ean, categoryId }, { product, categoryId, localProductId: local.id });
  } catch (error) {
    // A falha da consulta externa não deve impedir abrir o rascunho local.
    // Publicar continua bloqueado e revalida tudo no servidor.
    if (!(error instanceof MarketplaceError) || !/^(provider_|catalog_unavailable)/.test(error.code)) throw error;
    result = { status: 'found', ean, product, localProductId: local.id, categories: categoryId ? [categoryDisplay(categoryId, '', null)] : [],
      blockingIssues: [{ code: error.code, message: error.message }], notice: 'Dados locais carregados. Tente validar novamente as opções da conta antes de publicar.' };
  }
  result = { ...result, localProductId: local.id,localProductRevision:local.revision,registeredEan:local.ean || '',referencePriceCents:local.price_cents, unitCostCents:local.unit_cost_cents, savedPackageDimensions: productPackageDimensions({ product: { ...product, attributes: local.attributes } }) };
  const defaultOnlinePriceCents=suggestedPriceCents(local.price_cents,(await readPriceSettings(db,connection.empresa_id)).percentages)?.ideal || 0;
  const savedAttributes = local.publication_form.attributes || {};
  const otherProductDraft = local.attributes.some(attribute => {
    if (attribute.id !== 'BRAND' && attribute.id !== 'MODEL') return false;
    const savedValue = savedAttributes[attribute.id];
    return !!savedValue && savedValue !== attribute.valueId
      && normalizarTexto(savedValue) !== normalizarTexto(attribute.value);
  });
  const catalogValues = copiedAttributes(local.attributes.map(attribute => ({
    id: attribute.id, value_id: attribute.valueId, value_name: attribute.value,
  })));
  const form: PublicationForm = { ean, productId: product.id, categoryId: result.categoryId || categoryId, price: defaultOnlinePriceCents / 100,
    stock: local.stock_quantity ?? -1, listingType: '', shippingMode: '', condition: '', warrantyType: '', ...local.publication_form,
    localProductId: local.id, copySource: undefined, description: local.description, pictureUrl, attributes: { ...catalogValues, ...(otherProductDraft ? {} : savedAttributes) } };
  result.onlineStock=local.stock_quantity;
  if(result.conditions?.some(c=>c.id==='open_box')){
    try{const w=await saldaoPublicationStock(db,connection.empresa_id,local.id);result.saldaoStock={warehouseId:w.id,quantity:w.quantity!,revision:w.revision,name:w.name};}catch{result.saldaoStock=null;}
  }
  form.packageDimensions = result.savedPackageDimensions ?? form.packageDimensions ?? productPackageDimensions(result);
  form.stock = local.stock_quantity ?? 0; form.ean = ean; form.productId = product.id; form.categoryId = result.categoryId || categoryId; form.price = defaultOnlinePriceCents / 100;
  if(form.condition==='open_box')form.stock=result.saldaoStock?.quantity??0;
  return { result, form, sourceTitle: local.name };
}

/** Completa a importação com a ficha atual, sem confirmar saldo ou editar o provedor. */
export async function refreshLocalProductListing(db: SupabaseClient, empresaId: string, actor: string, productId: unknown, connectionId: unknown, listingId: unknown, requestKey: unknown) {
  const local = await getLocalProduct(db, empresaId, productId);
  if (!process.env.MARKETPLACE_SECRETS_KEY) throw new MarketplaceError(503, 'local_integration_not_configured', 'A consulta ao Mercado Livre não está configurada neste ambiente. As contas continuam conectadas; não é necessário reconectá-las.');
  if (!uuidIsValid(connectionId) || !listingIdIsValid(listingId)) throw new MarketplaceError(400, 'invalid_item', 'Selecione um anúncio vinculado a este cadastro.');
  const link = await db.from('marketplace_product_links').select('id').eq('empresa_id', empresaId).eq('product_id', local.id).eq('connection_id', connectionId).eq('provider_listing_id', listingId).maybeSingle();
  if (link.error || !link.data) throw new MarketplaceError(404, 'listing_missing', 'O anúncio não está vinculado a este produto da empresa.');
  const source = await loadConnection(db, empresaId, connectionId);
  const item = objectValue(await mlRequest(db, source, `/items/${listingId}`));
  if (item.id !== listingId || String(item.seller_id) !== source.seller_reference) throw new MarketplaceError(404, 'listing_not_found', 'O anúncio não pertence à conta selecionada.');
  if (safeArray(item.variations).length) throw new MarketplaceError(409, 'variants_pending', 'Este anúncio possui variações e precisa de cadastro por variação.');
  const description = await mlRequest(db, source, `/items/${listingId}/description`).then(objectValue).catch((error: unknown) => {
    if (error instanceof MarketplaceError && error.code === 'provider_404') return {} as Record<string, unknown>;
    throw error;
  });
  const attributes = safeArray(item.attributes).map(objectValue);
  const pictures = safeArray(item.pictures).map(objectValue).flatMap(picture => { const url = safeHttpsImage(picture.secure_url || picture.url); return url ? [url] : []; });
  const form: PublicationForm = { ean: validEan(attributes.find(attribute => attribute.id === 'GTIN')?.value_name) || '', productId: safeText(item.catalog_product_id, 30), categoryId: safeText(item.category_id, 30), price: typeof item.price === 'number' ? item.price : 0, stock: typeof item.available_quantity === 'number' ? item.available_quantity : -1,
    listingType: safeText(item.listing_type_id, 40), shippingMode: safeText(objectValue(item.shipping).mode, 40), condition: mercadoLivreItemCondition(item), ...copiedWarranty(safeArray(item.sale_terms)), description: safeText(description.plain_text, 50000), pictureUrl: pictures[0] || '', attributes: copiedAttributes(attributes) };
  const product = { name: safeText(item.title, 220), pictures, attributes: attributes.flatMap(attribute => {
    const id = safeText(attribute.id, 80), value = safeText(attribute.value_name, 300), valueId = safeText(attribute.value_id, 80);
    return id && value ? [{ id, name: safeText(attribute.name, 120) || id, value, ...(valueId ? { valueId } : {}) }] : [];
  }) };
  return productCommand(db, empresaId, actor, 'enrich', { ...productFromPreparation(form, product), product_id: local.id, revision: local.revision, catalog_product_id: /^MLB\d+$/.test(form.productId) ? form.productId : '' }, requestKey);
}

/** Simulação de regras/custo: não chama POST /items e não altera o cadastro. */
export async function quoteMercadoLivrePublicationShipping(db: SupabaseClient, connection: SellerConnection, raw: unknown) {
  const form = parsePublicationForm(raw);
  if (!Number.isFinite(form.price) || form.price <= 0 || !/^MLB\d+$/.test(form.categoryId) || !listingTypeIds.has(form.listingType) || !shippingNames[form.shippingMode] || !conditionNames[form.condition]) throw new MarketplaceError(400, 'shipping_fields', 'Preencha preço, categoria, tipo de anúncio, envio e condição para consultar o frete.');
  const prepared = await prepareMercadoLivrePublication(db, connection, form);
  if (prepared.status !== 'found' || !prepared.product || prepared.blockingIssues?.length) throw new MarketplaceError(409, 'shipping_preparation', 'Prepare o produto e resolva as pendências da categoria antes de consultar o frete.');
  if (form.publicationFormat === 'catalog' && prepared.product.source !== 'mercadolivre_catalog') {
    throw new MarketplaceError(409, 'catalog_changed', 'A ficha de catálogo precisa ser confirmada antes de estimar o frete.', {publicationFormat:'Selecione Anúncio próprio ou revalide a ficha oficial.'});
  }
  // A garantia pode estar incompleta; não interfere na simulação logística.
  const body = publicationBody({ ...form, warrantyType: 'none' }, prepared, 'legacy');
  return estimatePublicationShipping(db, connection, form, prepared, body);
}

export async function validateMercadoLivrePublication(db: SupabaseClient, connection: SellerConnection, raw: unknown, evidence?: { singleAttempt: boolean; packageSent: (attributes: Array<{ id: string; value_name?: string }>) => void }) {
  const form = parsePublicationForm(raw);
  const prepared = await prepareMercadoLivrePublication(db, connection, form);
  if (prepared.status !== 'found' || !prepared.product || !prepared.categoryId) throw new MarketplaceError(409, 'catalog_changed', 'O produto ou a categoria não estão mais disponíveis. Consulte o EAN novamente.');
  if (prepared.blockingIssues?.length) throw new MarketplaceError(409, 'preparation_blocked', 'O Mercado Livre não confirmou todos os dados necessários. Pesquise novamente e revise as pendências exibidas.');
  if(form.localProductId&&form.additionalPictures?.some(url=>!prepared.product!.pictures.includes(url)))throw new MarketplaceError(409,'save_product_content','Salve a ficha no cadastro antes de publicar as novas fotos nas contas.');
  const errors = publicationErrors(form, prepared);
  if (Object.keys(errors).length) throw new MarketplaceError(400, 'invalid_fields', 'Revise os campos indicados.', errors);
  if(form.condition==='open_box'){
    if(!form.localProductId)throw new MarketplaceError(409,'saldao_product_required','Cadastre o produto e confirme o estoque Saldão antes de publicar Caixa aberta.',{stock:'Estoque indisponível para esse tipo de anúncio.'});
    const w=await saldaoPublicationStock(db,connection.empresa_id,form.localProductId);
    if(form.stock!==w.quantity)throw new MarketplaceError(409,'saldao_stock_changed','O saldo do Saldão mudou. Prepare o anúncio novamente.',{stock:'Use o saldo disponível atual do Saldão.'});
  }
  const model = await publicationModel(db, connection);
  let body = publicationBody(form, prepared, model);
  // A validação do provedor é sem publicação e identifica requisitos condicionais da categoria.
  const validate = async () => {
    const packageIds = new Set<string>(packageDimensionFields.map(([, id]) => id));
    evidence?.packageSent(body.attributes.filter(attribute => packageIds.has(attribute.id))
      .map(({ id, value_name }) => ({ id, value_name })));
    return objectValue(await mlRequest(db, connection, '/items/validate', 'POST', body, undefined, undefined, evidence?.singleAttempt));
  };
  const validation = await validate().catch(async error => {
    if (evidence?.singleAttempt) throw error;
    const hasDimensions = form.shippingMode === 'me2' && publicationPackageIntegers(publicationPackageDimensions(form, prepared));
    if (!hasDimensions || !(error instanceof MarketplaceError) || error.code !== 'invalid_fields'
      || !error.fields?.packageDimensions || !error.details?.includes('(código: item.attribute.invalid.seller.package.dimensions)')) throw error;

    // Uma recusa por tamanho relativo ao produto não se resolve trocando a unidade.
    if (/too (?:small|big|large) for the product dimensions/i.test(error.details)) throw error;

    // Em outras recusas desse código, preserve as medidas ao testar o formato alternativo.
    const packageIds = new Set<string>(packageDimensionFields.map(([, id]) => id));
    body = {
      ...body,
      attributes: body.attributes.map(attribute => packageIds.has(attribute.id) && 'value_name' in attribute
        ? { ...attribute, value_name: attribute.value_name?.replace(/ (?:cm|g)$/, '') }
        : attribute),
    };
    try {
      return await validate();
    } catch (retryError) {
      const fallback = retryError instanceof MarketplaceError ? retryError.details || retryError.message : '';
      const details = [error.details, fallback && `Teste sem unidades (também recusado):\n${fallback}`].filter(Boolean).join('\n\n');
      throw new MarketplaceError(error.status, error.code, error.message, error.fields, details);
    }
  });
  if (!form.freeShipping && Array.isArray(validation.warningCodes) && validation.warningCodes.some(code => String(code).includes('mandatory_free_shipping'))) throw new MarketplaceError(400, 'shipping_changed', 'O Mercado Livre passou a exigir frete grátis. Atualize a estimativa antes de publicar.', { freeShipping: 'Atualize o frete para conferir o custo obrigatório.' });
  return {form,prepared:{...prepared,product:prepared.product},body};
}

export function sameMercadoLivreOffer(form: PublicationForm, item: Record<string, unknown>) {
  const shipping = objectValue(item.shipping);
  const warranty = copiedWarranty(safeArray(item.sale_terms));
  const duration = (type: string, time: unknown) => type === 'none' ? '' : warrantyDuration(time)?.text;
  return typeof item.price === 'number' && Math.round(item.price * 100) === Math.round(form.price * 100)
    && mercadoLivreItemCondition(item) === form.condition
    && item.listing_type_id === form.listingType
    && shipping.mode === form.shippingMode
    && shipping.local_pick_up !== true
    && (shipping.free_shipping === true) === (form.freeShipping === true)
    && warranty.warrantyType === form.warrantyType
    && duration(warranty.warrantyType, warranty.warrantyTime) === duration(form.warrantyType, form.warrantyTime);
}

async function checkExistingMercadoLivreOffers(db: SupabaseClient, connection: SellerConnection, productId: string, form: PublicationForm) {
  const scope = { local_product_id: productId };
  const previous = await db.from('marketplace_publications').select('response_summary,provider_listing_id')
    .eq('empresa_id', connection.empresa_id).eq('connection_id', connection.id).eq('provider', 'mercado_livre')
    .eq('status', 'failed').contains('response_summary', scope);
  if (previous.error) throw new MarketplaceError(503, 'publication_audit', 'Não foi possível conferir tentativas anteriores.');
  if (previous.data?.some(row => !row.provider_listing_id && !['provider_400', 'provider_403', 'invalid_fields'].includes(String(objectValue(row.response_summary).error_code)))) {
    throw new MarketplaceError(409, 'publication_uncertain', 'Há um envio anterior sem confirmação. Confira os anúncios desta conta antes de publicar novamente.');
  }
  const { data, error } = await db.from('marketplace_product_links').select('provider_listing_id,status')
    .eq('empresa_id', connection.empresa_id).eq('connection_id', connection.id).eq('product_id', productId).eq('provider', 'mercado_livre')
    .limit(101);
  if (error || !data || data.length > 100) throw new MarketplaceError(503, 'publication_links', 'Não foi possível conferir todos os anúncios existentes deste produto.');
  const ids = new Set([...data.filter(row => !['closed', 'deleted'].includes(row.status)).map(row => row.provider_listing_id),
    ...(previous.data || []).flatMap(row => row.provider_listing_id ? [row.provider_listing_id] : [])]);
  let openOffer = false;
  for (const id of ids) {
    if (!listingIdIsValid(id)) throw new MarketplaceError(503, 'publication_links', 'Há um vínculo com código inválido. Confira os anúncios da conta.');
    const item = await mlRequest(db, connection, `/items/${id}`).then(objectValue).catch(() => {
      throw new MarketplaceError(503, 'publication_links', `Não foi possível conferir o anúncio ${id} no Mercado Livre. Tente novamente antes de publicar.`);
    });
    if (item.id !== id || String(item.seller_id) !== connection.seller_reference) throw new MarketplaceError(503, 'publication_links', 'O Mercado Livre não confirmou um dos anúncios existentes.');
    if (item.status === 'closed' || safeArray(item.sub_status).includes('deleted')) continue;
    if (typeof item.price !== 'number' || !mercadoLivreItemCondition(item) || !item.listing_type_id || !objectValue(item.shipping).mode) {
      throw new MarketplaceError(503, 'publication_links', `O Mercado Livre retornou as condições do anúncio ${id} incompletas. Confira o anúncio antes de tentar novamente.`);
    }
    openOffer = true;
    if (sameMercadoLivreOffer(form, item)) {
      const conflict = new MarketplaceError(409, 'identical_offer', `Já existe uma oferta idêntica nesta conta (${id}). Abra o anúncio existente ou altere as condições para publicar.`);
      conflict.existingListingUrl = `https://produto.mercadolivre.com.br/MLB-${id.slice(3)}-_JM`;
      throw conflict;
    }
  }
  if (openOffer) {
    const sync = await db.from('marketplace_inventory_settings').select('enabled').eq('empresa_id', connection.empresa_id).maybeSingle();
    if (sync.error || !sync.data?.enabled) throw new MarketplaceError(409, 'inventory_disabled', 'Ative a sincronização de estoque antes de publicar outra oferta com saldo compartilhado.');
  }
}

export async function revalidateMercadoLivreOffer(db: SupabaseClient, connection: SellerConnection, raw: unknown) {
  const form = parsePublicationForm(raw);
  const product = await getLocalProduct(db, connection.empresa_id, form.localProductId);
  await checkExistingMercadoLivreOffers(db, connection, product.id, form);
  return { status: 'offer_checked' as const };
}

export async function publishMercadoLivreCatalog(db: SupabaseClient, connection: SellerConnection, actor: string, requestKey: unknown, raw: unknown) {
  if (!uuidIsValid(requestKey)) throw new MarketplaceError(400, 'invalid_request', 'Tentativa de publicação inválida. Recarregue o formulário.');
  const {form,prepared,body} = await validateMercadoLivrePublication(db,connection,raw);
  reviewPublicationShipping(connection, form, prepared);
  let localProductId = form.localProductId;
  if (!localProductId && form.copySource) localProductId = (await importLocalListing(db, connection.empresa_id, actor, form.copySource.connectionId, form.copySource.listingId)).product_id;
  if (!localProductId) {
    const registered = await productCommand(db, connection.empresa_id, actor, 'draft', { ...productFromPreparation(form, prepared.product), catalog_product_id: ['profile_catalog', 'marketplace_listing', 'local_product'].includes(prepared.product.source || '') ? '' : prepared.product.id, stock_quantity: form.stock, physical_confirmation: true }, requestKey);
    localProductId = registered.product_id;
  }
  const local = await getLocalProduct(db, connection.empresa_id, localProductId);
  const saldao=form.condition==='open_box'?await saldaoPublicationStock(db,connection.empresa_id,local.id):null;
  if(saldao){
    if(form.stock!==saldao.quantity)throw new MarketplaceError(409,'saldao_stock_changed','O saldo do Saldão mudou. Prepare o anúncio novamente.');
    // A coluna é a guarda de capacidade da migração: sem ela, nada é publicado.
    const sync=await db.from('marketplace_inventory_settings').select('enabled').eq('empresa_id',connection.empresa_id).maybeSingle();
    if(sync.error||!sync.data?.enabled)throw new MarketplaceError(409,'inventory_disabled','Ative a sincronização de estoque antes de publicar o Saldão.');
    const capability=await db.from('marketplace_product_links').select('stock_warehouse_id').eq('empresa_id',connection.empresa_id).limit(1);
    if(capability.error)throw new MarketplaceError(503,'saldao_inventory_setup','O vínculo do Saldão aguarda atualização do banco. Nenhum anúncio foi enviado.');
  }else{
  if (local.stock_quantity == null || local.listing_stock_review_at) throw new MarketplaceError(409, 'physical_stock_pending', 'Confirme o estoque físico Online no cadastro do produto antes de publicar.');
  if (form.stock > local.stock_quantity) throw new MarketplaceError(409, 'physical_stock_exceeded', 'A quantidade do anúncio supera o estoque físico confirmado. Confira o cadastro.');
  if (form.stock !== local.stock_quantity) throw new MarketplaceError(409, 'physical_stock_changed', 'Use o saldo local atual no anúncio. Para alterar a quantidade, ajuste Produtos e estoque e prepare novamente.');
  }
  const dimensions = publicationPackageDimensions(form, prepared);
  if (form.shippingMode === 'me2' && publicationPackageIntegers(dimensions)) {
    const labels = { height: 'Altura da embalagem', width: 'Largura da embalagem', length: 'Comprimento da embalagem', weightKg: 'Peso da embalagem' };
    const changes = packageDimensionFields.flatMap(([key, id]) => {
      const mass = key === 'weightKg';
      const value = dimensions?.[key];
      if (value == null) return [];
      const stored = local.attributes.find(attribute => attribute.id === id);
      if (packageMeasureInBaseUnit(stored?.value || '', mass) === value) return [];
      return [{ id, name: labels[key], value: `${value} ${mass ? 'kg' : 'cm'}` }];
    });
    if (changes.length) {
      const attributes = local.attributes.filter(attribute => !changes.some(change => change.id === attribute.id));
      const saved = await db.rpc('marketplace_product_content_save', {
        p_empresa_id: connection.empresa_id, p_actor_id: actor, p_product_id: local.id,
        p_revision: local.revision, p_request_key: crypto.randomUUID(),
        p_data: { description: local.description, pictures: local.pictures, category_id: local.category_id, attributes: [...attributes, ...changes] },
      });
      if (saved.error) {
        const message = 'A embalagem não pôde ser salva no cadastro. Reabra a preparação e confira as medidas.';
        throw new MarketplaceError(saved.error.code === 'P0001' ? 409 : 503, 'save_product_content', message, { packageDimensions: message });
      }
    }
  }
  const { data: draft, error: insertError } = await db.from('marketplace_publications').insert({
    empresa_id: connection.empresa_id, connection_id: connection.id, provider: 'mercado_livre', ean: prepared.ean,
    price_cents: Math.round(form.price * 100), status: 'publishing', idempotency_key: requestKey, created_by: actor,
    response_summary: { product_id: prepared.product.id, category_id: form.categoryId, local_product_id: localProductId },
  }).select('id').single();
  if (insertError || !draft) throw new MarketplaceError(insertError?.code === '23505' ? 409 : 503, insertError?.code === '23505' ? 'duplicate_publish' : 'publication_audit_unavailable',
    insertError?.code === '23505' ? 'Esta publicação já foi solicitada. Confira “Anunciados” antes de tentar novamente.' : 'Não foi possível registrar a publicação. Nada foi enviado ao Mercado Livre.');

  try {
    await checkExistingMercadoLivreOffers(db, connection, localProductId, form);
  } catch (error) {
    // This attempt stopped before sending anything to Mercado Livre.
    const cancelled = await db.from('marketplace_publications').update({ status: 'cancelled' })
      .eq('id', draft.id).eq('empresa_id', connection.empresa_id);
    if (cancelled.error) throw new MarketplaceError(503, 'publication_audit', 'Não foi possível encerrar a conferência da oferta. Nenhum anúncio foi enviado.');
    throw error;
  }

  let itemId = '';
  try {
    const created = objectValue(await mlRequest(db, connection, '/items', 'POST', body));
    if (!listingIdIsValid(created.id) || String(created.seller_id) !== connection.seller_reference) throw new MarketplaceError(409, 'publication_uncertain', 'O Mercado Livre não confirmou a identificação do novo anúncio. Confira a conta antes de tentar novamente.');
    itemId = created.id;
    await db.from('marketplace_publications').update({ provider_listing_id: itemId }).eq('id', draft.id).eq('empresa_id', connection.empresa_id);
    await productCommand(db, connection.empresa_id, actor, 'link', { product_id: localProductId, connection_id: connection.id, provider: 'mercado_livre', provider_listing_id: itemId, title: prepared.product.name, reported_stock: form.stock, status: safeText(created.status, 40), source_snapshot: {...productFromPreparation(form, prepared.product).publication_form,...(saldao?{stockWarehouseId:saldao.id}:{})} }, crypto.randomUUID());
    // O conteúdo de catálogo é definido pelo ML; tentar regravá-lo após criar
    // o item pode recusar a descrição e transformar sucesso em conclusão parcial.
    if (body.catalog_listing !== true && form.description?.trim()) await mlRequest(db, connection, `/items/${itemId}/description`, 'POST', { plain_text: form.description.trim() });
    const listing = await recordPublishedListing(db, connection, itemId);
    const { error: completedError } = await db.from('marketplace_publications').update({ status: 'published', provider_listing_id: itemId, published_by: actor, published_at: new Date().toISOString(), response_summary: { product_id: prepared.product.id, category_id: form.categoryId, item_id: itemId, local_product_id: localProductId } })
      .eq('id', draft.id).eq('empresa_id', connection.empresa_id);
    if (completedError) throw new Error('Publication persistence failed');
    return { status: 'published' as const, listing, localProductId };
  } catch (failure) {
    await db.from('marketplace_publications').update({ status: 'failed', ...(itemId ? { provider_listing_id: itemId } : {}), response_summary: { product_id: prepared.product.id, category_id: form.categoryId, local_product_id: localProductId, ...(itemId ? { item_id: itemId } : {}), error_code: failure instanceof MarketplaceError ? failure.code : 'integration' } })
      .eq('id', draft.id).eq('empresa_id', connection.empresa_id);
    if (itemId) throw new MarketplaceError(409, 'publication_partial', `O anúncio ${itemId} foi criado, mas a descrição ou a sincronização não foi confirmada. Confira-o no Mercado Livre; não clique em Publicar novamente.`);
    if (failure instanceof MarketplaceError && failure.code === 'mutation_uncertain') throw new MarketplaceError(409, 'publication_uncertain', 'A resposta da publicação não chegou. Ela pode ter sido criada. Confira “Anunciados” e o Mercado Livre antes de tentar novamente.');
    throw failure;
  }
}
