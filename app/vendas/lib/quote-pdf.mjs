import { commercialPdfColumns, commercialPdfFileName, commercialPdfMoney, commercialPdfRows, createCommercialPdf } from './compact-commercial-pdf.mjs';

export function quotePdfFileName(number) {
  return commercialPdfFileName(number, 'orcamento');
}

export async function buildQuotePdf(quote, logo) {
  const doc = await createCommercialPdf({
    title: 'ORÇAMENTO COMERCIAL',
    metadata: [`Nº ${quote.number}`, `Validade: ${quote.validUntil || '-'}`],
    footer: 'Proposta comercial.',
    company: quote.company,
    logo,
  });
  const clientFields = [['CLIENTE', quote.client || 'Cliente não definido']];
  if (quote.clientDocument) clientFields.push(['DOCUMENTO', quote.clientDocument]);
  if (quote.clientCity) clientFields.push(['MUNICÍPIO', quote.clientCity]);
  doc.infoRow(clientFields);
  const items = quote.items || [];
  if (items.length) doc.table(commercialPdfRows(items), commercialPdfColumns, 77);
  else doc.paragraph('Itens não informados.');
  doc.total('TOTAL DO ORÇAMENTO', quote.total, [
    ['Subtotal', commercialPdfMoney(quote.subtotal)],
    ['Desconto', commercialPdfMoney(quote.discount)],
    ['Frete', commercialPdfMoney(quote.freight)],
  ], quote.notes);
  return doc.save();
}
