// LC 214/2025, art. 348, III, c — alíquotas de teste de 2026 não se aplicam ao Simples Nacional.
export function nfeRtcDraftStatus({ taxRegime, issueDate } = {}) {
  const year = /^(\d{4})-\d{2}-\d{2}$/.exec(String(issueDate || ''))?.[1];
  if (!taxRegime || !year) return 'A definir conforme o regime e a data da emissão';
  if (year < '2026' || (year === '2026' && /simples[ _-]+nacional/i.test(taxRegime))) {
    return 'Não se aplica nesta emissão';
  }
  return 'Sem apuração disponível no rascunho';
}
