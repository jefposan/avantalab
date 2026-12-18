import { DOMParser } from '@xmldom/xmldom';
import { PDFDocument, StandardFonts, rgb, PrintScaling } from 'pdf-lib';
import { hasValidNfeAccessKeyDigit, CNPJ_FISCAL_RE } from '../fiscal-identifiers.mjs';
import { nfeBarcodePatterns } from '../nfe-barcode.mjs';
import { DANFE_LABEL_FORMATS, allowsDanfeLabelFormat } from '../nfe-label-options.mjs';
import { fiscalDecimal } from '../nfe-danfe-layout.mjs';
import { tagBlock, tagBlocks, tagValue } from '../nfe-danfe-tax-data.mjs';
import { buildProcessedNfeArtifact } from './nfe-processed-artifact.mjs';

const MM = 72 / 25.4;
const MAX_XML_BYTES = 2 * 1024 * 1024;
const BLACK = rgb(0, 0, 0);
const NON_ESTABLISHMENT_SALES = new Set(['5103', '5104', '6103', '6104']);

function fail(code, message) {
  throw Object.assign(new Error(message), { code: `AV-DANFE-LABEL-${code}` });
}

function readIdentity(xml, addressTag) {
  const address = tagBlock(xml, addressTag);
  return {
    name: tagValue(xml, 'xNome'),
    document: tagValue(xml, 'CNPJ') || tagValue(xml, 'CPF'),
    registration: tagValue(xml, 'IE') || (tagValue(xml, 'indIEDest') === '2' ? 'ISENTO' : ''),
    state: tagValue(address, 'UF'),
  };
}

function readLabelData(processedXml, expectedAccessKey, expectedEnvironment, expectedProtocol) {
  if (!processedXml || Buffer.byteLength(processedXml, 'utf8') > MAX_XML_BYTES || /<!DOCTYPE|<!ENTITY/i.test(processedXml)) {
    fail('XML', 'O XML autorizado não está íntegro para impressão.');
  }
  let root;
  try {
    root = new DOMParser({ onError: () => { throw Error('invalid XML'); } }).parseFromString(processedXml, 'application/xml').documentElement;
  } catch { fail('XML', 'O XML autorizado não está íntegro para impressão.'); }
  const namespace = 'http://www.portalfiscal.inf.br/nfe';
  const children = Array.from(root?.childNodes || []).filter(node => node.nodeType === 1 && node.namespaceURI === namespace);
  if (root?.localName !== 'nfeProc' || root.namespaceURI !== namespace
    || children.filter(node => node.localName === 'NFe').length !== 1
    || children.filter(node => node.localName === 'protNFe').length !== 1) fail('XML', 'O arquivo não contém uma NF-e processada válida.');
  const process = tagBlock(processedXml, 'nfeProc');
  const nfe = tagBlock(process, 'NFe');
  const protocol = tagBlock(process, 'protNFe');
  const proof = buildProcessedNfeArtifact({ signedXml: nfe, protocolXml: protocol, expectedAccessKey, expectedEnvironment });
  if (!proof.valid || !hasValidNfeAccessKeyDigit(proof.accessKey) || !/^\d{15}$/.test(proof.protocolNumber)
    || (expectedProtocol && proof.protocolNumber !== expectedProtocol)) {
    fail('PROTOCOL', 'O XML e o protocolo de autorização desta NF-e não conferem.');
  }
  const info = tagBlock(nfe, 'infNFe');
  const ide = tagBlock(info, 'ide');
  const type = tagValue(ide, 'tpNF');
  const series = tagValue(ide, 'serie');
  const number = tagValue(ide, 'nNF');
  const issuedAt = /^(\d{4})-(\d{2})-(\d{2})T/.exec(tagValue(ide, 'dhEmi'));
  if (tagValue(ide, 'mod') !== '55' || !['0', '1'].includes(type) || !/^\d{1,3}$/.test(series)
    || !/^[1-9]\d{0,8}$/.test(number) || !issuedAt) fail('FIELDS', 'O XML está sem os dados obrigatórios da NF-e modelo 55.');

  const items = tagBlocks(info, 'det').map(det => {
    const product = tagBlock(det, 'prod');
    return {
      name: tagValue(product, 'xProd'), quantity: tagValue(product, 'qCom'), unit: tagValue(product, 'uCom'),
      price: tagValue(product, 'vUnCom'), amount: tagValue(product, 'vProd'), cfop: tagValue(product, 'CFOP'),
    };
  });

  if (!['1', '2'].includes(tagValue(ide, 'tpImp')) || (type === '1' &&
    (tagValue(ide, 'indPres') === '5' || items.some(item => NON_ESTABLISHMENT_SALES.has(item.cfop))))) {
    fail('PRINT-TYPE', 'Esta operação usa outro leiaute fiscal. Utilize o DANFE correspondente à nota.');
  }
  const emissionType = tagValue(ide, 'tpEmis');
  if (!['1', '6', '7'].includes(emissionType)) {
    fail('CONTINGENCY', 'Etiqueta indisponível para esta contingência. A impressão convencional está nas ações da nota.');
  }
  const issuer = readIdentity(tagBlock(info, 'emit'), 'enderEmit');
  const recipient = readIdentity(tagBlock(info, 'dest'), 'enderDest');
  if (!issuer.name || !issuer.registration || !CNPJ_FISCAL_RE.test(issuer.document) || !/^[A-Z]{2}$/.test(issuer.state)
    || !recipient.name || !/^[A-Z]{2}$/.test(recipient.state)
    || !(CNPJ_FISCAL_RE.test(recipient.document) || /^\d{11}$/.test(recipient.document))) {
    fail('FIELDS', 'O XML está sem a identificação fiscal obrigatória do emitente ou do destinatário.');
  }
  if (proof.accessKey.slice(6, 20) !== issuer.document || proof.accessKey.slice(20, 22) !== '55'
    || proof.accessKey.slice(22, 25) !== series.padStart(3, '0')
    || proof.accessKey.slice(25, 34) !== number.padStart(9, '0') || proof.accessKey[34] !== emissionType) {
    fail('FIELDS', 'A identificação da NF-e não corresponde à chave do XML.');
  }

  const totals = tagBlock(info, 'total');
  return {
    accessKey: proof.accessKey, protocol: proof.protocolNumber, environment: proof.environment, issuer, recipient,
    type: type === '0' ? '0 - Entrada' : '1 - Saída', series: series.padStart(3, '0'), number: number.padStart(9, '0'),
    date: `${issuedAt[3]}/${issuedAt[2]}/${issuedAt[1]}`, items,
    total: tagValue(totals, 'vNFTot') || tagValue(tagBlock(totals, 'ICMSTot'), 'vNF'),
  };
}

