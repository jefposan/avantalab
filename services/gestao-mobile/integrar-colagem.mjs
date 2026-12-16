// O pacote mobile reutiliza a apresentação e o envio da Divulgação.
export function integrarColagemMobile(fonte) {
  const substituir = (anterior, novo) => {
    const primeira = fonte.indexOf(anterior);
    if (primeira < 0 || fonte.indexOf(anterior, primeira + anterior.length) >= 0) {
      throw Error('O contrato do card de colagem mudou. Revise a integração da Gestão Mobile.');
    }
    fonte = fonte.replace(anterior, () => novo);
  };

  substituir(
    "import CardExpandidoModal from './CardExpandidoModal';",
    "import CardExpandidoModal from './CardExpandidoModal';\nimport { useColarMateriais } from '../mobile/conteudo-vendas/colar-materiais';",
  );
  const inicio = fonte.indexOf('  const [arquivos, setArquivos]', fonte.indexOf('function ColarMateriais('));
  const fim = fonte.indexOf('  return <CardExpandidoModal aberto rotulo="Colar arquivos"', inicio);
  if (inicio < 0 || fim < 0) throw Error('Não foi possível localizar o controlador de colagem da Divulgação.');
  substituir(fonte.slice(inicio, fim), `  const { arquivos, setArquivos, aviso, preparar } = useColarMateriais(aceitarArquivoColado);

`);
  substituir('function ColarMateriais(', `function aceitarArquivoColado(arquivo: File) {
  return arquivo.size <= LIMITE_ARQUIVO_DIVULGACAO_BYTES &&
    (TIPOS_ARQUIVO_DIVULGACAO.includes(arquivo.type) || tipoMaterialArquivo(arquivo) === 'pdf');
}

function ColarMateriais(`);
  substituir('if (!lendo) preparar(Array.from(evento.clipboardData.files));', 'preparar(evento.clipboardData);');
  const inicioAcoes = fonte.indexOf('          <input ref={seletor}');
  const fimAcoes = fonte.indexOf('          {aviso && <p role="status"', inicioAcoes);
  if (inicioAcoes < 0 || fimAcoes < 0) throw Error('Não foi possível localizar as ações de colagem da Divulgação.');
  substituir(fonte.slice(inicioAcoes, fimAcoes), '');
  substituir('variante="discreto" disabled={lendo} aria-label={`Remover', 'variante="discreto" aria-label={`Remover');
  substituir("lendo ? 'Lendo arquivos copiados' : ", '');
  substituir('disabled={lendo || !arquivos.length}', 'disabled={!arquivos.length}');
  return fonte;
}
