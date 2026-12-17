import { NFE_DANFE_MAX_ITEMS, nfeDanfeLogoPlacement, renderNfeDanfe } from './nfe-danfe-layout.mjs';
import { parseItemTaxes, tagBlock, tagValue } from './nfe-danfe-tax-data.mjs';
import { prototypeDraftToNfeSpXmlInput, simulateNfeFiscalValues } from './nfe-sp-xml.mjs';
import { nfeRtcDraftStatus } from './nfe-rtc-status.mjs';
import { situacaoIeDestinatario } from './nfe-recipient-ie.mjs';
import type { FiscalPreviewIssuer, FiscalPreviewRecipient } from './fiscal-documents-bridge.mjs';
import type { NoteFields } from '../components/FiscalNoteBlocks';

type PreviewItem = {
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  unitDiscount: number;
  gtin?: string;
  ncm?: string;
  cest?: string;
  cfop?: string;
  taxableUnit?: string;
  icmsCode?: string;
  originCode?: string;
  pisCst?: string;
  cofinsCst?: string;
  ipiCst?: string;
  ipiLegalCode?: string;
};

export type NfeDraftPreviewInput = {
  issuer?: Partial<FiscalPreviewIssuer>;
  recipient?: Partial<FiscalPreviewRecipient>;
  recipientName?: string;
  recipientDocument?: string;
  nature?: string;
  series?: string;
  note?: NoteFields;
  notes?: string;
  logoUrl?: string;
  simulationDate?: string;
  totals: { products: number; freight: number; insurance: number; discount: number; orderDiscount?: number; other: number; invoice: number };
  items: PreviewItem[];
};

