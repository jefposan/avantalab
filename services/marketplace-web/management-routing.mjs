const retainedOperation = 'precos|recebimento-pix|produtos/qualidade/ia|conexoes/(?:mercado-livre/(?:iniciar|callback|renovar)|magalu/(?:iniciar|callback))';
const forwardedOperation = `(?!(?:${retainedOperation})(?:/|$)).+`;
const forwarded = new RegExp(`^${forwardedOperation}$`);

const marketplaceOrigin = 'https://avanta-anuncios-marketplaces.vercel.app';
export const marketplaceRoutes = [
  { source: '/marketplaces', destination: marketplaceOrigin + '/marketplaces' },
  {
    source: `/api/modulos/marketplaces/:operation(${forwardedOperation})`,
    destination: marketplaceOrigin + '/api/modulos/marketplaces/:operation',
  },
  {
    source: '/marketplace-assets/_next/:path*',
    destination: marketplaceOrigin + '/marketplace-assets/_next/:path*',
  },
];

export function isForwardedRoute(file) {
  if (file === 'app/marketplaces/page.tsx') return true;
  const match = /^app\/api\/modulos\/marketplaces\/(.+)\/route\.[jt]s$/.exec(file);
  return Boolean(match && !match[1].startsWith('validacao-') && forwarded.test(match[1]));
}

export const avantaprecosPage = '/marketplaces/consulta';
export const avantaprecosApi = '/api/modulos/marketplaces/precos';
export const avantaprecosAssets = '/avantaprecos-assets';
const pricePages = [avantaprecosPage, `${avantaprecosPage}/manifest.webmanifest`, `${avantaprecosPage}/sw.js`];

export function isAvantaprecosRoute(file) {
  if (!/\/(?:page\.tsx|route\.ts)$/.test(file)) return false;
  const route = file.replace(/^app\//, '/').replace(/\/(?:page\.tsx|route\.ts)$/, '');
  return pricePages.includes(route) || route === avantaprecosApi || route.startsWith(avantaprecosApi + '/');
}

export function avantaprecosRoutes(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('AVANTAPRECOS_ORIGIN deve apontar para a origem HTTPS do projeto independente.');
  }
  return [...pricePages, avantaprecosApi, avantaprecosApi + '/:path*', avantaprecosAssets + '/_next/:path*']
    .map(source => ({ source, destination: url.origin + source }));
}
