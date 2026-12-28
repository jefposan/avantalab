import { csosnSemDestaqueSuportado, situacaoIeDestinatario, validarConsumidorFinalNfe, validarIsentoNoXmlNfe } from './nfe-recipient-ie.mjs';
import {nfeAccessKeyDigit,CNPJ_FISCAL_RE} from './fiscal-identifiers.mjs';
import {sanitizarCnpj} from '../../../lib/consultas/validators/cnpj.ts';
import {isValidCpf} from './domain.mjs';
import {validateIpiClassification} from './fiscal-ipi.mjs';
import {normalizeNoteCest} from './fiscal-note-item.mjs';
import {newFiscalNoteFields,deliveryForecastAllowed} from './fiscal-note-editor.mjs';
export const NFE_SP_XML_REFERENCE = '2026-12-17';
export const NFE_SP_SCHEMA_PACKAGE = 'PL_010e_v1.02';
export const NFE_SP_SCHEMA_VERSION = '4.00';
export const NFE_NAMESPACE = 'http://www.portalfiscal.inf.br/nfe';
export const HOMOLOGATION_RECIPIENT_NAME = 'NF-E EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL';

const NFE_UF_CODES = Object.freeze({ AC: '12', AL: '27', AP: '16', AM: '13', BA: '29', CE: '23', DF: '53', ES: '32', GO: '52', MA: '21', MT: '51', MS: '50', MG: '31', PA: '15', PB: '25', PR: '41', PE: '26', PI: '22', RJ: '33', RN: '24', RS: '43', RO: '11', RR: '14', SC: '42', SP: '35', SE: '28', TO: '17' });

function text(value, maxLength = 0) {
  const normalized = typeof value === 'string' ? value.trim() : '';
  return maxLength ? normalized.slice(0, maxLength) : normalized;
}

function digits(value, maxLength = 0) {
  const normalized = String(value || '').replace(/\D/g, '');
  return maxLength ? normalized.slice(0, maxLength) : normalized;
}

function decimal(value, fallback = 0) {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
}

function xmlText(value) {
  return String(value ?? '').replace(/[\r\n\t]+/g, ' ').trim();
}

