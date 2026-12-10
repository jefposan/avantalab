'use client';

import { useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { POST_CONDITIONS, type ClearanceOffer } from '@/app/modules/marketplaces/product-post';
import styles from './marketplaces-mobile.module.css';

export default function ClearanceOfferForm({ offer, disabled, onSave }: {
  offer: ClearanceOffer;
  disabled: boolean;
  onSave: (offer: ClearanceOffer) => Promise<void>;
}) {
  const [draft, setDraft] = useState<ClearanceOffer | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const value = draft ?? offer;
  const changed = value.condition !== offer.condition || value.description !== offer.description || value.details !== offer.details;

  return <form className={styles.clearanceOfferForm} onSubmit={async event => {
    event.preventDefault();
    if (!changed || disabled || saving) return;
    setSaving(true);
    setMessage('');
    setFailed(false);
    try {
      await onSave(value);
      setDraft(null);
      setMessage('Oferta atualizada.');
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : 'Não foi possível salvar a oferta.');
    } finally { setSaving(false); }
  }}>
    <label>Condição<select value={value.condition} disabled={disabled || saving}
      onChange={event => { setDraft({ ...value, condition: event.target.value }); setMessage(''); }}>
      <option value="">Consulte a condição</option>
      {Object.entries(POST_CONDITIONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <label>Descrição da oferta<textarea rows={2} maxLength={180} value={value.description} disabled={disabled || saving}
      onChange={event => { setDraft({ ...value, description: event.target.value }); setMessage(''); }} /></label>
    <label>Detalhes da condição<textarea rows={2} maxLength={160} value={value.details} disabled={disabled || saving}
      placeholder="Ex.: caixa rasgada, sem caixa, acessório ausente"
      onChange={event => { setDraft({ ...value, details: event.target.value }); setMessage(''); }} /></label>
    {changed && <div className={styles.clearanceOfferButtons}>
      <BotaoAcaoCompacto disabled={saving} onClick={() => { setDraft(null); setMessage(''); }}>Cancelar</BotaoAcaoCompacto>
      <BotaoAcaoCompacto type="submit" variante="primario" disabled={disabled || saving}>{saving ? 'Salvando…' : 'Salvar'}</BotaoAcaoCompacto>
    </div>}
    {message && <p role={failed ? 'alert' : 'status'}>{message}</p>}
  </form>;
}
