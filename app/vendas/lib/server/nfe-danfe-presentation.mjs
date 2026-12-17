import {PDFDocument} from 'pdf-lib';
import sharp from 'sharp';
import {buildNfeDanfe,nfeDanfeLogoPlacement} from './nfe-danfe.mjs';

export const DANFE_LAYOUT_VERSION='2026-12-17.5';

export async function buildPresentedNfeDanfe({ logoBytes, ...source } = {}) {
  let logo;
  let placement;
  if (logoBytes?.length) {
    if (logoBytes.length > 2 * 1024 * 1024) throw Error('O logo excede 2 MB.');
    const pipeline = sharp(logoBytes, { limitInputPixels: 16_000_000 });
    const meta = await pipeline.metadata();
    if (!['png', 'jpeg', 'webp'].includes(meta.format)) throw Error('Formato de logo inválido.');
    const { data, info } = await pipeline.resize({ width: 900, height: 600, fit: 'inside', withoutEnlargement: true })
      .png().toBuffer({ resolveWithObject: true });
    logo = data;
    placement = nfeDanfeLogoPlacement(info.width, info.height);
  }

  const result = buildNfeDanfe({ ...source, logoBottomMm: placement?.bottomMm ?? null });
  if (!result.valid) return result;
  const pdf = await PDFDocument.load(result.pdf);
  pdf.setCreationDate(new Date(0));
  pdf.setModificationDate(new Date(0));
  pdf.setSubject(`DANFE AvantaLab ${DANFE_LAYOUT_VERSION}`);
  if (placement) {
    const image = await pdf.embedPng(logo);
    const { x, y, continuationY, width, height } = placement;
    pdf.getPages().forEach((page, index) => {
      page.drawImage(image, { x, y: index ? continuationY : y, width, height });
    });
  }
  return { ...result, pdf: await pdf.save({ useObjectStreams: false }), layoutVersion: DANFE_LAYOUT_VERSION };
}
/** Resolve only the company-provided image; never an arbitrary server-side URL. */
export async function loadDanfeLogo(value,{supabaseUrl='',fetcher=fetch}={}){
 const source=String(value||'').trim();if(!source||source==='__blank__')return null;
 if(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(source)){const bytes=Buffer.from(source.split(',')[1],'base64');if(bytes.length>2*1024*1024)throw Error('Logo muito grande.');return bytes;}
 let url;try{url=new URL(source.startsWith('/')?`https://avantalab.com.br${source}`:source);}catch{throw Error('Logo inválido.');}
 const trusted=new URL(supabaseUrl||'https://invalid.example');
 const allowed=url.protocol==='https:'&&!url.username&&!url.password&&((url.origin===trusted.origin&&url.pathname.startsWith('/storage/v1/object/'))||(url.origin==='https://avantalab.com.br'&&url.pathname.startsWith('/ofertas/')));
 if(!allowed)throw Error('Use uma imagem enviada ao sistema.');
 const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(10000)});if(!response.ok||!/^image\/(png|jpeg|webp)(;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length'))>2*1024*1024)throw Error('Não foi possível carregar o logo.');
 const reader=response.body.getReader();const parts=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2*1024*1024)throw Error('Logo muito grande.');parts.push(value);}}finally{await reader.cancel().catch(()=>{});}return Buffer.concat(parts.map(p=>Buffer.from(p)));
}
