const origemGestao = 'https://avantalab.com.br';
const catalogo = '/api/ofertas/saldao-aline';
const imagem = '/ofertas/saldao-aline/imagem';

export async function responderSaldao(request, consultar = fetch) {
  const entrada = new URL(request.url);
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
  if (entrada.pathname !== catalogo && entrada.pathname !== imagem) return new Response(null, { status: 404 });

  const alvo = new URL(origemGestao);
  alvo.pathname = entrada.pathname;
  alvo.search = entrada.search;
  try {
    const resposta = await consultar(alvo, {
      method: request.method, redirect: 'error', signal: AbortSignal.timeout(15000),
    });
    const headers = new Headers({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
    for (const nome of ['content-type','content-security-policy','x-robots-tag']) {
      const valor = resposta.headers.get(nome);
      if (valor) headers.set(nome, valor);
    }
    if (entrada.pathname === catalogo && request.method === 'GET' && resposta.ok) {
      const dados = await resposta.json();
      if (!Array.isArray(dados?.offers)) return new Response(null, { status: 502, headers });
      return Response.json({ updatedAt: dados.updatedAt, offers: dados.offers }, { headers });
    }
    return new Response(resposta.body, { status: resposta.status, headers });
  } catch {
    return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
