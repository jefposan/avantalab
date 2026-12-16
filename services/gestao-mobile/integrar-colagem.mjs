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
    "import CardExpandidoModal from './CardExpandidoModal';\nimport { lerArquivosCopiados, useColarMateriais, type LeituraColagem } from '../mobile/conteudo-vendas/colar-materiais';",
  );
  substituir(
    'const [destinoColagem, setDestinoColagem] = useState<string | null>(null);',
    'const [destinoColagem, setDestinoColagem] = useState<{ pastaId: string; leitura: Promise<LeituraColagem> } | null>(null);',
  );
  substituir(
    'setDestinoColagem(pastaAtivaObjeto.id);',
    'setDestinoColagem({ pastaId: pastaAtivaObjeto.id, leitura: lerArquivosCopiados(TIPOS_ARQUIVO_DIVULGACAO) });',
  );
  substituir(
    'destinoColagem === pastaAtivaObjeto.id && <ColarMateriais\n            key={`${empresaId}:${destinoColagem}`}',
    'destinoColagem?.pastaId === pastaAtivaObjeto.id && <ColarMateriais\n            key={`${empresaId}:${destinoColagem.pastaId}`}\n            leituraInicial={destinoColagem.leitura}',
  );
  substituir('function ColarMateriais({ pasta, darkMode', 'function ColarMateriais({ pasta, leituraInicial, darkMode');
  substituir('  pasta: Pasta;\n  darkMode: boolean;', '  pasta: Pasta;\n  leituraInicial: Promise<LeituraColagem>;\n  darkMode: boolean;');
  const inicio = fonte.indexOf('  const [arquivos, setArquivos]', fonte.indexOf('function ColarMateriais('));
  const fim = fonte.indexOf('  return <CardExpandidoModal aberto rotulo="Colar arquivos"', inicio);
  if (inicio < 0 || fim < 0) throw Error('Não foi possível localizar o controlador de colagem da Divulgação.');
  substituir(fonte.slice(inicio, fim), `  const seletor = useRef<HTMLInputElement>(null);
  const { arquivos, setArquivos, lendo, aviso, prepararManualmente, tentarNovamente } =
    useColarMateriais(leituraInicial, aceitarArquivoColado, TIPOS_ARQUIVO_DIVULGACAO);

`);
  substituir('function ColarMateriais(', `function aceitarArquivoColado(arquivo: File) {
  return arquivo.size <= LIMITE_ARQUIVO_DIVULGACAO_BYTES &&
    (TIPOS_ARQUIVO_DIVULGACAO.includes(arquivo.type) || tipoMaterialArquivo(arquivo) === 'pdf');
}

function ColarMateriais(`);
  substituir('if (!lendo) preparar(Array.from(evento.clipboardData.files));', 'prepararManualmente(Array.from(evento.clipboardData.files));');
  substituir("preparar(Array.from(evento.currentTarget.files || []));", 'if (evento.currentTarget.files?.length) prepararManualmente(Array.from(evento.currentTarget.files));');
  substituir("onClick={() => void colar()}>{lendo ? 'Lendo…' : 'Colar'}", 'onClick={tentarNovamente}>Tentar colar de novo');
  substituir('disabled={lendo} onClick={() => seletor.current?.click()}', 'onClick={() => seletor.current?.click()}');
  substituir('{aviso && <p role="status" className={`mt-2 text-xs ${suave}`}>{aviso}</p>}', "{(lendo || aviso) && <p role=\"status\" className={`mt-2 text-xs ${suave}`}>{lendo ? 'Lendo arquivos copiados…' : aviso}</p>}");
  substituir("lendo ? 'Lendo arquivos copiados' :", '!lendo &&');
  return fonte;
}
