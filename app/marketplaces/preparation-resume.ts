import type { CatalogPreparation, PublicationForm } from '@/app/modules/marketplaces/services/catalog-publication';
import type { AccountPublicationOutcome } from './MultiAccountPublication';

export type PublicationAttempt = {
  productId: string;
  product: string;
  ean: string;
  date: string;
  summary: string;
};

export function preparationDraftFields(form: PublicationForm) {
  const { ean, description, attributes, pictureUrl, additionalPictures, packageDimensions, warrantyType, warrantyTime, listingType, shippingMode, condition, freeShipping } = form;
  return { ean, description, attributes, pictureUrl, additionalPictures, packageDimensions, warrantyType, warrantyTime, listingType, shippingMode, condition, freeShipping };
}

type PreparationResume = {
  draft?: {
    accountId: string;
    revision: CatalogPreparation['localProductRevision'];
    categoryId: string;
    name: string;
    fields: ReturnType<typeof preparationDraftFields>;
  };
  result?: { attempt: PublicationAttempt; outcomes: AccountPublicationOutcome[] };
};

function storageKey(scope: string, productId: string) {
  return `avantalab.marketplaces.preparation.v1:${encodeURIComponent(scope)}:${encodeURIComponent(productId)}`;
}

export function readPreparationResume(scope: string, productId: string): PreparationResume {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(scope, productId)) || '{}') as PreparationResume;
    return {
      draft: saved?.draft?.fields && typeof saved.draft.name === 'string' ? saved.draft : undefined,
      result: saved?.result?.attempt?.productId === productId && Array.isArray(saved.result.outcomes) ? saved.result : undefined,
    };
  } catch { return {}; }
}

export function writePreparationResume(scope: string, productId: string, patch: PreparationResume) {
  try {
    const key = storageKey(scope, productId);
    const saved = { ...readPreparationResume(scope, productId), ...patch };
    if (saved.draft || saved.result) localStorage.setItem(key, JSON.stringify(saved));
    else localStorage.removeItem(key);
  } catch { /* O formulário continua disponível durante a sessão. */ }
}

export function restorePreparationDraft(saved: PreparationResume, result: CatalogPreparation, form: PublicationForm, accountId: string) {
  const draft = saved.draft;
  if (!draft || !result.localProductRevision || draft.revision !== result.localProductRevision
      || draft.categoryId !== form.categoryId || draft.accountId !== accountId) return;
  return { name: draft.name, form: { ...form, ...draft.fields, ean: (result.registeredEan ?? form.ean) || draft.fields.ean } };
}
