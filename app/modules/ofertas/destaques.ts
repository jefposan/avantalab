export type DestaquePublicado = { id: string; featuredAt?: string };

/** Uma reativação da mesma oferta também conta como uma publicação nova. */
export function encontrarNovoDestaque<T extends DestaquePublicado>(ofertas: readonly T[], vistos: Set<string>): T | undefined {
  let novo: T | undefined;
  for (const oferta of ofertas) {
    if (!oferta.featuredAt) continue;
    const publicacao = `${oferta.id}:${oferta.featuredAt}`;
    if (vistos.has(publicacao)) continue;
    vistos.add(publicacao);
    novo ??= oferta;
  }
  return novo;
}
