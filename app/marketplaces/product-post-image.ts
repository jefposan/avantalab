import {POST_ART,postArtBrand,SALDAO_ALINE_POST_COLOR} from '@/app/modules/marketplaces/post-art';
import {postPrimaryColor,validateProductPost,type ProductPostDraft} from '@/app/modules/marketplaces/product-post';
import {corTextoSobreFundo} from '@/app/lib/cores-avanta';

function loadPhoto(src:string,signal:AbortSignal):Promise<HTMLImageElement>{
 return new Promise((resolve,reject)=>{
  const image=new Image();image.crossOrigin='anonymous';
  const finish=(error?:Error)=>{clearTimeout(timer);signal.removeEventListener('abort',abort);image.onload=null;image.onerror=null;if(error){image.src='';reject(error);}else resolve(image);};
  const abort=()=>finish(new DOMException('Geração cancelada.','AbortError'));
  const timer=setTimeout(()=>finish(new Error('A foto demorou para carregar. Tente gerar o post novamente.')),15000);
  image.onload=()=>image.naturalWidth&&image.naturalHeight?finish():finish(new Error('A foto salva não pôde ser lida.'));
  image.onerror=()=>finish(new Error('Não foi possível carregar a foto salva para o post. Confira a foto no cadastro e tente novamente.'));
  signal.addEventListener('abort',abort,{once:true});
  if(signal.aborted){abort();return;}
  image.src=src;
 });
}
/** Rasteriza a foto selecionada com marca e preços. */
export async function createProductPostImage(data:ProductPostDraft,signal:AbortSignal):Promise<Blob>{
 const invalid=validateProductPost(data);if(invalid)throw new Error(invalid.message);
 return renderProductPostArt(data,signal);
}

export async function renderProductPostArt(data:Pick<ProductPostDraft,'image'|'company'|'primaryColor'|'priceCents'|'originalPriceCents'>,signal:AbortSignal):Promise<Blob>{
 const photo=await loadPhoto(data.image,signal);signal.throwIfAborted();
 const {width,height,border,header,footer,brandSize,priceSize,previousSize}=POST_ART;
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Este navegador não conseguiu gerar a imagem.');
 const font=getComputedStyle(document.documentElement).getPropertyValue('--av-font-family').trim()||'Inter, Arial, sans-serif';
 const brand=postArtBrand(data.company);
 const primary=brand==='Saldão Aline'?SALDAO_ALINE_POST_COLOR:postPrimaryColor(data.primaryColor);
 const ink=corTextoSobreFundo(primary);
 ctx.fillStyle=primary;ctx.fillRect(0,0,width,height);
 const photoHeight=height-header-footer;
 ctx.fillStyle='#fff';ctx.fillRect(border,header,width-2*border,photoHeight);
 const scale=Math.min((width-4*border)/photo.naturalWidth,(photoHeight-4*border)/photo.naturalHeight);
 const photoWidth=photo.naturalWidth*scale,scaledHeight=photo.naturalHeight*scale;
 ctx.drawImage(photo,(width-photoWidth)/2,header+(photoHeight-scaledHeight)/2,photoWidth,scaledHeight);

 ctx.fillStyle=ink;
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.font=`700 ${brandSize}px ${font}`;
 ctx.fillText(brand,width/2,header/2,width-8*border);

 const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
 const previous=data.originalPriceCents>data.priceCents?money.format(data.originalPriceCents/100):'';
 const priceY=height-footer/2;
 if(previous){
  ctx.textAlign='left';ctx.font=`600 ${previousSize}px ${font}`;
  const previousWidth=Math.min(300,ctx.measureText(previous).width);
  ctx.fillText(previous,48,priceY,previousWidth);
  ctx.strokeStyle=ink;ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(48,priceY);ctx.lineTo(48+previousWidth,priceY);ctx.stroke();
 }
 ctx.textAlign='right';ctx.font=`900 ${priceSize}px ${font}`;
 ctx.fillText(money.format(data.priceCents/100),width-48,priceY,previous?width-452:width-96);
 signal.throwIfAborted();
 return new Promise((resolve,reject)=>{
  const abort=()=>finish(null,new DOMException('Geração cancelada.','AbortError'));
  const timer=setTimeout(()=>finish(null,new Error('Não foi possível finalizar a imagem. Tente novamente.')),10000);
  const finish=(blob:Blob|null,error?:Error)=>{clearTimeout(timer);signal.removeEventListener('abort',abort);if(error)reject(error);else if(blob)resolve(blob);else reject(new Error('Não foi possível exportar a foto. Confira a imagem salva no cadastro.'));};
  signal.addEventListener('abort',abort,{once:true});
  try{canvas.toBlob(blob=>finish(blob),'image/png');}catch{finish(null,new Error('A origem da foto não permite exportação. Confira a imagem salva no cadastro e tente novamente.'));}
 });
}

/** Cópia editável da foto escolhida, separada da arte e sem URL temporária persistida. */
export async function createProductPostSource(src:string,signal:AbortSignal):Promise<Blob>{
 const photo=await loadPhoto(src,signal),ratio=Math.min(1,1600/Math.max(photo.naturalWidth,photo.naturalHeight));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(photo.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(photo.naturalHeight*ratio));
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Não foi possível preparar a foto para salvar.');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(photo,0,0,canvas.width,canvas.height);
 signal.throwIfAborted();
 return new Promise((resolve,reject)=>{canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Não foi possível salvar a foto escolhida.')),'image/jpeg',.85);});
}
