'use client';

import { useEffect, useState } from 'react';
import { formatarMoeda } from '@/app/lib/formatters';
import {marketplaceDateTimeLabel} from '@/app/modules/marketplaces/date-format';
import { reportOriginLabel } from '@/app/modules/marketplaces/sales-report';
import { rotuloPedidoVitrine, type PedidoVitrine } from '@/app/modules/marketplaces/pedidos-vitrine';
import { monthlySaleStatus } from '@/app/modules/marketplaces/sales-report-list';
import styles from './marketplaces-mobile.module.css';

type Sale = {
  orderId: string; account: string; provider: string; status: string; date?: string; pedidoVitrine?: PedidoVitrine;
  items: { title: string; quantity: number; unitPrice: number | null }[];
  gross: number | null; fees: number | null; freight: number | null; net: number | null;
};
type Props = {
  companyId: string;
  request: (path: string, options?: RequestInit) => Promise<unknown>;
} & ({ saleId: string; codigoPedidoVitrine?: never } | { saleId?: never; codigoPedidoVitrine: string });
const money = (cents: number | null) => cents === null ? 'A apurar' : formatarMoeda(cents / 100);

export default function PriceSaleDetail({ companyId, saleId, codigoPedidoVitrine, request, summary }: Props & { summary?: Sale }) {
  const [sale, setSale] = useState<Sale | undefined>(summary);
  const [error, setError] = useState('');
  useEffect(() => {
    if (summary) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ empresaId: companyId, ...(codigoPedidoVitrine ? { pedidoVitrine: codigoPedidoVitrine } : { id: saleId ?? '' }) });
    void request(`/api/modulos/marketplaces/precos/venda?${params}`, { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setSale(result as Sale); })
      .catch(cause => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Não foi possível abrir o pedido.'); });
    return () => controller.abort();
  }, [companyId, saleId, codigoPedidoVitrine, request, summary]);
  return <section className={styles.salePushSettings} aria-label="Detalhe da venda">
    {error ? <p role="alert">{error}</p> : sale ? <>
      <div><h1>Pedido #{sale.orderId}</h1><p>{sale.pedidoVitrine ? rotuloPedidoVitrine(sale.pedidoVitrine) : reportOriginLabel(sale.provider)} · {sale.account} · {monthlySaleStatus(sale.status)}</p>
      {sale.date && Number.isFinite(Date.parse(sale.date)) && <p>{marketplaceDateTimeLabel(sale.date.length === 10 ? `${sale.date}T12:00:00-03:00` : sale.date)}</p>}</div>
      <ul>{sale.items.map((item, index) => <li key={index}>{item.quantity}× {item.title} · {money(item.unitPrice)}</li>)}</ul>
      <dl>{([['Bruto', sale.gross], ['Taxas', sale.fees], ['Frete', sale.freight], ['Líquido', sale.net]] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}</dl>
    </> : <p role="status">Carregando venda…</p>}
  </section>;
}
