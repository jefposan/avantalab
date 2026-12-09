export const pwaOrigin = 'https://avanta-saldao-aline.vercel.app';
export const pwaPage = '/ofertas/saldao-aline';
export const pwaApi = '/api/ofertas/saldao-aline';
const pageRoutes = [pwaPage, `${pwaPage}/manifest.webmanifest`, `${pwaPage}/sw.js`, `${pwaPage}/imagem`, `${pwaPage}/informacoes/[documento]`];
export const pwaAssets = ['aline-192.png', 'aline-512.png', 'aline-logo.png', 'ofertas-saldao-aline-compartilhar-v1.jpg'];

// Explicit routes only: OAuth, management, payment webhooks and other storefronts stay at their current origin.
export function saldaoRoutes(value = pwaOrigin) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SALDAO_PWA_ORIGIN deve apontar para a origem HTTPS do projeto independente.');
  }
  return [pwaPage, `${pwaPage}/manifest.webmanifest`, `${pwaPage}/sw.js`, `${pwaPage}/imagem`, `${pwaPage}/informacoes/:documento`,
    pwaApi, `${pwaApi}/pix`, '/saldao-assets/_next/:path*', ...pwaAssets.map(file => '/ofertas/' + file)]
    .map(source => ({ source, destination: url.origin + source }));
}

export function isSaldaoRoute(file) {
  const match = /^app(\/.+)\/(?:page\.tsx|route\.tsx?)$/.exec(file);
  return Boolean(match && (pageRoutes.includes(match[1]) || [pwaApi, `${pwaApi}/pix`].includes(match[1])));
}
