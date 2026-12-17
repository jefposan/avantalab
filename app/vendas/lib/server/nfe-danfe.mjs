import { normalizeFiscalDocument, normalizeNfeAccessKey } from '../fiscal-identifiers.mjs';
import { fiscalDecimal, NFE_DANFE_MAX_ITEMS, renderNfeDanfe } from '../nfe-danfe-layout.mjs';
import { buildProcessedNfeArtifact } from './nfe-processed-artifact.mjs';

export { nfeDanfeLogoPlacement, NFE_DANFE_MAX_ITEMS } from '../nfe-danfe-layout.mjs';
export const NFE_DANFE_REFERENCE = 'MOC 7.0 - Anexo II e NT 2026.010';

function error(code, field, message) {
  return { code, field, message };
}

function xmlText(value) {
  return String(value || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
}

function tagBlock(xml, localName) {
  return new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>[\\s\\S]*?<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml)?.[0] || '';
}

function tagBlocks(xml, localName) {
  return [...String(xml || '').matchAll(new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>[\\s\\S]*?<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'gi'))].map((match) => match[0]);
}

function tagValue(xml, localName) {
  const match = new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml);
  return match ? xmlText(match[1].replace(/<[^>]+>/g, '')) : '';
}

function rootAttributes(xml, localName) {
  return new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b([^>]*)>`, 'i').exec(xml)?.[1] || '';
}

function attributeValue(attributes, name) {
  return new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i').exec(attributes)?.[2]?.trim() || '';
}

function address(block, prefix) {
  const scope = tagBlock(block, prefix);
  return {
    street: tagValue(scope, 'xLgr'), number: tagValue(scope, 'nro'), complement: tagValue(scope, 'xCpl'), district: tagValue(scope, 'xBairro'), cityCode: tagValue(scope, 'cMun'), city: tagValue(scope, 'xMun'), state: tagValue(scope, 'UF'), cep: tagValue(scope, 'CEP'), country: tagValue(scope, 'xPais'), phone: tagValue(scope, 'fone'),
  };
}

function parseItemTaxes(tax, product) {
  const icms = tagBlock(tax, 'ICMS');
  const ipi = tagBlock(tax, 'IPI');
  const selective = tagBlock(tax, 'IS');
  const ibsCbs = tagBlock(tax, 'IBSCBS');
  const regular = tagBlock(ibsCbs, 'gIBSCBS');
  const monophase = tagBlock(ibsCbs, 'gIBSCBSMono');
  const unit = tagValue(product, 'uTrib');
  const amounts = { bases: [], rates: [], values: [] };
  const adRem = (value, rateUnit) => value ? `R$ ${fiscalDecimal(value)}${rateUnit ? `/${rateUnit}` : ''}` : '';
  const entry = (column, label, value) => {
    if (value) amounts[column].push(`${label} ${value}`);
  };
  const add = (label, { base, rate, value, quantity: taxableQuantity, ratePerUnit, taxUnit = unit } = {}) => {
    entry('bases', label, fiscalDecimal(base));
    entry('rates', label, rate ? `${fiscalDecimal(rate)}%` : '');
    entry('values', label, fiscalDecimal(value));
    entry('bases', label, taxableQuantity ? [fiscalDecimal(taxableQuantity, 0), taxUnit].filter(Boolean).join(' ') : '');
    entry('rates', label, adRem(ratePerUnit, taxUnit));
  };

  add('ICMS', {
    base: tagValue(icms, 'vBC'),
    rate: tagValue(icms, 'pICMS'),
    value: tagValue(icms, 'vICMS'),
  });
  for (const column of Object.values(amounts)) {
    if (!column.length) column.push('ICMS -');
  }
  add('ICMS ST', {
    base: tagValue(icms, 'vBCST'), rate: tagValue(icms, 'pICMSST'), value: tagValue(icms, 'vICMSST'),
  });
  add('FCP', {
    base: tagValue(icms, 'vBCFCP'), rate: tagValue(icms, 'pFCP'), value: tagValue(icms, 'vFCP'),
  });
  add('FCP ST', {
    base: tagValue(icms, 'vBCFCPST'), rate: tagValue(icms, 'pFCPST'), value: tagValue(icms, 'vFCPST'),
  });
  add('ICMS mono.', {
    quantity: tagValue(icms, 'qBCMono'), ratePerUnit: tagValue(icms, 'adRemICMS'), value: tagValue(icms, 'vICMSMono'),
  });
  add('IPI', {
    base: tagValue(ipi, 'vBC'), rate: tagValue(ipi, 'pIPI'), value: tagValue(ipi, 'vIPI'),
    quantity: tagValue(ipi, 'qUnid'), ratePerUnit: tagValue(ipi, 'vUnid'),
  });
  for (const name of ['PIS', 'COFINS']) {
    const group = tagBlock(tax, name);
    add(name, {
      base: tagValue(group, 'vBC'), rate: tagValue(group, `p${name}`), value: tagValue(group, `v${name}`),
      quantity: tagValue(group, 'qBCProd'), ratePerUnit: tagValue(group, 'vAliqProd'),
    });
  }
  if (monophase) {
    const monoIbs = tagBlock(monophase, 'gIBSMonoAdRem');
    const monoCbs = tagBlock(monophase, 'gCBSMonoAdRem');
    const proportionalIbs = tagBlock(monophase, 'gIBSMonoAdValorem');
    const proportionalCbs = tagBlock(monophase, 'gCBSMonoAdValorem');
    const legacy = !monoIbs && !monoCbs && !proportionalIbs && !proportionalCbs;
    for (const [groupName, suffix, description] of [
      ['gMonoPadrao', '', 'mono.'],
      ['gMonoReten', 'Reten', 'retencao'],
      ['gMonoRet', 'Ret', 'retido'],
    ]) {
      for (const [name, scope] of [['IBS', monoIbs], ['CBS', monoCbs]]) {
        const group = tagBlock(legacy ? monophase : scope, groupName);
        add(`${name} ${description}`, {
          quantity: tagValue(group, `qBCMono${suffix}`),
          ratePerUnit: tagValue(group, `adRem${name}${suffix}`),
          value: tagValue(group, `v${name}Mono${suffix}`),
        });
      }
      const ibs = tagBlock(proportionalIbs, groupName);
      const cbs = tagBlock(proportionalCbs, groupName);
      if (suffix) {
        add(`IBS ${description}`, { base: tagValue(ibs, `vBCMono${suffix}`), rate: tagValue(ibs, `pAliqMono${suffix}`), value: tagValue(ibs, `vIBSMono${suffix}`) });
      } else {
        add('IBS mono.', { base: tagValue(ibs, 'vBCMono'), value: tagValue(ibs, 'vIBSMono') });
        add('IBS UF mono.', { rate: tagValue(ibs, 'pAliqMonoUF'), value: tagValue(ibs, 'vIBSMonoUF') });
        add('IBS Mun. mono.', { rate: tagValue(ibs, 'pAliqMonoMun'), value: tagValue(ibs, 'vIBSMonoMun') });
      }
      add(`CBS ${description}`, {
        base: tagValue(cbs, `vBCMono${suffix}`),
        rate: tagValue(cbs, suffix ? `pAliqMono${suffix}` : 'pAliqMonoCBS'),
        value: tagValue(cbs, `vCBSMono${suffix}`),
      });
    }
  } else if (regular) {
    add('IBS/CBS', { base: tagValue(regular, 'vBC') });
    for (const [label, name] of [['IBS UF', 'IBSUF'], ['IBS Mun.', 'IBSMun'], ['CBS', 'CBS']]) {
      const group = tagBlock(regular, `g${name}`);
      add(label, {
        rate: tagValue(tagBlock(group, 'gRed'), 'pAliqEfet') || tagValue(group, `p${name}`),
        value: tagValue(group, `v${name}`),
      });
    }
  }
  const simple = tagBlock(ibsCbs, 'gTribSN');
  for (const name of ['IBS', 'CBS']) {
    const group = tagBlock(simple, `g${name}SN`);
    add(`${name} Simples`, { rate: tagValue(group, `p${name}SN`), value: tagValue(group, `v${name}SN`) });
  }
  add('IS', {
    base: tagValue(selective, 'vBCIS'), rate: tagValue(selective, 'pIS'), value: tagValue(selective, 'vIS'),
    quantity: tagValue(selective, 'qTrib'), ratePerUnit: tagValue(selective, 'adRemIS') || tagValue(selective, 'pISEspec'),
    taxUnit: tagValue(selective, 'uTrib') || unit,
  });
  add('Aprox. trib.', { value: tagValue(tax, 'vTotTrib') });
  return { ...amounts, classification: tagValue(ibsCbs, 'cClassTrib'), situation: tagValue(ibsCbs, 'CST') };
}

function parseReformTotals(total) {
  const reform = tagBlock(total, 'IBSCBSTot');
  const ibs = tagBlock(reform, 'gIBS');
  const mono = tagBlock(reform, 'gMono');
  const simple = tagBlock(reform, 'gTribSN');
  return [
    ['CBS', tagValue(tagBlock(reform, 'gCBS'), 'vCBS')],
    ['IBS UF', tagValue(tagBlock(ibs, 'gIBSUF'), 'vIBSUF')],
    ['IBS Municipio', tagValue(tagBlock(ibs, 'gIBSMun'), 'vIBSMun')],
    ['Imposto Seletivo', tagValue(tagBlock(total, 'ISTot'), 'vIS')],
    ['IBS monofasico', tagValue(mono, 'vIBSMono')],
    ['CBS monofasica', tagValue(mono, 'vCBSMono')],
    ['IBS mono. por retencao', tagValue(mono, 'vIBSMonoReten')],
    ['CBS mono. por retencao', tagValue(mono, 'vCBSMonoReten')],
    ['IBS do Simples', tagValue(simple, 'vIBSSN')],
    ['CBS do Simples', tagValue(simple, 'vCBSSN')],
  ].filter(([, value]) => value !== '');
}

function parseProcessedNfe(value, expectedEnvironment, presented) {
  const xml = typeof value === 'string' ? value.trim() : '';
  const errors = [];
  if (!xml) errors.push(error('AV-NFE-DANFE-XML-EMPTY', 'processedXml', 'O procNFe não foi fornecido.'));
  if (xml && Buffer.byteLength(xml, 'utf8') > 2 * 1024 * 1024) errors.push(error('AV-NFE-DANFE-XML-SIZE', 'processedXml', 'O procNFe excede o limite de 2 MB para geração do DANFE.'));
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) errors.push(error('AV-NFE-DANFE-XML-DOCTYPE', 'processedXml', 'O procNFe contém declaração externa proibida.'));
  const processBlock = errors.length ? '' : tagBlock(xml, 'nfeProc');
  const nfeBlock = tagBlock(processBlock, 'NFe');
  const protocolBlock = tagBlock(processBlock, 'protNFe');
  if (!processBlock || !nfeBlock || !protocolBlock) errors.push(error('AV-NFE-DANFE-PROCESS', 'processedXml.nfeProc', 'O documento não contém NF-e e protocolo processados.'));
  const validated = nfeBlock && protocolBlock ? buildProcessedNfeArtifact({ signedXml: nfeBlock, protocolXml: protocolBlock, expectedEnvironment }) : { valid: false, errors: [] };
  if (!validated.valid) errors.push(...(validated.errors || []).map((entry) => ({ ...entry, code: `AV-NFE-DANFE-${entry.code}` })));
  const info = tagBlock(nfeBlock, 'infNFe');
  const ide = tagBlock(info, 'ide');
  const issuer = tagBlock(info, 'emit');
  const recipient = tagBlock(info, 'dest');
  const totalGroup = tagBlock(info, 'total');
  const total = tagBlock(totalGroup, 'ICMSTot');
  const transport = tagBlock(info, 'transp');
  const billing = tagBlock(info, 'cobr');
  const additional = tagBlock(info, 'infAdic');
  const issuerDocument = tagValue(issuer, 'CNPJ') || tagValue(issuer, 'CPF');
  const recipientDocument = tagValue(recipient, 'CNPJ') || tagValue(recipient, 'CPF') || tagValue(recipient, 'idEstrangeiro');
  const items = tagBlocks(info, 'det').map((itemBlock) => {
    const product = tagBlock(itemBlock, 'prod');
    const tax = tagBlock(itemBlock, 'imposto');
    const icms = tagBlock(tax, 'ICMS');
    const csosn = tagValue(icms, 'CSOSN');
    const cst = tagValue(icms, 'CST');
    return {
      number: attributeValue(rootAttributes(itemBlock, 'det'), 'nItem'),
      code: tagValue(product, 'cProd'), description: tagValue(product, 'xProd'), ncm: tagValue(product, 'NCM'), cest: tagValue(product, 'CEST'), cfop: tagValue(product, 'CFOP'), unit: tagValue(product, 'uCom'), quantity: tagValue(product, 'qCom'), unitValue: tagValue(product, 'vUnCom'), totalValue: tagValue(product, 'vProd'), discount: tagValue(product, 'vDesc'), additionalInfo: tagValue(itemBlock, 'infAdProd'), taxCode: csosn || cst,
      ...(presented ? {
        taxClassification: csosn ? `CSOSN ${csosn}` : cst ? `CST ${tagValue(icms, 'orig')}${cst}` : '',
        taxes: parseItemTaxes(tax, product),
        gtin: tagValue(product, 'cEAN'),
        taxableUnit: tagValue(product, 'uTrib'),
        taxableUnitValue: tagValue(product, 'vUnTrib'),
        taxableQuantity: tagValue(product, 'qTrib'),
        simpleActivity: tagValue(product, 'cAtivSN'),
        netUnitValue: tagValue(product, 'vUnComLiq'),
        netProductValue: tagValue(product, 'vProdLiq'),
      } : {}),
    };
  });
  const data = {
    accessKey: validated.accessKey || attributeValue(rootAttributes(info, 'infNFe'), 'Id').replace(/^NFe/i, ''),
    protocolNumber: validated.protocolNumber || tagValue(protocolBlock, 'nProt'), protocolReceivedAt: validated.receivedAt || tagValue(protocolBlock, 'dhRecbto'),
    environment: tagValue(ide, 'tpAmb'), model: tagValue(ide, 'mod'), series: tagValue(ide, 'serie'), number: tagValue(ide, 'nNF'), issueDate: tagValue(ide, 'dhEmi') || tagValue(ide, 'dEmi'), exitDate: tagValue(ide, 'dhSaiEnt') || tagValue(ide, 'dSaiEnt'), operationType: tagValue(ide, 'tpNF'), nature: tagValue(ide, 'natOp'),
    ...(presented ? { reformTotals: parseReformTotals(totalGroup), commercialInvoiceTotal: tagValue(totalGroup, 'vNFTot') } : {}),
    issuer: {
      ...(presented ? { taxRegimeCode: tagValue(issuer, 'CRT'), reformRegime: tagValue(issuer, 'tpRegimeIBSCBS') } : {}),
      name: tagValue(issuer, 'xNome'), tradeName: tagValue(issuer, 'xFant'), document: issuerDocument, stateRegistration: tagValue(issuer, 'IE'), substituteRegistration: tagValue(issuer, 'IEST'), municipalRegistration: tagValue(issuer, 'IM'), address: address(issuer, 'enderEmit') },
    recipient: { name: tagValue(recipient, 'xNome'), document: recipientDocument, stateRegistration: tagValue(recipient, 'IE') || (tagValue(recipient, 'indIEDest') === '2' ? 'ISENTO' : ''), email: tagValue(recipient, 'email'), address: address(recipient, 'enderDest') },
    totals: Object.fromEntries(['vBC','vICMS','vICMSDeson','vFCP','vBCST','vST','vFCPST','vProd','vFrete','vSeg','vDesc','vII','vIPI','vIPIDevol','vPIS','vCOFINS','vOutro','vNF'].map((name) => [name, tagValue(total, name)])),
    transport: { freightMode: tagValue(transport, 'modFrete'), carrier: tagValue(tagBlock(transport, 'transporta'), 'xNome'), document: tagValue(tagBlock(transport, 'transporta'), 'CNPJ') || tagValue(tagBlock(transport, 'transporta'), 'CPF'), stateRegistration: tagValue(tagBlock(transport, 'transporta'), 'IE'), address: tagValue(tagBlock(transport, 'transporta'), 'xEnder'), city: tagValue(tagBlock(transport, 'transporta'), 'xMun'), state: tagValue(tagBlock(transport, 'transporta'), 'UF'), vehiclePlate: tagValue(tagBlock(transport, 'veicTransp'), 'placa'), vehicleState: tagValue(tagBlock(transport, 'veicTransp'), 'UF'), rntc:tagValue(tagBlock(transport,'veicTransp'),'RNTC'), volume: tagBlocks(transport, 'vol').map((volume) => ({ quantity: tagValue(volume, 'qVol'), species: tagValue(volume, 'esp'), brand: tagValue(volume, 'marca'), numbering: tagValue(volume, 'nVol'), grossWeight: tagValue(volume, 'pesoB'), netWeight: tagValue(volume, 'pesoL') })) },
    installments: tagBlocks(billing, 'dup').map((entry) => ({ number: tagValue(entry, 'nDup'), dueDate: tagValue(entry, 'dVenc'), value: tagValue(entry, 'vDup') })),
    invoice: { number: tagValue(tagBlock(billing, 'fat'), 'nFat'), originalValue: tagValue(tagBlock(billing, 'fat'), 'vOrig'), discount: tagValue(tagBlock(billing, 'fat'), 'vDesc'), netValue: tagValue(tagBlock(billing, 'fat'), 'vLiq') },
    additional: { taxpayer: tagValue(additional, 'infCpl'), taxAuthority: tagValue(additional, 'infAdFisco') }, items,
  };
  if (data.model && data.model !== '55') errors.push(error('AV-NFE-DANFE-MODEL', 'processedXml.mod', 'Este gerador aceita somente NF-e modelo 55.'));
  if (!data.number || !data.series || !data.nature || !data.issueDate) errors.push(error('AV-NFE-DANFE-IDENTIFICATION', 'processedXml.ide', 'Número, série, natureza e emissão são obrigatórios no DANFE.'));
  if (!data.issuer.name || normalizeFiscalDocument(data.issuer.document).length !== 14 || !data.issuer.address.street || !data.issuer.address.city || !data.issuer.address.state) errors.push(error('AV-NFE-DANFE-ISSUER', 'processedXml.emit', 'A identificação e o endereço do emitente estão incompletos.'));
  if (!data.recipient.name || !data.recipient.document || !data.recipient.address.street || !data.recipient.address.city || !data.recipient.address.state) errors.push(error('AV-NFE-DANFE-RECIPIENT', 'processedXml.dest', 'A identificação e o endereço do destinatário estão incompletos.'));
  if (!items.length) errors.push(error('AV-NFE-DANFE-ITEMS', 'processedXml.det', 'A NF-e não possui itens para o DANFE.'));
  if (items.length > NFE_DANFE_MAX_ITEMS) errors.push(error('AV-NFE-DANFE-ITEMS-LIMIT', 'processedXml.det', `O DANFE aceita até ${NFE_DANFE_MAX_ITEMS} itens.`));
  if (!data.totals.vNF) errors.push(error('AV-NFE-DANFE-TOTAL', 'processedXml.ICMSTot.vNF', 'O valor total da NF-e não foi informado.'));
  return { valid: errors.length === 0, errors, data };
}

export function nfeDanfeFileName(accessKey) {
  const normalized = normalizeNfeAccessKey(accessKey);
  return /^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(normalized) ? `danfe-nfe-${normalized}.pdf` : 'danfe-nfe.pdf';
}

export function buildNfeDanfe({ processedXml, expectedAccessKey, expectedEnvironment, sampleMode = false, logoBottomMm } = {}) {
  const presented = logoBottomMm !== undefined;
  const parsed = parseProcessedNfe(processedXml, expectedEnvironment, presented);
  const errors = [...parsed.errors];
  if (expectedAccessKey && parsed.data.accessKey && normalizeNfeAccessKey(expectedAccessKey) !== parsed.data.accessKey) errors.push(error('AV-NFE-DANFE-EXPECTED-KEY', 'expectedAccessKey', 'O procNFe não corresponde à chave esperada.'));
  if (errors.length) return { valid: false, errors, pdf: new Uint8Array(), fileName: '', pageCount: 0, accessKey: parsed.data.accessKey || '', sampleMode: Boolean(sampleMode), xmlReturned: false };
  const data = { ...parsed.data, logoBottomMm, presented };
  const { pdf, pageCount } = renderNfeDanfe(data, Boolean(sampleMode));
  return { valid: true, errors: [], pdf, fileName: nfeDanfeFileName(parsed.data.accessKey), pageCount, accessKey: parsed.data.accessKey, protocolNumber: parsed.data.protocolNumber, environment: parsed.data.environment === '1' ? 'producao' : 'homologacao', sampleMode: Boolean(sampleMode), xmlReturned: false };
}
