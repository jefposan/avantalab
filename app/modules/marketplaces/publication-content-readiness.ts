import type {CatalogPreparation,PublicationForm} from './services/catalog-publication';
import {RECOMMENDED_PRODUCT_PICTURES} from './product-picture-policy';
export function publicationContentReadiness(prepared:CatalogPreparation,form:PublicationForm){
 const photos=new Set([form.pictureUrl,...prepared.product?.pictures||[],...form.additionalPictures||[]].filter(Boolean)).size;
 const fields=[...prepared.requiredAttributes||[],...prepared.optionalAttributes||[]].filter(f=>prepared.requiredAttributes?.some(r=>r.id===f.id)||/^(BRAND|MODEL|COLOR|VOLTAGE|POWER|CAPACITY|MATERIAL)$/.test(f.id));
 const missing=fields.filter(f=>!form.attributes?.[f.id]?.trim()&&!prepared.presetAttributes?.some(p=>p.id===f.id&&p.value));
 const hasDescription=!!form.description?.trim();
 return [
  { field:'pictures', ready:photos>=RECOMMENDED_PRODUCT_PICTURES, title:'Fotos', detail:`${photos} de ${RECOMMENDED_PRODUCT_PICTURES} recomendadas`, action:'Adicionar fotos', target:'new-photos' },
  { field:'description', ready:hasDescription, title:hasDescription?'Descrição preenchida':'Descrição', detail:hasDescription?'':'Falta descrever o produto', action:'Adicionar descrição', target:'new-description' },
  { field:'attributes', ready:!missing.length, title:missing.length?'Ficha técnica':'Ficha técnica preenchida',
    detail:missing.length?`Falta informar ${missing.map(field=>field.name).join(', ')}`:'',
    action:missing.length===1?`Preencher ${missing[0].name.toLocaleLowerCase('pt-BR')}`:'Preencher ficha técnica',
    target:missing.length?`new-attribute:${missing[0].id}`:'new-optional-attributes' },
 ];
}
