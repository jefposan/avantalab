const fields = {
  natOp: ['operationNature', 'a natureza da operação', 'Dados da nota'],
  serie: ['series', 'a série', 'Dados da nota'],
  nNF: ['numbering', 'a numeração', 'Empresa e notas'],
  dhEmi: ['issueDate', 'a data de emissão', 'Dados da nota'],
  dhSaiEnt: ['exitDate', 'a data e hora de saída', 'Dados da nota'],
  dPrevEntrega: ['deliveryForecast', 'a previsão de entrega', 'Dados da nota'],
  tpNF: ['direction', 'o tipo de operação', 'Dados da nota'],
  idDest: ['destination', 'o destino da operação', 'Dados da nota'],
  finNFe: ['purpose', 'a finalidade', 'Dados da nota'],
  indPres: ['presence', 'o atendimento', 'Dados da nota'],
  refNFe: ['referenceKey', 'a chave da nota referenciada', 'Dados da nota'],
  cProd: ['items', 'o código do produto', 'Itens da nota'],
  xProd: ['items', 'a descrição do produto', 'Itens da nota'],
  uCom: ['items', 'a unidade comercial', 'Itens da nota'],
  uTrib: ['items', 'a unidade tributável', 'Itens da nota'],
  CEST: ['items', 'o CEST de sete dígitos', 'Itens da nota'],
  NCM: ['items', 'o NCM de oito dígitos', 'Itens da nota'],
  CFOP: ['items', 'o CFOP', 'Itens da nota'],
  cEAN: ['items', 'o código de barras do produto', 'Itens da nota'],
  cEANTrib: ['items', 'o código de barras da unidade tributável', 'Itens da nota'],
  CNPJ: ['fiscal', 'o CNPJ', 'Identificação da nota'],
  CPF: ['fiscal', 'o CPF', 'Identificação da nota'],
  IE: ['fiscal', 'a inscrição estadual', 'Identificação da nota'],
  CEP: ['fiscal', 'o CEP', 'Endereços da nota'],
  indIEDest: ['recipient.stateRegistrationIndicator', 'a situação da inscrição estadual', 'Destinatário'],
  indFinal: ['recipient.consumerFinal', 'a indicação de consumidor final', 'Destinatário'],
  indIntermed: ['intermediary', 'a indicação de intermediador', 'Dados da nota'],
  idCadIntTran: ['intermediaryId', 'a identificação do intermediador', 'Dados da nota'],
  CRT: ['issuer.taxRegime', 'o regime tributário', 'Empresa e notas'],
  modFrete: ['freightMode', 'a modalidade de frete', 'Transporte'],
  placa: ['vehiclePlate', 'a placa do veículo', 'Transporte'],
  RNTC: ['rntc', 'o registro do transportador', 'Transporte'],
  qVol: ['volumeCount', 'a quantidade de volumes', 'Transporte'],
  pesoB: ['grossWeight', 'o peso bruto', 'Transporte'],
  pesoL: ['netWeight', 'o peso líquido', 'Transporte'],
  tPag: ['paymentMethod', 'a forma de pagamento', 'Pagamento'],
  cAut: ['authorizationCode', 'o código de autorização do pagamento', 'Pagamento'],
  tpIntegra: ['integrationType', 'o tipo de integração do pagamento', 'Pagamento'],
  vPag: ['paymentMethod', 'o valor do pagamento', 'Pagamento'],
  vNF: ['totals', 'o total da nota', 'Resumo da nota'],
  vFrete: ['freight', 'o valor do frete', 'Condições comerciais'],
  vSeg: ['insurance', 'o valor do seguro', 'Condições comerciais'],
  vDesc: ['generalDiscount', 'o desconto', 'Condições comerciais'],
  vOutro: ['otherExpenses', 'as outras despesas', 'Condições comerciais'],
  infCpl: ['additionalInfo', 'as informações complementares', 'Observações'],
  infAdFisco: ['fiscalNotes', 'as observações fiscais', 'Observações'],
};

const groups = {
  ide: ['fiscal', 'a identificação da operação', 'Dados da nota'],
  emit: ['issuer', 'o cadastro fiscal do emitente', 'Empresa e notas'],
  enderEmit: ['issuer', 'o endereço do emitente', 'Empresa e notas'],
  dest: ['recipient', 'o cadastro fiscal do destinatário', 'Destinatário'],
  enderDest: ['recipient', 'o endereço do destinatário', 'Destinatário'],
  det: ['items', 'os dados fiscais do produto', 'Itens da nota'],
  prod: ['items', 'os dados do produto', 'Itens da nota'],
  imposto: ['items', 'a tributação do produto', 'Itens da nota'],
  ICMS: ['items', 'a classificação do ICMS', 'Itens da nota'],
  IPI: ['items', 'a classificação do IPI', 'Itens da nota'],
  PIS: ['items', 'a classificação do PIS', 'Itens da nota'],
  COFINS: ['items', 'a classificação da COFINS', 'Itens da nota'],
  IBSCBS: ['items', 'a classificação do IBS e da CBS', 'Itens da nota'],
  total: ['totals', 'os totais', 'Resumo da nota'],
  ICMSTot: ['totals', 'os totais e tributos', 'Resumo da nota'],
  transp: ['freightMode', 'os dados do transporte', 'Transporte'],
  transporta: ['carrierName', 'o cadastro do transportador', 'Transporte'],
  veicTransp: ['vehiclePlate', 'os dados do veículo', 'Transporte'],
  vol: ['volumeCount', 'os volumes e pesos', 'Transporte'],
  pag: ['paymentMethod', 'os dados do pagamento', 'Pagamento'],
  detPag: ['paymentMethod', 'os dados do pagamento', 'Pagamento'],
  card: ['integrationType', 'os dados do pagamento eletrônico', 'Pagamento'],
  cobr: ['installments', 'a cobrança e as parcelas', 'Pagamento'],
  dup: ['firstDueDate', 'as parcelas e vencimentos', 'Pagamento'],
  infIntermed: ['intermediary', 'os dados do intermediador', 'Dados da nota'],
  infAdic: ['additionalInfo', 'as informações adicionais', 'Observações'],
};

