import { formatarMoeda } from '@/app/lib/formatters';
import { estimatePublicationProfit } from '@/app/modules/marketplaces/publication-shipping';
import type { LocalProduct } from '@/app/modules/marketplaces/services/local-product-model';
import styles from './marketplaces.module.css';

const date = new Intl.DateTimeFormat('pt-BR', { day:'2-digit', month:'2-digit', year:'2-digit', timeZone:'America/Sao_Paulo' });
const amount = (cents: number | null | undefined) => cents == null ? '—' : formatarMoeda(cents / 100);

function PriceDate({ value }: { value?: string | null }) {
  return value && Number.isFinite(Date.parse(value)) ?
    <time className={styles.registeredPriceDate} dateTime={value}>Preço alterado em {date.format(new Date(value))}</time> : null;
}

export function ProductChannelSummary({ product }: { product: LocalProduct }) {
  const pricing = product.channelPricing;
  const listings = pricing?.onlinePrices ?? [];
  const prices = listings.map(listing => Number(listing.price));
  const min = Math.min(...prices), max = Math.max(...prices);
  const lastOnline = listings.flatMap(listing => listing.changed_at ? [listing.changed_at] : [])
    .sort((first, second) => Date.parse(second) - Date.parse(first))[0];
  const online = !pricing ? 'Indisponível' : !prices.length ? 'Sem anúncio' : min === max
    ? formatarMoeda(min) : `${formatarMoeda(min)} a ${formatarMoeda(max)}`;
  const rows = product.allocations ?? [{ warehouseId:'online',name:'Online',online:true,quantity:product.stock_quantity,reservedQuantity:0 }];
  const available = rows.filter(stock => (stock.quantity ?? 0) > 0 || (stock.reservedQuantity ?? 0) > 0);
  return <div className={styles.registeredPriceChannels} aria-label="Preços por estoque">
    {!available.length && <span>{rows.some(stock => stock.quantity == null) ? 'Saldo indisponível' : 'Sem saldo'}</span>}
    {available.map(stock => <div key={stock.warehouseId} className={styles.registeredPriceChannel}>
      <span><b>{stock.name}</b> · {stock.quantity ?? 0} un.{!!stock.reservedQuantity && ` · ${stock.reservedQuantity} reservada(s)`}</span>
      <strong>{stock.online ? online : !pricing ? 'Indisponível' : pricing.clearance_price_cents == null ? 'Sem preço' : amount(pricing.clearance_price_cents)}</strong>
      <PriceDate value={stock.online ? lastOnline : pricing?.clearance_price_changed_at} />
    </div>)}
  </div>;
}

export function ProductAccountPrices({ product, canManage }: { product: LocalProduct; canManage: boolean }) {
  const listings = product.channelPricing?.onlinePrices ?? [];
  if (!listings.length) return null;
  return <div className={styles.registeredAccountPrices}>
    <table>
      <caption>Mercado Livre · Preços por conta</caption>
      <thead><tr><th scope="col">Conta</th><th scope="col">Preço anunciado</th><th scope="col">Taxa estimada</th>
        <th scope="col">Frete estimado</th>{canManage && <th scope="col">Lucro estimado</th>}</tr></thead>
      <tbody>{listings.map(listing => {
        const profit = estimatePublicationProfit(Number(listing.price), canManage ? product.unit_cost_cents ?? null : null,
          listing.fee == null ? null : Number(listing.fee), listing.freight == null ? null : Number(listing.freight));
        return <tr key={listing.listing_id}><th scope="row">{listing.account}</th><td>{formatarMoeda(Number(listing.price))}</td>
          <td>{amount(profit.feeCents)}</td><td>{amount(profit.freightCents)}</td>
          {canManage && <td><strong data-loss={profit.profitCents != null && profit.profitCents < 0}>{amount(profit.profitCents)}</strong></td>}
        </tr>;
      })}</tbody>
    </table>
  </div>;
}
