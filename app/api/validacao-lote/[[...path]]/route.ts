import {NextRequest,NextResponse} from 'next/server';
import {loteRequestDestination} from '@/app/lib/lote-preview-routing.mjs';
import {protegerApiPorLiberacao} from '@/app/lib/acessos-usuario-servidor';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=180;
const hop=['host','connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade','content-length'];
async function relay(request:NextRequest,context:{params:Promise<{path?:string[]}>}){
 try{
  const parts=(await context.params).path??[],id=parts[0];
  const path='/'+parts.slice(1).map(encodeURIComponent).join('/');
  const target=loteRequestDestination({config:process.env.AVANTA_LOTE_PREVIEW_CONFIG,hash:process.env.AVANTA_LOTE_SHA,projectId:process.env.VERCEL_PROJECT_ID,deploymentHost:process.env.VERCEL_URL,requestUrl:request.url,host:request.headers.get('host'),id,path});
  if(!target)return new NextResponse(null,{status:404});
  const body=['GET','HEAD'].includes(request.method)?undefined:await request.arrayBuffer();
  if(path.startsWith('/api/')){
   const original=new URL(request.url);original.pathname=path;
   const denial=await protegerApiPorLiberacao(new NextRequest(original,{method:request.method,headers:request.headers,body}));
   if(denial)return denial;
  }
  const headers=new Headers(request.headers);for(const name of hop)headers.delete(name);
  headers.delete('x-vercel-protection-bypass');
  const bypass=process.env[target.bypassEnv];if(bypass)headers.set('x-vercel-protection-bypass',bypass);
  headers.set('accept-encoding','identity');headers.set('x-forwarded-host',request.headers.get('host')??'');headers.set('x-forwarded-proto','https');
  const upstream=await fetch(target.destination,{method:request.method,headers,body,redirect:'manual',cache:'no-store',signal:AbortSignal.any([request.signal,AbortSignal.timeout(150000)])});
  const output=new Headers(upstream.headers);for(const name of [...hop,'content-encoding','x-vercel-protection-bypass'])output.delete(name);
  for(const name of [...output.keys()])if(name.startsWith('x-middleware-request-'))output.delete(name);
  const cookies=upstream.headers.getSetCookie();output.delete('set-cookie');
  for(const cookie of cookies)if(!/^(?:__?vercel|x-vercel-protection)/i.test(cookie))output.append('set-cookie',cookie.replace(/;\s*Domain=[^;]+/i,''));
  const location=output.get('location');if(location){const url=new URL(location,target.destination);if(url.origin===target.destination.origin){const root=new URL(request.url);root.pathname=url.pathname;root.search=url.search;root.hash=url.hash;output.set('location',root.href);}}
  output.set('cache-control','no-store');output.set('x-avanta-lote-modulo',id);
  return new Response(request.method==='HEAD'?null:upstream.body,{status:upstream.status,statusText:upstream.statusText,headers:output});
 }catch{return NextResponse.json({mensagem:'Não foi possível acessar o candidato do módulo para validação.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
export {relay as GET,relay as POST,relay as PUT,relay as PATCH,relay as DELETE,relay as HEAD,relay as OPTIONS};
