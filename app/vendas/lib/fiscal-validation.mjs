import { publicNfeFailure } from './nfe-xml-feedback.mjs';

const fields=new Set('operationNature manualCfop customerId items paymentMethod integrationType institutionDocument authorizationCode installments firstDueDate orderDate deliveryDate freight generalDiscount insurance otherExpenses additionalInfo purpose direction series number issueDate exitDate exitTime purchaseOrder presence destination intermediary intermediaryDocument intermediaryId referenceKey substituteRegistration suframa deliveryForecast freightMode carrierName carrierDocument carrierRegistration carrierAddress carrierCity carrierState vehiclePlate vehicleState rntc volumeCount volumeSpecies volumeBrand volumeNumber grossWeight netWeight fiscalNotes internalNotes priceTableId retainedPis retainedCofins retainedCsll incomeTaxBase incomeTax socialSecurityBase socialSecurityTax'.split(' '));
// Correspondência por cStat. O motivo oficial pode mencionar mais de um documento.
const sefazFields = new Map([
  ['208', 'recipient.document'], ['237', 'recipient.document'], ['246', 'recipient.document'], ['623', 'recipient.document'],
  ['210', 'recipient.stateRegistration'], ['232', 'recipient.stateRegistration'], ['233', 'recipient.stateRegistration'],
  ['234', 'recipient.stateRegistration'], ['306', 'recipient.stateRegistration'], ['624', 'recipient.stateRegistration'],
  ['696', 'recipient.consumerFinal'], ['728', 'recipient.stateRegistration'], ['791', 'recipient.stateRegistrationIndicator'], ['805', 'recipient.stateRegistrationIndicator'],
  ['269', 'referenceKey'], ['552', 'referenceKey'],
  ['542', 'carrierDocument'], ['543', 'carrierDocument'], ['544', 'carrierRegistration'], ['559', 'carrierState'],
  ['846', 'carrierDocument'], ['847', 'freightMode'], ['848', 'carrierDocument'], ['849', 'freightMode'],
  ['401', 'issuer.document'], ['407', 'issuer.document'], ['495', 'issuer.document'],
  ['560', 'issuer.document'], ['621', 'issuer.document'], ['622', 'issuer.stateRegistration'],
  ['327', 'items'], ['778', 'items'],
]);

export function fiscalSefazRejectionField(statusCode) {
  return sefazFields.get(String(statusCode ?? '')) || '';
}

export function fiscalRecipientCorrectionField(issue = {}) {
  const field = issue.field || fiscalSefazRejectionField(issue.statusCode);
  if (field === 'recipient.document') return 'document';
  if (field === 'recipient.stateRegistration') return 'stateRegistration';
  if (field === 'recipient.consumerFinal') return 'consumerFinal';
  if (field === 'recipient.stateRegistrationIndicator') return 'stateRegistrationIndicator';
  return '';
}

