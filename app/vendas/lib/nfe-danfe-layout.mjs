import { normalizeFiscalDocument, normalizeNfeAccessKey } from './fiscal-identifiers.mjs';
import { encodeNfeBarcode } from './nfe-barcode.mjs';
import { Font, Encodings } from '@pdf-lib/standard-fonts';

export const NFE_DANFE_MAX_ITEMS = 990;

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 14.17;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

// MOC 7.0, Anexo II, seção 3.1.10. Rótulos curtos para o quadro do transportador.
const FREIGHT_MODE_LABELS = new Map([
  ['0', 'Remetente (CIF)'],
  ['1', 'Destinatário (FOB)'],
  ['2', 'Terceiros'],
  ['3', 'Remetente (transporte próprio)'],
  ['4', 'Destinatário (transporte próprio)'],
  ['9', 'Sem transporte'],
]);
const CODE_128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112',
];

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

function number(value) {
  const parsed = Number(String(value || '0').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function ascii(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
}

function pdfText(value) {
  return ascii(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function money(value) {
  return number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function quantity(value) {
  return number(value).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 4 });
}

function documentMask(value) {
 const document=normalizeFiscalDocument(value);
 if(document.length===14)return document.replace(/^([A-Z0-9]{2})([A-Z0-9]{3})([A-Z0-9]{3})([A-Z0-9]{4})([0-9]{2})$/,'$1.$2.$3/$4-$5');
 if(document.length===11)return document.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4');
 return document;
}

function cepMask(value) {
  const valueDigits = digits(value);
  return valueDigits.length === 8 ? valueDigits.replace(/^(\d{5})(\d{3})$/, '$1-$2') : valueDigits;
}

function accessKeyMask(value) { return normalizeNfeAccessKey(value).replace(/(.{4})(?=.)/g,'$1 ').trim(); }

function dateTime(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(value || ''));
  return match ? `${match[3]}/${match[2]}/${match[1]}${match[4] ? ` ${match[4]}:${match[5]}:${match[6] || '00'}` : ''}` : ascii(value);
}

export function fiscalDecimal(value, minimumDecimals = 2) {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return '';
  const [whole, fraction = ''] = value.split('.');
  const decimals = fraction.replace(/0+$/, '').padEnd(minimumDecimals, '0');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimals ? `${grouped},${decimals}` : grouped;
}

function rect(commands, x, y, width, height, fill = '') {
  if (fill) commands.push(`q ${fill} rg ${x} ${y} ${width} ${height} re f Q`);
  commands.push(`${x} ${y} ${width} ${height} re S`);
}

function line(commands, x1, y1, x2, y2) {
  commands.push(`${x1} ${y1} m ${x2} ${y2} l S`);
}

const fontMetrics={normal:Font.load('Helvetica'),bold:Font.load('Helvetica-Bold')};
function textWidth(value,size,bold=false){const font=fontMetrics[bold?'bold':'normal'];return [...ascii(value)].reduce((sum,char)=>sum+(font.getWidthOfGlyph(Encodings.WinAnsi.encodeUnicodeCodePoint(char.codePointAt(0)).name)||0),0)*size/1000;}
function fitLines(value,width,size,bold=false){const output=[];let line='';for(const word of ascii(value||'-').split(/\s+/)){if(textWidth(word,width?size:0,bold)>width){if(line){output.push(line);line='';}for(const char of word){if(textWidth(line+char,size,bold)>width&&line){output.push(line);line='';}line+=char;}continue;}if(textWidth(`${line} ${word}`.trim(),size,bold)>width&&line){output.push(line);line=word;}else line=`${line} ${word}`.trim();}if(line)output.push(line);return output;}
function text(commands, value, x, y, size = 7, bold = false, align = 'left', width = 0) {
  const safe = pdfText(value);
  const estimated = textWidth(value,size,bold);
  const drawX = align === 'center' ? x + Math.max(0, (width - estimated) / 2) : align === 'right' ? x + Math.max(0, width - estimated) : x;
  commands.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${drawX.toFixed(2)} ${y.toFixed(2)} Td (${safe}) Tj ET`);
}

function wrap(value, maxChars, maxLines = 2) {
  const words = ascii(value).split(/\s+/).filter(Boolean).flatMap(word=>word.match(new RegExp(`.{1,${maxChars}}`,'g'))||[]);
  const lines = [];
  for (const word of words) {
    if (!lines.length || `${lines.at(-1)} ${word}`.trim().length > maxChars) lines.push(word);
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`;
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(0, maxChars - 3))}...`;
  }
  return lines.length ? lines : ['-'];
}

function labeledValue(commands,label,value,x,y,width,height,options={}){
 rect(commands,x,y,width,height,options.fill||'');
 const labelSize=Math.min(5.5,(width-8)/Math.max(1,textWidth(label.toUpperCase(),1,true)));
 text(commands,label.toUpperCase(),x+4,y+height-10,labelSize,true);
 let size=options.size||7.4;let lines=fitLines(value||'-',width-8,size,options.bold||false);
 while(lines.length*(size+2)>height-20&&size>5.5){size-=.25;lines=fitLines(value||'-',width-8,size,options.bold||false);}
 lines.forEach((entry,i)=>text(commands,entry,x+4,y+height-22-i*(size+2),size,options.bold||false));
}

function barcodeCommands(accessKey, x, y, maxWidth, height) {
  const sequence = encodeNfeBarcode(accessKey);
  if(!sequence.length)return [];
  const modules = sequence.reduce((total, value) => total + [...CODE_128_PATTERNS[value]].reduce((sum, digit) => sum + Number(digit), 0), 0);
  const moduleWidth = Math.min(0.82, maxWidth / modules);
  let cursor = x + (maxWidth - modules * moduleWidth) / 2;
  const commands = [];
  sequence.forEach((value) => {
    [...CODE_128_PATTERNS[value]].forEach((digit, index) => {
      const width = Number(digit) * moduleWidth;
      if (index % 2 === 0) commands.push(`${cursor.toFixed(2)} ${y} ${width.toFixed(2)} ${height} re f`);
      cursor += width;
    });
  });
  return commands;
}

const MM=72/25.4;
const at=y=>PAGE_HEIGHT-y*MM;
const CONTINUATION_HEADER_SHIFT_MM = 17;

export function nfeDanfeLogoPlacement(imageWidth, imageHeight) {
  const box = { left: 9, bottom: 46, width: 23, height: 17 };
  const scale = Math.min(box.width / imageWidth, box.height / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  const bottomMm = box.bottom - (box.height - height) / 2;
  return {
    bottomMm,
    x: (box.left + (box.width - width) / 2) * MM,
    y: at(bottomMm),
    continuationY: at(bottomMm - CONTINUATION_HEADER_SHIFT_MM),
    width: width * MM,
    height: height * MM,
  };
}

function frame(commands,x,y,w,h,fill=''){rect(commands,x*MM,at(y+h),w*MM,h*MM,fill);}
function labelCell(commands,label,value,x,y,w,h=12,options={}){labeledValue(commands,label,value,x*MM,at(y+h),w*MM,h*MM,{size:8,maxChars:Math.max(5,Math.floor((w*MM-9)/4.2)),maxLines:Math.max(1,Math.floor((h*MM-22)/9)),...options});}
function sectionBand(commands,label,y){frame(commands,5,y,200,5,'0.95 0.95 0.95');text(commands,label,6.5*MM,at(y+3.6),7,true);}
function drawIssuerIdentity(commands, issuer, y, logoBottomMm) {
  // Só a apresentação de download usa o novo espaçamento. O PDF de guarda
  // conserva a composição original para reproduzir o artefato pelo XML.
  const presented = logoBottomMm !== undefined;
  const legalName = ascii(issuer.name);
  const tradeName = ascii(issuer.tradeName);
  const hasTradeName = tradeName && tradeName.toLowerCase() !== legalName.toLowerCase();
  const nameWidth = 47 * MM;
  const nameX = 35 * MM;
  let primarySize = 9;
  let legalSize = 6.8;
  let primaryLines = fitLines(hasTradeName ? tradeName : legalName, nameWidth, primarySize, true);
  let legalLines = hasTradeName ? fitLines(legalName, nameWidth, legalSize) : [];
  let lineScale = 1;
  const nameBottom = logoBottomMm ?? 46;
  while (presented && nameBottom - (3.5 * (primaryLines.length - 1) + 3 * legalLines.length) * lineScale < 29
    && primarySize > 5.5) {
    primarySize -= 0.25;
    lineScale = primarySize / 9;
    legalSize = 6.8 * lineScale;
    primaryLines = fitLines(hasTradeName ? tradeName : legalName, nameWidth, primarySize, true);
    legalLines = hasTradeName ? fitLines(legalName, nameWidth, legalSize) : [];
  }
  const alignToBase = presented && (logoBottomMm !== null
    || 33 + 3.5 * (primaryLines.length - 1) >= 40
    || legalLines.length > 3);
  const firstPrimary = alignToBase
    ? nameBottom - (3.5 * (primaryLines.length - 1) + 3 * legalLines.length) * lineScale
    : 33;
  const firstLegal = alignToBase ? nameBottom - (legalLines.length - 1) * 3 * lineScale : 43;
  primaryLines.forEach((entry,i)=>text(commands,entry,nameX,at(y(firstPrimary+i*3.5*lineScale)),primarySize,true));
  legalLines.forEach((entry,i)=>text(commands,entry,nameX,at(y(firstLegal+i*3*lineScale)),legalSize));

  const address = presented
    ? [[issuer.address.street, issuer.address.number].filter(Boolean).join(', '), issuer.address.complement, issuer.address.district].filter(Boolean).join(' - ')
    : `${issuer.address.street}, ${issuer.address.number}${issuer.address.complement ? ` - ${issuer.address.complement}` : ''} - ${issuer.address.district}`;
  const location = presented
    ? [[issuer.address.city, issuer.address.state].filter(Boolean).join('/'), issuer.address.cep && `CEP ${cepMask(issuer.address.cep)}`, issuer.address.phone && `Fone ${issuer.address.phone}`].filter(Boolean).join(' - ')
    : `${issuer.address.city}/${issuer.address.state} - CEP ${cepMask(issuer.address.cep)}${issuer.address.phone ? ` - Fone ${issuer.address.phone}` : ''}`;
  const width = 74 * MM;
  let addressSize = 7;
  let locationSize = 6.5;
  let lineStep = presented ? 2.6 : 3;
  let addressLines = fitLines(address, width, addressSize);
  let locationLines = fitLines(location, width, locationSize);
  let wrappedLines = addressLines.length + locationLines.length - 2;
  // Preserva a folga aprovada e mantém cadastros longos dentro do quadro.
  while (presented && wrappedLines * lineStep > 9 && addressSize > 5) {
    addressSize -= 0.25;
    locationSize = Math.min(6.5, addressSize);
    lineStep = (addressSize + 0.5) / MM;
    addressLines = fitLines(address, width, addressSize);
    locationLines = fitLines(location, width, locationSize);
    wrappedLines = addressLines.length + locationLines.length - 2;
  }
  const registrationLimit = 63.5;
  const groupGap = Math.min(4.5, Math.max(2.5, (registrationLimit - 52 - wrappedLines * lineStep) / 2));
  const addressTop = presented ? Math.min(52, registrationLimit - wrappedLines * lineStep - 2 * groupGap) : 49;
  const locationTop = presented ? addressTop + (addressLines.length - 1) * lineStep + groupGap : 56;
  const registrationTop = presented ? locationTop + (locationLines.length - 1) * lineStep + groupGap : 63;
  addressLines.forEach((entry,i)=>text(commands,entry,8*MM,at(y(addressTop+i*lineStep)),addressSize));
  locationLines.forEach((entry,i)=>text(commands,entry,8*MM,at(y(locationTop+i*lineStep)),locationSize));
  text(commands,`CNPJ ${documentMask(issuer.document)} - IE ${issuer.stateRegistration || '-'}`,8*MM,at(y(registrationTop)),6.5,true);
}

function commonHeader(commands, data, pageNumber, pageCount, firstPage) {
 const offset=firstPage?0:-CONTINUATION_HEADER_SHIFT_MM;const y=value=>value+offset;
 const series = data.preview && !/^\d{1,3}$/.test(data.series ?? '') ? '-' : String(data.series).padStart(3,'0');
 if(firstPage){
   frame(commands,5,5,165,14);
   if(data.preview){
     text(commands,'PRE-VISUALIZACAO DA NF-e - SEM VALOR FISCAL',7*MM,at(11),8,true);
     text(commands,'NOTA SIMULADA PARA CONFERENCIA',7*MM,at(16),6);
   }else{
     wrap(`RECEBEMOS DE ${data.issuer.name} OS PRODUTOS CONSTANTES DA NOTA FISCAL INDICADA AO LADO.`,115,2)
       .forEach((entry,index)=>text(commands,entry,7*MM,at(8.5+index*2.8),5.7));
     text(commands,'DATA DE RECEBIMENTO',7*MM,at(17),5.3);
     text(commands,'IDENTIFICACAO E ASSINATURA DO RECEBEDOR',55*MM,at(17),5.3);
   }
   frame(commands,170,5,35,14);
   text(commands,data.preview ? 'NF-e A emitir' : `NF-e N. ${String(data.number).padStart(9,'0')}`,172*MM,at(11),8,true);
   text(commands,`SERIE ${series}`,180*MM,at(16),7,true);
 }
 frame(commands,5,y(22),80,43);text(commands,'IDENTIFICACAO DO EMITENTE',7*MM,at(y(26)),5.5);
 if(data.issuer.taxRegimeCode) {
   const regime = data.issuer.reformRegime ? `  |  Apuracao IBS/CBS ${data.issuer.reformRegime}` : '';
   text(commands,`CRT ${data.issuer.taxRegimeCode}${regime}`,43*MM,at(y(26)),6.1,true,'right',39*MM);
 }
 drawIssuerIdentity(commands, data.issuer, y, data.logoBottomMm);
 const centered = data.presented || data.preview;
 const right = centered ? 117 : 111;
 const direction = data.operationType === '0' ? '0 - ENTRADA' : '1 - SAIDA';
 const invoiceNumber = data.preview ? 'N. A emitir' : `N. ${String(data.number).padStart(9,'0')}`;
 frame(commands,85,y(22),right-85,43);
 if(centered){
   const centerLine = (value, top, size, bold = false) =>
     text(commands,value,87*MM,at(y(top)),size,bold,'center',(right-89)*MM);
   centerLine('DANFE',29.5,14.5,true);
   centerLine('Documento Auxiliar da',34,6);
   centerLine('Nota Fiscal Eletronica',37.2,6);
   centerLine(direction,44.4,7,true);
   centerLine(invoiceNumber,51,8,true);
   centerLine(`SERIE ${series}`,56.4,7,true);
   centerLine(`FOLHA ${pageNumber}/${pageCount}`,61.8,6.5);
 }else{
   text(commands,'DANFE',87*MM,at(y(30)),15,true);
   ['Documento Auxiliar','da Nota Fiscal','Eletronica'].forEach((value,index)=>text(commands,value,87*MM,at(y(35+index*3)),6));
   text(commands,direction,89*MM,at(y(46)),7,true);
   text(commands,invoiceNumber,87*MM,at(y(52)),8,true);
   text(commands,`SERIE ${series}`,90*MM,at(y(57)),7,true);
   text(commands,`FOLHA ${pageNumber}/${pageCount}`,90*MM,at(y(62)),6.5);
 }
 frame(commands,right,y(22),205-right,43);
 if(data.preview){
   text(commands,'SEM VALOR FISCAL',(right+2)*MM,at(y(39)),12,true,'center',(201-right)*MM);
   text(commands,'PREVIA PARA CONFERENCIA',(right+2)*MM,at(y(48)),8,true,'center',(201-right)*MM);
 }else{
   const labelX = (right+2)*MM;
   commands.push(...barcodeCommands(data.accessKey,(centered ? right+2 : 116)*MM,at(y(37)),84*MM,10*MM));
   text(commands,'CHAVE DE ACESSO',labelX,at(y(41)),5.5,true);
   text(commands,accessKeyMask(data.accessKey),labelX,at(y(46)),6.4,true);
   text(commands,'Consulta de autenticidade no portal nacional da NF-e',(centered ? right+2 : 115)*MM,at(y(51)),5.8);
   text(commands,'www.nfe.fazenda.gov.br/portal ou no site da Sefaz autorizadora',labelX,at(y(55)),5.4);
   text(commands,'PROTOCOLO DE AUTORIZACAO DE USO',labelX,at(y(59)),5.5);
   text(commands,`${data.protocolNumber} - ${dateTime(data.protocolReceivedAt)}`,(centered ? right+2 : 117)*MM,at(y(63)),6.5,true);
 }
 return at(y(65));
}

function drawItemTable(commands, items, topY, bottomY) {
  const columns = [55, 175, 48, 30, 32, 24, 45, 58, CONTENT_WIDTH - 467];
  const labels = ['CODIGO', 'DESCRICAO DOS PRODUTOS / SERVICOS', 'NCM/SH', 'CST', 'CFOP', 'UN', 'QTD.', 'V. UNIT.', 'V. TOTAL'];
  const rowHeight = 27;
  const headerHeight = 22;
  const tableHeight = Math.max(headerHeight + items.length * rowHeight, topY - bottomY);
  const tableBottom = topY - tableHeight;
  rect(commands, MARGIN, tableBottom, CONTENT_WIDTH, tableHeight);
  commands.push(`q 0.94 0.96 0.98 rg ${MARGIN} ${topY - headerHeight} ${CONTENT_WIDTH} ${headerHeight} re f Q`);
  line(commands, MARGIN, topY - headerHeight, MARGIN + CONTENT_WIDTH, topY - headerHeight);
  let cursor = MARGIN;
  columns.forEach((width, index) => {
    if (index > 0) line(commands, cursor, tableBottom, cursor, topY);
    text(commands, labels[index], cursor + 1, topY - 13, index === 1 ? 5.2 : 5, true, 'center', width - 2);
    cursor += width;
  });
  items.forEach((item, rowIndex) => {
    const rowTop = topY - headerHeight - rowIndex * rowHeight;
    const rowBottom = rowTop - rowHeight;
    line(commands, MARGIN, rowBottom, MARGIN + CONTENT_WIDTH, rowBottom);
    const values = [item.code, '', item.ncm, item.taxCode, item.cfop, item.unit, quantity(item.quantity), money(item.unitValue), money(item.totalValue)];
    let x = MARGIN;
    values.forEach((value, index) => {
      if (index !== 1) text(commands, value || '-', x + 2, rowTop - 16, index >= 6 ? 5.8 : 6, false, index >= 6 ? 'right' : 'center', columns[index] - 4);
      x += columns[index];
    });
    wrap(`${item.description}${item.additionalInfo ? ` - ${item.additionalInfo}` : ''}`, 49, 2).forEach((entry, index) => text(commands, entry, MARGIN + columns[0] + 3, rowTop - 10 - index * 9, 6.2));
  });
  return tableBottom;
}

// Quadro compacto em A4. As sublinhas pertencem ao item delimitado pelas bordas.
const FISCAL_ITEM_HEADER_HEIGHT = 22;
const FISCAL_ITEM_FONT_SIZE = 6.2;
const FISCAL_ITEM_LINE_HEIGHT = 8.5;
const fiscalItemColumns = [
  ['CODIGO / NCM', 56],
  ['DESCRICAO DO PRODUTO / SERVICO', 133],
  ['CST / CFOP', 47],
  ['QTD / UN', 39],
  ['VLR UNIT', 48],
  ['VLR TOTAL', 49],
  ['BASES DE CALCULO', 65],
  ['ALIQUOTAS', 61],
  ['VALOR DOS TRIBUTOS', CONTENT_WIDTH - 498],
];

function fiscalItemRow(item) {
  const commercialUnitPrice = fiscalDecimal(item.unitValue);
  const taxableUnitPrice = fiscalDecimal(item.taxableUnitValue);
  const differentTaxableUnit = item.taxableUnit && item.taxableUnit !== item.unit;
  const showTaxablePrice = item.taxableUnit && taxableUnitPrice && (differentTaxableUnit || taxableUnitPrice !== commercialUnitPrice);
  const commercialQuantity = fiscalDecimal(item.quantity, 0);
  const taxableQuantity = fiscalDecimal(item.taxableQuantity, 0);
  const showTaxableQuantity = taxableQuantity && (differentTaxableUnit || taxableQuantity !== commercialQuantity);
  const details = [
    [item.code, item.ncm && `NCM ${item.ncm}`, item.cest && `CEST ${item.cest}`, /^\d+$/.test(item.gtin || '') && `GTIN ${item.gtin}`],
    [item.description, item.additionalInfo, item.pendingTaxes?.length && `Apuracao pendente: ${item.pendingTaxes.join(', ')}`, item.taxes.classification && `cClassTrib ${item.taxes.classification}`, item.simpleActivity && `Ativ. Simples ${item.simpleActivity}`],
    [item.taxClassification, item.cfop && `CFOP ${item.cfop}`, ...(item.contributionCodes || []), item.taxes.situation && `CST IBS/CBS ${item.taxes.situation}`],
    [commercialQuantity, item.unit, showTaxableQuantity && `Trib. ${taxableQuantity} ${item.taxableUnit}`],
    [commercialUnitPrice, showTaxablePrice && `Trib. ${taxableUnitPrice}/${item.taxableUnit}`,
      item.netUnitValue && `Liq. ${fiscalDecimal(item.netUnitValue)}`],
    [fiscalDecimal(item.totalValue), (item.previewDiscount || item.discount) && `Desc. ${fiscalDecimal(item.previewDiscount || item.discount)}`,
      item.netProductValue && `Liq. ${fiscalDecimal(item.netProductValue)}`],
    item.taxes.bases,
    item.taxes.rates,
    item.taxes.values,
  ];
  const cells = details.map((entries, index) => entries.filter(Boolean)
    .flatMap(value => fitLines(value, fiscalItemColumns[index][1] - 6, FISCAL_ITEM_FONT_SIZE)));
  const lineCount = Math.max(...cells.map(lines => lines.length));
  return { cells, height: Math.max(28, 9 + lineCount * FISCAL_ITEM_LINE_HEIGHT) };
}

function paginateFiscalItems(rows, firstHeight, continuationHeight) {
  const pages = [[]];
  let remaining = firstHeight - FISCAL_ITEM_HEADER_HEIGHT;
  for (const row of rows) {
    if (row.height > remaining) {
      pages.push([]);
      remaining = continuationHeight - FISCAL_ITEM_HEADER_HEIGHT;
    }
    pages.at(-1).push(row);
    remaining -= row.height;
  }
  return pages;
}

function drawFiscalItemTable(commands, rows, topY, bottomY) {
  const height = Math.max(topY - bottomY, FISCAL_ITEM_HEADER_HEIGHT + rows.reduce((sum, row) => sum + row.height, 0));
  const tableBottom = topY - height;
  const headerBottom = topY - FISCAL_ITEM_HEADER_HEIGHT;
  rect(commands, MARGIN, headerBottom, CONTENT_WIDTH, FISCAL_ITEM_HEADER_HEIGHT, '0.94 0.96 0.98');
  rect(commands, MARGIN, tableBottom, CONTENT_WIDTH, height);
  let x = MARGIN;
  fiscalItemColumns.forEach(([label, width], index) => {
    if (index) line(commands, x, tableBottom, x, topY);
    text(commands, label, x + 2, topY - 13, 5.2, true, 'center', width - 4);
    x += width;
  });

  let rowTop = headerBottom;
  for (const { cells, height: rowHeight } of rows) {
    let left = MARGIN;
    cells.forEach((entries, index) => {
      const width = fiscalItemColumns[index][1];
      const align = index === 4 || index === 5 ? 'right' : 'left';
      entries.forEach((entry, lineIndex) => text(commands, entry, left + 3,
        rowTop - 10 - lineIndex * FISCAL_ITEM_LINE_HEIGHT, FISCAL_ITEM_FONT_SIZE, false, align, width - 6));
      left += width;
    });
    rowTop -= rowHeight;
    line(commands, MARGIN, rowTop, MARGIN + CONTENT_WIDTH, rowTop);
  }
  return tableBottom;
}

const REFORM_TOTAL_COLUMNS = 4;
const REFORM_TOTAL_ROW_MM = 11;

function reformTotalHeight(fields = []) {
  return fields.length ? 5 + Math.ceil(fields.length / REFORM_TOTAL_COLUMNS) * REFORM_TOTAL_ROW_MM : 0;
}

function drawReformTotals(commands, fields, top) {
  if (!fields?.length) return;
  sectionBand(commands, 'TOTAL DO IBS / CBS / IS', top);
  const width = 200 / REFORM_TOTAL_COLUMNS;
  fields.forEach(([label, value], index) => {
    const x = 5 + index % REFORM_TOTAL_COLUMNS * width;
    const y = top + 5 + Math.floor(index / REFORM_TOTAL_COLUMNS) * REFORM_TOTAL_ROW_MM;
    labelCell(commands, label, fiscalDecimal(value), x, y, width, REFORM_TOTAL_ROW_MM);
  });
}

function drawFirstPage(commands, data, items, pageNumber, pageCount, sampleMode) {
 commands.push('0 G 0 g 0.45 w');commonHeader(commands,data,pageNumber,pageCount,true);
 // Variable operation text expands vertically instead of truncating or covering the next section.
 const natureLines=fitLines(data.nature,120*MM-8,7.3,true);const natureHeight=Math.max(15,8+3.2*natureLines.length);const delta=natureHeight-15;
 labelCell(commands,'Natureza da operacao',data.nature,5,67,120,natureHeight,{bold:true,maxChars:82,maxLines:natureLines.length,size:7.3});labelCell(commands,'Inscricao estadual',data.issuer.stateRegistration,125,67,40,natureHeight);labelCell(commands,'IE do substituto tributario',data.issuer.substituteRegistration,165,67,40,natureHeight);
 const y=v=>v+delta;sectionBand(commands,'DESTINATARIO / REMETENTE',y(86));
 labelCell(commands,'Nome / razao social',data.recipient.name,5,y(91),116,13,{bold:true,maxLines:2});labelCell(commands,'CNPJ / CPF',documentMask(data.recipient.document),121,y(91),43,13);labelCell(commands,data.preview ? 'Data simulada' : 'Data da emissao',dateTime(data.issueDate),164,y(91),41,13,{size:7.2,maxChars:24});
 const address = data.preview
   ? [data.recipient.address.street, data.recipient.address.number, data.recipient.address.complement].filter(Boolean).join(', ')
   : `${data.recipient.address.street}, ${data.recipient.address.number}${data.recipient.address.complement?` - ${data.recipient.address.complement}`:''}`;
 labelCell(commands,'Endereco',address,5,y(104),101,13,{maxLines:2});labelCell(commands,'Bairro / distrito',data.recipient.address.district,106,y(104),58,13,{maxLines:2});labelCell(commands,'CEP',cepMask(data.recipient.address.cep),164,y(104),41,13);
 labelCell(commands,'Municipio',data.recipient.address.city,5,y(117),75,13);labelCell(commands,'UF',data.recipient.address.state,80,y(117),12,13);labelCell(commands,'Fone / fax',data.recipient.address.phone,92,y(117),42,13);labelCell(commands,'Inscricao estadual',data.recipient.stateRegistration,134,y(117),30,13);labelCell(commands,'Saida / entrada',dateTime(data.exitDate),164,y(117),41,13,{size:7.2,maxChars:24});
 sectionBand(commands,'CALCULO DO IMPOSTO',y(134));
 const totalAmount = name => {
   const value = name === 'vNF' && data.commercialInvoiceTotal ? data.commercialInvoiceTotal : data.totals[name];
   return data.preview && value == null ? '-' : money(value);
 };
 ['Base de calculo do ICMS','Valor do ICMS','Base de calculo do ICMS ST','Valor do ICMS ST','Valor total dos produtos'].forEach((label,i)=>labelCell(commands,label,totalAmount(['vBC','vICMS','vBCST','vST','vProd'][i]),5+i*40,y(139),40,12,{bold:i===4}));
 const expenses = [['Valor do frete', 'vFrete'], ['Valor do seguro', 'vSeg'], ['Desconto', 'vDesc'], ['Outras despesas', 'vOutro'], ['Valor do IPI', 'vIPI']];
 if (data.preview) expenses.push(['Valor do PIS', 'vPIS'], ['Valor da COFINS', 'vCOFINS']);
 expenses.push(['Valor total da nota', 'vNF']);
 const expenseCellWidth = 200 / expenses.length;
 expenses.forEach(([label,key],index)=>labelCell(commands,label,totalAmount(key),5+index*200/expenses.length,y(151),expenseCellWidth,12,{bold:key==='vNF'}));
 drawReformTotals(commands, data.reformTotals, y(163));
 const offset = delta + reformTotalHeight(data.reformTotals);
 const belowTotals = value => value + offset;
 sectionBand(commands,'TRANSPORTADOR / VOLUMES TRANSPORTADOS',belowTotals(167));const v=data.transport.volume[0]||{};
 const freightMode = data.transport.freightMode;
 const freightLabel = FREIGHT_MODE_LABELS.get(freightMode);
 [['Nome / razao social',data.transport.carrier,5,85],['Frete por conta',freightLabel ? `${freightMode} - ${freightLabel}` : freightMode,90,50],['Placa / UF',[data.transport.vehiclePlate,data.transport.vehicleState].filter(Boolean).join('/'),140,25],['CNPJ / CPF',documentMask(data.transport.document),165,40]].forEach(([l,value,x,w])=>labelCell(commands,l,value,x,belowTotals(172),w,11,{size:7}));
 ['Quantidade','Especie','Marca','Numeracao','Peso bruto','Peso liquido'].forEach((label,i)=>labelCell(commands,label,[v.quantity,v.species,v.brand,v.numbering,v.grossWeight,v.netWeight][i],5+i*200/6,belowTotals(183),200/6,11));
 sectionBand(commands,'DADOS DOS PRODUTOS / SERVICOS',belowTotals(198));
 const drawTable = data.presented ? drawFiscalItemTable : drawItemTable;
 const bottom=drawTable(commands,items,at(belowTotals(203)),120);
 sectionBand(commands,'DADOS ADICIONAIS',(PAGE_HEIGHT-bottom+5)/MM);
 labeledValue(commands,'Informacoes complementares',additionalText(data)||'Sem informacoes complementares.',MARGIN,35,CONTENT_WIDTH*.675,Math.max(54,bottom-55),{maxChars:92,maxLines:5,size:6.2});labeledValue(commands,'Reservado ao fisco','-',MARGIN+CONTENT_WIDTH*.675,35,CONTENT_WIDTH*.325,Math.max(54,bottom-55),{maxChars:38,maxLines:5,size:6.2});
 if(sampleMode)text(commands,'AMOSTRA CONTROLADA - NAO REPRESENTA NF-e AUTORIZADA',MARGIN,18,7,true,'center',CONTENT_WIDTH);
}

function additionalText(data){return [data.additional.taxpayer,[data.transport.address,data.transport.city,data.transport.state,data.transport.stateRegistration,data.transport.rntc].some(Boolean)?`Transportador: ${[data.transport.address,data.transport.city,data.transport.state].filter(Boolean).join(', ')}${data.transport.stateRegistration?` - IE ${data.transport.stateRegistration}`:''}${data.transport.rntc?` - ANTT ${data.transport.rntc}`:''}`:'',data.additional.taxAuthority?`Informacoes ao fisco: ${data.additional.taxAuthority}`:''].filter(Boolean).join(' / ');}
function drawAdditionalPage(commands,data,lines,pageNumber,pageCount,sampleMode){commands.push('0 G 0 g 0.45 w');const bottom=commonHeader(commands,data,pageNumber,pageCount,false);text(commands,'DADOS ADICIONAIS - CONTINUACAO',MARGIN,bottom-14,8,true);let y=bottom-32;for(const line of lines){text(commands,line,MARGIN,y,8);y-=12;}if(sampleMode)text(commands,'AMOSTRA CONTROLADA - NAO REPRESENTA NF-e AUTORIZADA',MARGIN,18,7,true,'center',CONTENT_WIDTH);}

function drawContinuationPage(commands, data, items, pageNumber, pageCount, sampleMode) {
  commands.push('0 G 0 g 0.45 w');
  if (sampleMode) commands.push('q 0.965 g BT /F2 34 Tf 0.866 0.5 -0.5 0.866 75 290 Tm (AMOSTRA TECNICA - SEM VALOR FISCAL) Tj ET Q');
  const headerBottom = commonHeader(commands, data, pageNumber, pageCount, false);
  text(commands, 'DADOS DOS PRODUTOS / SERVICOS - CONTINUACAO', MARGIN, headerBottom - 12, 6, true);
  const drawTable = data.presented ? drawFiscalItemTable : drawItemTable;
  drawTable(commands, items, headerBottom - 17, 38);
  if (sampleMode) {
    text(commands, 'AMOSTRA CONTROLADA - NAO REPRESENTA NF-e AUTORIZADA', MARGIN, 18, 7, true, 'center', CONTENT_WIDTH);
  }
}

function buildPdf(pageCommands, preview) {
  const encoder = new TextEncoder();
  const pageCount = pageCommands.length;
  const pageObjectStart = 5;
  const contentObjectStart = pageObjectStart + pageCount;
  const kids = pageCommands.map((_, index) => `${pageObjectStart + index} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];
  pageCommands.forEach((_, index) => objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${preview ? ' /ExtGState << /GSPreview << /Type /ExtGState /ca 0.20 >> >>' : ''} >> /Contents ${contentObjectStart + index} 0 R >>`));
  pageCommands.forEach((commands) => {
    const stream = commands.join('\n');
    objects.push(`<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream`);
  });
  let pdf = '%PDF-1.4\n%AvantaLab DANFE\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets[index + 1] = encoder.encode(pdf).length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => { pdf += `${String(offset).padStart(10, '0')} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return encoder.encode(pdf);
}