function fiscalDocument(value) {
  return value.length === 11
    ? value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
    : value.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5');
}

function printable(value, font) {
  return Array.from(String(value || '').replace(/\s+/g, ' '), char => {
    try { font.encodeText(char); return char; } catch { return '?'; }
  }).join('');
}

function wrap(value, width, font, size) {
  const lines = [];
  let line = '';
  for (const word of printable(value, font).trim().split(' ')) {
    const appended = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(appended, size) <= width) { line = appended; continue; }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (font.widthOfTextAtSize(line + char, size) > width && line) { lines.push(line); line = ''; }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The same PDF is previewed, downloaded and sent to the native print dialog. */
export async function buildDanfeLabel({ processedXml, expectedAccessKey, expectedEnvironment, expectedProtocol, options, sampleMode = false }) {
  const data = readLabelData(processedXml, expectedAccessKey, expectedEnvironment, expectedProtocol);
  if (!allowsDanfeLabelFormat(options.format, data.accessKey)) fail('SIZE', 'Use o formato 125 × 150 mm para manter a largura de leitura da chave alfanumérica.');
  if (options.showTotal && !fiscalDecimal(data.total)) fail('VALUES', 'O total da NF-e não está disponível no XML.');
  if (options.showItems && (!data.items.length || data.items.some(item => !item.name || !item.unit || !fiscalDecimal(item.quantity, 0)
    || (options.showItemValues && (!fiscalDecimal(item.price) || !fiscalDecimal(item.amount)))))) {
    fail('ITEMS', 'O XML está sem os dados necessários para a listagem selecionada.');
  }

  const pdf = await PDFDocument.create();
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  pdf.setTitle('DANFE Simplificado - Etiqueta');
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [width, height] = DANFE_LABEL_FORMATS[options.format].map(mm => mm * MM);
  const margin = 4 * MM;
  const bodyWidth = width - 2 * margin;
  const fontSize = 7.5;
  const lineHeight = 9.5;

  function createLabelPage() {
    const page = pdf.addPage([width, height]);
    let y = height - margin;
    const draw = (str, x, top, size, font = normal) => page.drawText(printable(str, font), {
      x, y: top - size, size, font, color: BLACK,
    });
    const line = () => {
      y -= 2;
      page.drawLine({ start: {x: margin, y}, end: {x: width - margin, y}, thickness: 0.45, color: BLACK });
      y -= 3;
    };
    const field = (label, value, x, top, maxWidth) => {
      draw(label, x, top, 6.5, bold);
      const lines = wrap(value, maxWidth, normal, fontSize);
      lines.forEach((entry, i) => draw(entry, x, top - 8.5 - i * lineHeight, fontSize));
      return 8.5 + lines.length * lineHeight;
    };
    const row = (fields) => {
      let x = margin;
      y -= Math.max(...fields.map(([label, value, share]) => {
        const nextWidth = bodyWidth * share;
        const fieldHeight = field(label, value, x, y, nextWidth - 4);
        x += nextWidth;
        return fieldHeight;
      }));
    };
    draw('DANFE Simplificado – Etiqueta', margin, y, 11, bold);
    y -= 14;
    if (sampleMode || data.environment === 'homologacao') {
      draw(sampleMode ? 'EXEMPLO ILUSTRATIVO - SEM VALOR FISCAL' : 'HOMOLOGAÇÃO - SEM VALOR FISCAL', margin, y, 7, bold);
      y -= 10;
    }

    const keyCaption = 'CHAVE DE ACESSO';
    draw(keyCaption, width - margin - 2 - bold.widthOfTextAtSize(keyCaption, 6.5), y, 6.5, bold);
    y -= 9;
    const patterns = nfeBarcodePatterns(data.accessKey);
    const modules = patterns.flatMap(pattern => [...pattern]).reduce((sum, digit) => sum + Number(digit), 20);
    const minimumSymbolWidth = options.format === '125x150' ? 115 : 60;
    const symbolWidth = Math.max(minimumSymbolWidth * MM, modules * 0.25 * MM);
    if (symbolWidth > bodyWidth) fail('SIZE', 'O formato escolhido é estreito para o código de barras.');
    const moduleWidth = symbolWidth / modules;
    const barHeight = 10 * MM;
    let barX = width - margin - symbolWidth + 10 * moduleWidth;
    for (const pattern of patterns) {
      [...pattern].forEach((digit, index) => {
        const barWidth = Number(digit) * moduleWidth;
        if (index % 2 === 0) page.drawRectangle({ x: barX, y: y - barHeight, width: barWidth, height: barHeight, color: BLACK });
        barX += barWidth;
      });
    }
    y -= barHeight + 2;
    const key = data.accessKey.match(/.{4}/g).join(' ');
    draw(key, width - margin - 2 - normal.widthOfTextAtSize(key, 7), y, 7);
    y -= 10;
    line();

    row([['PROTOCOLO DE AUTORIZAÇÃO DE USO', data.protocol, 1]]);
    line();
    row([['EMITENTE', data.issuer.name, 1]]);
    row([['CNPJ', fiscalDocument(data.issuer.document), 0.42], ['INSCRIÇÃO ESTADUAL', data.issuer.registration, 0.43], ['UF', data.issuer.state, 0.15]]);
    line();
    row([['NÚMERO DA NF-e', data.number, 0.29], ['SÉRIE', data.series, 0.14], ['TIPO', data.type, 0.29], ['EMISSÃO', data.date, 0.28]]);
    line();
    row([['DESTINATÁRIO / REMETENTE', data.recipient.name, 1]]);
    row([['CPF / CNPJ', fiscalDocument(data.recipient.document), 0.42], ['INSCRIÇÃO ESTADUAL', data.recipient.registration || '—', 0.43], ['UF', data.recipient.state, 0.15]]);
    if (options.showTotal) {
      line();
      row([['VALOR TOTAL DA NF-e', `R$ ${fiscalDecimal(data.total)}`, 1]]);
    }
    if (y < margin) fail('HEIGHT', 'Os dados obrigatórios não cabem neste formato. Use uma etiqueta mais alta.');
    return { get y() { return y; }, draw, line, advance(amount) { y -= amount; } };
  }

  let layout = createLabelPage();
  if (options.showItems) {
    const listHeaderHeight = 17;
    const descriptionWidth = bodyWidth * (options.showItemValues ? 0.52 : 0.77);
    const quantityX = margin + descriptionWidth;
    const priceX = margin + bodyWidth * 0.72;
    const amountX = margin + bodyWidth * 0.86;
    const header = () => {
      layout.line();
      layout.draw('PRODUTO', margin, layout.y, 6.5, bold);
      layout.draw('QTD. / UN', quantityX, layout.y, 6.5, bold);
      if (options.showItemValues) {
        layout.draw('V. UNIT.', priceX, layout.y, 6.5, bold);
        layout.draw('V. PROD.', amountX, layout.y, 6.5, bold);
      }
      layout.advance(12);
    };
    const rows = data.items.map(item => {
      const description = wrap(item.name, descriptionWidth - 4, normal, 7);
      const quantity = wrap(`${fiscalDecimal(item.quantity, 0)} ${item.unit}`, (options.showItemValues ? priceX : width - margin) - quantityX - 4, normal, 7);
      const price = options.showItemValues ? wrap(fiscalDecimal(item.price), amountX - priceX - 4, normal, 7) : [];
      const amount = options.showItemValues ? wrap(fiscalDecimal(item.amount), width - margin - amountX, normal, 7) : [];
      return { cells: [[description, margin], [quantity, quantityX], [price, priceX], [amount, amountX]], height: Math.max(description.length, quantity.length, price.length, amount.length) * 9 + 2 };
    });
    let needsHeader = true;
    for (const row of rows) {
      if (layout.y - row.height - (needsHeader ? listHeaderHeight : 0) < margin) {
        layout = createLabelPage();
        needsHeader = true;
      }
      if (layout.y - row.height - (needsHeader ? listHeaderHeight : 0) < margin) {
        fail('HEIGHT', 'Os itens não cabem neste formato. Use uma etiqueta mais alta ou oculte o detalhamento.');
      }
      if (needsHeader) { header(); needsHeader = false; }
      row.cells.forEach(([lines, x]) => lines.forEach((str, index) => layout.draw(str, x, layout.y - index * 9, 7)));
      layout.advance(row.height);
    }
  }
  return pdf.save({ useObjectStreams: false });
}
