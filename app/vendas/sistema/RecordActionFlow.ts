'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

type Layer = {
  id: string;
  menu: boolean;
  close: () => void;
};

type SaveResult = { ok: boolean; message?: string };

type RecordActionFlow = {
  menu: string | null;
  setMenu: (id: string | null) => void;
  top: string | null;
  isTop: (id: string) => boolean;
  register: (layer: Layer) => () => void;
  complete: () => void;
};

export const RecordActionFlowContext = createContext<RecordActionFlow | null>(null);

export function useRecordActionFlow(): RecordActionFlow {
  const [menu, setMenu] = useState<string | null>(null);
  const [top, setTop] = useState<string | null>(null);
  const layers = useRef<Layer[]>([]);
  const register = useCallback((layer: Layer) => {
    layers.current = [...layers.current, layer];
    setTop(layer.id);
    return () => {
      layers.current = layers.current.filter(current => current !== layer);
      setTop(layers.current.at(-1)?.id ?? null);
    };
  }, []);
  const isTop = useCallback((id: string) => (layers.current.at(-1)?.id ?? id) === id, []);
  const complete = useCallback(() => {
    const position = layers.current.findLastIndex(layer => layer.menu);
    if (position >= 0) {
      // O próprio formulário fecha após confirmar. Encerra as etapas anteriores.
      for (const layer of layers.current.slice(position, -1).reverse()) layer.close();
    }
    setMenu(null);
  }, []);
  return useMemo(() => ({menu, setMenu, top, isTop, register, complete}), [menu, top, isTop, register, complete]);
}

export function useActionCommit(request: unknown, onClose: () => void, closeOnSave = true) {
  const flow = useContext(RecordActionFlowContext);
  const running = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => setError(''), [request]);

  const dismiss = () => {
    if (!running.current) onClose();
  };
  const commit = async (save: () => SaveResult | Promise<SaveResult>) => {
    if (running.current) return;
    running.current = true;
    setSaving(true);
    setError('');
    try {
      const result = await save();
      if (!result.ok) {
        setError(result.message || 'Não foi possível concluir esta ação.');
        return;
      }
      flow?.complete();
      if (closeOnSave) onClose();
    } catch {
      setError('Não foi possível confirmar esta ação. Confira os dados antes de tentar novamente.');
    } finally {
      running.current = false;
      setSaving(false);
    }
  };
  return { saving, error, dismiss, commit };
}
