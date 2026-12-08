'use client';

import { useEffect, useRef, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { formatarMoeda } from '@/app/lib/formatters';
import type { PublicationForm } from '@/app/modules/marketplaces/services/catalog-publication';
import { LOW_PUBLICATION_MARGIN_PERCENT, estimatePublicationProfit, publicationMarginStatus, publicationShippingKey, type PublicationShippingQuote } from '@/app/modules/marketplaces/publication-shipping';
import { marketplaceClientRequest } from './Anunciados';
import styles from './marketplaces.module.css';

export function ShippingDimensions({ id, dimensions, disabled, onChange }: {
  id?: string;
  dimensions: PublicationForm['packageDimensions'];
  disabled: boolean;
  onChange: (dimensions: PublicationForm['packageDimensions']) => void;
}) {
  return <details><summary id={id}>Medidas da embalagem</summary><p className={styles.help}>Use as medidas da embalagem pronta para envio.</p><div className={styles.shippingDimensions}>{([{ key: 'height', label: 'Altura (cm)' }, { key: 'width', label: 'Largura (cm)' }, { key: 'length', label: 'Comprimento (cm)' }, { key: 'weightKg', label: 'Peso (kg)' }] as const).map(field => <label className={styles.catalogField} key={field.key}>{field.label}<input type="number" min="0.001" step="any" inputMode="decimal" value={dimensions?.[field.key] ?? ''} disabled={disabled} onChange={event => onChange({ ...dimensions, [field.key]: event.target.value === '' ? undefined : Number(event.target.value) })} /></label>)}</div></details>;
}

function formatProfitCents(cents: number | null) {
  return cents == null ? 'A confirmar' : formatarMoeda(cents / 100);
}

type Props = { unitCostCents?: number | null; shared?: boolean; packagingPending?: boolean; accountName?: string; idPrefix?: string; companyId: string; accountId: string; reviewId?: string; form: PublicationForm; disabled: boolean; onReview: (patch: Partial<PublicationForm>, costUnavailable?: boolean, missingPackaging?: boolean) => void; error?: string; request?: typeof marketplaceClientRequest };
export default function PublicationShipping({ unitCostCents, shared = false, packagingPending = false, accountName, idPrefix = 'new', companyId, accountId, reviewId = '', form, disabled, onReview, error, request = marketplaceClientRequest }: Props) {
  const [result, setResult] = useState<{ key: string; quote?: PublicationShippingQuote; error?: string } | null>(null);
  const [retry, setRetry] = useState(0);
  const onReviewRef=useRef(onReview);onReviewRef.current=onReview;
  const key = `${companyId}|${accountId}|${reviewId}|${publicationShippingKey(form)}`;
  const eligible = form.shippingMode === 'me2' && !!form.productId && !!form.categoryId && form.price > 0 && !!form.listingType && !!form.condition;
  const current = result?.key === key ? result : null;
  const quote = current?.quote;
  const quotedProfit = quote?.profitability;
  const profitability = quotedProfit && unitCostCents !== undefined
    ? estimatePublicationProfit(form.price, unitCostCents,
      quotedProfit.feeCents == null ? null : quotedProfit.feeCents / 100,
      quotedProfit.freightCents == null ? null : quotedProfit.freightCents / 100)
    : quotedProfit;
  const netCannotCoverFees = profitability?.profitCents == null && (profitability?.netAfterFeesCents ?? 0) < 0;
  const marginStatus = netCannotCoverFees ? 'loss' : publicationMarginStatus(form.price, profitability?.profitCents ?? null);
  const mandatory = quote?.policy === 'mandatory';
  useEffect(() => {
    if (disabled || packagingPending || !eligible || (result?.key === key && result.quote)) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await request('publicar/frete', { empresaId: companyId, connectionId: accountId, form }, AbortSignal.any([controller.signal,AbortSignal.timeout(50_000)])) as { quote: PublicationShippingQuote };
        if (controller.signal.aborted) return;
        const next = { ...form, freeShipping: response.quote.freeShipping };
        setResult({ key: `${companyId}|${accountId}|${reviewId}|${publicationShippingKey(next)}`, quote: response.quote });
        onReviewRef.current({ freeShipping: response.quote.freeShipping, shippingQuoteToken: response.quote.token, acknowledgeUnavailableShippingCost: false }, response.quote.sellerCost == null, response.quote.packageDimensionsRequired === true && !response.quote.dimensionsSource);
      } catch (failure) {
        if (!controller.signal.aborted) { setResult({ key, error: failure instanceof Error ? failure.message : 'Não foi possível consultar o frete.' }); onReviewRef.current({ shippingQuoteToken: undefined }); }
      }
    }, 650);
    return () => { clearTimeout(timer); controller.abort(); };
    // O fingerprint contém todos os parâmetros logísticos; token e ciência não disparam outra consulta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, eligible, disabled, packagingPending, retry, request]);
  useEffect(() => {
    if (!quote?.token) return;
    const timer = setTimeout(() => { setResult(null); onReviewRef.current({ shippingQuoteToken: undefined }); }, Math.max(0, Date.parse(quote.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [quote]);
  const change = (patch: Partial<PublicationForm>) => onReview({ ...patch, shippingQuoteToken: undefined, acknowledgeUnavailableShippingCost: false });
  const title = accountName ? `Frete · ${accountName}` : 'Frete do anúncio';
  return <section className={`${styles.catalogWide} ${styles.publicationShipping}`} aria-label={title} id={`${idPrefix}-freeShipping`} tabIndex={-1}>
    <div className={styles.shippingHeading}><strong>{title}</strong>{!shared && <BotaoAcaoCompacto disabled={disabled || !eligible || packagingPending} onClick={() => { setResult(null); onReview({ shippingQuoteToken: undefined }); setRetry(n => n + 1); }}>Atualizar estimativa</BotaoAcaoCompacto>}</div>
    {form.shippingMode !== 'me2' ? <p className={styles.help}>Selecione Mercado Envios para consultar as regras e o custo de envio. Nas demais modalidades, o frete é combinado à parte.</p> : <>
      <div className={styles.shippingSummary}>
        <div>{shared ? <span>{quote ? (quote.freeShipping ? 'Frete grátis para o comprador' : 'Sem frete grátis') : 'Frete para o comprador'}</span> : <label className={styles.catalogMatch}><input type="checkbox" checked={mandatory || form.freeShipping === true} disabled={disabled || !quote || mandatory || quote.policy !== 'optional'} onChange={event => change({ freeShipping: event.target.checked })} />Frete grátis para o comprador</label>}
          <small>{mandatory ? 'Obrigatório pelo Mercado Livre' : quote?.policy === 'not_allowed' ? 'Não disponível nesta modalidade' : quote?.policy === 'optional' ? 'Opcional nesta conta e categoria' : 'Aguardando confirmação do Mercado Livre'}</small></div>
        <div><small>Custo estimado para você · por unidade</small><strong className={quote && quote.sellerCost == null ? styles.shippingWarning : undefined} aria-live="polite">{quote ? quote.sellerCost == null ? (quote.packageDimensionsRequired && !quote.dimensionsSource ? 'Aguardando medidas' : 'Indisponível') : formatarMoeda(quote.sellerCost) : eligible && !packagingPending && !current?.error ? 'Consultando…' : 'A consultar'}</strong></div>
      </div>
      {profitability && <section className={styles.publicationProfit} aria-label="Resultado estimado por unidade">
        <strong>Resultado estimado por unidade</strong>
        <dl>
          <div><dt>Preço de venda</dt><dd>{formatarMoeda(form.price)}</dd></div>
          <div><dt>Taxas do Mercado Livre</dt><dd>{formatProfitCents(profitability.feeCents)}</dd></div>
          <div><dt>Frete do vendedor</dt><dd>{formatProfitCents(profitability.freightCents)}</dd></div>
          <div><dt>Custo unitário</dt><dd>{formatProfitCents(profitability.unitCostCents)}</dd></div>
        </dl>
        <p className={styles.publicationNet}>Líquido após taxas e frete <strong>{formatProfitCents(profitability.netAfterFeesCents)}</strong></p>
        {netCannotCoverFees ? <div className={styles.publicationMargin} data-margin="loss" role="status">
          <strong>Líquido negativo</strong>
          <p>O preço de venda fica abaixo das taxas e do frete. Ajuste o preço ou retire esta conta da publicação.</p>
        </div> : profitability.profitCents == null ? <p className={styles.help}>
          {profitability.unitCostCents == null ? 'Informe o custo unitário em Editar cadastro para estimar o lucro.' : 'Aguardando a taxa e o frete para calcular o lucro.'}
        </p> : <div className={styles.publicationMargin} data-margin={marginStatus} role="status">
          <strong>{marginStatus === 'loss' ? 'Prejuízo estimado' : marginStatus === 'low' ? 'Margem baixa' : 'Lucro líquido estimado'} · {formatProfitCents(profitability.profitCents)}</strong>
          {marginStatus === 'loss' && <p>O líquido fica abaixo do custo do produto. Ajuste o preço ou retire esta conta da publicação.</p>}
          {marginStatus === 'low' && <p>O lucro fica em até {LOW_PUBLICATION_MARGIN_PERCENT}% do preço de venda. Revise o preço ou retire esta conta da publicação.</p>}
        </div>}
      </section>}
      {!eligible && <p className={styles.help}>Preencha preço, tipo de anúncio e condição para consultar o frete.</p>}
      {(current?.error || quote?.notice || error) && <p className={current?.error || error ? styles.shippingWarning : undefined} role="status">{current?.error || quote?.notice || error}</p>}
      {quote?.packageDimensionsRequired && (quote.dimensionsSource === 'category' || !quote.dimensionsSource) && <p className={styles.shippingWarning} role="status">O Mercado Livre exige altura, largura, comprimento e peso da embalagem antes de publicar nesta conta.</p>}
      {quote?.dimensionsSource && <p className={styles.help}>{quote.dimensionsSource === 'category' ? 'Estimativa com medidas padrão da categoria. Informe a embalagem para aproximar o custo.' : quote.dimensionsSource === 'product' ? 'Estimativa com as medidas da embalagem cadastradas.' : 'Estimativa com as medidas informadas abaixo.'} O valor final pode variar conforme o envio.</p>}
      {!shared && <ShippingDimensions id={`${idPrefix}-packageDimensions`} dimensions={form.packageDimensions} disabled={disabled} onChange={packageDimensions => change({ packageDimensions })} />}
      {quote?.token && quote.sellerCost == null && !(quote.packageDimensionsRequired && !quote.dimensionsSource) && <label className={styles.catalogMatch}><input id={`${idPrefix}-shipping-acknowledgement`} type="checkbox" checked={form.acknowledgeUnavailableShippingCost === true} disabled={disabled} onChange={event => onReview({ acknowledgeUnavailableShippingCost: event.target.checked })} />Estou ciente de que o custo de envio não foi estimado.</label>}
    </>}
  </section>;
}
