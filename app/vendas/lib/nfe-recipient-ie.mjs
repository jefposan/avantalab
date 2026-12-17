// NT 2025.001 v1.03, E16a-30; histórico de implantação para ES e RJ.
const UFS_NT_2025_001 = new Set('AL AM BA CE DF GO MG MS MT PB PE RN RS SE SP'.split(' '));
const UFS_MOC_ANTERIOR = new Set('AM BA CE GO MG MS MT PA PE RN SE SP'.split(' '));
const UFS_IMPLANTACAO_NOVEMBRO = new Set(['ES', 'RJ']);
const CSOSN_EXCECAO_805 = new Set(['103', '300', '400']);

export function situacaoIeDestinatario(perfil, inscricao) {
  const texto = String(perfil ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
  if (['nao contribuinte', 'nao_contribuinte', '9'].includes(texto)) return '9';
  if (['contribuinte isento', 'contribuinte_isento', 'isento', '2'].includes(texto)) return '2';
  if (['contribuinte icms', 'contribuinte_icms', 'contribuinte', '1'].includes(texto)) return '1';
  return String(inscricao ?? '').trim().toLowerCase() === 'isento' ? '2' : '9';
}

export function validarConsumidorFinalNfe({ indicador, consumidorFinal, destino, direcao }) {
  if (indicador === '9' && !consumidorFinal && direcao === '1' && ['1', '2'].includes(destino)) {
    return {
      code: 'NFE-E16a-40', field: 'recipient.consumerFinal',
      message: 'A NF-e de saída nacional para destinatário não contribuinte exige Consumidor final = Sim (regra 696). Confira a finalidade da compra e os dados do destinatário.',
    };
  }
  return null;
}

export function validarIsentoNoXmlNfe({ indicador, uf, destino, dataEmissao, ambiente, itens, simplesNacional }) {
  if (indicador !== '2' || !['1', '2'].includes(destino) || !/^\d{4}-\d{2}-\d{2}$/.test(dataEmissao)) return null;
  if (ambiente === 'producao' && dataEmissao < '2016-07-01') return null;
  const dataInicio = ambiente === 'homologacao' ? '2025-06-02' : '2025-09-01';
  const lista = dataEmissao >= dataInicio ? UFS_NT_2025_001 : UFS_MOC_ANTERIOR;
  const internaVigente = ambiente === 'homologacao' ? dataEmissao >= '2025-09-08' : dataEmissao >= '2025-10-13';
  const inicioEsRj = ambiente === 'homologacao' ? '2025-10-20' : '2025-11-03';
  const ufRestringe = lista.has(uf) || (dataEmissao >= inicioEsRj && UFS_IMPLANTACAO_NOVEMBRO.has(uf));
  if (!ufRestringe || (destino === '1' && !internaVigente)) return null;

  // O gerador atual escreve apenas ICMSSN102 (sem campos de ST). Só antecipar
  // 805 com itens e tributação que o gerador conhece. Em operação mista, a
  // exceção não fica inequívoca localmente e é decidida pelo autorizador.
  if (!simplesNacional || !itens.length || itens.some((item) => item.icmsCode !== '102')) return null;
  return {
    code: 'NFE-E16a-30', field: 'recipient.stateRegistrationIndicator',
    message: `A SEFAZ de ${uf} restringe Contribuinte isento nesta operação ${destino === '1' ? 'interna' : 'interestadual'} (regra 805). Os itens desta nota não se enquadram nas exceções emitidas pelo sistema. Confira o perfil na SEFAZ de destino. Se o destinatário for contribuinte com IE, informe a inscrição estadual. Se a operação tiver uma exceção fiscal, revise a tributação dos itens.`,
  };
}

export function csosnSemDestaqueSuportado(codigo) {
  return codigo === '102' || CSOSN_EXCECAO_805.has(codigo);
}
