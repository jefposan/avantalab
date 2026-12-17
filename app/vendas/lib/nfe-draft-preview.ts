import { NFE_DANFE_MAX_ITEMS, renderNfeDanfe } from './nfe-danfe-layout.mjs';
import type { ClientRecord } from './demo-data';
import type { FiscalIssuerSelectionSnapshot } from './fiscal-issuer-routing.mjs';
import type { NoteFields } from '../components/FiscalNoteBlocks';

type PreviewIssuer = Pick<FiscalIssuerSelectionSnapshot,
  'legalName' | 'document' | 'stateRegistration' | 'street' | 'number' | 'complement' | 'district' | 'city' | 'uf' | 'cep' | 'phone'>;

type PreviewItem = {
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  unitDiscount: number;
  ncm?: string;
  cfop?: string;
  taxableUnit?: string;
  icmsCode?: string;
  originCode?: string;
};

export type NfeDraftPreviewInput = {
  issuer?: PreviewIssuer;
  recipient?: ClientRecord;
  recipientName?: string;
  recipientDocument?: string;
  nature?: string;
  series?: string;
  note?: NoteFields;
  notes?: string;
  totals: { products: number; freight: number; insurance: number; discount: number; other: number; invoice: number };
  items: PreviewItem[];
};

export function buildNfeDraftPreview({ issuer, recipient, recipientName, recipientDocument, nature, series, note, notes, totals, items }: NfeDraftPreviewInput) {
  if (!items.length) throw new Error('Adicione um item para pré-visualizar a NF-e.');
  if (items.length > NFE_DANFE_MAX_ITEMS) throw new Error(`A prévia aceita até ${NFE_DANFE_MAX_ITEMS} itens.`);
  return renderNfeDanfe({
    preview: true, presented: true, logoBottomMm: null,
    nature, series: note?.series || series, operationType: note?.direction,
    issueDate: note?.issueDate,
    exitDate: note?.exitDate && [note.exitDate, note.exitTime].filter(Boolean).join('T'),
    issuer: {
      name: issuer?.legalName, document: issuer?.document, stateRegistration: issuer?.stateRegistration,
      substituteRegistration: note?.substituteRegistration,
      address: { ...issuer, state: issuer?.uf },
    },
    recipient: {
      name: recipient?.legalName || recipient?.name || recipientName, document: recipient?.document || recipientDocument,
      stateRegistration: recipient?.fiscal === 'Contribuinte isento' ? 'ISENTO' : recipient?.stateRegistration,
      address: { ...recipient, city: recipient?.cityName },
    },
    totals: { vProd: totals.products, vFrete: totals.freight, vSeg: totals.insurance, vDesc: totals.discount, vOutro: totals.other, vNF: totals.invoice },
    transport: {
      freightMode: note?.freightMode, carrier: note?.carrierName, document: note?.carrierDocument,
      stateRegistration: note?.carrierRegistration, address: note?.carrierAddress, city: note?.carrierCity, state: note?.carrierState,
      vehiclePlate: note?.vehiclePlate, vehicleState: note?.vehicleState, rntc: note?.rntc,
      volume: [{
        quantity: note?.volumeCount, species: note?.volumeSpecies, brand: note?.volumeBrand,
        numbering: note?.volumeNumber, grossWeight: note?.grossWeight, netWeight: note?.netWeight,
      }],
    },
    additional: { taxpayer: notes, taxAuthority: note?.fiscalNotes },
    items: items.map(item => ({
      code: item.sku, description: item.name, unit: item.unit, quantity: String(item.quantity),
      unitValue: String(item.unitPrice), totalValue: (item.quantity * item.unitPrice).toFixed(2),
      previewDiscount: item.unitDiscount > 0 ? (item.quantity * item.unitDiscount).toFixed(2) : undefined,
      taxableUnit: item.taxableUnit, taxableUnitValue: String(item.unitPrice), ncm: item.ncm, cfop: item.cfop,
      taxClassification: item.icmsCode?.length === 3 ? `CSOSN ${item.icmsCode}`
        : item.icmsCode ? `CST ${item.originCode || ''}${item.icmsCode}` : undefined,
      taxes: { bases: ['ICMS -'], rates: ['ICMS -'], values: ['ICMS -'] },
    })),
  });
}
