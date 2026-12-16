'use client';

import { useCallback, useEffect, useState } from 'react';

export type LeituraColagem = { arquivos: File[] } | { indisponivel: true };

export async function lerArquivosCopiados(tipos: readonly string[]): Promise<LeituraColagem> {
  try {
    const itens = await navigator.clipboard.read();
    const arquivosLidos = await Promise.all(itens.map(async (item, indice) => {
      const mime = item.types.find((tipo) => tipos.includes(tipo));
      if (!mime) return null;
      const blob = await item.getType(mime);
      const extensao = mime.split('/')[1].replace('quicktime', 'mov');
      return new File([blob], `Material colado ${indice + 1}.${extensao}`, { type: mime });
    }));
    return { arquivos: arquivosLidos.filter((arquivo): arquivo is File => arquivo !== null) };
  } catch {
    return { indisponivel: true };
  }
}

export function useColarMateriais(leituraInicial: Promise<LeituraColagem>, aceitar: (arquivo: File) => boolean, tipos: readonly string[]) {
  const [arquivos, setArquivos] = useState<{ arquivo: File }[]>([]);
  const [leitura, setLeitura] = useState<Promise<LeituraColagem> | null>(leituraInicial);
  const lendo = leitura !== null;
  const [aviso, setAviso] = useState('');

  const preparar = useCallback((novos: File[]) => {
    const aceitos = novos.filter((arquivo) =>
      arquivo.size > 0 && aceitar(arquivo),
    );
    setArquivos((atuais) => [...atuais, ...aceitos.map((arquivo) => ({ arquivo }))]);
    setAviso(!novos.length
      ? 'Nenhum arquivo encontrado. Use Escolher arquivos se o aparelho não disponibilizar o conteúdo copiado.'
      : aceitos.length < novos.length
        ? 'Alguns arquivos foram ignorados. Use imagens, vídeos ou PDFs aceitos de até 100 MB.'
        : '');
  }, [aceitar]);

  useEffect(() => {
    if (!leitura) return;
    let ativa = true;
    void leitura.then((resultado) => {
      if (!ativa) return;
      if ('indisponivel' in resultado) {
        setAviso('Use a opção Colar do aparelho no campo ou toque em Escolher arquivos.');
      } else {
        preparar(resultado.arquivos);
      }
      setLeitura(null);
    });
    return () => { ativa = false; };
  }, [leitura, preparar]);

  const prepararManualmente = (arquivosManuais: File[]) => {
    setLeitura(null);
    preparar(arquivosManuais);
  };

  const tentarNovamente = () => {
    setAviso('');
    setLeitura(lerArquivosCopiados(tipos));
  };

  return { arquivos, setArquivos, lendo, aviso, prepararManualmente, tentarNovamente };
}