/** Caminhos remotos nunca viram seletores: somente nomes desta lista são aceitos. */
export function fiscalValidationTarget(issue={}){
 if(/^AV-NFE-AUTH-RESPONSE-/.test(String(issue.code||'')))return '';
 if(/^AV-NFE-(?:NOT-RECEIVED|SUBMISSION-(?:PENDING|DUPLICATE(?:-\d{3})?)|SUBMISSION-UNCONFIRMED)$/.test(String(issue.code||'')))return '';
 if(/^AV-NFE-SIGNING-(?:RULES|RULE-CHANGE|PREPARATION|GENERATOR)$/.test(String(issue.code||'')))return 'operationNature';
 const field=String(issue.field || fiscalSefazRejectionField(issue.statusCode)).replace(/^(?:note\.|fiscalForm\.|totalsSnapshot\.fiscalForm\.)/,'');
 if(fields.has(field))return field;
 const aliases={customer:'customerId',client:'customerId',payment:'paymentMethod','payment.method':'paymentMethod','payment.details.integrationType':'integrationType','payment.details.institutionDocument':'institutionDocument','payment.details.authorizationCode':'authorizationCode','numbering.sequence':'series','numbering':'series',reference:'referenceKey','recipient.consumerFinal':'customerId','recipient.document':'customerId','recipient.stateRegistration':'customerId','recipient.stateRegistrationIndicator':'customerId'};
 if(aliases[field])return aliases[field];
 if(/^recipient(?:\.address(?:\.[A-Za-z]+)?|\.name)?$/.test(field))return 'customerId';
 if(/^(?:items|item)(?:\b|\[)/.test(field))return 'items';
 if(issue.code === 'AV-FISCAL-CHECKOUT-REJECTED' || /^\d{3,4}$/.test(String(issue.statusCode || '')))return '';
 const m=String(issue.message||'').toLocaleLowerCase('pt-BR');
 const rules=[[/natureza|regra fiscal ativa/,'operationNature'],[/cpf.*cnpj.*transport|documento.*transport/,'carrierDocument'],[/cnpj.*intermediador/,'intermediaryDocument'],[/identifica.*intermediador/,'intermediaryId'],[/uf do ve.culo/,'vehicleState'],[/placa|ve.culo antes/,'vehiclePlate'],[/peso l.quido/,'netWeight'],[/pesos|peso bruto/,'grossWeight'],[/volumes/,'volumeCount'],[/inscri.*transport/,'carrierRegistration'],[/modalidade.*transporte/,'freightMode'],[/intermediador.*atendimento|tipo de atendimento/,'presence'],[/hora.*sa.da/,'exitTime'],[/data.*sa.da/,'exitDate'],[/data.*emiss/,'issueDate'],[/chave.*referenc|44 d.gitos/,'referenceKey'],[/s.rie/,'series'],[/n.mero.*nota|numera/,'number'],[/primeiro vencimento/,'firstDueDate'],[/parcelas/,'installments'],[/institui.*pagamento/,'institutionDocument'],[/autoriza.*pagamento|identificador.*pix/,'authorizationCode'],[/integra.*pagamento/,'integrationType'],[/pagamento|meio real/,'paymentMethod'],[/cliente|destinat.rio/,'customerId'],[/quantidade|pre.o unit.rio|produto|ncm|cfop|tributa.*iten/,'items'],[/desconto geral/,'generalDiscount'],[/entrega/,'deliveryDate'],[/data.*pedido/,'orderDate'],[/observa|informa.*adicion/,'additionalInfo']];
 const direct=m.match(/campo ([a-z]+)/i)?.[1];const key=[...fields].find(key=>key.toLowerCase()===direct);if(key)return key;
 return rules.find(([pattern])=>pattern.test(m))?.[1]||'';
}

const avisosIeSefaz = new Map([
  ['210', 'A inscrição estadual do destinatário está inválida. Abra Destinatário → Editar cliente → Inscrição estadual e confira o número.'],
  ['696', 'Esta nota de saída para um não contribuinte precisa indicar consumo final. Abra Destinatário → Editar cliente → Consumidor final e marque Sim se a compra for para uso ou consumo.'],
  ['805', 'A SEFAZ de destino não aceita Contribuinte isento nesta operação. Abra Destinatário → Editar cliente e confira a situação da inscrição estadual. Se a operação tiver uma exceção fiscal, confira a tributação em Itens da nota.'],
  ['232', 'Faltou informar a inscrição estadual do destinatário. Abra Destinatário → Editar cliente → Inscrição estadual e informe o número confirmado no cadastro oficial.'],
  ['233', 'A SEFAZ não localizou essa inscrição estadual. Abra Destinatário → Editar cliente → Inscrição estadual e confira o número com o cliente.'],
  ['234', 'A inscrição estadual informada não corresponde ao documento do destinatário. Confira CPF/CNPJ e Inscrição estadual em Destinatário → Editar cliente.'],
]);

export function fiscalRecipientNotice(statusCode) {
  return avisosIeSefaz.get(String(statusCode ?? ''));
}

/** Explica o retorno fiscal pelo campo realmente diferente, sem alterar o histórico da SEFAZ. */
export function fiscalValidationIssue(issue, form={}) {
 const aviso = fiscalRecipientNotice(issue?.statusCode);
 if (aviso) return {...issue, field: fiscalSefazRejectionField(issue.statusCode), message: aviso};
 if(/^\d{4}-\d{2}-\d{2}$/.test(form.issueDate||'') && form.issueDate===form.exitDate && /data de sa[ií]da menor que a data de emiss[aã]o/i.test(issue?.message||''))return {...issue,field:'exitTime',message:'A hora de saída está anterior à hora de emissão no mesmo dia. Corrija a hora de saída ou deixe-a em branco para usar o horário da emissão.'};
 return publicNfeFailure(issue);
}
