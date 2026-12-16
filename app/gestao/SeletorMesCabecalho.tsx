'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

type Props = {
  meses: string[];
  mesAtivo: string;
  ano: string;
  corPrimaria: string;
  darkMode: boolean;
  onSelecionar: (mes: string) => void;
};

const classeSeta = 'flex w-9 shrink-0 items-center justify-center text-inherit hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:opacity-25';

export default function SeletorMesCabecalho({ meses, mesAtivo, ano, corPrimaria, darkMode, onSelecionar }: Props) {
  const [aberto, setAberto] = useState(false);
  const listaId = useId();
  const raiz = useRef<HTMLDivElement>(null);
  const acionador = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const indice = meses.indexOf(mesAtivo);

  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector<HTMLButtonElement>('[aria-current="date"]')?.focus();
    function fecharAoClicarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !raiz.current?.contains(evento.target)) setAberto(false);
    }
    document.addEventListener('pointerdown', fecharAoClicarFora);
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora);
  }, [aberto]);

  function selecionar(mes: string, restaurarFoco = false) {
    onSelecionar(mes);
    setAberto(false);
    if (restaurarFoco) acionador.current?.focus();
  }

  function navegarLista(evento: KeyboardEvent<HTMLUListElement>) {
    const botoes = [...evento.currentTarget.querySelectorAll('button')];
    const posicao = botoes.findIndex((botao) => botao === document.activeElement);
    const destinos: Record<string, number> = {
      ArrowDown: Math.min(posicao + 1, botoes.length - 1),
      ArrowUp: Math.max(posicao - 1, 0),
      Home: 0,
      End: botoes.length - 1,
    };
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    botoes[destino]?.focus();
  }

  return (
    <div
      ref={raiz}
      className="relative flex max-w-full min-w-0 shrink-0 flex-col items-center gap-0.5"
      onBlur={(evento) => { if (!evento.currentTarget.contains(evento.relatedTarget)) setAberto(false); }}
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || !aberto) return;
        evento.preventDefault();
        evento.stopPropagation();
        setAberto(false);
        acionador.current?.focus();
      }}
    >
      <span className="text-[8px] font-black uppercase leading-none tracking-[0.26em] text-white/70">
        Mês do lançamento
      </span>
      <div className="flex min-h-11 w-[304px] max-w-full min-w-0 items-stretch overflow-hidden rounded-xl bg-white shadow-[0_4px_14px_rgba(0,0,0,0.18)] sm:min-h-9" style={{ color: corPrimaria }}>
        <button className={classeSeta} type="button" aria-label="Mês anterior" disabled={!meses[indice - 1]}
          onClick={() => selecionar(meses[indice - 1])}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <button
          ref={acionador}
          type="button"
          aria-label={`Mês do lançamento, ${mesAtivo.toLocaleLowerCase('pt-BR')} de ${ano}`}
          aria-expanded={aberto}
          aria-controls={aberto ? listaId : undefined}
          onClick={() => setAberto(!aberto)}
          className="flex min-w-0 flex-1 items-center justify-center gap-1.5 border-x border-slate-200 px-1 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:gap-2 sm:px-2"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-4 w-4 shrink-0 opacity-70">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
          </svg>
          <span className="min-w-0 truncate text-base font-black uppercase tracking-wide sm:text-lg">{mesAtivo}</span>
          <span className="shrink-0 text-sm font-bold text-slate-500 sm:text-base">{ano}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
            className={`h-3.5 w-3.5 shrink-0 ${aberto ? 'rotate-180' : ''}`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <button className={classeSeta} type="button" aria-label="Próximo mês" disabled={!meses[indice + 1]}
          onClick={() => selecionar(meses[indice + 1])}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      {aberto && (
        <ul ref={lista} id={listaId} aria-label={`Meses de ${ano}`} onKeyDown={navegarLista}
          className={`absolute inset-x-9 top-full z-20 mt-1 max-h-[min(26rem,55dvh)] overflow-y-auto overscroll-contain rounded-xl border p-1 shadow-xl ${darkMode ? 'border-slate-600 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-800'}`}>
          {meses.map((mes) => (
            <li key={mes}>
              <button type="button" aria-current={mes === mesAtivo ? 'date' : undefined}
                onClick={() => selecionar(mes, true)}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm capitalize outline-offset-[-2px] focus-visible:outline-2 sm:min-h-8 ${mes === mesAtivo ? 'bg-sky-500/15 font-semibold' : 'hover:bg-slate-500/10'}`}>
                {mes.toLocaleLowerCase('pt-BR')}
                {mes === mesAtivo && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
