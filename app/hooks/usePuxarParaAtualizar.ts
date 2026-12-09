'use client';
import {useEffect, useState} from 'react';

/** Atualiza ao soltar um gesto vertical iniciado no topo, sem disputar formulários e modais. */
export default function usePuxarParaAtualizar(atualizar: () => Promise<void>, bloqueado: boolean) {
  const [distancia, setDistancia] = useState(0);
  useEffect(() => {
    if (bloqueado) return;
    let inicio: {x: number; y: number} | null = null;
    let deslocamento = 0;
    const limpar = () => { inicio = null; deslocamento = 0; setDistancia(0); };
    const comecar = (evento: TouchEvent) => {
      if (window.scrollY > 1 || evento.touches.length !== 1 || !(evento.target instanceof Element) ||
        evento.target.closest('input,textarea,select,[contenteditable="true"],[data-no-pull-refresh],[role="dialog"],[role="alertdialog"]') || document.querySelector('[role="dialog"],[role="alertdialog"]')) return;
      inicio = {x: evento.touches[0].clientX, y: evento.touches[0].clientY};
    };
    const mover = (evento: TouchEvent) => {
      if (!inicio) return;
      if (evento.touches.length !== 1 || window.scrollY > 1) { limpar(); return; }
      const dx = evento.touches[0].clientX - inicio.x, dy = evento.touches[0].clientY - inicio.y;
      if (dy < 0 || Math.abs(dx) > Math.abs(dy)) { limpar(); return; }
      deslocamento = Math.min(90, dy / 2);
      if (dy > 10 && evento.cancelable) evento.preventDefault();
      setDistancia(deslocamento);
    };
    const soltar = (evento: TouchEvent) => { const pronto = deslocamento >= 60; if (deslocamento > 5 && evento.cancelable) evento.preventDefault(); limpar(); if (pronto) void atualizar(); };
    window.addEventListener('touchstart', comecar, {passive: true});
    window.addEventListener('touchmove', mover, {passive: false});
    window.addEventListener('touchend', soltar, {passive: false});
    window.addEventListener('touchcancel', limpar);
    return () => { window.removeEventListener('touchstart', comecar); window.removeEventListener('touchmove', mover); window.removeEventListener('touchend', soltar); window.removeEventListener('touchcancel', limpar); };
  }, [atualizar, bloqueado]);
  return bloqueado ? 0 : distancia;
}
