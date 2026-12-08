'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import CampoMoeda from '@/app/components/CampoMoeda';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { formatarMoeda, formatarMoedaDigitada, moedaDigitadaParaNumero } from '@/app/lib/formatters';
import styles from './marketplaces-mobile.module.css';

export type SavedUnitCost = { unitCostCents: number | null; localProductRevision: number };

export function PriceEditIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="m16 3 5 5-12 12-6 1 1-6L16 3Z M13 6l5 5" />
  </svg>;
}

export function PriceSaveIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m5 12 4 4L19 6" />
  </svg>;
}

function costInput(cents: number | null) {
  return cents === null ? '' : formatarMoedaDigitada(String(cents));
}

export default function ProductUnitCostForm({ costCents, disabled, onSave }: {
  costCents: number | null;
  disabled: boolean;
  onSave: (cost: number | null) => Promise<SavedUnitCost>;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  useEffect(() => { if (editing) input.current?.focus(); }, [editing]);
  const saved = costInput(costCents);
  const value = draft ?? saved;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || saving || value === saved) return;
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(value ? moedaDigitadaParaNumero(value) : null);
      setDraft(null);
      setFeedback({ error: false, message: 'Custo atualizado no cadastro.' });
    } catch (error) {
      setFeedback({ error: true, message: error instanceof Error ? error.message : 'Não foi possível salvar o custo.' });
    } finally {
      setSaving(false);
    }
  }

  return <form className={styles.referenceRow} onSubmit={save}>
    <label htmlFor={editing ? 'product-unit-cost' : undefined}>Custo unitário</label>
    <div className={`${styles.referenceControls} ${styles.marketPrice}`}>
      {editing ? <>
        <CampoMoeda id="product-unit-cost" inputRef={input} aria-describedby="product-unit-cost-help" value={value}
          onChange={setDraft} disabled={disabled || saving} placeholder="0,00"
          onKeyDown={event => { if (event.key === 'Escape' && !saving) setDraft(null); }} />
        <BotaoAcaoCompacto key="save-cost" type="submit" somenteIcone aria-label={saving ? 'Atualizando custo' : 'Salvar custo'} disabled={disabled || saving || value === saved}>
          <PriceSaveIcon />
        </BotaoAcaoCompacto>
      </> : <>
        <strong>{costCents === null ? '—' : formatarMoeda(costCents / 100)}</strong>
        <BotaoAcaoCompacto key="edit-cost" type="button" somenteIcone variante="discreto" aria-label="Editar custo unitário" disabled={disabled}
          onClick={event => { event.preventDefault(); setFeedback(null); setDraft(saved); }}><PriceEditIcon /></BotaoAcaoCompacto>
      </>}
    </div>
    <small id="product-unit-cost-help" className={styles.referenceHelp}>Informe quanto você pagou por unidade. Visível apenas para a equipe autorizada.</small>
    {feedback && <p className={feedback.error ? styles.error : undefined} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
  </form>;
}
