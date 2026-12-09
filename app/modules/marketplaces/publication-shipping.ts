import { toCents } from './sales-financial.ts';
import type { CatalogPreparation, PublicationForm } from './services/catalog-publication.ts';

export type PackageDimensions = { height?: number; width?: number; length?: number; weightKg?: number };
export type PublicationShippingQuote = {
  policy: 'mandatory' | 'optional' | 'not_allowed' | 'unknown';
  freeShipping: boolean; sellerCost: number | null;
  dimensionsSource: 'manual' | 'product' | 'category' | null;
  packageDimensionsRequired?: boolean;
  profitability?: {
    unitCostCents: number | null;
    feeCents: number | null;
    freightCents: number | null;
    netAfterFeesCents: number | null;
    profitCents: number | null;
  };
  notice: string; checkedAt: string; expiresAt: string; token?: string;
};

export function estimatePublicationProfit(
  price: number, unitCostCents: number | null, fee: number | null, sellerFreight: number | null,
): NonNullable<PublicationShippingQuote['profitability']> {
  const saleCents = toCents(price);
  const feeCents = toCents(fee);
  const freightCents = toCents(sellerFreight);
  const netAfterFeesCents = saleCents == null || feeCents == null || freightCents == null
    ? null : saleCents - feeCents - freightCents;
  return {unitCostCents, feeCents, freightCents, netAfterFeesCents,
    profitCents: netAfterFeesCents == null || unitCostCents == null ? null : netAfterFeesCents - unitCostCents};
}

export const LOW_PUBLICATION_MARGIN_PERCENT = 5;

export function publicationMarginStatus(price: number, profitCents: number | null) {
  const priceCents = toCents(price);
  if (profitCents == null || !priceCents) return 'unknown';
  if (profitCents < 0) return 'loss';
  return profitCents * 100 <= priceCents * LOW_PUBLICATION_MARGIN_PERCENT ? 'low' : 'positive';
}

/** Somente os dados que afetam a consulta; não contém sessão nem descrição. */
export function publicationShippingKey(form: Partial<PublicationForm>) {
  return JSON.stringify([form.productId, form.localProductId, form.copySource?.connectionId, form.copySource?.listingId,
    form.categoryId, form.publicationFormat, form.price, form.listingType, form.shippingMode, form.condition, form.freeShipping === true,
    Object.entries(form.attributes || {}).sort(([a], [b]) => a.localeCompare(b)),
    form.packageDimensions?.height, form.packageDimensions?.width, form.packageDimensions?.length, form.packageDimensions?.weightKg]);
}

const packageWeightGrams = (kg: number) => Math.max(1, Math.ceil(Number((kg * 1000).toFixed(8))));

export const packageWeightAttributeId = 'SELLER_PACKAGE_WEIGHT';

export function packageWeightInKg(value: string) {
  const kg = packageMeasureInBaseUnit(value, true);
  return kg != null && kg <= 10000 ? kg : undefined;
}

export function localPackageWeightAttribute<T extends MeasuredAttribute & { value: string; valueId?: string }>(attribute: T) {
  if (attribute.id !== packageWeightAttributeId) return attribute;
  const kg = packageWeightInKg(attribute.value);
  if (kg == null) return attribute;
  const { valueId: _providerValueId, ...localAttribute } = attribute;
  return { ...localAttribute, value: kg + ' kg' };
}

export function mercadoLivrePackageWeight(value: string) {
  const kg = packageWeightInKg(value);
  return kg == null ? undefined : packageWeightGrams(kg) + ' g';
}

export function publicationPackageMeasure(value: number, mass: boolean) {
  return mass ? packageWeightGrams(value) : Math.ceil(value);
}

export function publicationPackageIntegers(value: PackageDimensions | undefined) {
  if (!value || ![value.height, value.width, value.length, value.weightKg].every(n => typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= 10000)) return null;
  return {
    height: publicationPackageMeasure(value.height!, false),
    width: publicationPackageMeasure(value.width!, false),
    length: publicationPackageMeasure(value.length!, false),
    weightGrams: publicationPackageMeasure(value.weightKg!, true),
  };
}

export function packageDimensionsText(value: PackageDimensions | undefined): string | null {
  const dimensions = publicationPackageIntegers(value);
  return dimensions ? `${dimensions.height}x${dimensions.width}x${dimensions.length},${dimensions.weightGrams}` : null;
}

