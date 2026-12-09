import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {SellerConnection} from './mercadolivre-management';
import {getLocalProduct} from './local-products';
import {prepareLocalProductPublication} from './mercadolivre-publication';
import {objectValue} from './listing-model';
import {safeHttpsImage,safeText,warrantyDuration} from './catalog-publication';
import {packageDimensionFields,packageDimensionsText,localPackageWeightAttribute,type PackageDimensions} from '../publication-shipping';
import {MarketplaceError} from './management-access';
import {publicationAttributeLabel} from './mercadolivre-validation-error';
export async function savePreparationContent(db:SupabaseClient,connection:SellerConnection,actor:string,input:Record<string,unknown>){
 const product=await getLocalProduct(db,connection.empresa_id,input.productId);
 if(input.revision!==product.revision)throw new MarketplaceError(409,'product_conflict','O cadastro mudou. Recarregue a preparação antes de salvar.');
 const form=objectValue(input.form);const prepared=(await prepareLocalProductPublication(db,connection,product.id,{categoryId:form.categoryId})).result;
 const name=form.name===undefined?product.name:typeof form.name==='string'?form.name.trim():'';
 if(!name||name.length>220)throw new MarketplaceError(400,'invalid_fields','Informe um nome de produto com até 220 caracteres.',{title:'Confira o nome do produto.'});
 const renamed=name!==product.name;
 if(renamed&&product.catalog_product_id)throw new MarketplaceError(400,'catalog_title','O nome desta ficha é definido pelo catálogo do Mercado Livre.');
 const titleLimit=prepared.constraints?.maxTitleLength;
 if(form.name!==undefined&&titleLimit&&Array.from(name).length>titleLimit)throw new MarketplaceError(400,'invalid_fields',`Esta categoria permite até ${titleLimit} caracteres no nome.`,{title:`Reduza o nome para até ${titleLimit} caracteres.`});
 const fields=[...prepared.requiredAttributes||[],...prepared.optionalAttributes||[]],attributes=[...product.attributes];
 for(const [id,raw]of Object.entries(objectValue(form.attributes))){
  if(form.packageDimensions !== undefined && packageDimensionFields.some(([, packageId]) => packageId === id))continue;
  const value=safeText(raw,1000);
  const index=attributes.findIndex(attribute=>attribute.id===id);
  const existing=attributes[index];
  const field=fields.find(candidate=>candidate.id===id);
  if(!value){
   if(index>=0 && field && !prepared.requiredAttributes?.some(required=>required.id===id))attributes.splice(index,1);
   continue;
  }
  if(existing && (existing.valueId === value || existing.value === value))continue;
  if(!field){
   const label=publicationAttributeLabel(id,existing?.name || prepared.product?.attributes.find(attribute=>attribute.id===id)?.name);
   const message=`${label}: este campo está bloqueado na ficha atual do Mercado Livre. Recarregue a preparação para conferir.`;
   throw new MarketplaceError(400,'protected_field',message,{[`attribute:${id}`]:message});
  }
  const option=field.values.find(o=>o.id===value);
  if(field.values.length&&!option){
   const message=`${field.name}: selecione uma opção válida.`;
   throw new MarketplaceError(400,'invalid_fields',message,{[`attribute:${id}`]:message});
  }
  const attribute={id,name:field.name,value:option?.name||value,...(option?{valueId:option.id}:{})};const at=attributes.findIndex(a=>a.id===id);if(at<0)attributes.push(attribute);else attributes[at]=attribute;
 }
 if (form.packageDimensions !== undefined) {
  const dimensions = objectValue(form.packageDimensions) as PackageDimensions;
  if (!packageDimensionsText(dimensions)) {
   const message = 'Informe altura, largura, comprimento e peso da embalagem antes de salvar a ficha.';
   throw new MarketplaceError(400, 'invalid_fields', message, {packageDimensions:message});
  }
  const labels = {height:'Altura da embalagem',width:'Largura da embalagem',length:'Comprimento da embalagem',weightKg:'Peso da embalagem'};
  for (const [key,id] of packageDimensionFields) {
   const value = dimensions[key]!.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:20});
   const attribute = {id,name:labels[key],value:`${value} ${key === 'weightKg' ? 'kg' : 'cm'}`};
   const index = attributes.findIndex(entry=>entry.id===id);
   if(index < 0)attributes.push(attribute);else attributes[index]=attribute;
  }
 }
 if(!Array.isArray(form.additionalPictures)||form.additionalPictures.some(url=>!safeHttpsImage(url)))throw new MarketplaceError(400,'invalid_picture','Confira as novas fotos da preparação.');
 const pictures=[...new Set([...(product.pictures.length ? product.pictures : prepared.product?.pictures || []),...form.additionalPictures as string[]])];if(pictures.length>12)throw new MarketplaceError(400,'picture_limit','Use até 12 fotos no cadastro.');
 const requestedCover = form.pictureUrl === undefined ? undefined : safeHttpsImage(form.pictureUrl);
 if (form.pictureUrl !== undefined && (!requestedCover || !pictures.includes(requestedCover))) {
  throw new MarketplaceError(400,'invalid_picture','Escolha uma das fotos da preparação como capa.',{pictureUrl:'Selecione uma foto da galeria.'});
 }
 if (requestedCover) pictures.splice(0, pictures.length, requestedCover, ...pictures.filter(url => url !== requestedCover));
 const terms = objectValue(form.commercialTerms);
 const commercialTerms: Record<string, string> = {};
 for (const [key, options] of [
  ['listingType',prepared.listingTypes], ['shippingMode',prepared.shippingModes], ['condition',prepared.conditions],
 ] as const) {
  const value = safeText(terms[key],80);
  if (!value) continue;
  if (!options?.some(option=>option.id===value)) throw new MarketplaceError(400,'invalid_fields','Confira as condições de publicação nesta conta.',{[key]:'Selecione uma opção permitida.'});
  commercialTerms[key]=value;
 }
 const warrantyType=safeText(terms.warrantyType,80);
 if (warrantyType) {
  if (!['none','seller','factory'].includes(warrantyType)) throw new MarketplaceError(400,'invalid_fields','Confira o tipo de garantia.',{warrantyType:'Selecione uma opção válida.'});
  const warrantyTime=warrantyType==='none'?'':safeText(terms.warrantyTime,80);
  if(warrantyType!=='none'&&!warrantyDuration(warrantyTime)) throw new MarketplaceError(400,'invalid_fields','Confira o prazo da garantia.',{warrantyTime:'Informe o prazo da garantia.'});
  commercialTerms.warrantyType=warrantyType;
  commercialTerms.warrantyTime=warrantyTime;
 }
 if(typeof form.description!=='string'||form.description.length>50000||/<[^>]*>/.test(form.description))throw new MarketplaceError(400,'description','Use uma descrição em texto de até 50.000 caracteres.');
 const storedAttributes = attributes.map(localPackageWeightAttribute);
 const data={description:form.description,pictures,attributes:storedAttributes,category_id:prepared.categoryId||product.category_id||'',
  ...(renamed ? {name} : {}), ...(requestedCover ? {picture_url:requestedCover} : {}),
  ...(Object.keys(commercialTerms).length ? {commercial_terms:commercialTerms} : {})};
 const saved=await db.rpc('marketplace_product_content_save',{p_empresa_id:connection.empresa_id,p_actor_id:actor,p_product_id:product.id,p_revision:product.revision,p_request_key:input.requestKey,p_data:data});
 if(saved.error)throw new MarketplaceError(saved.error.code==='P0001'?409:503,'product_conflict',saved.error.code==='P0001'?saved.error.message:'Não foi possível salvar a ficha. Recarregue para conferir.');
 return prepareLocalProductPublication(db,connection,product.id,{});
}
