import { fiscalDecimal } from './nfe-danfe-layout.mjs';

function xmlText(value) {
  return String(value || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
}

export function tagBlock(xml, localName) {
  return new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>[\\s\\S]*?<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml)?.[0] || '';
}

export function tagBlocks(xml, localName) {
  return [...String(xml || '').matchAll(new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>[\\s\\S]*?<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'gi'))].map((match) => match[0]);
}

export function tagValue(xml, localName) {
  const match = new RegExp(`<(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:[A-Za-z_][\\w.-]*):)?${localName}\\s*>`, 'i').exec(xml);
  return match ? xmlText(match[1].replace(/<[^>]+>/g, '')) : '';
}

export function parseItemTaxes(tax, product) {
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
