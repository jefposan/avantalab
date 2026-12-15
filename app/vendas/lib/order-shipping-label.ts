import { formatCep } from './domain.mjs';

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
  return [
    name,
    [`${street}, ${number}`, party.complement?.trim()].filter(Boolean).join(' · '),
    [party.district?.trim(), city].filter(Boolean).join(' · '),
    `CEP ${formatCep(cep)}`,
  ];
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
  if (sender.document?.trim()) issuer.splice(1, 0, sender.document.trim());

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
    { title: 'DESTINATÁRIO', lines: recipient },
    { title: 'REMETENTE', lines: issuer },
  ];
  const clean = (value: string) => value.normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff]/g, ' ').replace(/\s+/g, ' ').trim();
  const layout = (baseSize: number) => sections.map(({ title, lines }) => ({
    title,
    rows: lines.flatMap((value, index) => {
      const strong = index === 0 || index === lines.length - 1;
      const font = strong ? bold : regular;
      const size = baseSize + (index === 0 ? 2 : 0);
      const measure = (text: string) => font.widthOfTextAtSize(text, size);
      return breakTextIntoLines(clean(value), [' '], contentWidth - 16, measure)
        .map(text => ({ text, size, font, width: measure(text) }));
    }),
  }));
  const sectionHeight = 44;
  const gap = 13;
  const headerHeight = 47;
  const fits = (blocks: ReturnType<typeof layout>) => {
    const bodyHeight = blocks.reduce((sum, block) =>
      sum + sectionHeight + block.rows.reduce((total, row) => total + row.size + 5, 0), 0);
    return bodyHeight + gap + headerHeight <= height - 2 * margin
      && blocks.every(block => block.rows.every(row => row.width <= contentWidth - 16));
  };
  const blocks = [13, 12, 11, 10, 9].map(layout).find(fits);
  if (!blocks) throw Error('Os dados do endereço excedem o espaço da etiqueta. Revise o cadastro para imprimir.');

  let top = height - margin;
  page.drawText('ETIQUETA DE EXPEDIÇÃO', { x: margin, y: top - 12, font: bold, size: 12, color: black });
  page.drawText(clean(`Pedido ${orderNumber}`), { x: margin, y: top - 31, font: bold, size: 12, color: black });
  top -= headerHeight;
  for (const block of blocks) {
    const blockHeight = sectionHeight + block.rows.reduce((sum, row) => sum + row.size + 5, 0);
    page.drawRectangle({ x: margin, y: top - blockHeight, width: contentWidth, height: blockHeight, borderWidth: 1, borderColor: black });
    page.drawRectangle({ x: margin, y: top - 23, width: contentWidth, height: 23, color: black });
    page.drawText(block.title, { x: margin + 8, y: top - 16, font: bold, size: 11, color: white });
    let cursor = top - 33;
    for (const { text, size, font } of block.rows) {
      page.drawText(text, { x: margin + 8, y: cursor - size, font, size, color: black });
      cursor -= size + 5;
    }
    top -= blockHeight + gap;
  }

  return pdf.save();
}
