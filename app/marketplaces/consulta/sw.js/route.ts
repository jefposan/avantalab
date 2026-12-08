import { APP_VERSION } from '@/app/lib/version';

export const dynamic = 'force-dynamic';

export async function GET() {
  const code = `
const CACHE = 'avantalab-marketplaces-mobile-${APP_VERSION}';
const PREFIX = 'avantalab-marketplaces-mobile-';
const SHELL = ['/marketplaces/consulta', '/marketplaces/consulta/manifest.webmanifest', '/images/avantalab-positivo-com-slogan-20261110.webp', '/images/marketplaces-mobile-icon-180.png', '/images/marketplaces-mobile-icon-192.png', '/images/marketplaces-mobile-icon-512.png'];
self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' }))))).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname !== '/marketplaces/consulta') return;
  const shell = '/marketplaces/consulta';
  event.respondWith(fetch(new Request(event.request, { cache: 'no-store' })).then((response) => {
    if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(shell, copy)).catch(() => undefined));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(shell)) || Response.error();
  }));
});
self.addEventListener('message', (event) => { if (event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
`;
  return new Response(code, {
    headers: {
      'X-Avanta-Precos-Version': APP_VERSION,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Type': 'application/javascript; charset=utf-8',
      'Service-Worker-Allowed': '/marketplaces/consulta',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