export function buildNfeDraftPreview(input: NfeDraftPreviewInput, logoBottomMm: number | null = null) {
  const { issuer, recipient, recipientName, recipientDocument, nature, series, note, notes, totals, items } = input;
  if (!items.length) throw new Error('Adicione um item para pré-visualizar a NF-e.');
  if (items.length > NFE_DANFE_MAX_ITEMS) throw new Error(`A prévia aceita até ${NFE_DANFE_MAX_ITEMS} itens.`);
  const seriesValue = [note?.series, series].find(value => /^\d{1,3}$/.test(value || ''));
  const source = prototypeDraftToNfeSpXmlInput({
    draft: {
      issuer: { ...issuer, uf: issuer?.state },
      series: seriesValue, commercialTotals: totals, total: totals.invoice, operationNature: nature, fiscalForm: note,
      items: items.map(item => ({ ...item, cfopInternal: item.cfop, fiscalOriginCode: item.originCode })),
    },
    client: { ...recipient, legalName: recipient?.legalName || recipientName, document: recipient?.document || recipientDocument },
    issuedAt: '',
  });
  const simulation = simulateNfeFiscalValues(source);
  const pending = new Set(simulation.items.flatMap(item => item.pending));
  const totalsXml = simulation.totalsXml;
  const issueDate = note?.issueDate || input.simulationDate;
  const reform = nfeRtcDraftStatus({ taxRegime: issuer?.taxRegime, issueDate });
  const reformNotice = reform === 'Sem apuração disponível no rascunho' ? 'IBS/CBS sem apuração nesta simulação.' : '';
  const transportEnabled = note?.freightMode && note.freightMode !== '9';
  const taxTotals = Object.fromEntries([
    ['vBC', 'ICMS'], ['vICMS', 'ICMS'], ['vBCST', 'ICMS'], ['vST', 'ICMS'], ['vIPI', 'IPI'], ['vPIS', 'PIS'], ['vCOFINS', 'COFINS'],
  ].map(([tag, tax]) => [tag, pending.has(tax) ? undefined : tagValue(totalsXml, tag)]));

  return renderNfeDanfe({
    preview: true, presented: true, logoBottomMm,
    nature: source.operationNature, series: seriesValue, operationType: source.direction,
    issueDate,
    exitDate: note?.exitDate && [note.exitDate, note.exitTime].filter(Boolean).join('T'),
    issuer: {
      name: source.issuer.legalName, tradeName: source.issuer.tradeName, document: source.issuer.document,
      stateRegistration: source.issuer.stateRegistration, substituteRegistration: note?.substituteRegistration, taxRegimeCode: simulation.crt,
      address: { ...source.issuer.address, state: source.issuer.address.uf },
    },
    recipient: {
      name: source.recipient.originalName, document: source.recipient.document,
      stateRegistration: situacaoIeDestinatario(recipient?.fiscal, recipient?.stateRegistration) === '2' ? 'ISENTO' : source.recipient.stateRegistration,
      address: { ...source.recipient.address, state: source.recipient.address.uf },
    },
    totals: { ...taxTotals, ...Object.fromEntries(['vProd', 'vFrete', 'vSeg', 'vDesc', 'vOutro', 'vNF'].map(tag => [tag, tagValue(totalsXml, tag)])) },
    transport: {
      freightMode: note?.freightMode || '9',
      ...(transportEnabled ? {
        carrier: note.carrierName, document: note.carrierDocument, stateRegistration: note.carrierRegistration,
        address: note.carrierAddress, city: note.carrierCity, state: note.carrierState,
        vehiclePlate: note.vehiclePlate, vehicleState: note.vehicleState, rntc: note.rntc,
      } : {}),
      volume: [{
        quantity: note?.volumeCount, species: note?.volumeSpecies, brand: note?.volumeBrand,
        numbering: note?.volumeNumber, grossWeight: note?.grossWeight, netWeight: note?.netWeight,
      }],
    },
    additional: { taxpayer: [notes, reformNotice].filter(Boolean).join(' / '), taxAuthority: note?.fiscalNotes },
    items: source.items.map((item: Record<string, any>, index: number) => {
      const { pending: pendingTaxes, xml } = simulation.items[index];
      const product = tagBlock(xml, 'prod');
      const tax = tagBlock(xml, 'imposto');
      return {
        code: item.code, description: item.description, unit: item.commercialUnit, gtin: item.gtin, cest: item.cest,
        quantity: tagValue(product, 'qCom'), unitValue: tagValue(product, 'vUnCom'), totalValue: tagValue(product, 'vProd'),
        discount: tagValue(product, 'vDesc'), taxableUnit: item.taxableUnit, taxableUnitValue: tagValue(product, 'vUnTrib'),
        ncm: item.ncm, cfop: item.cfop,
        taxClassification: item.icmsCode?.length === 3 ? `CSOSN ${item.icmsCode}`
          : item.icmsCode ? `CST ${item.origin}${item.icmsCode}` : undefined,
        pendingTaxes, taxes: parseItemTaxes(tax, product),
        contributionCodes: [['IPI', item.ipiCst], ['PIS', item.pisCst], ['COFINS', item.cofinsCst]]
          .filter(([, value]) => value).map(([name, value]) => `${name} ${value}`),
      };
    }),
  });
}

export async function buildNfeDraftPreviewWithLogo(input: NfeDraftPreviewInput) {
  if (!input.logoUrl) return buildNfeDraftPreview(input);
  const { prepareOrderLogo } = await import('./order-print');
  const logo = await prepareOrderLogo(input.logoUrl).catch(() => undefined);
  if (!logo) return buildNfeDraftPreview(input);
  const { PDFDocument } = await import('pdf-lib');
  const logoDocument = await PDFDocument.create();
  const image = await (logo.format === 'png' ? logoDocument.embedPng(logo.bytes) : logoDocument.embedJpg(logo.bytes));
  const { bottomMm, x, y, continuationY, width, height } = nfeDanfeLogoPlacement(image.width, image.height);
  const preview = buildNfeDraftPreview(input, bottomMm);
  const pdf = await PDFDocument.load(preview.pdf);
  const embeddedLogo = await (logo.format === 'png' ? pdf.embedPng(logo.bytes) : pdf.embedJpg(logo.bytes));
  pdf.getPages().forEach((page, index) => page.drawImage(embeddedLogo, { x, y: index ? continuationY : y, width, height }));
  return { ...preview, pdf: await pdf.save({ useObjectStreams: false }) };
}
