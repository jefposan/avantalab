import {reuseVendasConfiguration} from '../../../../services/vendas-web/reuse-config.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function POST(request:Request){return reuseVendasConfiguration(request);}
