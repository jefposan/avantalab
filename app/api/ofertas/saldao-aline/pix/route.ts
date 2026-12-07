import { consultarCheckoutPublicoAsaas, iniciarCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import QRCode from 'qrcode';
import { ofertaPixLocalId, simulacaoPixLocalAtiva } from '@/app/modules/ofertas/pix-local';

const headers = { 'Cache-Control': 'no-store' };
const codigoFicticio = 'PIX FICTÍCIO — CÓDIGO INDISPONÍVEL PARA PAGAMENTO';
const estados = new Map<string, { criado: number; cenario: 'confirmado' | 'cancelado'; canal: string }>();

async function consultarSandboxLocal(request: Request, dados?: unknown) {
  const token = process.env.AVANTA_PIX_TESTE_BRIDGE_TOKEN;
  if (!token) return null;
  const destino = new URL('http://127.0.0.1:4220/interno/pix');
  if (request.method === 'GET') destino.search = new URL(request.url).search;
  try {
    const resposta = await fetch(destino, {
      method: request.method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(13000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      ...(request.method === 'POST' ? { body: JSON.stringify(dados) } : {}),
    });
    if (!resposta.ok) return new Response(null, { status: resposta.status, headers });
    return Response.json(await resposta.json(), { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

export async function POST(request: Request) {
  if (!simulacaoPixLocalAtiva(request.url)) return iniciarCheckoutPublicoAsaas(request);
  const dados = await request.json().catch(() => null);
  if (dados?.oferta !== ofertaPixLocalId || !['online', 'saldao'].includes(dados.canal) ||
      typeof dados.tentativa !== 'string' || !/^[0-9a-f-]{36}$/i.test(dados.tentativa)) {
    return new Response(null, { status: 400, headers });
  }
  const respostaSandbox = await consultarSandboxLocal(request, dados);
  if (respostaSandbox) return respostaSandbox;
  const pedido = estados.get(dados.tentativa);
  if (pedido && pedido.canal !== dados.canal) return new Response(null, { status: 409, headers });
  if (!pedido) {
    estados.set(dados.tentativa, {
      criado: Date.now(),
      cenario: dados.canal === 'online' ? 'confirmado' : 'cancelado',
      canal: dados.canal,
    });
  }
  const imagem = await QRCode.toDataURL(codigoFicticio, { width: 256, margin: 2 });
  return Response.json({
    pedido: dados.tentativa, status: 'PENDING',
    encodedImage: imagem.slice(imagem.indexOf(',') + 1), payload: codigoFicticio,
  }, { headers });
}

export async function GET(request: Request) {
  if (!simulacaoPixLocalAtiva(request.url)) return consultarCheckoutPublicoAsaas(request);
  const respostaSandbox = await consultarSandboxLocal(request);
  if (respostaSandbox) return respostaSandbox;
  const id = new URL(request.url).searchParams.get('pedido');
  const pedido = id && estados.get(id);
  if (!pedido) return new Response(null, { status: 404, headers });
  return Response.json({
    status: Date.now() - pedido.criado >= 8000 ? pedido.cenario : 'PENDING',
  }, { headers });
}