const technicalText = /schemas? (?:validity|parser) error|\[facet\b|element\s+['"]\{[^}]+\}|\bcvc-[\w.-]+|parser error\b|is not accepted by the pattern\b|\b(?:SQLSTATE|ECONNRESET|ETIMEDOUT|CERT_HAS_EXPIRED|TypeError|ReferenceError)\b|\bat [^\n]+\.(?:mjs|tsx?|js):\d+|<\/?(?:\w+:)?(?:NFe|infNFe|Signature|Envelope)\b/i;

export function nfeXmlDiagnosticTag(message) {
  const text = String(message || '');
  const element = text.match(/\belement\s+['"](?:\{[^}]+\})?([A-Za-z]\w*)['"]/i)?.[1]
    || text.match(/(?:^|:\s*)element\s+([A-Za-z]\w*)\s*:/i)?.[1];
  const expected = text.match(/\bExpected is\s*\(\s*(?:\{[^}]+\})?([A-Za-z]\w*)\s*\)/i)?.[1];
  return { element, tag: expected || element };
}

export function nfeXmlFeedback(tag, parents = [], itemNumber) {
  const ancestry = [tag, ...parents];
  const group = ancestry.find(name => Object.hasOwn(groups, name));
  const specific = Object.hasOwn(fields, tag) ? fields[tag] : undefined;
  const target = group ? groups[group] : undefined;
  if (tag === 'CEST') return {
    code: 'NFE-CEST-FORMATO',
    field: itemNumber ? `items.${itemNumber - 1}.cest` : 'items',
    message: `${itemNumber ? `Item ${itemNumber}: c` : 'C'}onfira o CEST de sete dígitos em Itens da nota → Editar item.`,
  };
  if (!specific && !target) return {
    code: 'AV-NFE-XSD-ESTRUTURA', field: 'xml',
    message: 'Não foi possível validar os dados da NF-e. Informe ao suporte a referência AV-NFE-XSD-ESTRUTURA.',
  };
  let [field, label, section] = specific || target;
  if (['CNPJ', 'CPF', 'IE', 'CEP'].includes(tag) && target) {
    section = target[2];
    if (ancestry.includes('dest')) field = tag === 'IE' ? 'recipient.stateRegistration' : tag === 'CEP' ? 'recipient.address.cep' : 'recipient.document';
    if (ancestry.includes('emit')) field = tag === 'IE' ? 'issuer.stateRegistration' : tag === 'CEP' ? 'issuer.address.cep' : 'issuer.document';
    if (ancestry.includes('transporta') && ['CNPJ', 'CPF'].includes(tag)) field = 'carrierDocument';
    if (ancestry.includes('infIntermed') && tag === 'CNPJ') field = 'intermediaryDocument';
    if (ancestry.includes('card') && tag === 'CNPJ') field = 'institutionDocument';
  }
  if (ancestry.includes('det') && tag === 'vDesc') [field, section] = ['items', 'Itens da nota'];
  return {
    code: 'NFE-XSD-CAMPO',
    field: itemNumber && field === 'items' ? `items.${itemNumber - 1}` : field,
    message: `${itemNumber ? `Item ${itemNumber}: c` : 'C'}onfira ${label} em ${section}.`,
  };
}

/** Mantém os motivos oficiais compreensíveis e cobre diagnósticos brutos de versões anteriores. */
export function publicNfeFailure(issue) {
  if (!technicalText.test(String(issue?.message || ''))) return issue;
  const { tag } = nfeXmlDiagnosticTag(issue.message);
  if (tag) return { ...issue, ...nfeXmlFeedback(tag) };
  const reference = /^\d{3,4}$/.test(String(issue.statusCode || '')) ? `retorno ${issue.statusCode} da SEFAZ`
    : /^(?:AV-)?NFE-[A-Z0-9-]{1,60}$/.test(String(issue.code || '')) ? issue.code : 'AV-NFE-RETORNO';
  return {
    ...issue,
    message: `Não foi possível concluir esta etapa da NF-e. Confira a situação da mesma nota na Central Fiscal. Se o aviso persistir, informe ao suporte a referência ${reference}.`,
  };
}
