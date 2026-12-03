import { commercialPdfColumns, commercialPdfFileName, commercialPdfRows, createCommercialPdf } from './compact-commercial-pdf.mjs';

export function serviceOrderPdfFileName(number) {
  return commercialPdfFileName(number, 'ordem-de-servico');
}

export async function buildServiceOrderPdf(order, logo) {
  const doc = await createCommercialPdf({
    title: 'ORDEM DE SERVIÇO',
    metadata: [`Nº ${order.number} · ${(order.status || 'Rascunho').toLocaleUpperCase('pt-BR')}`],
    footer: 'Documento operacional. Não substitui documento fiscal ou assinatura eletrônica certificada.',
    company: order.company,
    logo,
  });
  doc.infoRow([
    ['CLIENTE', [order.client, order.clientDocument].filter(Boolean).join(' · ') || '-'],
    ['AGENDAMENTO', order.scheduled || '-'],
    ['RESPONSÁVEL', order.technician || '-'],
    ['LOCAL', order.location || '-'],
  ]);

  const services = order.services || [];
  if (services.length) doc.table(commercialPdfRows(services), commercialPdfColumns, 36);
  else doc.paragraph('Nenhum serviço informado.');
  const servicesTotal = services.reduce((total, item) => total + Number(item.quantity) * Number(item.unitPrice), 0);
  doc.total('TOTAL DOS SERVIÇOS', order.total ?? servicesTotal);

  doc.section('APONTAMENTO OPERACIONAL');
  doc.infoRow([['INÍCIO', order.startedAt || '-'], ['TEMPO REALIZADO', order.actualDuration || '-']]);
  if (order.completionNotes) doc.paragraph(`Relato: ${order.completionNotes}`);

  if (order.materials?.length) {
    doc.section('MATERIAIS UTILIZADOS');
    doc.table(order.materials.map(item => [item.name, `${Number(item.quantity).toLocaleString('pt-BR')} ${item.unit}`, item.source || 'Informativo']), [
      { title: 'MATERIAL', width: .54 }, { title: 'QTD.', width: .15, right: true }, { title: 'ORIGEM', width: .31 },
    ]);
  }
  if (order.checklist?.length) doc.paragraph(`Checklist: ${order.checklist.map(item => `[${item.complete ? 'X' : ' '}] ${item.label}`).join(' · ')}`, { space: 8 });
  if (order.attachments?.length) doc.paragraph(`Anexos registrados: ${order.attachments.map(item => item.name).join(', ')}`);

  doc.section('ACEITE DO CLIENTE');
  doc.infoRow([
    ['SITUAÇÃO', order.acceptanceStatus || 'Pendente'],
    ['RESPONSÁVEL', order.acceptedBy || '-'],
    ['DATA', order.acceptedAt || '-'],
  ]);
  if (order.acceptanceNotes) doc.paragraph(`Observação: ${order.acceptanceNotes}`);
  return doc.save();
}
