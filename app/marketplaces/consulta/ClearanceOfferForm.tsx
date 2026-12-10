'use client';

import { useEffect, useRef, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { POST_CONDITIONS, type ClearanceOffer } from '@/app/modules/marketplaces/product-post';
import CampoMoeda from '@/app/components/CampoMoeda';
import ChaveAtivacao from '@/app/components/ChaveAtivacao';
import { formatarMoeda, formatarMoedaDigitada, moedaDigitadaParaNumero } from '@/app/lib/formatters';
import { PriceCancelIcon, PriceEditIcon, PriceSaveIcon } from './ProductUnitCostForm';
import styles from './marketplaces-mobile.module.css';

type OfferChanges = { offer?: ClearanceOffer; clearancePriceCents?: number; featured?: boolean };

export default function ClearanceOfferForm({ offer, priceCents, featured, readOnly, disabled, onSave }: {
  offer: ClearanceOffer;
  priceCents: number | null;
  featured?: boolean;
  readOnly: boolean;
  disabled: boolean;
  onSave: (changes: OfferChanges) => Promise<void>;
}) {
  const [draft, setDraft] = useState<ClearanceOffer | null>(null);
  const [priceDraft, setPriceDraft] = useState<string | null>(null);
  const [featuredDraft, setFeaturedDraft] = useState<boolean | null>(null);
  const priceInput = useRef<HTMLInputElement>(null);
  const editingPrice = priceDraft !== null;
  useEffect(() => { if (editingPrice) priceInput.current?.focus(); }, [editingPrice]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const value = draft ?? offer;
  const textChanged = value.condition !== offer.condition || value.description !== offer.description || value.details !== offer.details;

  const price = moedaDigitadaParaNumero(priceDraft ?? '');
  const draftCents = price === null ? null : Math.round(price * 100);
  const priceChanged = editingPrice && draftCents !== priceCents;
  const featuredChanged = featuredDraft !== null && featuredDraft !== featured;
  const changed = textChanged || priceChanged || featuredChanged;
  const invalidPrice = priceChanged && (draftCents === null || draftCents < 1 || draftCents > 999999999);
  const locked = readOnly || disabled || saving;

  function clearDraft() {
    setDraft(null);
    setPriceDraft(null);
    setFeaturedDraft(null);
  }

  return <form className={styles.clearanceOfferForm} onSubmit={async event => {
    event.preventDefault();
    if (!changed || locked || invalidPrice) return;
    setSaving(true);
    setMessage('');
    setFailed(false);
    try {
      await onSave({
        ...(textChanged && { offer: value }),
        ...(priceChanged && draftCents !== null && { clearancePriceCents: draftCents }),
        ...(featuredChanged && featuredDraft !== null && { featured: featuredDraft }),
      });
      clearDraft();
      setMessage('Oferta atualizada.');
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : 'Não foi possível salvar a oferta.');
    } finally { setSaving(false); }
  }}>
    <div className={styles.clearanceActions}>
      <div className={styles.referenceRow} data-clearance>
        <label htmlFor={editingPrice ? 'product-clearance-price' : undefined}>Preço do Saldão</label>
        <div className={`${styles.referenceControls} ${styles.marketPrice}`}>
          {editingPrice ? <>
            <CampoMoeda id="product-clearance-price" inputRef={priceInput} value={priceDraft}
            style={{ textAlign: 'center', paddingInline: 8 }}
            aria-invalid={invalidPrice} onChange={value => { setPriceDraft(value); setMessage(''); }}
            disabled={locked} placeholder="0,00"
            onKeyDown={event => { if (event.key === 'Escape' && !locked) setPriceDraft(null); }} />
            <BotaoAcaoCompacto variante="primario" data-price-action="save" type="submit" somenteIcone
              aria-label="Salvar alterações da oferta" disabled={locked || !changed || invalidPrice}><PriceSaveIcon /></BotaoAcaoCompacto>
            <BotaoAcaoCompacto data-price-action="cancel" somenteIcone aria-label="Cancelar edição do preço do Saldão"
              disabled={locked} onClick={() => { setPriceDraft(null); setMessage(''); }}><PriceCancelIcon /></BotaoAcaoCompacto>
          </> : <>
            <strong>{priceCents === null ? '—' : formatarMoeda(priceCents / 100)}</strong>
            {!readOnly && <BotaoAcaoCompacto type="button" somenteIcone variante="discreto" aria-label="Editar preço do Saldão"
              disabled={locked} onClick={() => { setPriceDraft(priceCents === null ? '' : formatarMoedaDigitada(String(priceCents))); setMessage(''); }}><PriceEditIcon /></BotaoAcaoCompacto>}
          </>}
        </div>
      </div>
      {featured !== undefined && <div className={styles.clearanceFeatured}>
        <span id="clearance-featured-label">Destaque</span>
        <ChaveAtivacao somenteChave aria-labelledby="clearance-featured-label" checked={featuredDraft ?? featured}
          disabled={locked} onChange={checked => { setFeaturedDraft(checked); setMessage(''); }} />
      </div>}
    </div>
    <label>Condição<select value={value.condition} disabled={locked}
      onChange={event => { setDraft({ ...value, condition: event.target.value }); setMessage(''); }}>
      <option value="">Consulte a condição</option>
      {Object.entries(POST_CONDITIONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <label>Descrição da oferta<textarea rows={2} maxLength={180} value={value.description} disabled={locked}
      onChange={event => { setDraft({ ...value, description: event.target.value }); setMessage(''); }} /></label>
    <label>Detalhes da condição<textarea rows={2} maxLength={160} value={value.details} disabled={locked}
      placeholder="Ex.: caixa rasgada, sem caixa, acessório ausente"
      onChange={event => { setDraft({ ...value, details: event.target.value }); setMessage(''); }} /></label>
    {changed && !editingPrice && <div className={styles.clearanceOfferButtons}>
      <BotaoAcaoCompacto disabled={saving} onClick={() => { clearDraft(); setMessage(''); }}>Cancelar</BotaoAcaoCompacto>
      <BotaoAcaoCompacto type="submit" variante="primario" disabled={locked || !changed || invalidPrice}>{saving ? 'Salvando…' : 'Salvar'}</BotaoAcaoCompacto>
    </div>}
    {invalidPrice && <p role="status">Informe um preço válido para o Saldão.</p>}
    {message && <p role={failed ? 'alert' : 'status'}>{message}</p>}
  </form>;
}
