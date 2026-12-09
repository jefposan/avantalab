import { configuracaoValidacaoPrivadaAsaas, eventoPrivadoPermitido } from '@/app/modules/ofertas/validacao-privada-asaas';
import { bancoCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';
import { carregarRecebedorPagamentoAsaas } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { conectarBancoPixAsaasSandbox, dependenciasConciliacaoPixAsaas } from '@/app/modules/ofertas/pix-asaas-sandbox';
import { processarWebhookPixAsaas } from '@/app/modules/ofertas/confirmar-pix-asaas';

export async function POST(request: Request) {
  const privado = configuracaoValidacaoPrivadaAsaas();
  const global = !privado && process.env.VERCEL_ENV === 'production' && process.env.SALDAO_ASAAS_WEBHOOKS_OFICIAIS === '1';
  const oficial = global || !!privado;
  const ambiente = oficial ? 'producao' as const : 'sandbox' as const;
  const token = oficial ? process.env.SALDAO_ASAAS_PIX_WEBHOOK_TOKEN : process.env.SALDAO_ASAAS_SANDBOX_WEBHOOK_TOKEN;
  if (!token || token.length < 32) return new Response(null, { status: 404 });
  if (!tokenWebhookAsaasValido(request.headers.get('asaas-access-token'), [token])) {
    return new Response(null, { status: 401 });
  }

  if (!global && privado && !eventoPrivadoPermitido(await request.clone().json().catch(() => null), 'PIX')) return new Response(null, { status: 200 });

  const db = oficial ? bancoCheckoutPublicoAsaas() : conectarBancoPixAsaasSandbox(
    process.env.SALDAO_ASAAS_SANDBOX_DB_URL, process.env.SALDAO_ASAAS_SANDBOX_DB_KEY,
  );
  if (!db) return new Response(null, { status: 404 });
  try {
    const conta = await carregarRecebedorPagamentoAsaas(db, ambiente, !global ? privado?.carteira : undefined);
    if (!conta) return new Response(null, { status: 503 });
    return processarWebhookPixAsaas(request, { token, ...dependenciasConciliacaoPixAsaas(db, conta.chave, ambiente) });
  } catch {
    return new Response(null, { status: 503 });
  }
}
