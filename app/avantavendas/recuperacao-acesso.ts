// Executa a partir do documento HTML, mesmo quando os scripts do React não chegam.
export const recuperacaoAcessoWebScript = `
(() => {
  let recuperar = null;
  let tentativaAutomatica = false;
  const nativo = () => Boolean(window.Capacitor?.isNativePlatform?.());
  const tentar = () => {
    if (!recuperar || nativo()) return;
    if (navigator.onLine === false) {
      tentativaAutomatica = true;
      atualizarMensagem();
      return;
    }
    const botao = document.querySelector('#app [data-vendas-tentar-acesso]');
    if (!botao || botao.disabled) return;
    const acao = recuperar;
    recuperar = null;
    tentativaAutomatica = false;
    botao.disabled = true;
    botao.querySelector('span').textContent = 'Reconectando…';
    acao();
  };
  const atualizarMensagem = () => {
    const card = document.querySelector('#app [data-vendas-recuperacao]');
    if (!card) return;
    const offline = navigator.onLine === false;
    card.querySelector('h1').textContent = offline ? 'Sem conexão' : 'Não foi possível conectar';
    card.querySelector('p').textContent = offline
      ? 'Verifique o Wi-Fi ou os dados móveis para continuar.'
      : 'Não conseguimos completar o acesso agora. Tente novamente.';
    card.querySelector('small').hidden = !offline;
  };
  window.__vendasMostrarRecuperacaoWeb = (acao, focar = false) => {
    if (nativo()) return false;
    const app = document.getElementById('app');
    const modelo = document.getElementById('vendasAccessRecoveryTemplate');
    if (!app || !modelo?.content) return false;
    recuperar = acao;
    tentativaAutomatica = navigator.onLine === false;
    app.replaceChildren(modelo.content.cloneNode(true));
    atualizarMensagem();
    const botao = app.querySelector('[data-vendas-tentar-acesso]');
    botao.addEventListener('click', tentar);
    if (focar) botao.focus({ preventScroll: true });
    return true;
  };
  window.addEventListener('offline', () => {
    if (!recuperar) return;
    tentativaAutomatica = true;
    atualizarMensagem();
  });
  const retomar = () => {
    if (tentativaAutomatica && document.visibilityState !== 'hidden' && navigator.onLine !== false) tentar();
  };
  window.addEventListener('online', retomar);
  document.addEventListener('visibilitychange', retomar);
  window.setTimeout(() => {
    // Nunca substituir cenas de autenticação já assumidas pelo aplicativo.
    if (!window.__AVANTAVENDAS_BOOTSTRAP_INICIADO__ && document.querySelector('#app [data-vendas-bootstrap-inicial]')) {
      window.__vendasMostrarRecuperacaoWeb(() => window.location.reload());
    }
  }, 12000);
})();
`;
