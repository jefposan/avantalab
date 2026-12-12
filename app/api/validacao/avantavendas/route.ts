import {createAvantavendasPreviewCookie} from '@/services/avantavendas/preview-cookie.mjs';
import {avantavendasPreviewCookie} from '@/services/avantavendas/management-routing.mjs';
import {NextResponse} from 'next/server';
import {autenticarPerfilCobranca} from '@/app/lib/cobranca-servidor';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const body=await request.json().catch(()=>null);
 const companyId=body?.companyId;
 if(typeof companyId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(companyId))return NextResponse.json({message:'Selecione o perfil empresarial.'},{status:400});
 const acesso=await autenticarPerfilCobranca(request,companyId,true);
 if(!acesso)return NextResponse.json({message:'Acesso não autorizado.'},{status:403});
 if(body?.mode!=='exit'&&process.env.AVANTAVENDAS_APP_INDEPENDENTE==='1')return NextResponse.json({message:'AvantaVendas já utiliza o projeto independente. Acesse pelo menu da Gestão.'},{status:410});
 if(body?.mode!=='exit'){
  const {data,error}=await acesso.db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id',companyId).eq('modulo_id','vendas_mobile').maybeSingle();
  if(error||!data?.ativo||(data.expira_em&&(!Number.isFinite(Date.parse(data.expira_em))||Date.parse(data.expira_em)<=Date.now())))return NextResponse.json({message:'AvantaVendas não está disponível neste perfil.'},{status:403});
 }
 if(body?.mode!=='exit'&&!process.env.AVANTAVENDAS_PREVIEW_BYPASS)return NextResponse.json({message:'Preview indisponível.'},{status:503});
 const result=NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store, private'}});
 result.cookies.set(avantavendasPreviewCookie,body?.mode==='exit'?'':createAvantavendasPreviewCookie(process.env.AVANTAVENDAS_PREVIEW_BYPASS),{domain:'avantalab.com.br',httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:body?.mode==='exit'?0:1800});
 return result;
}
