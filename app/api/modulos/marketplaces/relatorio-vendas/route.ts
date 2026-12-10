import { getSalesReport, getSalesReportFinancialBatch } from '@/app/modules/marketplaces/services/sales-report-api';

export const runtime = 'nodejs';
export const maxDuration = 30;

export const GET = (request: Request) => getSalesReport(request);
export const POST = (request: Request) => getSalesReportFinancialBatch(request);
