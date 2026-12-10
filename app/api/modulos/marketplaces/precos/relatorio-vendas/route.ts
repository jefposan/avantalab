import { getSalesReport, getSalesReportFinancialBatch } from '@/app/modules/marketplaces/services/sales-report-api';
import { authorizePriceSales } from '@/app/modules/marketplaces/services/price-access';

export const runtime = 'nodejs';
export const maxDuration = 30;

export const GET = (request: Request) => getSalesReport(request, authorizePriceSales);
export const POST = (request: Request) => getSalesReportFinancialBatch(request, authorizePriceSales);
