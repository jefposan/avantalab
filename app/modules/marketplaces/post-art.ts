export const POST_ART = {
  width: 1080,
  height: 1350,
  border: 8,
  header: 76,
  footer: 146,
  brandSize: 48,
  priceSize: 108,
  previousSize: 48,
} as const;

export const SALDAO_ALINE_POST_COLOR = '#cf0201';

export function postArtBrand(value: string) {
  const name = value.trim().replace(/\s+/g, ' ');
  return /^sald[ãa]o aline$/i.test(name) ? 'Saldão Aline' : name || 'Oferta';
}
