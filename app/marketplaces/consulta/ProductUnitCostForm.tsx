'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import CampoMoeda from '@/app/components/CampoMoeda';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { formatarMoeda, formatarMoedaDigitada, moedaDigitadaParaNumero } from '@/app/lib/formatters';
import styles from './marketplaces-mobile.module.css';

export type SavedUnitCost = { unitCostCents: number | null; localProductRevision: number };

export function PriceEditIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <use href="/recursos/padrao-avanta/icones.svg#editar" />
  </svg>;
}

export function PriceSaveIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m5 12 4 4L19 6" />
  </svg>;
}

export function PriceCancelIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>;
}

function costInput(cents: number | null) {
  return cents === null ? '' : formatarMoedaDigitada(String(cents));
}

export default function ProductUnitCostForm({ costCents, disabled, onSave, clearance = false, readOnly = false }: {
  costCents: number | null;
  disabled: boolean;
  onSave: (cost: number | null) => Promise<unknown>;
  clearance?: boolean;
  readOnly?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const fieldId = clearance ? 'product-clearance-price' : 'product-unit-cost';
  const label = clearance ? 'Preço do Saldão' : 'Custo unitário';
  const input = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  useEffect(() => { if (editing) input.current?.focus(); }, [editing]);
  const saved = costInput(costCents);
  const value = draft ?? saved;
  const amount = moedaDigitadaParaNumero(value);
  const canSave = value !== saved && (!clearance || (amount ?? 0) > 0);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || saving || !canSave) return;
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(amount);
      setDraft(null);
      setFeedback({ error: false, message: clearance ? 'Preço do Saldão atualizado.' : 'Custo atualizado no cadastro.' });
    } catch (error) {
      setFeedback({ error: true, message: error instanceof Error ? error.message : 'Não foi possível salvar o valor.' });
    } finally {
      setSaving(false);
    }
  }

  return <form className={styles.referenceRow} data-clearance={clearance || undefined} onSubmit={save}>
    <label htmlFor={editing ? fieldId : undefined}>{label}</label>
    <div className={`${styles.referenceControls} ${styles.marketPrice}`}>
      {editing ? <>
        <CampoMoeda style={{ textAlign: 'center' }} id={fieldId} inputRef={input} aria-label={label} aria-describedby={clearance ? undefined : "product-unit-cost-help"} value={value}
          onChange={setDraft} disabled={disabled || saving} placeholder="0,00"
          onKeyDown={event => { if (event.key === 'Escape' && !saving) setDraft(null); }} />
        <BotaoAcaoCompacto key="save-cost" variante="primario" data-price-action="save" type="submit" somenteIcone aria-label={saving ? (clearance ? 'Atualizando preço do Saldão' : 'Atualizando custo') : (clearance ? 'Salvar preço do Saldão' : 'Salvar custo')} disabled={disabled || saving || !canSave}>
          <PriceSaveIcon />
        </BotaoAcaoCompacto>
        <BotaoAcaoCompacto data-price-action="cancel" somenteIcone aria-label={clearance ? "Cancelar edição do preço" : "Cancelar edição do custo"} disabled={disabled || saving} onClick={() => setDraft(null)}><PriceCancelIcon /></BotaoAcaoCompacto>
      </> : <>
        <strong>{costCents === null ? '—' : formatarMoeda(costCents / 100)}</strong>
        {!readOnly && <BotaoAcaoCompacto key="edit-cost" type="button" somenteIcone variante="discreto" aria-label={clearance ? 'Editar preço do Saldão' : 'Editar custo unitário'} disabled={disabled}
          onClick={event => { event.preventDefault(); setFeedback(null); setDraft(saved); }}><PriceEditIcon /></BotaoAcaoCompacto>}
      </>}
    </div>
    {!clearance && <small id="product-unit-cost-help" className={styles.referenceHelp}>Informe quanto você pagou por unidade. Visível apenas para a equipe autorizada.</small>}
    {feedback && <p className={feedback.error ? styles.error : undefined} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
  </form>;
}
