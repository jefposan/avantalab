'use client';

import { useState } from 'react';

export function useColarMateriais(aceitar: (arquivo: File) => boolean) {
  const [arquivos, setArquivos] = useState<{ arquivo: File }[]>([]);
  const [aviso, setAviso] = useState('');

  const preparar = (dados: DataTransfer) => {
    const novos = Array.from(dados.files);
    if (!novos.length) {
      for (const item of Array.from(dados.items)) {
        if (item.kind !== 'file') continue;
        const arquivo = item.getAsFile();
        if (arquivo) novos.push(arquivo);
      }
    }
    const aceitos = novos.filter((arquivo) => arquivo.size > 0 && aceitar(arquivo));
    setArquivos((atuais) => [...atuais, ...aceitos.map((arquivo) => ({ arquivo }))]);
    setAviso(!novos.length
      ? 'Nenhum arquivo encontrado. Copie uma imagem, um vídeo ou um PDF e cole no campo.'
      : aceitos.length < novos.length
        ? 'Alguns arquivos foram ignorados. Use imagens, vídeos ou PDFs aceitos de até 100 MB.'
        : '');
  };

  return { arquivos, setArquivos, aviso, preparar };
}
