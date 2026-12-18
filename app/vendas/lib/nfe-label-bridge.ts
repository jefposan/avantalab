import type { DanfeLabelOptions } from './nfe-label-options.mjs';

export const DANFE_LABEL_REQUEST = 'AVANTALAB_VENDAS_DANFE_LABEL_REQUEST_V1';
export const MAX_DANFE_LABEL_PDF_BYTES = 8 * 1024 * 1024;

export function requestDanfeLabelPdf(origin: string, emissionId: string, options: DanfeLabelOptions, signal: AbortSignal): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const channel = new MessageChannel();
    const close = () => {
      window.clearTimeout(timeout);
      signal.removeEventListener('abort', abort);
      channel.port1.close();
      channel.port2.close();
    };
    const abort = () => { close(); reject(signal.reason); };
    const timeout = window.setTimeout(() => {
      close();
      reject(Error('A etiqueta demorou para carregar. Tente novamente.'));
    }, 20_000);
    signal.addEventListener('abort', abort, { once: true });
    channel.port1.onmessage = ({ data }) => {
      close();
      if (data?.pdf instanceof Blob && data.pdf.type === 'application/pdf' && data.pdf.size > 0 && data.pdf.size <= MAX_DANFE_LABEL_PDF_BYTES) {
        resolve(data.pdf);
      } else {
        reject(Error(typeof data?.message === 'string' ? data.message.slice(0, 230) : 'Não foi possível abrir a etiqueta fiscal.'));
      }
    };
    try {
      window.parent.postMessage({ type: DANFE_LABEL_REQUEST, emissionId, options }, origin, [channel.port2]);
    } catch {
      close();
      reject(Error('A conexão com o módulo de Vendas está indisponível.'));
    }
  });
}
