import type { AccountPublicationOutcome } from './MultiAccountPublication';

export function failedPublicationAccounts(outcomes: AccountPublicationOutcome[]) {
  return [...new Set(outcomes.filter(row => row.status === 'Não publicado').map(row => row.accountId))];
}

export function publicationAttemptCsv({ product, ean, date, outcomes }: {
  product: string;
  ean: string;
  date: string;
  outcomes: AccountPublicationOutcome[];
}) {
  const escape = (value: string | number = '') => {
    const text = String(value).replace(/[\r\n]+/g, ' ');
    const safe = /^[\s\u0000-\u001f]*[=+\-@]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const header = ['Produto', 'EAN', 'Data da tentativa', 'Conta', 'Situação',
    'Altura preparada (cm)', 'Largura preparada (cm)', 'Comprimento preparado (cm)',
    'Peso preparado (g)', 'Motivo', 'Detalhes técnicos'];
  const rows = outcomes.map(({ account, status, message, fields, details, packageDimensions }) => [
    product, ean, date, account, status, packageDimensions?.height,
    packageDimensions?.width, packageDimensions?.length,
    packageDimensions?.weightKg == null ? undefined : Math.round(packageDimensions.weightKg * 1000),
    message || Object.values(fields || {}).join(' · '), details,
  ]);
  return '\uFEFF' + [header, ...rows].map(row => row.map(escape).join(';')).join('\r\n') + '\r\n';
}
