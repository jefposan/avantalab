import type { OrderCompany } from './order-tools';

export type ServiceOrderPdfInput = {
  number: string;
  status: string;
  total?: number;
  company?: Omit<OrderCompany, 'logo'>;
  client: string;
  clientDocument?: string;
  scheduled: string;
  technician: string;
  location: string;
  services: Array<{ sku?: string; name: string; quantity: number; unit: string; unitPrice: number }>;
  actualDuration: string;
  startedAt?: string;
  completionNotes?: string;
  materials: Array<{ name: string; quantity: number; unit: string; source?: string }>;
  checklist: Array<{ label: string; complete: boolean }>;
  attachments: Array<{ name: string }>;
  acceptanceStatus: 'Pendente' | 'Aceito' | 'Recusado';
  acceptedBy?: string;
  acceptedAt?: string;
  acceptanceNotes?: string;
};

export function serviceOrderPdfFileName(number: string): string;
export function buildServiceOrderPdf(order: ServiceOrderPdfInput, logo?: OrderCompany['logo']): Promise<Uint8Array>;
