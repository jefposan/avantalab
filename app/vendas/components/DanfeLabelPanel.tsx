'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { PDFDocumentProxy, PDFDocumentLoadingTask, PDFWorker, RenderTask } from 'pdfjs-dist';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import ChaveAtivacao from '@/app/components/ChaveAtivacao';
import CarregamentoDadosModulo from '@/app/components/CarregamentoDadosModulo';
import { allowsDanfeLabelFormat, type DanfeLabelFormat, type DanfeLabelOptions } from '../lib/nfe-label-options.mjs';
import { requestDanfeLabelPdf } from '../lib/nfe-label-bridge';
import { printOrderPdf } from '../lib/order-print';

const formats: ReadonlyArray<readonly [DanfeLabelFormat, string]> = [
  ['100x100', '100 × 100 mm'], ['100x150', '100 × 150 mm'], ['125x150', '125 × 150 mm'],
];
const TITLE = 'DANFE Simplificado – Etiqueta';

function DanfeLabelPdfPreview({ blob }: { blob: Blob }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [pageNumber, setPageNumber] = useState(1);
  const [renderedPage, setRenderedPage] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let port: Worker | undefined;
    let worker: PDFWorker | undefined;
    let loading: PDFDocumentLoadingTask | undefined;
    async function load() {
      const [pdfjs, buffer] = await Promise.all([import('pdfjs-dist'), blob.arrayBuffer()]);
      if (cancelled) return;
      port = new Worker(new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url), { type: 'module' });
      worker = pdfjs.PDFWorker.fromPort({ port });
      loading = pdfjs.getDocument({ data: new Uint8Array(buffer), worker, isEvalSupported: false });
      const document = await loading.promise;
      if (!cancelled) setPdf(document);
    }
    void load().catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      const closeWorker = () => { worker?.destroy(); port?.terminate(); };
      if (loading) void loading.destroy().catch(() => undefined).finally(closeWorker);
      else closeWorker();
    };
  }, [blob]);

  useEffect(() => {
    if (!pdf) return;
    let cancelled = false;
    let rendering: RenderTask | undefined;
    async function render(pdf: PDFDocumentProxy) {
      const page = await pdf.getPage(pageNumber);
      const surface = canvas.current;
      const context = surface?.getContext('2d');
      if (cancelled || !surface || !context) return;
      const original = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 900 / Math.max(original.width, original.height) });
      surface.width = Math.ceil(viewport.width);
      surface.height = Math.ceil(viewport.height);
      rendering = page.render({ canvasContext: context, viewport });
      await rendering.promise;
      if (!cancelled) setRenderedPage(pageNumber);
    }
    void render(pdf).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; rendering?.cancel(); };
  }, [pageNumber, pdf]);

  if (failed) return <div><p role="alert">A prévia não pôde ser exibida. Você pode baixar ou imprimir o PDF.</p></div>;
  return <>
    {renderedPage !== pageNumber && <CarregamentoDadosModulo ativo variante="local" titulo="Pré-visualização" mensagem="Renderizando a etiqueta…"/>}
    <canvas ref={canvas} hidden={renderedPage !== pageNumber} role="img" aria-label="Pré-visualização do PDF da etiqueta"/>
    {pdf && pdf.numPages > 1 && <div className="danfe-label-pages">
      <BotaoAcaoCompacto variante="secundario" disabled={pageNumber === 1} onClick={() => setPageNumber(pageNumber - 1)}>Anterior</BotaoAcaoCompacto>
      <span aria-live="polite">{pageNumber} de {pdf.numPages}</span>
      <BotaoAcaoCompacto variante="secundario" disabled={pageNumber === pdf.numPages} onClick={() => setPageNumber(pageNumber + 1)}>Próxima</BotaoAcaoCompacto>
    </div>}
  </>;
}

