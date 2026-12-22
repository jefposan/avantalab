import { iniciarFaturaCartaoSaldao } from '../../../../../fatura-cartao-oficial';
import { autorizarCheckoutComprador, consultarCheckoutComprador, iniciarPixComprador } from '../../../../../checkout-comprador';
import { contaCompradorAtiva, consultarContaComprador, consultarMinhasCompras, verificarCelularComprador } from '../../../../../conta-comprador-servidor';
import { consultarCheckoutPublicoAsaas, iniciarCheckoutPublicoAsaas } from '@/app/modules/ofertas/checkout-publico-asaas';
import { emitirFaturaSandbox, faturaSandboxConfirmada } from '../../../../../cartao-sandbox-local';
import { calcularParcelamento } from '@/app/modules/ofertas/parcelamento-cartao';
import QRCode from 'qrcode';
import { ofertaLocal, origemPagamentoLocal, taxasCartaoLocal, pagamentoLocalAtivo, pagamentosLocais, pedidoLocalValido, estoqueSimulacao } from '../../../../../pagamento-local';

const headers = { 'Cache-Control': 'no-store' };
const payload = 'SIMULAÇÃO — ESTE CÓDIGO NÃO PERMITE PAGAMENTO';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const area = url.searchParams.get('area');
  if (area === 'conta') return consultarContaComprador(request);
  if (area === 'minhas-compras') return consultarMinhasCompras(request);
  if (!pagamentoLocalAtivo(url)) {
    return contaCompradorAtiva() ? consultarCheckoutComprador(request) : consultarCheckoutPublicoAsaas(request);
  }
  const id = url.searchParams.get('pedido');
  const pedido = pedidoLocalValido(id) && pagamentosLocais.get(id);
  if (!pedido) return new Response(null, { status: 404, headers });
  if (!pedido.confirmado && pedido.emissaoSandbox && id) {
    try {
      const fatura = await pedido.emissaoSandbox;
      if (fatura && await faturaSandboxConfirmada(id, fatura)) pedido.confirmado = true;
    } catch {
      return new Response(null, { status: 503, headers });
    }
  }
  return Response.json({ status: pedido.confirmado ? 'confirmado' : 'PENDING' }, { headers });
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get('area') === 'conta') return verificarCelularComprador(request);
  if (!pagamentoLocalAtivo(url)) {
    const origem = request.headers.get('origin') === 'https://avantalab.com.br'
      ? 'https://avantalab.com.br' : 'https://avanta-saldao-aline.vercel.app';
    if (request.headers.get('origin') !== origem) return new Response(null, { status: 403, headers });
    const exigirConta = contaCompradorAtiva();
    const faturaCartao = process.env.SALDAO_ASAAS_FATURA_CARTAO === '1';
    if (exigirConta || faturaCartao) {
      const corpo = await request.clone().text();
      if (corpo.length > 4096) return new Response(null, { status: 413, headers });
      let dados;
      try { dados = JSON.parse(corpo); } catch { return new Response(null, { status: 400, headers }); }
      if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return new Response(null, { status: 400, headers });
      if (exigirConta) {
        const comprador = await autorizarCheckoutComprador(request);
        if (comprador instanceof Response) return comprador;
        if (dados.metodo === 'PIX') return iniciarPixComprador(dados, comprador);
        if (dados.metodo !== 'CREDIT_CARD' || !faturaCartao) return new Response(null, { status: 422, headers });
        return iniciarFaturaCartaoSaldao(request, { ...dados, nome: comprador.nome }, comprador.id);
      }
      if (dados.metodo === 'CREDIT_CARD') return iniciarFaturaCartaoSaldao(request, dados);
    }
    return iniciarCheckoutPublicoAsaas(request, origem);
  }
  if (request.headers.get('origin') !== origemPagamentoLocal(request)) return new Response(null, { status: 403, headers });
  const dados = await request.json().catch(() => null);
  if (!pedidoLocalValido(dados?.tentativa) || dados.oferta !== ofertaLocal.id ||
      !['PIX','CREDIT_CARD'].includes(dados.metodo) || !['online','saldao'].includes(dados.canal)) {
    return new Response(null, { status: 400, headers });
  }
  const taxas = taxasCartaoLocal();
  const plano = dados.metodo === 'CREDIT_CARD'
    ? calcularParcelamento(ofertaLocal.clearance!.priceCents!, dados.parcelas ?? 1, dados.parcelas > 6 ? taxas.ateDez : taxas.ateSeis)
    : null;
  if (dados.metodo === 'CREDIT_CARD' && !plano) return new Response(null, { status: 400, headers });
  const pedido = dados.tentativa;
  const anterior = pagamentosLocais.get(pedido);
  if (anterior && (anterior.metodo !== dados.metodo || anterior.parcelas !== plano?.quantidade || anterior.canal !== dados.canal)) return new Response(null, { status: 409, headers });
  if (anterior?.confirmado) return Response.json({ pedido, status: 'confirmado' }, { headers });
  if (!anterior && estoqueSimulacao[dados.canal as 'online' | 'saldao'] < 1) return Response.json({ mensagem: 'Estoque de teste esgotado.' }, { status: 409, headers });
  const registro: NonNullable<typeof anterior> = anterior ?? { metodo: dados.metodo, confirmado: false, canal: dados.canal, parcelas: plano?.quantidade, total: plano?.total };
  if (!anterior) pagamentosLocais.set(pedido, registro);
  if (plano && process.env.AVANTA_PWA_SIMULACAO_SEM_COBRANCA !== '1' && process.env.SALDAO_CARTAO_SANDBOX_CHAVE_ARQUIVO) {
    registro.emissaoSandbox ??= emitirFaturaSandbox(pedido, plano);
    try {
      if (!await registro.emissaoSandbox) return new Response(null, { status: 503, headers });
    } catch {
      return Response.json({ mensagem: 'Não foi possível emitir a fatura de homologação.' }, { status: 503, headers });
    }
  }
  if (dados.metodo === 'CREDIT_CARD') {
    const destino = new URL('/ofertas/saldao-aline/cartao-teste', origemPagamentoLocal(request));
    destino.searchParams.set('pedido', pedido);
    return Response.json({ pedido, status: 'PENDING', url: destino.href }, { headers });
  }
  const imagem = await QRCode.toDataURL(payload, { width: 256, margin: 2 });
  return Response.json({ pedido, status: 'PENDING', payload, encodedImage: imagem.split(',')[1] }, { headers });
}
