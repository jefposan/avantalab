'use client';

import { useState, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import BotaoAcaoCompacto from './BotaoAcaoCompacto';
import { consultarAparenciaPerfil, COR_PRIMARIA_PADRAO, type AparenciaPerfil } from '@/app/lib/aparencia-perfil';

export function ChaveModoEscuro({ ativo, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { ativo: boolean }) {
  return <button {...props} className={`av-tema-switch ${props.className || ''}`} type="button" role="switch" aria-label="Modo escuro" aria-checked={ativo}>
    <span aria-hidden="true">{ativo ? 'ON' : 'OFF'}</span><i aria-hidden="true" />
  </button>;
}

export function SeletorCorPerfil({ cor, onChange, disabled = false }: { cor: string; onChange: (cor: string) => void; disabled?: boolean }) {
  return <label className="av-cor-tema"><i aria-hidden="true" style={{ backgroundColor: cor }} />Cor do tema
    <input type="color" disabled={disabled} value={cor} onChange={event => onChange(event.target.value)} />
  </label>;
}

export function ControlesAparenciaPerfil({ visual, onChange, onRestaurar, disabled = false }: {
  visual: AparenciaPerfil;
  onChange: (visual: AparenciaPerfil) => void;
  onRestaurar: () => void;
  disabled?: boolean;
}) {
  return <div className="av-aparencia-linha" data-tema-escuro={visual.temaEscuro} style={{ '--av-aparencia-primaria': visual.corPrimaria } as CSSProperties} role="group" aria-label="Aparência do perfil">
    <div className="av-aparencia-bloco av-aparencia-tema">
      <strong>Modo escuro</strong>
      <ChaveModoEscuro ativo={visual.temaEscuro} disabled={disabled} onClick={() => onChange({ ...visual, temaEscuro: !visual.temaEscuro })} />
    </div>
    <div className="av-aparencia-bloco av-aparencia-cor">
      <SeletorCorPerfil cor={visual.corPrimaria} disabled={disabled} onChange={corPrimaria => onChange({ ...visual, corPrimaria })} />
      <button type="button" className="av-aparencia-restaurar" disabled={disabled} onClick={onRestaurar}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 .9 7" /></svg>
        Restaurar padrão
      </button>
    </div>
  </div>;
}

export function EditorAparenciaPerfil({ empresaId, visual, disabled = false }: {
  empresaId: string;
  visual: AparenciaPerfil;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState<Partial<AparenciaPerfil>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const atual = { ...visual, ...draft };
  const mudou = atual.temaEscuro !== visual.temaEscuro || atual.corPrimaria.toLowerCase() !== visual.corPrimaria.toLowerCase();

  async function salvar() {
    if (!mudou || saving || disabled) return;
    setSaving(true);
    setError('');
    try {
      await consultarAparenciaPerfil(empresaId, draft);
      setDraft({});
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível salvar a aparência.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="av-aparencia-editor">
    <ControlesAparenciaPerfil visual={atual} disabled={disabled || saving}
      onChange={next => setDraft({
        ...(next.temaEscuro !== visual.temaEscuro ? { temaEscuro: next.temaEscuro } : {}),
        ...(next.corPrimaria.toLowerCase() !== visual.corPrimaria.toLowerCase() ? { corPrimaria: next.corPrimaria } : {}),
      })}
      onRestaurar={() => setDraft(current => ({ ...current, corPrimaria: COR_PRIMARIA_PADRAO }))} />
    {(mudou || saving) && <div className="av-aparencia-acoes">
      <BotaoAcaoCompacto disabled={saving} onClick={() => { setDraft({}); setError(''); }}>Cancelar</BotaoAcaoCompacto>
      <BotaoAcaoCompacto variante="primario" disabled={disabled || saving} onClick={() => void salvar()}>{saving ? 'Salvando…' : 'Salvar aparência'}</BotaoAcaoCompacto>
    </div>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
