import {parse} from 'parse5';
import {sourceUrl} from './services/web-product-facts';
import {priceModelCodes,matchesPriceOffer} from './price-offer-identity';
import type {QualityFact} from './quality-ai';
type Node={tagName?:string;nodeName:string;value?:string;attrs?:{name:string;value:string}[];childNodes?:Node[]};
const compact=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const words=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const text=(v:unknown)=>typeof v==='string'?v.trim():'';
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
export type QualityWebCandidate={field:string;value:string;source_url:string;evidence:string};
export type QualityIdentity={name:string;ean:string|null;brand?:string;model?:string;requireExactEan?:boolean};
/** Verifica a página lida, não apenas a URL declarada pelo modelo. Sem JS ou inferências. */
export function verifyQualityWebFacts(html:string,input:QualityIdentity,candidates:QualityWebCandidate[],url:string, includeVerifiedTitle=false):QualityFact[]{
 const canonical=sourceUrl(url);if(!canonical||html.length>2_000_000)return [];
 let title='',visible='',structured='';const products:Record<string,unknown>[]=[];
 const tables:Node[]=[];
 let gallery:Node|undefined;
 const walkJson=(value:unknown,depth=0)=>{if(depth>15||products.length>20)return;if(Array.isArray(value)){value.forEach(v=>walkJson(v,depth+1));return;}const row=obj(value);if([row['@type']].flat().some(v=>typeof v==='string'&&/(?:^|[/#])Product$/.test(v)))products.push(row);else for(const v of Object.values(row))if(v&&typeof v==='object')walkJson(v,depth+1);};
 const nodeText=(node:Node):string=>['script','style','noscript','template'].includes(node.tagName||'')?'':node.value||(node.childNodes||[]).map(nodeText).join(' ');
 const walk=(node:Node,depth=0)=>{if(depth>120)return;const tag=node.tagName;if(tag==='script'){if(node.attrs?.some(a=>a.name==='type'&&a.value==='application/ld+json'))try{walkJson(JSON.parse((node.childNodes||[]).map(n=>n.value||'').join('')));}catch{}return;}if(['style','noscript','template'].includes(tag||''))return;if(tag==='h1'&&!title)title=nodeText(node);if(input.requireExactEan&&tag==='table')tables.push(node);if(input.requireExactEan&&!gallery&&tag==='div'&&node.attrs?.some(a=>a.name==='id'&&a.value==='product-image-list'||a.name==='class'&&a.value.split(/\s+/).includes('product-image')))gallery=node;if(node.nodeName==='#text')visible+=' '+(node.value||'');for(const child of node.childNodes||[])walk(child,depth+1);};
 walk(parse(html));
 // Várias fichas numa vitrine não comprovam características de um único produto.
 if(products.length>1)return [];
 const product=products[0];const gtins=product?['gtin','gtin8','gtin12','gtin13','gtin14'].map(k=>String(product[k]||'')).filter(Boolean):[];
 if(input.ean&&gtins.length&&!gtins.some(v=>v.replace(/^0+/,'')===input.ean!.replace(/^0+/,'')))return [];
 if(product){title=text(product.name)||title;structured=JSON.stringify(product);}
 const identity=[title,product?text(product.model):'',product?(text(product.brand)||text(obj(product.brand).name)):''].join(' ');
 const all=visible+' '+structured;
 const hasEan=!!input.ean&&(gtins.some(v=>v.replace(/^0+/,'')===input.ean!.replace(/^0+/,''))||new RegExp(`(?:^|\\D)${input.ean}(?:\\D|$)`).test(all));
 const models=input.model?[compact(input.model)]:priceModelCodes(input.name);
 const observedModels=priceModelCodes(title);
 if(models.length&&observedModels.length&&observedModels.some(model=>!models.includes(model)))return [];
 const colors=[/\b(?:branc[oa]|white)\b/i,/\b(?:pret[oa]|black)\b/i,/\b(?:prata|silver)\b/i,/\b(?:azul|blue)\b/i,/\b(?:vermelh[oa]|red)\b/i];
 const expectedColors=colors.filter(c=>c.test(input.name)),seenColors=colors.filter(c=>c.test(title));
 if(expectedColors.length&&seenColors.length&&!expectedColors.some(c=>seenColors.includes(c)))return [];
 const exactModel=models.length>0&&models.every(m=>compact(identity).includes(m))&&!!input.brand&&compact(identity).includes(compact(input.brand));
 const ignored=new Set(['para','com','sem','dos','das','cor','novo','nova','produto','original','preto','preta','branco','branca','prata']);
 const anchors=[...new Set(words(input.name).match(/[a-z]{3,}/g)||[])].filter(w=>!ignored.has(w));
 const hits=anchors.filter(w=>words(identity).includes(w)).length;
 if(!input.requireExactEan&&!exactModel&&(hits<Math.min(2,anchors.length)||hits<anchors.length/2||!anchors.length))return [];
 if (!title) return [];
 if (input.requireExactEan ? !hasEan : (!hasEan && !exactModel) || !matchesPriceOffer(identity,input.name)) return [];
 const variants = input.requireExactEan && new Set(all.match(/\b\d{13}\b/g) || []).size > 1;
 const corpus=words(all);
 const verified = candidates.flatMap((candidate,i)=>{

  const quote=text(candidate.evidence),value=text(candidate.value);
  if (variants && !quote.includes(input.ean || '')) {
   const common = { POWER: /pot[eê]ncia/i, TOTAL_CAPACITY: /capacidade/i, PACKAGE_DIMENSIONS: /embalagem.*indiv/i, PACKAGE_WEIGHT: /embalagem.*indiv/i }[candidate.field as 'POWER'|'TOTAL_CAPACITY'|'PACKAGE_DIMENSIONS'|'PACKAGE_WEIGHT'];
   if (!/^(NAME|BRAND)$/.test(candidate.field) && (!common?.test(quote) || /caixa master|embalagem master/i.test(quote))) return [];
  }
  if(!value||value.length>1000||quote.length<8||quote.length>800||!corpus.includes(words(quote))||!compact(quote).includes(compact(value)))return [];
  return [{key:`web-${i}`,field:candidate.field,name:candidate.field,value,source:`Fonte consultada: ${new URL(canonical).hostname}`,sourceUrl:canonical,evidence:quote}];
 });
 if (!input.requireExactEan) return verified;
 const rows = (node:Node):Array<{label:string;value:string}> => {
  if (node.tagName==='tr') {
   const cells=(node.childNodes||[]).filter(child=>child.tagName==='th'||child.tagName==='td').map(cell=>nodeText(cell).trim());
   if(cells.length>1)return [{label:cells[0],value:cells.slice(1).join(' ')}];
  }
  return (node.childNodes||[]).flatMap(rows);
 };
 const tableFacts: QualityFact[]=[];
 function add(field:string,value:string,evidence:string){
  tableFacts.push({key:`table-${tableFacts.length}`,field,name:field,value,evidence,source:`Fonte consultada: ${new URL(canonical!).hostname}`,sourceUrl:canonical!});
 }
 if (includeVerifiedTitle && title.trim().length >= 8 && title.trim().length <= 220) add('NAME',title.trim(),title.trim());
 const galleryImages=(node:Node):string[]=>{
  if(node.tagName==='a'){
   const zoom=node.attrs?.find(a=>a.name==='zoom')?.value;
   if(zoom)return [zoom];
   const main=node.attrs?.some(a=>a.name==='class'&&a.value.split(/\s+/).includes('image-zoom'));
   const href=node.attrs?.find(a=>a.name==='href')?.value;
   if(main&&href)return [href];
  }
  if(node.tagName==='img'){
   const image=node.attrs?.find(a=>a.name==='zoom')?.value||node.attrs?.find(a=>a.name==='src')?.value;
   return image?[image]:[];
  }
  return (node.childNodes||[]).flatMap(galleryImages);
 };
 const structuredImages=[product?.image].flat().map(image=>text(image)||text(obj(image).contentUrl)||text(obj(image).url));
 const imageUrls=[...new Set([...structuredImages,...(gallery?galleryImages(gallery):[])].map(sourceUrl).filter((image):image is string=>{
  if(!image || !image.startsWith('https:'))return false;
  return /\.(?:jpe?g|png|webp)$/i.test(new URL(image).pathname);
 }))].slice(0,8);
 if(imageUrls.length)add('PICTURES',imageUrls.join('\n'), 'Galeria da ficha do produto');
 for(const table of tables){
  const entries=rows(table);
  const codes:string[]=entries.find(row=>/^(codigo de barras|ean|gtin)(?:\s|$)/.test(words(row.label)))?.value.match(/\b\d{13}\b/g)||[];
  const variantIndex=codes.indexOf(input.ean||'');
  for(const {label,value} of entries){
   const normalized=words(label), evidence=`${label} ${value}`;
   if(/^potencia(?:\s|$)/.test(normalized)&&/^\d+(?:[.,]\d+)?\s*w$/i.test(value))add('POWER',value,evidence);
   if(/^capacidade(?:\s|$)/.test(normalized)&&/^\d+(?:[.,]\d+)?\s*l$/i.test(value))add('TOTAL_CAPACITY',value,evidence);
   if(normalized==='descricao do produto' && /capacidade/i.test(value)){
    const capacity=value.match(/capacidade (?:total )?de (\d+(?:[.,]\d+)?\s*l)\b/i);
    if(capacity)add('TOTAL_CAPACITY',capacity[1],capacity[0]);
   }
   if(/medidas.*embalagem.*indiv/.test(normalized)&&/\[[lapcx ]+\]/i.test(label))add('PACKAGE_DIMENSIONS',value,evidence);
   if(/peso.*embalagem.*indiv/.test(normalized)&&/^\d+(?:[.,]\d+)?\s*(kg|g)$/i.test(value))add('PACKAGE_WEIGHT',value,evidence);
   if(variantIndex<0)continue;
   if(/^(tensao|voltagem)$/.test(normalized)){
    const values=value.match(/\b\d{2,3}\s*v\b/gi)||[];
    if(values.length===codes.length)add('VOLTAGE',values[variantIndex],evidence+' · '+codes.join(' / '));
   }
   if(normalized==='modelo'){
    const values=value.split(/\s*(?:[|/]|\s)\s*/).filter(Boolean);
    if(values.length===codes.length&&values.every(model=>/^[a-z0-9-]{3,40}$/i.test(model)))add('MODEL',values[variantIndex],evidence+' · '+codes.join(' / '));
   }
  }
 }
 if(input.name && !matchesPriceOffer(identity,input.name,tableFacts.filter(fact=>['MODEL','VOLTAGE','POWER','TOTAL_CAPACITY'].includes(fact.field)).map(fact=>fact.value).join(' ')))return [];
 return [...tableFacts,...verified];

}
