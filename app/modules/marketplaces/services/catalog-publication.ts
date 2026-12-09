import { packageDimensionsText, packageFitWarning, publicationPackageDimensions, packageDimensionFields, mercadoLivrePackageWeight, packageWeightAttributeId } from '../publication-shipping.ts';
import { isValidEan, normalizeEan } from './ean.ts';

export type CatalogAttribute = { id: string; name: string; value: string; valueId?: string };
export type CatalogCandidate = {
  id: string;
  name: string;
  domainId: string;
  picture: string | null;
  source?: 'mercadolivre_catalog' | 'mercadolivre_inactive' | 'profile_catalog' | 'marketplace_listing' | 'local_product';
  /** Evidência retornada pela ficha, usada só na escolha explícita de ambiguidade. */
  attributes?: CatalogAttribute[];
  gtins?: string[];
  eanStatus?: 'confirmed' | 'unreported' | 'divergent';
};
export type CatalogPreparationIssue = { code: string; message: string };
export type PublicationAttributeField={id:string;name:string;values:Array<{id:string;name:string}>;units?:string[];maxLength?:number};
export type CatalogPreparation = {
  savedPackageDimensions?: import('../publication-shipping').PackageDimensions;
  status: 'found' | 'not_found';
  ean: string;
  copySource?: { connectionId: string; listingId: string };
  localProductId?: string;
  localProductRevision?:number;
  registeredEan?: string;
  referencePriceCents?:number|null;
  unitCostCents?: number | null;
  query?: string;
  gtins?: string[];
  product?: CatalogCandidate & { attributes: CatalogAttribute[]; pictures: string[]; officialCatalogPictures?: string[]; ownTitle?: string; description: string };
  candidates?: CatalogCandidate[];
  categories?: Array<{ id: string; name: string; path?: string }>;
  categoryId?: string;
  listingTypes?: Array<{ id: string; name: string }>;
  shippingModes?: Array<{ id: string; name: string }>;
  onlineStock?:number|null;
  saldaoStock?: {warehouseId:string;quantity:number;revision:number;name:string}|null;
  conditions?: Array<{ id: string; name: string }>;
  requiredAttributes?: Array<{ id: string; name: string; values: Array<{ id: string; name: string }> }>;
  optionalAttributes?: PublicationAttributeField[];
  presetAttributes?: CatalogAttribute[];
  constraints?: { minimumPrice?: number; maximumPrice?: number; maxTitleLength?: number; maxDescriptionLength: number };
  blockingIssues?: CatalogPreparationIssue[];
  warnings?: string[];
  notice?: string;
};

export type PublicationFormat = 'catalog' | 'own';

export function publicationFormatFor(form: Pick<PublicationForm, 'publicationFormat'>, source?: CatalogCandidate['source']): PublicationFormat {
  if (form.publicationFormat) return form.publicationFormat;
  return !['profile_catalog', 'marketplace_listing', 'local_product'].includes(source || '') ? 'catalog' : 'own';
}

export type PublicationForm = {
  publicationFormat?: PublicationFormat;
  ean: string; productId: string; categoryId: string; price: number; stock: number;
  listingType: string; shippingMode: string; condition: string; warrantyType: string;
  warrantyTime?: string; description?: string; pictureUrl?: string; useAccountCover?: boolean; additionalPictures?:string[];
  attributes?: Record<string, string>;
  copySource?: { connectionId: string; listingId: string };
  localProductId?: string;
  freeShipping?: boolean;
  packageDimensions?: import('../publication-shipping').PackageDimensions;
  shippingQuoteToken?: string;
  acknowledgeUnavailableShippingCost?: boolean;
};

export function validEan(input: unknown): string | null {
  const ean = normalizeEan(input);
  return isValidEan(ean) ? ean : null;
}

/** Códigos fornecidos pela ficha, nunca deduzidos do nome ou do texto livre. */
export function catalogGtins(attributes: unknown): string[] {
  const codes = (Array.isArray(attributes) ? attributes : []).slice(0, 80).flatMap((raw) => {
    if (!raw || typeof raw !== 'object' || raw.id !== 'GTIN') return [];
    const values = [raw.value_name, ...(Array.isArray(raw.values) ? raw.values.slice(0, 80).map((value: Record<string, unknown>) => value?.name) : [])];
    return values.flatMap((value) => typeof value === 'string' ? value.split(/[,;\s]+/).flatMap((code) => {
      if (!/^\d{8,14}$/.test(code)) return [];
      const ean = validEan(code);
      return ean ? [ean] : [];
    }) : []);
  });
  return [...new Set(codes)].slice(0, 80);
}

