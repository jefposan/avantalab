'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { validPricePercentages, validPriceSettings, type FinanceRevenueBasis, type PriceSettings } from '@/app/modules/marketplaces/price-settings';
import { ControlesAparenciaPerfil } from '@/app/components/AparenciaPerfil';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { COR_PRIMARIA_PADRAO, type AparenciaPerfil } from '@/app/lib/aparencia-perfil';
import { priceSettingsPath, type PriceSettingsRequest } from './usePriceSettings';
import styles from './marketplaces.module.css';

export type SettingsSaveStatus = 'idle' | 'saving' | 'saved' | 'error';
const percentageFields = [['minimum', 'Mínimo (%)'], ['medium', 'Médio (%)'], ['ideal', 'Ideal (%)']] as const;
const revenueChoices = [['gross', 'Bruto'], ['net', 'Líquido']] as const;

export default function PriceCalculationSettings({ formId, companyId, settings, request, onSaved, onReload, onStatus, onCanSave, appearance, saveAppearance }: {
  formId: string;
  companyId: string;
  settings: PriceSettings;
  request: PriceSettingsRequest;
  onSaved: (settings: PriceSettings) => void;
  onReload: () => void;
  onStatus: (status: SettingsSaveStatus) => void;
  onCanSave: (canSave: boolean) => void;
  appearance: AparenciaPerfil;
  saveAppearance?: (patch: Partial<AparenciaPerfil>) => Promise<void>;
}) {
  const [values, setValues] = useState(() => ({
    minimum: String(settings.percentages.minimum).replace('.', ','),
    medium: String(settings.percentages.medium).replace('.', ','),
    ideal: String(settings.percentages.ideal).replace('.', ','),
  }));
  const [financeRevenueEnabled, setRevenueEnabled] = useState(settings.financeRevenueEnabled);
  const [financeRevenueBasis, setRevenueBasis] = useState<FinanceRevenueBasis | undefined>(settings.financeRevenueBasis);
  const [themePreview, setThemePreview] = useState<boolean>();
  const [themeSaving, setThemeSaving] = useState(false);
  const [themeError, setThemeError] = useState('');
  const [appearanceDraft, setAppearanceDraft] = useState<Partial<AparenciaPerfil>>({});
  const [error, setError] = useState<{ message: string; conflict: boolean } | null>(null);
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const errorId = useId();
  const percentages = {
    minimum: Number(values.minimum.replace(',', '.')),
    medium: Number(values.medium.replace(',', '.')),
    ideal: Number(values.ideal.replace(',', '.')),
  };
  const invalid = !validPricePercentages(percentages);
  const visual = { ...appearance, ...appearanceDraft, temaEscuro: themePreview ?? appearance.temaEscuro };
  const visualPatch: Partial<AparenciaPerfil> = {
    ...(visual.corPrimaria.toLowerCase() !== appearance.corPrimaria.toLowerCase() ? { corPrimaria: visual.corPrimaria } : {}),
  };
  const priceChanged = percentageFields.some(([name]) => percentages[name] !== settings.percentages[name])
    || financeRevenueEnabled !== settings.financeRevenueEnabled || financeRevenueBasis !== settings.financeRevenueBasis;
  const appearanceChanged = Boolean(saveAppearance && Object.keys(visualPatch).length);
  const canSave = !saving && !error?.conflict && !invalid && (priceChanged || appearanceChanged) && (!priceChanged || settings.storageReady);

  useEffect(() => { onCanSave(canSave); }, [canSave, onCanSave]);

  function markEdited() {
    if (!error?.conflict) { setError(null); onStatus('idle'); }
  }

  async function saveTheme(temaEscuro: boolean) {
    if (!saveAppearance || themeSaving) return;
    setThemePreview(temaEscuro);
    setThemeSaving(true);
    setThemeError('');
    try {
      await saveAppearance({ temaEscuro });
    } catch (reason) {
      setThemeError(reason instanceof Error ? reason.message : 'Não foi possível alterar o tema.');
    } finally {
      setThemePreview(undefined);
      setThemeSaving(false);
    }
  }

  async function save(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!canSave || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    onStatus('saving');
    let priceSaved = false;
    try {
      if (priceChanged) {
        const body = await request(priceSettingsPath, {
          method: 'PUT',
          body: JSON.stringify({ empresaId: companyId, revision: settings.revision, theme: 'profile', financeRevenueEnabled, financeRevenueBasis, percentages }),
          signal: AbortSignal.timeout(20_000),
        });
        const next = (body as { settings?: unknown })?.settings;
        if (!validPriceSettings(next)) throw new Error('Não foi possível confirmar os preços e o faturamento. Recarregue para conferir.');
        onSaved(next);
        setRevenueEnabled(next.financeRevenueEnabled);
        setRevenueBasis(next.financeRevenueBasis);
        priceSaved = true;
      }
      if (appearanceChanged && saveAppearance) {
        await saveAppearance(visualPatch);
        setAppearanceDraft({});
      }
      onStatus('saved');
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : 'Não foi possível salvar as configurações.';
      setError({
        message: priceSaved ? `Preços e faturamento foram salvos. A aparência ficou pendente. ${detail}` : detail,
        conflict: !priceSaved && typeof reason === 'object' && reason !== null && 'status' in reason && reason.status === 409,
      });
      onStatus('error');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const autoSaveRef = useRef(save);
  autoSaveRef.current = save;
  useEffect(() => {
    if (!canSave || error) return;
    onStatus('saving');
    const timer = window.setTimeout(() => { void autoSaveRef.current(); }, 500);
    return () => window.clearTimeout(timer);
  }, [values.minimum, values.medium, values.ideal, financeRevenueEnabled, financeRevenueBasis, appearanceDraft, canSave, error, onStatus]);

  return <form id={formId} onSubmit={save} className={styles.priceSettingsForm} aria-label="Preços, aparência e faturamento">
    <fieldset className={styles.priceSettingsSector}>
      <legend>Aparência</legend>
      <ControlesAparenciaPerfil visual={visual} disabled={saving || themeSaving || !saveAppearance}
        onChange={next => {
          if (next.temaEscuro !== visual.temaEscuro) {
            void saveTheme(next.temaEscuro);
            return;
          }
          markEdited();
          setAppearanceDraft({
            ...(next.corPrimaria.toLowerCase() !== appearance.corPrimaria.toLowerCase() ? { corPrimaria: next.corPrimaria } : {}),
          });
        }}
        onRestaurar={() => { markEdited(); setAppearanceDraft(current => ({ ...current, corPrimaria: COR_PRIMARIA_PADRAO })); }} />
      {themeError && <p role="alert">{themeError}</p>}
    </fieldset>
    <div className={styles.marketplaceFinancialSettings}>
      <fieldset className={styles.priceSettingsSector} disabled={saving || !settings.storageReady}>
        <legend>Preços de venda</legend>
        <div className={styles.pricePercentages}>
          {percentageFields.map(([key, label]) => <label key={key}>{label}
            <input aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId : undefined}
              inputMode="decimal" value={values[key]} maxLength={8} onChange={event => {
                const value = event.target.value;
                markEdited();
                setValues(current => ({ ...current, [key]: value }));
              }} />
          </label>)}
        </div>
        {invalid && <p id={errorId} className={styles.help}>Use de 0,01% a 1.000%, com até duas casas decimais, em ordem crescente.</p>}
      </fieldset>
      <fieldset className={`${styles.priceSettingsSector} ${styles.priceSettingsRevenue}`} disabled={saving || !settings.storageReady}>
        <legend>Faturamento</legend>
        <label className={styles.priceRevenueSwitch}>
          <input type="checkbox" role="switch" checked={financeRevenueEnabled ?? true} disabled={financeRevenueEnabled === undefined}
            onChange={event => { markEdited(); setRevenueEnabled(event.target.checked); }} />
          <span aria-hidden="true" />
          Enviar para receitas
        </label>
        <div className={styles.priceRevenueChoices} role="group" aria-label="Valor enviado para as receitas">
          {revenueChoices.map(([basis, label]) => <BotaoAcaoCompacto key={basis}
            aria-pressed={(financeRevenueBasis ?? 'gross') === basis}
            disabled={!financeRevenueEnabled || financeRevenueBasis === undefined}
            onClick={() => { markEdited(); setRevenueBasis(basis); }}>{label}</BotaoAcaoCompacto>)}
        </div>
      </fieldset>
    </div>
    {!settings.storageReady && <p role="status">Preços e faturamento aguardam a atualização do banco.</p>}
    {error && <div role="alert"><p>{error.message}</p>
      {error.conflict ? <BotaoAcaoCompacto onClick={onReload}>Recarregar configurações</BotaoAcaoCompacto> : <BotaoAcaoCompacto onClick={() => void save()}>Tentar novamente</BotaoAcaoCompacto>}
    </div>}
  </form>;
}
