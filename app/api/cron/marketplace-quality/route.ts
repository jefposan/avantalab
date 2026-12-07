import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';
import {refreshQualityBatch} from '@/app/modules/marketplaces/services/quality-cache';
import {reconciliarLotePixAsaas} from '@/app/modules/ofertas/reconciliar-pix-asaas';
import {bancoCheckoutPublicoAsaas} from '@/app/modules/ofertas/checkout-publico-asaas';
export const runtime='nodejs';
export const maxDuration=60;
export async function GET(request:Request){
 if(!process.env.CRON_SECRET||request.headers.get('authorization')!==`Bearer ${process.env.CRON_SECRET}`)return NextResponse.json({message:'Acesso não autorizado.'},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return NextResponse.json({message:'Atualização indisponível.'},{status:503});
 const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const bancoPix = process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL === '1' ? bancoCheckoutPublicoAsaas() : null;
 const qualidade = refreshQualityBatch(db,randomUUID());
 const pix = bancoPix ? reconciliarLotePixAsaas(bancoPix,'producao') : null;
 if (!pix) {
  try { return NextResponse.json(await qualidade); }
  catch { return NextResponse.json({message:'A atualização diária será retomada na próxima execução.'},{status:503}); }
 }
 const [anuncios,reconciliacao] = await Promise.allSettled([qualidade,pix]);
 const ok = anuncios.status === 'fulfilled' && reconciliacao.status === 'fulfilled' && reconciliacao.value.falhas === 0;
 return NextResponse.json({
  qualidade: anuncios.status === 'fulfilled' ? anuncios.value : null,
  pix: reconciliacao.status === 'fulfilled' ? reconciliacao.value : null,
 }, { status: ok ? 200 : 503 });
}