export function renderNfeDanfe(data, sampleMode = false) {
  const natureHeight=Math.max(15,8+3.2*fitLines(data.nature,120*MM-8,7.3,true).length);
  const firstTableHeight = at(203 + natureHeight - 15 + reformTotalHeight(data.reformTotals)) - 120;
  let chunks;
  if (data.presented) {
    const continuationTableHeight = at(65 - CONTINUATION_HEADER_SHIFT_MM) - 17 - 38;
    chunks = paginateFiscalItems(data.items.map(fiscalItemRow), firstTableHeight, continuationTableHeight);
  } else {
    // O DANFE original é preservado na guarda; a impressão usa a versão de apresentação.
    const firstPageCapacity = Math.max(1, Math.min(5, Math.floor((firstTableHeight - 22) / 27)));
    const continuationCapacity = 20;
    chunks = [data.items.slice(0, firstPageCapacity)];
    for (let index = firstPageCapacity; index < data.items.length; index += continuationCapacity) {
      chunks.push(data.items.slice(index, index + continuationCapacity));
    }
  }
  const extraLines=wrap(additionalText(data),92,10000);
  const extraChunks=[];if(extraLines.length>5)for(let i=0;i<extraLines.length;i+=52)extraChunks.push(extraLines.slice(i,i+52));
  const pageCount = chunks.length+extraChunks.length;
  const pageCommands = chunks.map((items, index) => {
    const commands = [];
    if (index === 0) drawFirstPage(commands, data, items, index + 1, pageCount, Boolean(sampleMode));
    else drawContinuationPage(commands, data, items, index + 1, pageCount, Boolean(sampleMode));
    return commands;
  });
  extraChunks.forEach((lines,index)=>{const commands=[];drawAdditionalPage(commands,data,lines,chunks.length+index+1,pageCount,Boolean(sampleMode));pageCommands.push(commands);});
  if (data.preview) {
    const watermark = 'NOTA SIMULADA - SEM VALOR FISCAL';
    const width = textWidth(watermark, 27, true);
    const x = (PAGE_WIDTH - width * 0.866) / 2;
    const y = (PAGE_HEIGHT - width * 0.5) / 2;
    for (const commands of pageCommands) {
      commands.push(`q /GSPreview gs 0.58 g BT /F2 27 Tf 0.866 0.5 -0.5 0.866 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${watermark}) Tj ET Q`);
    }
  }
  return { pdf: buildPdf(pageCommands, data.preview), pageCount };
}
