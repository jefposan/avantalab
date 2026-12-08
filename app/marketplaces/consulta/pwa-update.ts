const scope = '/marketplaces/consulta';
const workerUrl = `${scope}/sw.js`;
const reloadMarker = 'atualizacao';
const checkInterval = 60_000;

export function startPricePwaUpdate(currentVersion: string, canReload: () => boolean) {
  const workers = navigator.serviceWorker;
  if (!workers) return;

  let active = true;
  let checking = false;
  let reloading = false;
  let lastCheck = -Infinity;
  let availableVersion: string | null = null;
  const controller = new AbortController();
  const registration = workers.register(workerUrl, { scope, updateViaCache: 'none' }).catch(() => null);

  function reloadWhenIdle() {
    if (!active || reloading || !availableVersion || document.visibilityState !== 'visible' || !navigator.onLine || !canReload()) return;
    const target = new URL(location.href);
    const [attemptedVersion, attemptedAt] = (target.searchParams.get(reloadMarker) || '').split(':');
    if (attemptedVersion === availableVersion && Date.now() - Number(attemptedAt) < checkInterval) return;
    target.searchParams.set(reloadMarker, `${availableVersion}:${Date.now()}`);
    reloading = true;
    location.replace(target.href);
  }

  async function check() {
    if (!active || checking || reloading || document.visibilityState !== 'visible' || !navigator.onLine) return;
    if (Date.now() - lastCheck < 5_000) { reloadWhenIdle(); return; }
    lastCheck = Date.now();
    checking = true;
    try {
      const response = await fetch(workerUrl, { method: 'HEAD', cache: 'no-store', signal: controller.signal });
      const version = response.headers.get('X-Avanta-Precos-Version');
      if (!active || !response.ok || !version || !/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(version)) return;
      availableVersion = version === currentVersion ? null : version;
      if (availableVersion) {
        void registration.then(worker => worker?.update()).catch(() => undefined);
        reloadWhenIdle();
      }
    } catch {
      // Mantém a tela que já está aberta se a rede estiver indisponível.
    } finally {
      checking = false;
    }
  }

  const onVisible = () => { void check(); };
  window.addEventListener('pageshow', onVisible);
  window.addEventListener('focus', onVisible);
  window.addEventListener('online', onVisible);
  document.addEventListener('visibilitychange', onVisible);
  workers.addEventListener('controllerchange', onVisible);
  const timer = window.setInterval(onVisible, checkInterval);
  void check();

  return {
    reloadWhenIdle,
    dispose() {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('pageshow', onVisible);
      window.removeEventListener('focus', onVisible);
      window.removeEventListener('online', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
      workers.removeEventListener('controllerchange', onVisible);
    },
  };
}
