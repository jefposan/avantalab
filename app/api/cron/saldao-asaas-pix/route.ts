import { bancoCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';
import { conectarBancoPixAsaasSandbox } from '@/app/modules/ofertas/pix-asaas-sandbox';
import { reconciliarLotePixAsaas } from '@/app/modules/ofertas/reconciliar-pix-asaas';

export const maxDuration = 60;
const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: Request) {
  const token = process.env.CRON_SECRET;
  const oficial = process.env.VERCEL_ENV === 'production' && process.env.SALDAO_ASAAS_AGENDADOR_OFICIAL === '1';
  const ambiente = oficial ? 'producao' as const : 'sandbox' as const;
  if (!token || token.length < 32 || (!oficial && process.env.SALDAO_ASAAS_FILA_SANDBOX !== '1')) {
    return new Response(null, { status: 404, headers });
  }
  if (!tokenWebhookAsaasValido(request.headers.get('authorization'), ['Bearer ' + token])) {
    return new Response(null, { status: 401, headers });
  }
  const db = oficial ? bancoCheckoutPublicoAsaas() : conectarBancoPixAsaasSandbox(
    process.env.SALDAO_ASAAS_SANDBOX_DB_URL, process.env.SALDAO_ASAAS_SANDBOX_DB_KEY,
  );
  if (!db) return new Response(null, { status: 404, headers });

  try {
    const resultado = await reconciliarLotePixAsaas(db, ambiente);
    return Response.json(resultado, { status: resultado.falhas ? 503 : 200, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