export function safeText(value: unknown, max = 180): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export const WARRANTY_TIME_HELP = 'Informe a quantidade e a unidade da garantia. Ex.: 3 meses. Use dias, meses ou anos.';
/** Não presume unidade para um número isolado; singular é normalizado só no envio. */
export function warrantyDuration(value: unknown) {
  const match = safeText(value, 40).toLocaleLowerCase('pt-BR').match(/^(\d+)\s*(dias?|m[eê]s|meses|anos?)$/);
  if (!match) return null;
  const quantity = Number(match[1]);
  if (!Number.isSafeInteger(quantity) || quantity < 1) return null;
  const unit = match[2].startsWith('dia') ? 'dias' : match[2].startsWith('ano') ? 'anos' : 'meses';
  return { text: `${quantity} ${unit}`, days: quantity * (unit === 'anos' ? 365 : unit === 'meses' ? 30 : 1) };
}

export function safeCatalogImage(value: unknown): string | null {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' && (url.hostname === 'mlstatic.com' || url.hostname.endsWith('.mlstatic.com')) ? url.toString() : null;
  } catch { return null; }
}

export function safeHttpsImage(value: unknown): string | null {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' ? url.toString().slice(0, 2048) : null;
  } catch { return null; }
}

export function catalogCandidate(value: unknown): CatalogCandidate | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const id = safeText(row.id, 30), name = safeText(row.name, 220), domainId = safeText(row.domain_id, 100);
  if (!/^MLB\d+$/.test(id) || !name || !domainId.startsWith('MLB-') || row.status !== 'active') return null;
  const first = Array.isArray(row.pictures) ? row.pictures[0] as Record<string, unknown> | undefined : undefined;
  return { id, name, domainId, picture: safeCatalogImage(first?.secure_url || first?.url) };
}

export function catalogAttributes(value: unknown): CatalogAttribute[] {
  return (Array.isArray(value) ? value : []).slice(0, 80).flatMap((raw) => {
    const row = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
    const id = safeText(row.id, 80), name = safeText(row.name, 120) || id, value = safeText(row.value_name, 300);
    return id && value ? [{ id, name, value }] : [];
  });
}

export function catalogPictures(value: unknown): string[] {
  return (Array.isArray(value) ? value : []).slice(0, 12).flatMap((raw) => {
    const row = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
    const url = safeCatalogImage(row.secure_url || row.url);
    return url ? [url] : [];
  });
}