// Centímetros e quilos são as unidades internas da ficha.
export function packageMeasureInBaseUnit(text: string, mass: boolean) {
  const match = text.trim().match(/^(\d+(?:[.,]\d+)?)\s*(cm|mm|m|kg|g)$/i);
  if (!match) return undefined;
  const number = Number(match[1].replace(',', '.')), unit = match[2].toLowerCase();
  if (!Number.isFinite(number) || number <= 0) return undefined;
  if (mass) return unit === 'kg' ? number : unit === 'g' ? number / 1000 : undefined;
  return unit === 'cm' ? number : unit === 'mm' ? number / 10 : unit === 'm' ? number * 100 : undefined;
}

type MeasuredAttribute = { id: string; value?: string };
const packageAxes = [
  ['height', 'HEIGHT', 'Altura'],
  ['width', 'WIDTH', 'Largura'],
  ['length', 'LENGTH', 'Comprimento'],
] as const;

export function packageFitWarning(attributes: MeasuredAttribute[], dimensions?: PackageDimensions) {
  const measured = (id: string) => packageMeasureInBaseUnit(attributes.find(attribute => attribute.id === id)?.value || '', false);
  const width = measured('WIDTH');
  const length = measured('LENGTH');
  const boxWidth = dimensions?.width;
  const boxLength = dimensions?.length;
  // A caixa pode usar outra orientação da base. Isso não muda os eixos
  // declarados pelo vendedor ou fabricante no envio ao Mercado Livre.
  const fitsRotated = width != null && length != null && boxWidth != null && boxLength != null
    && boxWidth >= length && boxLength >= width;
  const below = packageAxes.flatMap(([key, id, label]) => {
    if (key !== 'height' && fitsRotated) return [];
    const product = measured(id);
    const box = dimensions?.[key];
    return product != null && box != null && box < product
      ? [label + ': ' + Math.ceil(product) + ' cm ou mais'] : [];
  });
  return below.length
    ? 'A embalagem informada é menor que o produto na ficha. Confira a embalagem pronta para envio. Pela ficha: ' + below.join(' · ') + '.'
    : '';
}

export function checkSavedPackage(attributes: MeasuredAttribute[]) {
  const dimensions = Object.fromEntries(packageDimensionFields.map(([key, id]) => [
    key, packageMeasureInBaseUnit(attributes.find(attribute => attribute.id === id)?.value || '', key === 'weightKg'),
  ]));
  return packageFitWarning(attributes, dimensions);
}

export function productPackageDimensions(prepared: Pick<CatalogPreparation, 'savedPackageDimensions'> & { product?: Pick<NonNullable<CatalogPreparation['product']>, 'attributes'> }): PackageDimensions | undefined {
  const attributes = prepared.product?.attributes || [];
  const find = (id: string) => attributes.find(attribute => attribute.id === id);
  const read = (id: string, mass = false) => packageMeasureInBaseUnit(find(id)?.value || '', mass);
  const result = { height: read('SELLER_PACKAGE_HEIGHT'), width: read('SELLER_PACKAGE_WIDTH'), length: read('SELLER_PACKAGE_LENGTH'), weightKg: read('SELLER_PACKAGE_WEIGHT', true) };
  if (packageDimensionsText(prepared.savedPackageDimensions)) return prepared.savedPackageDimensions;
  if (packageDimensionsText(result)) return result;
  const box = find('PACKAGE_DIMENSIONS');
  if (!/\(\s*C\s*[x×]\s*L\s*[x×]\s*A\s*\)/i.test(box?.name || '')) return prepared.savedPackageDimensions;
  const match = box?.value.trim().match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(cm|mm|m)$/i);
  if (!match) return prepared.savedPackageDimensions;
  const scale = { mm: 0.1, cm: 1, m: 100 }[match[4].toLowerCase()]!;
  const [length, width, height] = match.slice(1, 4).map(value => Number(value.replace(',', '.')) * scale);
  const boxDimensions = { length, width, height, weightKg: read('GROSS_WEIGHT', true) };
  return packageDimensionsText(boxDimensions) ? boxDimensions : prepared.savedPackageDimensions;
}

export function publicationPackageDimensions(form: PublicationForm, prepared: CatalogPreparation) {
  const manual = form.packageDimensions;
  return manual && Object.values(manual).some(value => value != null)
    ? manual
    : productPackageDimensions(prepared);
}

export const packageDimensionFields = [
  ['height', 'SELLER_PACKAGE_HEIGHT', 'cm'],
  ['width', 'SELLER_PACKAGE_WIDTH', 'cm'],
  ['length', 'SELLER_PACKAGE_LENGTH', 'cm'],
  ['weightKg', packageWeightAttributeId, 'g'],
] as const;
