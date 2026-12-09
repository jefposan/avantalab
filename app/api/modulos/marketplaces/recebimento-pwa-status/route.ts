import {OFFERS_COMPANY} from '@/app/modules/ofertas/catalog';
import {authorizeMarketplace,MarketplaceError,managementFailure} from '@/app/modules/marketplaces/services/management-access';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=20;
export async function GET(request:Request){
 try{
  const empresa=new URL(request.url).searchParams.get('empresaId');
  if(empresa!==OFFERS_COMPANY)throw new MarketplaceError(404,'unavailable','Recebimento no PWA indisponível para este perfil.');
  await authorizeMarketplace(request,empresa,'connections');
  const response=await fetch('https://avanta-saldao-aline.vercel.app/api/ofertas/saldao-aline',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new MarketplaceError(503,'pwa_status_unavailable','Não foi possível conferir a situação atual das compras no PWA.');
  const data=await response.json();
  if(!Array.isArray(data?.offers))throw new MarketplaceError(503,'pwa_status_unavailable','O PWA não confirmou a situação das compras.');
  return Response.json({pix:data.pixAtivo===true,cartao:data.pagamentoOficial===true,consultadoEm:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return managementFailure(error);}
}
