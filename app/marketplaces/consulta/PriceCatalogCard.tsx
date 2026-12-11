import type { WarehouseAllocation } from '@/app/modules/marketplaces/warehouses';
import { estimatePublicationProfit } from '@/app/modules/marketplaces/publication-shipping';
import styles from './marketplaces-mobile.module.css';

type OnlinePrice = { listing_id: string; account: string; price: number; changed_at: string | null; fee: number | null; freight: number | null };
export type CatalogCardProduct = {
  id: string; name: string; pictures: string[]; stock_quantity: number;
  allocations?: WarehouseAllocation[];
  clearance_price_cents?: number | null;
  clearance_price_changed_at?: string | null;
  unit_cost_cents?: number | null;
  onlinePrices?: OnlinePrice[];
};

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const date = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'America/Sao_Paulo',
});

function PriceDate({ value }: { value?: string | null }) {
  return value && Number.isFinite(Date.parse(value))
    ? <time className={styles.catalogPriceDate} dateTime={value}>Preço alterado em {date.format(new Date(value))}</time>
    : null;
}

export default function PriceCatalogCard({ item, warehouseId, disabled, onOpen }: {
  item: CatalogCardProduct; warehouseId: string; disabled: boolean; onOpen: () => void;
}) {
  const online = item.onlinePrices ?? [];
  const amounts = online.map(entry => Number(entry.price));
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  const latest = online.reduce<string | null>((current, entry) =>
    entry.changed_at && (!current || Date.parse(entry.changed_at) > Date.parse(current)) ? entry.changed_at : current, null);
  const onlineAmount = !amounts.length ? 'Sem anúncio' : min === max ? money.format(min) : `${money.format(min)} a ${money.format(max)}`;
  const clearanceAmount = item.clearance_price_cents != null ? money.format(item.clearance_price_cents / 100) : 'Sem preço';
  const warehouses = item.allocations?.filter(stock => warehouseId === 'all' || stock.warehouseId === warehouseId);
  const available = warehouses?.filter(stock => (stock.quantity ?? 0) > 0) ?? [];

  return <article className={styles.catalogProductCard} data-catalog-product={item.id}>
    <button className={styles.catalogProductTitle} type="button" onClick={onOpen} disabled={disabled}>
      {item.pictures?.[0] ? <img src={item.pictures[0]} alt="" loading="lazy" /> : <span aria-hidden="true" />}
      <strong>{item.name}</strong><span aria-hidden="true">›</span>
    </button>
    {available.map(stock => <div className={styles.catalogChannel} key={stock.warehouseId}>
      <span><strong>{stock.name}</strong> · {stock.quantity} un.{' '}
        <PriceDate value={stock.online ? latest : item.clearance_price_changed_at} />
      </span>
      <strong>{stock.online ? onlineAmount : clearanceAmount}</strong>
    </div>)}
    {!available.length && <p className={styles.catalogNoStock}>
      {!warehouses || warehouses.some(stock => stock.quantity == null) ? 'Saldo indisponível' : 'Sem saldo'}
    </p>}
    {(item.unit_cost_cents != null || online.length > 0) && <details className={styles.catalogPriceDetails}>
      <summary>Detalhes de preço</summary>
      {item.unit_cost_cents != null && <p>Custo unitário · {money.format(item.unit_cost_cents / 100)}</p>}
      {online.map(entry => {
        const { profitCents } = estimatePublicationProfit(Number(entry.price), item.unit_cost_cents ?? null, entry.fee, entry.freight);
        return <div key={entry.listing_id}>
          <p>{entry.account} · {money.format(Number(entry.price))}
            {profitCents != null && <> · Lucro estimado {money.format(profitCents / 100)}</>}
          </p><PriceDate value={entry.changed_at} />
        </div>;
      })}
    </details>}
  </article>;
}