function xmlEscape(value) {
  return xmlText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmlTag(name, value, level = 0) {
  if (value === '' || value === undefined || value === null) return '';
  return `${'  '.repeat(level)}<${name}>${xmlEscape(value)}</${name}>`;
}

function formatDecimal(value, scale) {
  return decimal(value).toFixed(scale);
}

function taxRegimeCode(value) {
  if (/simples/i.test(text(value))) return '1';
  if (/excesso/i.test(text(value))) return '2';
  return '3';
}

function paymentCode(value) {
  const normalized = text(value).toLocaleLowerCase('pt-BR');
  if(normalized==='sem pagamento')return '90';
  if (normalized.includes('pix') && (normalized.includes('estático') || normalized.includes('estatico'))) return '20';
  if (normalized.includes('pix')) return '17';
  if (normalized.includes('transfer')) return '18';
  if (normalized.includes('boleto')) return '15';
  if (normalized.includes('cart') && (normalized.includes('débito') || normalized.includes('debito'))) return '04';
  if (normalized.includes('cart')) return '03';
  if (normalized.includes('dinheiro')) return '01';
  return '99';
}

function presenceCode(value) {
  const normalized = text(value).toLocaleLowerCase('pt-BR');
  if (normalized.includes('presencial')) return '1';
  if (normalized.includes('internet')) return '2';
  return '9';
}

function destinationCode(issuerUf, recipientUf) {
  if (!recipientUf || recipientUf === 'EX') return '3';
  return issuerUf === recipientUf ? '1' : '2';
}

function indicadorIeComNumero(indicador, destino) {
  return indicador === '1' || (indicador === '9' && destino !== '3');
}

function normalizeAddress(value = {}) {
  return {
    street: text(value.street, 60),
    number: text(value.number, 60),
    complement: text(value.complement, 60),
    district: text(value.district, 60),
    cityCode: digits(value.cityCode, 7),
    city: text(value.city, 60),
    uf: text(value.uf, 2).toUpperCase(),
    cep: digits(value.cep, 8),
    countryCode: digits(value.countryCode || '1058', 4),
    country: text(value.country || 'Brasil', 60),
    phone: digits(value.phone, 14),
  };
}

function normalizeItem(value = {}, index = 0) {
  const quantity = decimal(value.quantity);
  const unitValue = decimal(value.unitValue);
  return {
    number: Math.max(1, Math.trunc(decimal(value.number, index + 1))),
    code: text(value.code, 60),
    description: text(value.description, 120),
    gtin: digits(value.gtin, 14) || 'SEM GTIN',
    ncm: digits(value.ncm, 8),
    cest: normalizeNoteCest(value.cest),
    cfop: digits(value.cfop, 4),
    commercialUnit: text(value.commercialUnit, 6).toUpperCase(),
    quantity,
    unitValue,
    totalValue: decimal(value.totalValue, quantity * unitValue),
    discountValue: Math.max(0, decimal(value.discountValue)),
    taxableUnit: text(value.taxableUnit || value.commercialUnit, 6).toUpperCase(),
    taxableQuantity: decimal(value.taxableQuantity, quantity),
    taxableUnitValue: decimal(value.taxableUnitValue, unitValue),
    origin: digits(value.origin, 1),
    icmsCode: digits(value.icmsCode, 3),
    pisCst: digits(value.pisCst, 2),
    cofinsCst: digits(value.cofinsCst, 2),
    ipiCst:digits(value.ipiCst,2),ipiLegalCode:digits(value.ipiLegalCode,3),
  };
}

function retentionXml(form){if(!form)return '';const fields=[['vRetPIS','retainedPis'],['vRetCOFINS','retainedCofins'],['vRetCSLL','retainedCsll'],['vBCIRRF','incomeTaxBase'],['vIRRF','incomeTax'],['vBCRetPrev','socialSecurityBase'],['vRetPrev','socialSecurityTax']];const values=fields.map(([tag,key])=>[tag,Number(String(form[key]||'0').replace(/\./g,'').replace(',','.'))]);return values.some(([,value])=>value>0)?'<retTrib>'+values.filter(([,value])=>value>0).map(([tag,value])=>xmlTag(tag,formatDecimal(value,2))).join('')+'</retTrib>':'';}
function transportXml(form){if(!form)return '<transp><modFrete>9</modFrete></transp>';const out=['<transp>',xmlTag('modFrete',form.freightMode)];if(form.freightMode!=='9'&&[form.carrierName,form.carrierDocument,form.carrierRegistration,form.carrierAddress,form.carrierCity,form.carrierState].some(Boolean))out.push('<transporta>',xmlTag(form.carrierDocument?.length===11?'CPF':'CNPJ',form.carrierDocument),xmlTag('xNome',form.carrierName),xmlTag('IE',form.carrierRegistration),xmlTag('xEnder',form.carrierAddress),xmlTag('xMun',form.carrierCity),xmlTag('UF',form.carrierState),'</transporta>');if(form.freightMode!=='9'&&form.vehiclePlate)out.push('<veicTransp>',xmlTag('placa',form.vehiclePlate.replace('-','')),xmlTag('UF',form.vehicleState),xmlTag('RNTC',form.rntc),'</veicTransp>');if([form.volumeCount,form.volumeSpecies,form.volumeBrand,form.volumeNumber,form.netWeight,form.grossWeight].some(Boolean))out.push('<vol>',xmlTag('qVol',form.volumeCount),xmlTag('esp',form.volumeSpecies),xmlTag('marca',form.volumeBrand),xmlTag('nVol',form.volumeNumber),xmlTag('pesoL',form.netWeight?formatDecimal(Number(form.netWeight.replace(',','.')),3):''),xmlTag('pesoB',form.grossWeight?formatDecimal(Number(form.grossWeight.replace(',','.')),3):''),'</vol>');out.push('</transp>');return out.join('');}

export function normalizeNfeSpXmlInput(value, { environment = 'homologacao' } = {}) {
  if (!['homologacao', 'producao'].includes(environment)) throw new TypeError('Ambiente fiscal inválido.');
  const source = value && typeof value === 'object' ? value : {};
  const issuer = source.issuer && typeof source.issuer === 'object' ? source.issuer : {};
  const recipient = source.recipient && typeof source.recipient === 'object' ? source.recipient : {};
  const totals = source.totals && typeof source.totals === 'object' ? source.totals : {};
  const payment = source.payment && typeof source.payment === 'object' ? source.payment : {};
  return {
    reference: NFE_SP_XML_REFERENCE,
    schemaPackage: NFE_SP_SCHEMA_PACKAGE,
    schemaVersion: NFE_SP_SCHEMA_VERSION,
    environment,
    documentStage: source.documentStage === 'signature' ? 'signature' : 'preparation',
    issuedAt: text(source.issuedAt),
    operationNature: text(source.operationNature, 60),
    series: digits(source.series, 3),
    number: digits(source.number, 9),
    numericCode: digits(source.numericCode, 8),
    emissionType: '1',
    purpose: source.fiscalForm?.purpose || '1',
    direction:source.fiscalForm?.direction || '1',
    fiscalForm:source.fiscalForm && typeof source.fiscalForm==='object'?{...newFiscalNoteFields(),...source.fiscalForm,internalNotes:'',priceTableId:''}:null,
    consumerFinal: source.consumerFinal === true,
    presence: text(source.presence),
    issuer: {
      document: sanitizarCnpj(String(issuer.document||'')).slice(0,14),
      legalName: text(issuer.legalName, 60),
      tradeName: text(issuer.tradeName, 60),
      stateRegistration: digits(issuer.stateRegistration),
      taxRegime: text(issuer.taxRegime),
      address: normalizeAddress(issuer.address),
    },
    recipient: {
      document: sanitizarCnpj(String(recipient.document||'')),
      originalName: text(recipient.name ?? recipient.originalName, 60),
      stateRegistration: digits(recipient.stateRegistration),
      stateRegistrationIndicator: digits(recipient.stateRegistrationIndicator, 1),
      email: text(recipient.email, 60).toLocaleLowerCase('pt-BR'),
      address: normalizeAddress(recipient.address),
    },
    items: Array.isArray(source.items) ? source.items.slice(0, 990).map(normalizeItem) : [],
    totals: {
      products: decimal(totals.products),
      freight: decimal(totals.freight),
      insurance: decimal(totals.insurance),
      discount: decimal(totals.discount),
      other: decimal(totals.other),
      invoice: decimal(totals.invoice),
    },
    payment: {
      method: text(payment.method),
      installments:Math.max(1,Math.min(120,Math.trunc(Number(payment.installments)||1))),
      amount:paymentCode(payment.method)==='90'?0:decimal(payment.amount),
      details: payment.details && typeof payment.details === 'object' ? { integrationType: text(payment.details.integrationType), institutionDocument: sanitizarCnpj(String(payment.details.institutionDocument||'')), authorizationCode: text(payment.details.authorizationCode,128) } : null,
    },
    additionalInfo: text(source.additionalInfo, 5000),
    matrixReviewConfirmed: source.matrixReviewConfirmed === true,
    manualCfopValidated: source.manualCfopValidated === true,
    fiscalReviewConfirmed: source.fiscalReviewConfirmed === true,
    taxReformReviewConfirmed: source.taxReformReviewConfirmed === true,
  };
}

function validationError(code, field, message) {
  return { code, field, message };
}

const itemTextFields = {
  code: 'Código do produto',
  description: 'Descrição nesta nota',
  commercialUnit: 'Unidade comercial',
  taxableUnit: 'Unidade tributável',
};

function validateItemText(item, index, errors) {
  for (const [field, label] of Object.entries(itemTextFields)) {
    // O tipo TString do XSD aceita apenas caracteres entre espaço e ÿ após a normalização do XML.
    const invalid = xmlText(item[field]).match(/[^ -ÿ]/u)?.[0];
    if (!invalid) continue;

    const character = /[\p{C}\p{M}\p{Z}]/u.test(invalid)
      ? `U+${invalid.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`
      : `“${invalid}”`;
    const instructions = /[–—]/u.test(invalid)
      ? `Troque o traço ${character} pelo hífen comum “-” ou apague o traço.`
      : `Remova o caractere ${character}, que a NF-e não aceita.`;
    errors.push(validationError('NFE-ITEM-CARACTERE', `items.${index}.${field}`,
      `Item ${index + 1} — ${label}. ${instructions}`));
  }
}

function validIssuedAt(value) {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(new Date(value).getTime());
}

export function calculateNfeAccessKeyCheckDigit(base43) { return nfeAccessKeyDigit(base43); }

export function buildNfeAccessKey(inputValue) {
  const input = normalizeNfeSpXmlInput(inputValue);
  if (!validIssuedAt(input.issuedAt)) throw new Error('A data de emissão precisa conter data, hora e fuso horário válidos.');
  const yearMonth = `${input.issuedAt.slice(2, 4)}${input.issuedAt.slice(5, 7)}`;
  const base = [
    NFE_UF_CODES[input.issuer.address.uf] || '',
    yearMonth,
    input.issuer.document,
    '55',
    input.series.padStart(3, '0'),
    input.number.padStart(9, '0'),
    input.emissionType,
    input.numericCode.padStart(8, '0'),
  ].join('');
  if (base.length !== 43) throw new Error('Os campos informados não formam a base de 43 posições da chave.');
  return `${base}${calculateNfeAccessKeyCheckDigit(base)}`;
}

function departureTimestamp(input) {
  const form=input.fiscalForm;
  return form?.exitDate ? `${form.exitDate}T${form.exitTime ? `${form.exitTime}:00-03:00` : input.issuedAt.slice(11)}` : '';
}

export function validateNfeSpXmlInput(inputValue, options) {
  const input = normalizeNfeSpXmlInput(inputValue, options);
  const errors = [];
  const warnings = [];
  const requiredText = (value, code, field, message) => { if (!value) errors.push(validationError(code, field, message)); };
  if (input.environment === 'producao') requiredText(input.recipient.originalName, 'NFE-E04', 'recipient.name', 'Informe o nome do destinatário.');
  requiredText(input.operationNature, 'NFE-B04', 'operationNature', 'Informe a natureza da operação com até 60 caracteres.');
  if (!validIssuedAt(input.issuedAt)) errors.push(validationError('NFE-B09', 'issuedAt', 'Informe data e hora no formato ISO com fuso horário válido.'));
  if(input.fiscalForm?.deliveryForecast && !deliveryForecastAllowed(input.fiscalForm.freightMode))errors.push(validationError('NFE-B10A-50','fiscalForm.freightMode','Esta modalidade de frete não permite previsão de entrega. Remova a previsão ou selecione a modalidade correspondente à operação.'));
  const departure=departureTimestamp(input);
  if(input.direction==='1' && validIssuedAt(input.issuedAt) && validIssuedAt(departure) && Date.parse(departure)<Date.parse(input.issuedAt)) {
    const sameDay=departure.slice(0,10)===input.issuedAt.slice(0,10);
    errors.push(validationError('NFE-B10',sameDay?'fiscalForm.exitTime':'fiscalForm.exitDate',sameDay?`A hora de saída (${departure.slice(11,19)}) está anterior à hora de emissão (${input.issuedAt.slice(11,19)}) no mesmo dia. Corrija a hora de saída ou deixe-a em branco para usar o horário da emissão.`:'A data de saída está anterior à data de emissão. Corrija a data de saída.'));
  }

  if (!input.series || Number(input.series) > 999) errors.push(validationError('NFE-B07', 'series', 'Informe uma série de NF-e entre 0 e 999.'));
  if (!input.number || Number(input.number) < 1) errors.push(validationError('NFE-B08', 'number', 'Informe um número de teste entre 1 e 999999999.'));
  if (input.numericCode.length !== 8) errors.push(validationError('NFE-B03', 'numericCode', 'Informe o código numérico cNF com exatamente oito dígitos.'));

  if (!CNPJ_FISCAL_RE.test(input.issuer.document)) errors.push(validationError('NFE-C02', 'issuer.document', 'O CNPJ do emitente deve possuir 14 posições.'));
  requiredText(input.issuer.legalName, 'NFE-C03', 'issuer.legalName', 'Informe a razão social do emitente.');
  if (!/^\d{2,14}$/.test(input.issuer.stateRegistration)) errors.push(validationError('NFE-C17', 'issuer.stateRegistration', 'Informe a inscrição estadual do emitente com 2 a 14 dígitos.'));
  if (!NFE_UF_CODES[input.issuer.address.uf]) errors.push(validationError('NFE-C09', 'issuer.address.uf', 'Informe uma UF brasileira atendida pela NF-e.'));
  if (input.issuer.address.cityCode.length !== 7) errors.push(validationError('NFE-C07', 'issuer.address.cityCode', 'Não foi possível identificar o município fiscal do emitente. Revise CEP, município e UF.'));
  [['street', 'logradouro'], ['number', 'número'], ['district', 'bairro'], ['city', 'município'], ['cep', 'CEP']].forEach(([field, label]) => requiredText(input.issuer.address[field], `NFE-C-${field}`, `issuer.address.${field}`, `Informe ${label} do endereço do emitente.`));
  if (input.issuer.address.cep && input.issuer.address.cep.length !== 8) errors.push(validationError('NFE-C13', 'issuer.address.cep', 'O CEP do emitente deve possuir oito dígitos.'));

  const recipientCpf = /^\d{11}$/.test(input.recipient.document);
  if (recipientCpf && !isValidCpf(input.recipient.document)) {
    errors.push(validationError('NFE-E03', 'recipient.document', 'O CPF do destinatário é inválido. Confira o CPF no cadastro do cliente.'));
  } else if (!recipientCpf && !CNPJ_FISCAL_RE.test(input.recipient.document)) {
    errors.push(validationError('NFE-E02', 'recipient.document', 'Informe CPF ou CNPJ válido no cadastro do destinatário.'));
  }
  if (!['1', '2', '9'].includes(input.recipient.stateRegistrationIndicator)) errors.push(validationError('NFE-E16a', 'recipient.stateRegistrationIndicator', 'Defina o indicador de inscrição estadual do destinatário.'));
  if (input.recipient.stateRegistrationIndicator === '1' && !/^\d{2,14}$/.test(input.recipient.stateRegistration)) errors.push(validationError('NFE-E17', 'recipient.stateRegistration', 'Informe a inscrição estadual do destinatário contribuinte com 2 a 14 dígitos.'));
  if (input.recipient.stateRegistrationIndicator === '9' && input.recipient.stateRegistration && !/^\d{2,14}$/.test(input.recipient.stateRegistration)) errors.push(validationError('NFE-E17', 'recipient.stateRegistration', 'Confira o número da inscrição estadual informada para o destinatário.'));
  if (input.recipient.address.cityCode.length !== 7) errors.push(validationError('NFE-E10', 'recipient.address.cityCode', 'Não foi possível identificar o município fiscal do destinatário. Revise CEP, município e UF.'));
  [['street', 'logradouro'], ['number', 'número'], ['district', 'bairro'], ['city', 'município'], ['uf', 'UF'], ['cep', 'CEP']].forEach(([field, label]) => requiredText(input.recipient.address[field], `NFE-E-${field}`, `recipient.address.${field}`, `Informe ${label} do endereço do destinatário.`));
  if (input.recipient.address.cep && input.recipient.address.cep.length !== 8) errors.push(validationError('NFE-E13', 'recipient.address.cep', 'O CEP do destinatário deve possuir oito dígitos.'));

  const destino = destinationCode(input.issuer.address.uf, input.recipient.address.uf);
  const indicador = input.recipient.stateRegistrationIndicator;
  const consumidorInvalido = validarConsumidorFinalNfe({ indicador, consumidorFinal: input.consumerFinal, destino, direcao: input.direction });
  if (consumidorInvalido) errors.push(consumidorInvalido);
  const isentoInvalido = validarIsentoNoXmlNfe({
    indicador, uf: input.recipient.address.uf, destino, dataEmissao: input.issuedAt.slice(0, 10),
    ambiente: input.environment, itens: input.items, simplesNacional: taxRegimeCode(input.issuer.taxRegime) === '1',
  });
  if (isentoInvalido) errors.push(isentoInvalido);

  if (!input.items.length) errors.push(validationError('NFE-H01', 'items', 'Inclua ao menos um produto na NF-e.'));
  input.items.forEach((item, index) => {
    const prefix = `items.${index}`;
    requiredText(item.code, 'NFE-I02', `${prefix}.code`, `Item ${index + 1}: informe o código do produto.`);
    requiredText(item.description, 'NFE-I04', `${prefix}.description`, `Item ${index + 1}: informe a descrição do produto.`);
    validateItemText(item, index, errors);
    if (item.ncm.length !== 8) errors.push(validationError('NFE-I05', `${prefix}.ncm`, `Item ${index + 1}: o NCM deve possuir oito dígitos.`));
    if (item.cest && !/^\d{7}$/.test(item.cest)) errors.push(validationError('NFE-CEST-FORMATO', `${prefix}.cest`, `${item.description || item.code || 'Item ' + (index + 1)}: o CEST informado é inválido. Confira o código de sete dígitos em Itens da nota → Editar item.`));
    if (item.cfop.length !== 4) errors.push(validationError('NFE-I08', `${prefix}.cfop`, `Item ${index + 1}: o CFOP deve possuir quatro dígitos.`));
    if (!item.commercialUnit) errors.push(validationError('NFE-I09', `${prefix}.commercialUnit`, `Item ${index + 1}: informe a unidade comercial.`));
    if (!(item.quantity > 0)) errors.push(validationError('NFE-I10', `${prefix}.quantity`, `Item ${index + 1}: a quantidade deve ser maior que zero.`));
    if (!(item.unitValue >= 0)) errors.push(validationError('NFE-I10a', `${prefix}.unitValue`, `Item ${index + 1}: o valor unitário não pode ser negativo.`));
    if (!item.origin) errors.push(validationError('NFE-N11', `${prefix}.origin`, `Item ${index + 1}: informe a origem fiscal da mercadoria.`));
    if (!csosnSemDestaqueSuportado(item.icmsCode)) errors.push(validationError('AV-NFE-ICMS', `${prefix}.icmsCode`, `Item ${index + 1}: o gerador aceita CSOSN 102, 103, 300 ou 400. Para outro código, a emissão exige suporte à tributação correspondente.`));
    if(item.ipiCst&&(!['01','02','03','04','05','51','52','53','54','55'].includes(item.ipiCst)||!/^\d{3}$/.test(item.ipiLegalCode)))errors.push(validationError('AV-NFE-IPI',`${prefix}.ipiCst`,`Item ${index+1}: revise o IPI. Apuração com destaque exige suporte específico e não será omitida silenciosamente.`));
    if (['01','02','03'].includes(item.pisCst)||['01','02','03'].includes(item.cofinsCst)) errors.push(validationError('AV-NFE-CONTRIBUTION-RATE',prefix,`Item ${index+1}: PIS/COFINS tributados exigem base e alíquota apuradas; este gerador não assume valores zero.`));
    const ipiError=validateIpiClassification(item.ipiCst,item.ipiLegalCode);if(ipiError)errors.push(validationError('AV-NFE-IPI-ENQUADRAMENTO',`${prefix}.ipiLegalCode`,`Item ${index+1}: ${ipiError}`));
    if (!item.pisCst || !item.cofinsCst) errors.push(validationError('AV-NFE-PIS-COFINS', prefix, `Item ${index + 1}: informe os CST de PIS e COFINS.`));
  });

  const calculatedProducts = input.items.reduce((total, item) => total + item.totalValue, 0);
  const calculatedDiscount = input.items.reduce((total, item) => total + item.discountValue, 0);
  const calculatedInvoice = input.totals.products + input.totals.freight + input.totals.insurance + input.totals.other - input.totals.discount;
  if (Math.abs(calculatedProducts - input.totals.products) > 0.01) errors.push(validationError('NFE-W07', 'totals.products', 'A soma dos itens não confere com o total dos produtos.'));
  if (Math.abs(calculatedDiscount - input.totals.discount) > 0.01) errors.push(validationError('NFE-W10', 'totals.discount', 'A soma dos descontos dos itens não confere com o desconto total da NF-e.'));
  if (Math.abs(calculatedInvoice - input.totals.invoice) > 0.01) errors.push(validationError('NFE-W16', 'totals.invoice', 'Frete, seguro, desconto, outras despesas e produtos não fecham o valor da NF-e.'));
  if(input.fiscalForm?.intermediary==='1'&&!['2','3','4','9'].includes(input.fiscalForm.presence))errors.push(validationError('NFE-B25C','fiscalForm.intermediary','Intermediador exige atendimento não presencial na NF-e. Revise o tipo de atendimento.'));
  if(['3','4'].includes(input.purpose)&&paymentCode(input.payment.method)!=='90')errors.push(validationError('NFE-YA02','payment.method','Para esta finalidade, selecione Sem pagamento na nota fiscal.'));
  if (paymentCode(input.payment.method)!=='90' && Math.abs(input.payment.amount - input.totals.invoice) > 0.01) errors.push(validationError('NFE-YA03', 'payment.amount', 'O valor do pagamento não confere com o total da NF-e.'));
  if (!input.fiscalReviewConfirmed && !input.manualCfopValidated) errors.push(validationError('AV-NFE-REVIEW', 'fiscalReviewConfirmed', 'A revisão tributária precisa estar confirmada.'));
  if (!input.matrixReviewConfirmed && !input.manualCfopValidated) errors.push(validationError('AV-NFE-MATRIX', 'matrixReviewConfirmed', 'A regra aplicável da matriz fiscal precisa estar revisada.'));
  if (!input.taxReformReviewConfirmed && !input.manualCfopValidated) errors.push(validationError('AV-NFE-RTC', 'taxReformReviewConfirmed', 'A revisão dos campos vigentes de IBS/CBS precisa estar confirmada.'));
  warnings.push('Este gerador puro executa a validação estrutural e semântica do AvantaLab; a rota server-side deve executar o pacote XSD antes de liberar o pré-XML.');
  warnings.push('O XML gerado não contém assinatura XMLDSig, protocolo de autorização ou valor fiscal.');
  let accessKey = '';
  if (!errors.some((error) => ['issuedAt', 'series', 'number', 'numericCode', 'issuer.document'].includes(error.field))) {
    try { accessKey = buildNfeAccessKey(input); } catch (error) { errors.push(validationError('AV-NFE-KEY', 'accessKey', error instanceof Error ? error.message : 'Não foi possível montar a chave de teste.')); }
  }
  return { input, valid: errors.length === 0, errors, warnings, accessKey, schemaValidationExecuted: false, schemaPackage: NFE_SP_SCHEMA_PACKAGE };
}

function contributionXml(name,cst){
 if(['04','05','06','07','08','09'].includes(cst))return `<${name}><${name}NT>${xmlTag('CST',cst,0)}</${name}NT></${name}>`;
 if(['01','02'].includes(cst))return `<${name}><${name}Aliq>${xmlTag('CST',cst,0)}<vBC>0.00</vBC><p${name}>0.0000</p${name}><v${name}>0.00</v${name}></${name}Aliq></${name}>`;
 if(cst==='03')return `<${name}><${name}Qtde>${xmlTag('CST',cst,0)}<qBCProd>0.0000</qBCProd><vAliqProd>0.0000</vAliqProd><v${name}>0.00</v${name}></${name}Qtde></${name}>`;
 return `<${name}><${name}Outr>${xmlTag('CST',cst,0)}<vBC>0.00</vBC><p${name}>0.0000</p${name}><v${name}>0.00</v${name}></${name}Outr></${name}>`;
}
function itemXml(item, index, crt, { pis = true, cofins = true } = {}) {
  const icms = crt === '1'
    ? [`          <ICMSSN102>`, xmlTag('orig', item.origin, 6), xmlTag('CSOSN', item.icmsCode, 6), `          </ICMSSN102>`].join('\n')
    : '';
  return [
    `    <det nItem="${index + 1}">`,
    '      <prod>',
    xmlTag('cProd', item.code, 4),
    xmlTag('cEAN', item.gtin, 4),
    xmlTag('xProd', item.description, 4),
    xmlTag('NCM', item.ncm, 4),
    xmlTag('CEST', item.cest, 4),
    xmlTag('CFOP', item.cfop, 4),
    xmlTag('uCom', item.commercialUnit, 4),
    xmlTag('qCom', formatDecimal(item.quantity, 4), 4),
    xmlTag('vUnCom', formatDecimal(item.unitValue, 10), 4),
    xmlTag('vProd', formatDecimal(item.totalValue, 2), 4),
    xmlTag('cEANTrib', item.gtin, 4),
    xmlTag('uTrib', item.taxableUnit, 4),
    xmlTag('qTrib', formatDecimal(item.taxableQuantity, 4), 4),
    xmlTag('vUnTrib', formatDecimal(item.taxableUnitValue, 10), 4),
    xmlTag('vDesc', item.discountValue > 0 ? formatDecimal(item.discountValue, 2) : '', 4),
    xmlTag('indTot', '1', 4),
    '      </prod>',
    '      <imposto>',
    '        <ICMS>',
    icms,
    '        </ICMS>',
    item.ipiCst?`<IPI>${xmlTag('cEnq',item.ipiLegalCode,0)}<IPINT>${xmlTag('CST',item.ipiCst,0)}</IPINT></IPI>`:'',
    pis ? contributionXml('PIS',item.pisCst) : '',
    cofins ? contributionXml('COFINS',item.cofinsCst) : '',
    '      </imposto>',
    '    </det>',
  ].filter(Boolean).join('').replace(/>[ \r\n\t]+</g, '><');
}

function addressXml(tagName, address, level) {
  return [
    `${'  '.repeat(level)}<${tagName}>`,
    xmlTag('xLgr', address.street, level + 1),
    xmlTag('nro', address.number, level + 1),
    xmlTag('xCpl', address.complement, level + 1),
    xmlTag('xBairro', address.district, level + 1),
    xmlTag('cMun', address.cityCode, level + 1),
    xmlTag('xMun', address.city, level + 1),
    xmlTag('UF', address.uf, level + 1),
    xmlTag('CEP', address.cep, level + 1),
    xmlTag('cPais', address.countryCode, level + 1),
    xmlTag('xPais', address.country, level + 1),
    xmlTag('fone', address.phone, level + 1),
    `${'  '.repeat(level)}</${tagName}>`,
  ].filter(Boolean).join('\n');
}

function icmsTotalsXml(totals) {
  return [
    '      <ICMSTot>',
    xmlTag('vBC', '0.00', 4),
    xmlTag('vICMS', '0.00', 4),
    xmlTag('vICMSDeson', '0.00', 4),
    xmlTag('vFCP', '0.00', 4),
    xmlTag('vBCST', '0.00', 4),
    xmlTag('vST', '0.00', 4),
    xmlTag('vFCPST', '0.00', 4),
    xmlTag('vFCPSTRet', '0.00', 4),
    xmlTag('vProd', formatDecimal(totals.products, 2), 4),
    xmlTag('vFrete', formatDecimal(totals.freight, 2), 4),
    xmlTag('vSeg', formatDecimal(totals.insurance, 2), 4),
    xmlTag('vDesc', formatDecimal(totals.discount, 2), 4),
    xmlTag('vII', '0.00', 4),
    xmlTag('vIPI', '0.00', 4),
    xmlTag('vIPIDevol', '0.00', 4),
    xmlTag('vPIS', '0.00', 4),
    xmlTag('vCOFINS', '0.00', 4),
    xmlTag('vOutro', formatDecimal(totals.other, 2), 4),
    xmlTag('vNF', formatDecimal(totals.invoice, 2), 4),
    '      </ICMSTot>',
  ].join('');
}

export function simulateNfeFiscalValues(input) {
  const crt = input.issuer.taxRegime ? taxRegimeCode(input.issuer.taxRegime) : '';
  const items = input.items.map((item, index) => {
    const icmsReady = crt === '1' && csosnSemDestaqueSuportado(item.icmsCode) && Boolean(item.origin);
    const contributionReady = cst => Boolean(cst) && !['01', '02', '03'].includes(cst);
    const pisReady = contributionReady(item.pisCst);
    const cofinsReady = contributionReady(item.cofinsCst);
    const ipiReady = !item.ipiCst || (
      ['01','02','03','04','05','51','52','53','54','55'].includes(item.ipiCst)
      && /^\d{3}$/.test(item.ipiLegalCode) && !validateIpiClassification(item.ipiCst, item.ipiLegalCode)
    );
    const pending = [!icmsReady && 'ICMS', !pisReady && 'PIS', !cofinsReady && 'COFINS', !ipiReady && 'IPI'].filter(Boolean);
    const xml = itemXml({ ...item, ipiCst: ipiReady ? item.ipiCst : '' }, index, icmsReady ? crt : '', {
      pis: pisReady, cofins: cofinsReady,
    });
    return { pending, xml };
  });
  return { crt, items, totalsXml: icmsTotalsXml(input.totals) };
}

export function buildUnsignedNfeSpXml(inputValue, options) {
  const validation = validateNfeSpXmlInput(inputValue, options);
  if (!validation.valid) return { ...validation, xml: '' };
  const { input, accessKey } = validation;
  const crt = taxRegimeCode(input.issuer.taxRegime);
  const idDest = destinationCode(input.issuer.address.uf, input.recipient.address.uf);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<NFe xmlns="${NFE_NAMESPACE}">`,
    `  <infNFe Id="NFe${accessKey}" versao="4.00">`,
    '    <ide>',
    xmlTag('cUF', NFE_UF_CODES[input.issuer.address.uf], 3),
    xmlTag('cNF', input.numericCode.padStart(8, '0'), 3),
    xmlTag('natOp', input.operationNature, 3),
    xmlTag('mod', '55', 3),
    xmlTag('serie', String(Number(input.series)), 3),
    xmlTag('nNF', String(Number(input.number)), 3),
    xmlTag('dhEmi', input.issuedAt, 3),
    xmlTag('dhSaiEnt', departureTimestamp(input), 3),
    xmlTag('dPrevEntrega',input.fiscalForm?.deliveryForecast,3),
    xmlTag('tpNF', input.direction, 3),
    xmlTag('idDest', idDest, 3),
    xmlTag('cMunFG', input.issuer.address.cityCode, 3),
    xmlTag('tpImp', '1', 3),
    xmlTag('tpEmis', input.emissionType, 3),
    xmlTag('cDV', accessKey.slice(-1), 3),
    xmlTag('tpAmb', input.environment === 'producao' ? '1' : '2', 3),
    xmlTag('finNFe', input.purpose, 3),
    xmlTag('indFinal', input.consumerFinal ? '1' : '0', 3),
    xmlTag('indPres', input.fiscalForm?.presence || presenceCode(input.presence), 3),
    xmlTag('indIntermed', ['2','3','4','9'].includes(input.fiscalForm?.presence || presenceCode(input.presence))?(input.fiscalForm?.intermediary || '0'):'', 3),
    xmlTag('procEmi', '0', 3),
    xmlTag('verProc', input.documentStage === 'signature' ? 'AvantaLab 0.1' : 'AvantaLab 0.1 PRE', 3),
    ...(input.fiscalForm?.referenceKey?['<NFref>',xmlTag('refNFe',input.fiscalForm.referenceKey),'</NFref>']:[]),
    '    </ide>',
    '    <emit>',
    xmlTag('CNPJ', input.issuer.document, 3),
    xmlTag('xNome', input.issuer.legalName, 3),
    xmlTag('xFant', input.issuer.tradeName, 3),
    addressXml('enderEmit', input.issuer.address, 3),
    xmlTag('IE', input.issuer.stateRegistration, 3),
    xmlTag('IEST',input.fiscalForm?.substituteRegistration,3),
    xmlTag('CRT', crt, 3),
    '    </emit>',
    '    <dest>',
    xmlTag(input.recipient.document.length === 14 ? 'CNPJ' : 'CPF', input.recipient.document, 3),
    xmlTag('xNome', input.environment === 'producao' ? input.recipient.originalName : HOMOLOGATION_RECIPIENT_NAME, 3),
    addressXml('enderDest', input.recipient.address, 3),
    xmlTag('indIEDest', input.recipient.stateRegistrationIndicator, 3),
    xmlTag('IE', indicadorIeComNumero(input.recipient.stateRegistrationIndicator, idDest) ? input.recipient.stateRegistration : '', 3),
    xmlTag('ISUF',input.fiscalForm?.suframa,3),
    xmlTag('email', input.recipient.email, 3),
    '    </dest>',
    input.items.map((item, index) => itemXml(item, index, crt)).join('\n'),
    '    <total>',
    icmsTotalsXml(input.totals),
    retentionXml(input.fiscalForm),
    '    </total>',
    transportXml(input.fiscalForm),
    '    <pag>',
    '      <detPag>',
    xmlTag('indPag', input.payment.installments>1?'1':'0', 4),
    xmlTag('tPag', paymentCode(input.payment.method), 4),
    xmlTag('vPag', formatDecimal(input.payment.amount, 2), 4),
    ...(['17','03','04'].includes(paymentCode(input.payment.method)) && input.payment.details ? ['<card>',xmlTag('tpIntegra',input.payment.details.integrationType),xmlTag('CNPJ',input.payment.details.institutionDocument),xmlTag('cAut',input.payment.details.authorizationCode),'</card>'] : []),
    '      </detPag>',
    '    </pag>',
    ...(input.fiscalForm?.intermediary==='1'?['<infIntermed>',xmlTag('CNPJ',input.fiscalForm.intermediaryDocument),xmlTag('idCadIntTran',input.fiscalForm.intermediaryId),'</infIntermed>']:[]),
    '    <infAdic>',
    xmlTag('infAdFisco',input.fiscalForm?.fiscalNotes,3),
    xmlTag('infCpl', input.environment === 'producao' || input.documentStage === 'signature'
      ? input.additionalInfo
      : `${input.additionalInfo ? `${input.additionalInfo} · ` : ''}PRE-XML DE HOMOLOGACAO SEM ASSINATURA E SEM VALOR FISCAL`, 3),
    '    </infAdic>',
    ...(input.fiscalForm?.purchaseOrder?['<compra>',xmlTag('xPed',input.fiscalForm.purchaseOrder),'</compra>']:[]),
    '  </infNFe>',
    '</NFe>',
  ].filter(Boolean).join('').replace(/>[ \r\n\t]+</g, '><');
  return { ...validation, xml };
}

export function prototypeDraftToNfeSpXmlInput({ draft, client, config, issuedAt }) {
  const issuer = draft?.issuer || {};
  const items = Array.isArray(draft?.items) ? draft.items : [];
  const productTotal = items.reduce((total, item) => total + decimal(item.quantity) * decimal(item.unitPrice), 0);
  const storedTotals = draft?.commercialTotals && typeof draft.commercialTotals === 'object' ? draft.commercialTotals : {};
  const lineDiscounts = items.map((item) => Math.min(decimal(item.quantity) * decimal(item.unitPrice), decimal(item.quantity) * Math.max(0, decimal(item.unitDiscount))));
  const lineDiscountTotal = lineDiscounts.reduce((total, value) => total + value, 0);
  const orderDiscount = Math.max(0, decimal(storedTotals.orderDiscount, Math.max(0, decimal(storedTotals.discount) - lineDiscountTotal)));
  const discountBases = items.map((item, index) => Math.max(0, decimal(item.quantity) * decimal(item.unitPrice) - lineDiscounts[index]));
  const discountBaseTotal = discountBases.reduce((total, value) => total + value, 0);
  let allocatedOrderDiscount = 0;
  const itemDiscounts = items.map((item, index) => {
    const available = Math.max(0, discountBases[index]);
    const remaining = Math.max(0, orderDiscount - allocatedOrderDiscount);
    const allocation = index === items.length - 1
      ? Math.min(available, remaining)
      : Math.min(available, Math.round((discountBaseTotal > 0 ? orderDiscount * available / discountBaseTotal : 0) * 100) / 100);
    allocatedOrderDiscount += allocation;
    return Math.round((lineDiscounts[index] + allocation) * 100) / 100;
  });
  const discountTotal = itemDiscounts.reduce((total, value) => total + value, 0);
  const normalizedProducts = decimal(storedTotals.products, productTotal);
  const normalizedFreight = Math.max(0, decimal(storedTotals.freight));
  const normalizedInsurance = Math.max(0, decimal(storedTotals.insurance));
  const normalizedOther = Math.max(0, decimal(storedTotals.other));
  const normalizedInvoice = decimal(storedTotals.invoice, draft?.total);
  const recipientIndicator = situacaoIeDestinatario(client?.fiscal, client?.stateRegistration);
  return normalizeNfeSpXmlInput({
    documentStage: config?.documentStage,
    issuedAt:draft?.fiscalForm?.issueDate?`${draft.fiscalForm.issueDate}${issuedAt.slice(10)}`:issuedAt,
    fiscalForm:draft?.fiscalForm,
    operationNature: draft?.operationNature,
    series: issuer.series || draft?.series,
    number: config?.testDocumentNumber,
    numericCode: config?.testNumericCode,
    consumerFinal: client?.consumerFinal === true || (client?.consumerFinal == null && client?.fiscal === 'Consumidor final'),
    presence: draft?.operationContext?.presence,
    issuer: {
      document: issuer.document,
      legalName: issuer.legalName,
      stateRegistration: issuer.stateRegistration,
      taxRegime: issuer.taxRegime,
      address: { street: issuer.street, number: issuer.number, complement: issuer.complement, district: issuer.district, cityCode: issuer.cityCode, city: issuer.city, uf: issuer.uf, cep: issuer.cep, phone: issuer.phone },
    },
    recipient: {
      document: client?.document || draft?.clientDocument,
      name: client?.legalName || client?.name || draft?.client,
      stateRegistration: client?.stateRegistration,
      stateRegistrationIndicator: recipientIndicator,
      email: client?.email,
      address: { street: client?.street, number: client?.number, complement: client?.complement, district: client?.district, cityCode: client?.cityCode, city: client?.cityName, uf: client?.state, cep: client?.cep, phone: client?.phone },
    },
    items: items.map((item, index) => ({ number: index + 1, code: item.sku, description: item.name, gtin: item.gtin, ncm: item.ncm, cest: item.cest, cfop: item.cfopInternal, commercialUnit: item.unit, quantity: item.quantity, unitValue: item.unitPrice, totalValue: decimal(item.quantity) * decimal(item.unitPrice), discountValue: itemDiscounts[index], taxableUnit: item.taxableUnit || item.unit, taxableQuantity: item.quantity, taxableUnitValue: item.unitPrice, origin: item.fiscalOriginCode, icmsCode: item.icmsCode, pisCst: item.pisCst, cofinsCst: item.cofinsCst,ipiCst:item.ipiCst,ipiLegalCode:item.ipiLegalCode })),
    totals: { products: normalizedProducts, freight: normalizedFreight, insurance: normalizedInsurance, discount: discountTotal, other: normalizedOther, invoice: normalizedInvoice },
    payment: { method: draft?.paymentMethod || 'Outros', amount: draft?.total, details: draft?.paymentDetails, installments:draft?.paymentInstallments },
    additionalInfo: draft?.fiscalForm?text(draft?.additionalInfo,5000):[text(draft?.additionalInfo, 2000), `Rascunho ${draft?.id || 'não identificado'} · origem ${draft?.originId || 'não identificada'}`].filter(Boolean).join(' · '),
    matrixReviewConfirmed: config?.matrixReviewConfirmed,
    manualCfopValidated: config?.manualCfopValidated,
    fiscalReviewConfirmed: config?.taxReviewConfirmed,
    taxReformReviewConfirmed: config?.taxReformReviewConfirmed,
  });
}
