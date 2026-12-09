/** Validação restrita a uma carteira e dois pedidos conhecidos. Não habilita cron nem checkout público. */
export function configuracaoValidacaoPrivadaAsaas() {
  if (process.env.VERCEL_ENV !== 'production' || process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO === '1') return null;
  const partes = (process.env.SALDAO_ASAAS_VALIDACAO_PRIVADA ?? '').split('|');
  if (partes.length !== 3 || !partes.every(id => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) || new Set(partes).size !== 3) return null;
  return { carteira: partes[0], pix: partes[1], cartao: partes[2] };
}
export function eventoPrivadoPermitido(evento: unknown, metodo: 'PIX' | 'CREDIT_CARD') {
  const config = configuracaoValidacaoPrivadaAsaas();
  if (!config || !evento || typeof evento !== 'object') return false;
  const dados = evento as { payment?: { externalReference?: unknown }; checkout?: { externalReference?: unknown } };
  return (dados.payment?.externalReference ?? dados.checkout?.externalReference) === (metodo === 'PIX' ? config.pix : config.cartao);
}
