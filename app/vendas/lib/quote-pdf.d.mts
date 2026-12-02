import type { OrderCompany } from './order-tools';

export type QuotePdfCompany = Omit<OrderCompany, 'logo'>;

export type QuotePdfInput = {
  number: string;
  validUntil?: string;
  company: QuotePdfCompany;
  client: string;
  clientDocument?: string;
  clientCity?: string;
  items: Array<{ sku?: string; name: string; quantity: number; unitPrice: number }>;
  subtotal: number;
  discount: number;
  freight: number;
  total: number;
  notes?: string;
};

export function quotePdfFileName(number: string): string;
export function buildQuotePdf(quote: QuotePdfInput, logo?: OrderCompany['logo']): Promise<Uint8Array>;