export default function DanfeLabelPanel({ accessKey, origin, emissionId, onClose, loadPdf = requestDanfeLabelPdf }: {
  accessKey: string;
  origin: string;
  emissionId: string;
  onClose: () => void;
  loadPdf?: typeof requestDanfeLabelPdf;
}) {
  const id = useId();
  const availableFormats = formats.filter(([format]) => allowsDanfeLabelFormat(format, accessKey));
  const [options, setOptions] = useState<DanfeLabelOptions>(() => ({
    format: availableFormats[0][0], showItems: false, showTotal: false, showItemValues: false,
  }));
  const [result, setResult] = useState<{ options: DanfeLabelOptions; blob?: Blob; url?: string; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  const [printing, setPrinting] = useState(false);
  const [printError, setPrintError] = useState('');
  const current = result?.options === options ? result : undefined;

  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    const timer = window.setTimeout(() => {
      void loadPdf(origin, emissionId, options, controller.signal).then(blob => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setResult({ options, blob, url });
      }, cause => {
        if (!controller.signal.aborted) setResult({ options, error: cause instanceof Error ? cause.message : 'Não foi possível carregar a etiqueta.' });
      });
    }, 150);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [attempt, emissionId, loadPdf, options, origin]);

  function apply(patch: Partial<DanfeLabelOptions>) {
    setPrintError('');
    setOptions(previous => ({ ...previous, ...patch }));
  }
  async function print() {
    if (!current?.blob || printing) return;
    setPrinting(true);
    setPrintError('');
    try { await printOrderPdf(new Uint8Array(await current.blob.arrayBuffer()), undefined, TITLE); }
    catch (cause) { setPrintError(cause instanceof Error ? cause.message : 'Não foi possível abrir a impressão.'); }
    finally { setPrinting(false); }
  }
  function download() {
    if (!current?.url) return;
    const link = document.createElement('a');
    link.href = current.url;
    link.download = 'DANFE-Etiqueta.pdf';
    link.click();
  }

  return <>
    <div className="dialog-body danfe-label-body">
      <div className="danfe-label-options">
        <label className="field"><span>Formato da etiqueta</span><select value={options.format} data-dialog-initial-focus
          onChange={event => apply({ format: event.target.value as DanfeLabelFormat })} disabled={printing}>
          {availableFormats.map(([format, label]) => <option key={format} value={format}>{label}</option>)}
        </select></label>
        <div className="danfe-label-switch"><span className="danfe-label-switch-text" id={id + '-total'}>Exibir valor total da NF-e</span>
          <ChaveAtivacao aria-labelledby={id + '-total'} somenteChave checked={options.showTotal} disabled={printing} onChange={showTotal => apply({ showTotal })}/></div>
        <div className="danfe-label-switch"><span className="danfe-label-switch-text" id={id + '-items'}>Exibir detalhamento dos produtos</span>
          <ChaveAtivacao aria-labelledby={id + '-items'} somenteChave checked={options.showItems} disabled={printing} onChange={showItems => apply({ showItems, ...(!showItems ? { showItemValues: false } : {}) })}/></div>
        {options.showItems && <div className="danfe-label-switch"><span className="danfe-label-switch-text" id={id + '-prices'}>Exibir valores dos itens</span>
          <ChaveAtivacao aria-labelledby={id + '-prices'} somenteChave checked={options.showItemValues} disabled={printing} onChange={showItemValues => apply({ showItemValues })}/></div>}
        <BotaoAcaoCompacto variante="secundario" aria-pressed={!options.showTotal && !options.showItems && !options.showItemValues}
          disabled={printing} onClick={() => apply({ showTotal: false, showItems: false, showItemValues: false })}>Sem valores</BotaoAcaoCompacto>
        <small>Use tamanho real (100%) na impressão.</small>
      </div>
      <section aria-label="Pré-visualização da etiqueta" className="danfe-label-preview">
        {!current && <CarregamentoDadosModulo ativo variante="local" titulo="Pré-visualização" mensagem="Gerando prévia da etiqueta…"/>}
        {current?.error && <div><p role="alert">{current.error}</p>
          <BotaoAcaoCompacto variante="secundario" onClick={() => { setResult(undefined); setAttempt(previous => previous + 1); }}>Tentar novamente</BotaoAcaoCompacto></div>}
        {current?.url && current.blob && <DanfeLabelPdfPreview key={current.url} blob={current.blob}/>}
      </section>
      {printError && <p role="alert" className="form-error">{printError}</p>}
    </div>
    <footer className="dialog-footer">
      <BotaoAcaoCompacto variante="secundario" onClick={onClose}>Cancelar</BotaoAcaoCompacto>
      <BotaoAcaoCompacto variante="secundario" disabled={!current?.url || printing} onClick={download}>Baixar PDF</BotaoAcaoCompacto>
      <BotaoAcaoCompacto variante="primario" disabled={!current?.blob || printing} onClick={() => void print()}>{printing ? 'Abrindo impressão…' : 'Imprimir'}</BotaoAcaoCompacto>
    </footer>
  </>;
}