export function publicationErrors(form: PublicationForm, preparation: CatalogPreparation): Record<string, string> {
  const errors: Record<string, string> = {};
  if (preparation.blockingIssues?.length) errors.preparation = 'Resolva as pendências da preparação antes de publicar.';
  const sameCopy = !!preparation.copySource && form.copySource?.connectionId === preparation.copySource.connectionId && form.copySource?.listingId === preparation.copySource.listingId;
  const sameLocal = !!preparation.localProductId && preparation.localProductId === form.localProductId;
  if ((!((sameCopy || sameLocal) && !preparation.ean && !form.ean) && !validEan(form.ean)) || form.ean !== preparation.ean) errors.ean = 'Valide novamente o EAN.';
  if (!preparation.product || form.productId !== preparation.product.id) errors.productId = 'Valide novamente o produto.';
  const ownListing = publicationFormatFor(form, preparation.product?.source) === 'own';
  if (form.publicationFormat === 'catalog' && preparation.product?.source !== 'mercadolivre_catalog') {
    errors.publicationFormat = 'Use Anúncio próprio. A ficha oficial compatível não foi confirmada para esta publicação.';
  }
  const titleLimit = preparation.constraints?.maxTitleLength;
  const listingTitle = (ownListing ? preparation.product?.ownTitle : undefined) || preparation.product?.name || '';
  // O nome oficial do catálogo é controlado pelo ML. O limite de título da
  // categoria não autoriza renomear essa ficha; /items/validate decide o envio.
  if (titleLimit && preparation.product && ownListing && Array.from(listingTitle).length > titleLimit) errors.title = `O nome do produto tem ${Array.from(listingTitle).length} caracteres; esta categoria permite até ${titleLimit}. Ajuste o nome antes de publicar.`;
  if (!form.categoryId || !preparation.categories?.some((option) => option.id === form.categoryId)) errors.categoryId = 'Selecione uma categoria confirmada para este produto.';
  if (!Number.isFinite(form.price) || form.price <= 0 || Math.abs(Math.round(form.price * 100) - form.price * 100) > 0.0001) errors.price = 'Informe um preço válido em reais e centavos.';
  else if (preparation.constraints?.minimumPrice != null && form.price < preparation.constraints.minimumPrice) errors.price = `O preço mínimo desta categoria é R$ ${preparation.constraints.minimumPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`;
  else if (preparation.constraints?.maximumPrice != null && form.price > preparation.constraints.maximumPrice) errors.price = `O preço máximo desta categoria é R$ ${preparation.constraints.maximumPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`;
  if (!Number.isSafeInteger(form.stock) || form.stock < 1 || form.stock > 99999) errors.stock = 'Informe o estoque disponível (1 a 99.999).';
  if (!preparation.listingTypes?.some((option) => option.id === form.listingType)) errors.listingType = 'Escolha um tipo de anúncio permitido para esta conta.';
  if (!preparation.shippingModes?.some((option) => option.id === form.shippingMode)) errors.shippingMode = 'Escolha uma forma de envio permitida para esta conta e categoria.';
  if (!preparation.conditions?.some((option) => option.id === form.condition)) errors.condition = 'Escolha uma condição permitida para esta categoria.';
  if (!['none', 'seller', 'factory'].includes(form.warrantyType)) errors.warrantyType = 'Selecione a garantia.';
  if (form.warrantyType !== 'none' && !warrantyDuration(form.warrantyTime)) errors.warrantyTime = WARRANTY_TIME_HELP;
  if (form.condition === 'refurbished' && form.warrantyType === 'none') errors.warrantyType = 'Produto recondicionado precisa ter garantia.';
  if (form.condition === 'refurbished' && form.warrantyType !== 'none' && safeText(form.warrantyTime, 40)) {
    const warranty = warrantyDuration(form.warrantyTime);
    if (warranty && warranty.days < 90) errors.warrantyTime = 'Produto recondicionado precisa ter garantia mínima de 90 dias.';
  }
  const descriptionLimit = preparation.constraints?.maxDescriptionLength || 50000;
  if (form.description && form.description.length > descriptionLimit) errors.description = `A descrição deve ter até ${descriptionLimit.toLocaleString('pt-BR')} caracteres.`;
  if (preparation.product?.source === 'profile_catalog' || preparation.product?.source === 'local_product' || (ownListing && preparation.product?.source === 'mercadolivre_catalog')) {
    if (!form.pictureUrl || !safeHttpsImage(form.pictureUrl) || !preparation.product.pictures.includes(form.pictureUrl)) errors.pictureUrl = 'Selecione a imagem cadastrada para este produto no perfil.';
  } else if (preparation.product?.source !== 'mercadolivre_catalog' && form.pictureUrl && !safeCatalogImage(form.pictureUrl)) errors.pictureUrl = 'Use uma imagem HTTPS hospedada no Mercado Livre.';
  if (form.useAccountCover && (!ownListing || !form.pictureUrl ||
    !preparation.product?.pictures.includes(form.pictureUrl))) errors.pictureUrl = 'Trocar capa: selecione uma foto da galeria de um anúncio fora do catálogo.';
  const dimensions = publicationPackageDimensions(form, preparation);
  const packageFields = new Set<string>(packageDimensionFields.map(([, id]) => id));
  const needsPackageDimensions = preparation.requiredAttributes?.some(attribute => packageFields.has(attribute.id))
    || Object.values(form.packageDimensions || {}).some(value => value != null);
  if (form.shippingMode === 'me2' && needsPackageDimensions) {
    const warning = packageFitWarning(preparation.product?.attributes || [], dimensions);
    if (!packageDimensionsText(dimensions)) errors.packageDimensions = 'Informe altura, largura, comprimento e peso da embalagem pronta para envio.';
    else if (warning) errors.packageDimensions = warning;
  }
  for (const attribute of preparation.requiredAttributes || []) {
    if (packageFields.has(attribute.id) && form.shippingMode === 'me2') continue;
    const value = form.attributes?.[attribute.id]?.trim();
    if (attribute.id === packageWeightAttributeId) {
      if (!value || !mercadoLivrePackageWeight(value)) errors['attribute:' + attribute.id] = 'Informe um peso de embalagem válido em kg.';
      continue;
    }
    if (!value || (attribute.values.length > 0 && !attribute.values.some((option) => option.id === value))) errors[`attribute:${attribute.id}`] = `Informe ${attribute.name}.`;
  }
  for(const attribute of preparation.optionalAttributes||[]){
    if (packageFields.has(attribute.id) && form.shippingMode === 'me2') continue;
    const value=form.attributes?.[attribute.id]?.trim();if(!value)continue;
    if(value.length>(attribute.maxLength||1000))errors[`attribute:${attribute.id}`]=`${attribute.name}: reduza para até ${attribute.maxLength||1000} caracteres.`;
    else if(attribute.values.length&&!attribute.values.some(option=>option.id===value))errors[`attribute:${attribute.id}`]=`${attribute.name}: selecione uma opção válida.`;
    else if(attribute.id === packageWeightAttributeId) {
      if (!mercadoLivrePackageWeight(value)) errors['attribute:' + attribute.id] = 'Informe um peso de embalagem válido em kg.';
    }
    else if(attribute.units?.length&&!attribute.units.some(unit=>value.endsWith(` ${unit}`)))errors[`attribute:${attribute.id}`]=`${attribute.name}: informe o número e uma unidade: ${attribute.units.join(', ')}.`;
  }
  return errors;
}
