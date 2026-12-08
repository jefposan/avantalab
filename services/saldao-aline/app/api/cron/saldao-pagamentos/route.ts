import { bancoCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { reconciliarLoteCartaoOficial, reconciliarLotePixAsaas } from '@/app/modules/ofertas/reconciliar-pix-asaas';

export const maxDuration = 90;

export async function GET(request: Request) {
  const token = process.env.CRON_SECRET;
  if (!token || request.headers.get('authorization') !== `Bearer ${token}`) {
    return new Response(null, { status: 401 });
  }
  const db = process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL === '1' ? bancoCheckoutPublicoAsaas() : null;
  if (!db) return new Response(null, { status: 404 });
  const resultados = await Promise.allSettled([reconciliarLotePixAsaas(db, 'producao'), reconciliarLoteCartaoOficial(db)]);
  const falhou = resultados.some(result => result.status === 'rejected' || result.value.falhas > 0);
  return Response.json(resultados.map(result => result.status === 'fulfilled' ? result.value : null),
    { status: falhou ? 503 : 200 });
}
