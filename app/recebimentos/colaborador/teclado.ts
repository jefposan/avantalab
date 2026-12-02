const MARGEM_CAMPO = 12;
const REDUCAO_MINIMA_TECLADO = 96;
const CAMPOS_DIGITAVEIS = ':is(input, textarea):read-write:not([inputmode="none"])';

export function acompanharCamposComTeclado(raiz: HTMLElement, cabecalho: string, rodape: string) {
  const viewport = window.visualViewport;
  const aparelhoDeToque = window.matchMedia('(any-pointer: coarse)');
  let alturaNormal = viewport?.height ?? window.innerHeight;
  let larguraAnterior = viewport?.width ?? window.innerWidth;
  let alturaAnterior = alturaNormal;
  let topoAnterior = viewport?.offsetTop ?? 0;
  let tecladoAberto = false;
  let quadro: number | undefined;
  let focoMudou = true;

  function atualizar() {
    quadro = undefined;
    const altura = viewport?.height ?? window.innerHeight;
    const largura = viewport?.width ?? window.innerWidth;
    const topo = viewport?.offsetTop ?? 0;
    const semZoom = (viewport?.scale ?? 1) === 1;
    const ativo = document.activeElement;
    const campo = ativo?.matches(CAMPOS_DIGITAVEIS) && raiz.contains(ativo) ? ativo : null;
    const haviaTeclado = tecladoAberto;
    if (largura !== larguraAnterior || (!campo && !haviaTeclado)) alturaNormal = altura;
    const areaCoberta = Math.max(0, window.innerHeight - altura);
    tecladoAberto = aparelhoDeToque.matches && semZoom && Boolean(campo || haviaTeclado)
      && Math.max(areaCoberta, alturaNormal - altura) >= REDUCAO_MINIMA_TECLADO;

    raiz.toggleAttribute('data-teclado-aberto', tecladoAberto);
    if (tecladoAberto) raiz.style.setProperty('--espaco-teclado', `${Math.ceil(areaCoberta + MARGEM_CAMPO)}px`);
    else raiz.style.removeProperty('--espaco-teclado');

    const deveRolar = focoMudou || altura !== alturaAnterior || topo !== topoAnterior;
    focoMudou = false;
    alturaAnterior = altura;
    larguraAnterior = largura;
    topoAnterior = topo;
    if (!campo || !semZoom || !deveRolar) return;

    const fimCabecalho = raiz.querySelector(cabecalho)?.getBoundingClientRect().bottom ?? topo;
    const inicioRodape = tecladoAberto
      ? topo + altura
      : raiz.querySelector(rodape)?.getBoundingClientRect().top ?? topo + altura;
    const inicio = Math.max(topo, fimCabecalho) + MARGEM_CAMPO;
    const fim = Math.min(topo + altura, inicioRodape) - MARGEM_CAMPO;
    const campoRect = campo.getBoundingClientRect();
    if (fim <= inicio) return;

    if (campoRect.top < inicio) {
      window.scrollBy({ top: campoRect.top - inicio, behavior: 'instant' });
    } else if (campoRect.bottom > fim) {
      // Em telas muito baixas, priorize o começo do campo para que ele continue editável.
      window.scrollBy({ top: Math.min(campoRect.bottom - fim, campoRect.top - inicio), behavior: 'instant' });
    }
  }

  function agendar() {
    quadro ??= window.requestAnimationFrame(atualizar);
  }

  function acompanharFoco() {
    focoMudou = true;
    agendar();
  }

  raiz.addEventListener('focusin', acompanharFoco);
  raiz.addEventListener('focusout', acompanharFoco);
  window.addEventListener('resize', agendar);
  viewport?.addEventListener('resize', agendar);
  viewport?.addEventListener('scroll', agendar);
  agendar();
  return () => {
    if (quadro !== undefined) window.cancelAnimationFrame(quadro);
    raiz.removeEventListener('focusin', acompanharFoco);
    raiz.removeEventListener('focusout', acompanharFoco);
    window.removeEventListener('resize', agendar);
    viewport?.removeEventListener('resize', agendar);
    viewport?.removeEventListener('scroll', agendar);
    raiz.removeAttribute('data-teclado-aberto');
    raiz.style.removeProperty('--espaco-teclado');
  };
}
