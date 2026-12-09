import {bancoCheckoutPublicoAsaas,checkoutPublicoAsaasAtivo} from '@/app/modules/ofertas/checkout-publico-asaas';
import {conferirCheckoutPublico} from '@/app/modules/ofertas/checkout-publico-prontidao';
import {NextResponse} from 'next/server';
import {readPublicOffers} from '@/app/modules/ofertas/server';
import {ofertaPixLocalId,simulacaoPixLocalAtiva} from '@/app/modules/ofertas/pix-local';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(request: Request){
 if(simulacaoPixLocalAtiva(request.url))return NextResponse.json({
  updatedAt:new Date().toISOString(),pixAtivo:true,
  offers:[{id:ofertaPixLocalId,name:'Oferta fictícia para teste de Pix',description:'Compra simulada',
   condition:'Novo',details:'',voltage:'',image:null,referenceCents:1500,
   online:{quantity:1,links:[{url:'https://example.invalid/oferta',marketplace:'Loja de teste',priceCents:1000}]},
   clearance:{quantity:1,priceCents:1000}}],
 },{headers:{'Cache-Control':'no-store'}});

 try {
  const ofertas = await readPublicOffers();
  const configurado = checkoutPublicoAsaasAtivo();
  const pronto = configurado ? await conferirCheckoutPublico(bancoCheckoutPublicoAsaas()) : null;
  const ativo = !!pronto;
  const fatura = ativo && process.env.SALDAO_ASAAS_FATURA_CARTAO === '1';
  const taxasCartao = fatura ? pronto?.taxasCartao : null;
  return NextResponse.json({...ofertas, ...(configurado&&!ativo?{pagamentoIndisponivel:true}:{}), ...(ativo ? {pixAtivo:true, pagamentoOficial:true} : {}),
    ...(fatura ? {faturaCartao:true, taxasCartao} : {})},
    {headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 }
 catch{return NextResponse.json({message:'Não foi possível atualizar as ofertas. Tente novamente.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
