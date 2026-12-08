import { formatarMoeda } from '@/app/lib/formatters';
import { estimatePublicationProfit, publicationMarginStatus } from '@/app/modules/marketplaces/publication-shipping';
import type { ListingSnapshot } from '@/app/modules/marketplaces/services/listing-model';
import styles from './marketplaces.module.css';

type Estimate = Pick<ListingSnapshot, 'price' | 'feeEstimate' | 'freightEstimate'>;

const amount = (cents: number | null) => cents === null ? 'Indisponível' : formatarMoeda(cents / 100);

export const announcedProfitColumns = ['Custo', 'Taxas est.', 'Frete est.', 'Líquido est.', 'Lucro est.'];

export default function AnnouncedAccountProfit({ listing, unitCostCents }: { listing: Estimate; unitCostCents: number | null }) {
  const price = listing.price ?? 0;
  const result = estimatePublicationProfit(price, unitCostCents, listing.feeEstimate, listing.freightEstimate);
  const margin = publicationMarginStatus(price, result.profitCents);
  return <>
    <td className={styles.announcedAmount}>{unitCostCents === null ? '—' : amount(unitCostCents)}</td>
    <td className={styles.announcedAmount}>{result.feeCents === null ? '—' : amount(result.feeCents)}</td>
    <td className={styles.announcedAmount}>{result.freightCents === null ? '—' : amount(result.freightCents)}</td>
    <td className={styles.announcedAmount}>{listing.price === null || result.netAfterFeesCents === null ? '—' : amount(result.netAfterFeesCents)}</td>
    <td className={styles.announcedAmount}>
      {margin === 'unknown' ? '—' : <strong className={styles.announcedMargin} data-margin={margin}>
        {amount(result.profitCents)}
        {margin === 'loss' && <small>Prejuízo</small>}
        {margin === 'low' && <small>Margem baixa</small>}
      </strong>}
    </td>
  </>;
}
