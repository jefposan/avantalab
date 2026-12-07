import { carregarRecebedorPixAsaasSandbox } from '@/app/modules/ofertas/recebedor-pix-asaas';
import { tokenWebhookAsaasValido } from '@/app/lib/asaas-webhook-auth';
import { reconciliarPedidoPixAsaas } from '@/app/modules/ofertas/reconciliar-pix-asaas';
import { conectarBancoPixAsaasSandbox } from '@/app/modules/ofertas/pix-asaas-sandbox';

export async function POST(request: Request) {
  const token = process.env.SALDAO_ASAAS_SANDBOX_RECONCILIACAO_TOKEN;
  const pedido = process.env.SALDAO_ASAAS_SANDBOX_PEDIDO;
  if (!token || token.length < 32 || !pedido) {
    return new Response(null, { status: 404 });
  }
  if (!tokenWebhookAsaasValido(request.headers.get('authorization'), ['Bearer ' + token])) {
    return new Response(null, { status: 401 });
  }

  const db = conectarBancoPixAsaasSandbox(
    process.env.SALDAO_ASAAS_SANDBOX_DB_URL, process.env.SALDAO_ASAAS_SANDBOX_DB_KEY,
  );
  if (!db) return new Response(null, { status: 404 });
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const conta = await carregarRecebedorPixAsaasSandbox(db);
    if (!conta) return new Response(null, { status: 503, headers });
    const { data: registro, error } = await db.from('ofertas_pix_asaas')
      .select('id, referencia, clienteId:cliente_id, valorCentavos:valor_centavos, pagamento_id')
      .eq('id', pedido).maybeSingle();
    if (error) throw error;
    if (!registro) return Response.json({ resultado: 'ignorado' }, { headers });

    const resultado = await reconciliarPedidoPixAsaas(db, conta, registro);
    return Response.json({ resultado }, { status: resultado === 'indisponivel' ? 503 : resultado === 'divergente' ? 422 : 200, headers });
  } catch {
    return Response.json({ resultado: 'indisponivel' }, { status: 503, headers });
  }
}
