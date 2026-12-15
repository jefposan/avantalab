import { sanitizarCnpj } from '../../../lib/consultas/validators/cnpj.ts';
import { formatCep, formatCnpj } from './domain.mjs';
import type { PDFFont } from 'pdf-lib';

export type OrderLabelParty = {
  name?: string;
  street?: string;
  number?: string;
  complement?: string;
  district?: string;
  city?: string;
  cep?: string;
  document?: string;
};

function addressLines(party?: OrderLabelParty) {
  if (!party) return null;
  const name = party.name?.trim();
  const street = party.street?.trim();
  const number = party.number?.trim();
  const city = party.city?.trim();
  const cep = party.cep?.trim() ?? '';
  if (!name || !street || !number || !city || !/^[0-9]{5}-?[0-9]{3}$/.test(cep)) return null;
  const cnpj = sanitizarCnpj(party.document ?? '');
  const district = party.district?.trim().toLocaleLowerCase('pt-BR');
  const cityWithUf = city.replace(/\s*\/\s*([a-z]{2})$/i, (_, uf: string) => ` / ${uf.toUpperCase()}`);
  return {
    name,
    cnpj: /^[A-Z0-9]{12}\d{2}$/.test(cnpj) ? `CNPJ: ${formatCnpj(cnpj)}` : '',
    street: [`${street}, ${number}`, party.complement?.trim()].filter(Boolean).join(' · '),
    location: [district, cityWithUf].filter(Boolean).join(' - '),
    cep: `CEP: ${formatCep(cep)}`,
  };
}

export async function buildOrderShippingLabel(
  orderNumber: string,
  sender: OrderLabelParty,
  orderRecipient?: OrderLabelParty,
  registeredRecipient?: OrderLabelParty,
) {
  const recipient = addressLines(orderRecipient) ?? addressLines(registeredRecipient);
  if (!recipient) throw Error('Complete o endereço de entrega no cadastro do cliente para imprimir a etiqueta.');

  const issuer = addressLines(sender);
  if (!issuer) throw Error('Complete o endereço da empresa em Ajustes para imprimir a etiqueta.');

  const { PDFDocument, StandardFonts, PrintScaling, breakTextIntoLines, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Etiqueta de expedição - Pedido ${orderNumber}`);
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);

  const pointsPerMillimeter = 72 / 25.4;
  const width = 100 * pointsPerMillimeter;
  const height = 150 * pointsPerMillimeter;
  const margin = 14;
  const contentWidth = width - 2 * margin;
  const page = pdf.addPage([width, height]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const black = rgb(0, 0, 0);
  const white = rgb(1, 1, 1);

  const sections = [
    { title: 'DESTINATÁRIO', ...recipient },
    { title: 'REMETENTE', ...issuer },
  ];
  const clean = (value: string) => value.normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff]/g, ' ').replace(/\s+/g, ' ').trim();
  const lineWidth = contentWidth - 16;
  const row = (text: string, font: PDFFont, size: number, gapAfter = 5) => ({
    text, font, size, width: font.widthOfTextAtSize(text, size), gapAfter,
  });
  const singleLine = (value: string, font: PDFFont, maxSize: number) => {
    const text = clean(value);
    const size = Math.min(maxSize, (lineWidth - 0.1) / font.widthOfTextAtSize(text, 1));
    return row(text, font, size);
  };

  const sectionHeight = 44;
  const layout = (baseSize: number) => sections.map(({ title, name, cnpj, street, location, cep }) => {
    const streetLines = breakTextIntoLines(clean(street), [' '], lineWidth,
      text => regular.widthOfTextAtSize(text, baseSize));
    const rows = [
      singleLine(name, bold, baseSize + 5),
      ...(cnpj ? [row(cnpj, regular, Math.max(8, baseSize - 3), 11)] : []),
      ...streetLines.map(text => row(text, regular, baseSize)),
      singleLine(location, regular, baseSize),
      row(cep, bold, baseSize),
    ];
    const height = sectionHeight + rows.reduce((sum, line) => sum + line.size + line.gapAfter, 0);
    return { title, rows, height };
  });
  const gap = 13;
  const headerHeight = 47;
  const fits = (blocks: ReturnType<typeof layout>) => {
    const bodyHeight = blocks.reduce((sum, block) => sum + block.height, 0);
    return bodyHeight + gap + headerHeight <= height - 2 * margin
      && blocks.every(block => block.rows.every(row => row.width <= lineWidth));
  };
  const blocks = [13, 12, 11, 10, 9].map(layout).find(fits);
  if (!blocks) throw Error('Os dados do endereço excedem o espaço da etiqueta. Revise o cadastro para imprimir.');

  let top = height - margin;
  const heading = singleLine('ETIQUETA DE EXPEDIÇÃO', bold, 15);
  page.drawText(heading.text, { x: margin, y: top - heading.size, font: heading.font, size: heading.size, color: black });
  page.drawText(clean(`Pedido ${orderNumber}`), { x: margin, y: top - 31, font: bold, size: 12, color: black });
  top -= headerHeight;
  for (const block of blocks) {
    const blockHeight = block.height;
    page.drawRectangle({ x: margin, y: top - blockHeight, width: contentWidth, height: blockHeight, borderWidth: 1, borderColor: black });
    page.drawRectangle({ x: margin, y: top - 23, width: contentWidth, height: 23, color: black });
    page.drawText(block.title, { x: margin + 8, y: top - 16, font: bold, size: 11, color: white });
    let cursor = top - 33;
    for (const { text, size, font, gapAfter } of block.rows) {
      page.drawText(text, { x: margin + 8, y: cursor - size, font, size, color: black });
      cursor -= size + gapAfter;
    }
    top -= blockHeight + gap;
  }

  return pdf.save();
}
