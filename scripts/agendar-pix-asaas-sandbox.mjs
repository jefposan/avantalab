import { executarAgendadorPix } from '../app/modules/ofertas/agendador-pix.mjs';

const url = new URL(process.env.SALDAO_ASAAS_SANDBOX_AGENDADOR_ORIGEM ?? 'http://127.0.0.1:4117');
if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.protocol !== 'http:' || url.username || url.password) {
  throw new Error('O agendador Sandbox só consulta um servidor local.');
}
const token = process.env.SALDAO_ASAAS_SANDBOX_RECONCILIACAO_TOKEN;
if (!token || token.length < 32) throw new Error('Configure o token interno de reconciliação.');
const controle = new AbortController();
process.once('SIGTERM', () => controle.abort());
process.once('SIGINT', () => controle.abort());

await executarAgendadorPix({
  intervaloMs: Number(process.env.SALDAO_ASAAS_SANDBOX_AGENDADOR_INTERVALO_MS ?? 60000),
  sinal: controle.signal,
  async consultar(sinal) {
    const resultado = await fetch(new URL('/api/ofertas/pix/asaas/reconciliar', url), {
      method: 'POST', headers: { Authorization: 'Bearer ' + token }, redirect: 'error',
      signal: AbortSignal.any([sinal, AbortSignal.timeout(25000)]),
    });
    if (!resultado.ok) throw new Error('Reconciliação HTTP ' + resultado.status);
  },
  aoFalhar(erro) {
    console.error('Reconciliação Pix Sandbox indisponível.', erro instanceof Error ? erro.message : '');
  },
});
