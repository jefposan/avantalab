import { normalizarTexto } from './formatters.ts';

export type SubcategoriaCatalogo = { id: string; categoriaChave: string; nome: string };

export function opcoesSubcategoriasCatalogo(subcategorias: SubcategoriaCatalogo[], categorias: string[], categoriaChave = '') {
  const rotulos = new Map(categorias.map(nome => [normalizarTexto(nome), nome]));
  return [...new Map(subcategorias.map(subcategoria => [subcategoria.id, subcategoria])).values()]
    .filter(subcategoria => !categoriaChave || categoriaChave === subcategoria.categoriaChave)
    .map(({ id, nome, categoriaChave: chave }) => ({
      value: id,
      label: !categoriaChave && rotulos.has(chave) ? `${nome} · ${rotulos.get(chave)}` : nome,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}

export function mapearSubcategoriaCatalogo(linha: Record<string, unknown>): SubcategoriaCatalogo {
  return { id: String(linha.id), categoriaChave: String(linha.categoria_chave), nome: String(linha.nome) };
}

export function nomesCategoriasCatalogo(nomes: (string | undefined)[]) {
  const categorias = new Map<string, string>();
  for (const nome of nomes) {
    const rotulo = nome?.trim();
    const chave = normalizarTexto(rotulo);
    if (rotulo && !categorias.has(chave)) categorias.set(chave, rotulo);
  }
  return [...categorias.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
