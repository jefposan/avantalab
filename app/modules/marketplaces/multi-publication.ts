import {packageDimensionFields,packageMeasureInBaseUnit,publicationPackageMeasure} from './publication-shipping.ts';
import { publicationAttributeLabel, validationFieldLabels } from './services/mercadolivre-validation-error.ts';
import type {PublicationForm} from './services/catalog-publication';
export type PublicationDestination={connectionId:string;listingId:string;status:string;provider:string};
export type DestinationReview={form:PublicationForm;errors:Record<string,string>};
export class SharedPublicationFieldError extends Error {
 readonly field: string;
 constructor(field: string, message: string) { super(message); this.field = field; }
}
export function listingBlocksNewPublication(link: PublicationDestination) {
  return link.status !== 'deleted' && !(link.provider === 'mercado_livre' && link.status === 'closed');
}

export function existingDestination(links: PublicationDestination[], id: string) {
  return links.some(link => link.connectionId === id && listingBlocksNewPublication(link));
}
/**
 * A publicação adicional nasce do cadastro local, não de outra ficha da conta.
 * Preço pode variar por destino; identificação, fotos e conteúdo são canônicos.
 */
export function sharedPublicationIdentity(form:Pick<PublicationForm,'ean'|'stock'>&{attributes?:Record<string,string>},product:{ean:string|null;stock_quantity:number|null;listing_stock_review_at?:string|null}){
 if(product.stock_quantity==null||product.listing_stock_review_at)throw new SharedPublicationFieldError('stock', 'Confirme o estoque físico Online no cadastro antes de publicar.');
 if(form.ean!==(product.ean||''))throw new SharedPublicationFieldError('ean', 'O EAN deve ser o mesmo do cadastro. Corrija o cadastro e prepare novamente.');
 if(Object.entries(form.attributes||{}).some(([id,value])=>/^(GTIN|EAN|GTIN14|PRODUCT_GTIN)$/.test(id)&&value!==form.ean))throw new SharedPublicationFieldError('ean', 'O identificador nas características deve ser o mesmo EAN do cadastro.');
 if(form.stock!==product.stock_quantity)throw new SharedPublicationFieldError('stock', 'O saldo Online mudou. Prepare novamente; cada conta deve usar o mesmo estoque atual.');
 if(product.stock_quantity<1)throw new SharedPublicationFieldError('stock', 'Sem estoque Online disponível para novos anúncios.');
}
export function sharedPublicationContent(form:Pick<PublicationForm,'description'|'pictureUrl'|'additionalPictures'|'useAccountCover'|'publicationFormat'|'categoryId'|'listingType'|'shippingMode'|'condition'|'warrantyType'|'warrantyTime'>&{attributes?:Record<string,string>},product:{description?:string;pictures?:string[];catalog_product_id?:string;category_id?:string;publication_form?:Partial<PublicationForm>;attributes?:Array<{id:string;name?:string;value:string;valueId?:string}>}){
 const pictures=product.pictures||[];
 if(form.additionalPictures?.some(url=>!pictures.includes(url)))throw new SharedPublicationFieldError('pictureUrl', 'Salve a ficha no cadastro antes de publicar as novas fotos nas contas.');
 if(!pictures.length)throw new SharedPublicationFieldError('pictureUrl', 'O cadastro não tem fotos canônicas. Cadastre as fotos do produto antes de publicar em outra conta.');
 if(form.useAccountCover && ((product.catalog_product_id && form.publicationFormat !== 'own') || !form.pictureUrl || !pictures.includes(form.pictureUrl)))throw new SharedPublicationFieldError('pictureUrl', 'Trocar capa: selecione uma foto da galeria de um anúncio fora do catálogo.');
 if(!form.useAccountCover&&form.pictureUrl&&form.pictureUrl!==pictures[0])throw new SharedPublicationFieldError('pictureUrl', 'A foto principal deve ser a primeira foto cadastrada no produto. Reabra a preparação.');
 if(product.description!=null&&form.description!==product.description)throw new SharedPublicationFieldError('description', 'A descrição deve ser a mesma do cadastro. Altere o cadastro antes de publicar em outra conta.');
 if(product.category_id&&form.categoryId!==product.category_id)throw new SharedPublicationFieldError('categoryId', 'A categoria deve ser a mesma do cadastro. Corrija o cadastro antes de publicar em outra conta.');
 const saved=product.publication_form||{};
 for(const field of ['listingType','shippingMode','condition','warrantyType','warrantyTime'] as const){
  if(saved[field]&&form[field]!==saved[field])throw new SharedPublicationFieldError(field, `${validationFieldLabels[field]} deve corresponder ao valor salvo no cadastro.`);
 }
 for(const attribute of product.attributes||[]){
  const expected=attribute.valueId||attribute.value;
  const supplied=form.attributes?.[attribute.id];
  if(!expected||!supplied||supplied===expected)continue;
  const packageField=packageDimensionFields.find(([,id])=>id===attribute.id);
  if(packageField){
   const mass=packageField[0]==='weightKg';
   const savedMeasure=packageMeasureInBaseUnit(attribute.value,mass);
   const suppliedMeasure=packageMeasureInBaseUnit(supplied,mass);
   if(savedMeasure!==undefined&&suppliedMeasure!==undefined
      &&publicationPackageMeasure(savedMeasure,mass)===publicationPackageMeasure(suppliedMeasure,mass))continue;
   throw new SharedPublicationFieldError('packageDimensions',`${publicationAttributeLabel(attribute.id)} deve corresponder à medida salva no cadastro. Confira a embalagem e reabra a preparação.`);
  }
  const label=publicationAttributeLabel(attribute.id,attribute.name);
  throw new SharedPublicationFieldError(`attribute:${attribute.id}`, attribute.id === 'BRAND'
   ? 'A marca deve ser a mesma do cadastro.'
   : `${label}: use o valor salvo no cadastro do produto.`);
 }
}
export const commercialPublicationKey=(form:PublicationForm)=>JSON.stringify([form.price]);
