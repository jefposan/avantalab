'use client';

import { useLayoutEffect } from 'react';

export default function useCorCarregamentoPerfil(cor?: string) {
  useLayoutEffect(() => {
    const raiz = document.documentElement;
    const propriedade = '--av-loading-profile-color';
    if (!cor || !/^#[0-9a-f]{6}$/i.test(cor)) return;

    raiz.style.setProperty(propriedade, cor);
    return () => {
      if (raiz.style.getPropertyValue(propriedade) === cor) {
        raiz.style.removeProperty(propriedade);
      }
    };
  }, [cor]);
}
