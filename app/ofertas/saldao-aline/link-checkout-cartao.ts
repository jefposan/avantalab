const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function enderecoCheckoutCartao(valor: unknown, checkoutId?: string) {
  if (typeof valor !== 'string') return null;
  try {
    const url = new URL(valor);
    if (!['https://asaas.com','https://www.asaas.com'].includes(url.origin) || url.username || url.password || url.hash) return null;
    const rotaComId = /^\/[0-9]{3}\/checkoutSession\/show\/([^/]+)$/.exec(url.pathname);
    const id = url.pathname === '/checkoutSession/show' ? url.searchParams.get('id') : rotaComId?.[1];
    return id && uuid.test(id) && (!checkoutId || id === checkoutId) ? url.href : null;
  } catch {
    return null;
  }
}
