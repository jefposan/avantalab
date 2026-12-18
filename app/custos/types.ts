export type TipoItem = 'produto' | 'servico';

export type OrigemCatalogoEmpresa = 'externa' | 'custos_local' | 'manual';

/** Catálogo empresarial: a fonte indica de onde vieram os itens, sem duplicá-los. */
export type CatalogoEmpresa = {
  id: string;
  empresa_id: string;
  nome: string;
  codigo: string;
  origem: OrigemCatalogoEmpresa;
  ativo: boolean;
  /** Disponibiliza este catálogo nas contas vinculadas do AvantaVendas, independentemente de `ativo`. */
  publicado_avantavendas: boolean;
  padrao: boolean;
  atualizado_em: string;
};

export type ProdutoCustos = {
  id: string;
  catalogo_id: string;
  sku: string;
  tipo_item: TipoItem;
  nome: string;
  marca: string;
  categoria: string;
  subcategorias_ids?: string[];
  descricao: string;
  preco_custo: number;
  preco_venda: number;
  unidade: string;
  imagem_url: string;
  codigo_barras: string;
  ativo: boolean;
  disponivel_catalogo: boolean;
  /** Permite o uso na NF-e e no estoque sem forçar publicação comercial. */
  habilitado_fiscal: boolean;
  fornecedor_id: string;
  ncm: string;
  cest: string;
  origem_mercadoria: string;
  unidade_tributavel: string;
  usar_fiscal_empresa?: boolean | null;
  cfop_interestadual?: string;
  cfop_padrao: string;
  cst: string;
  csosn: string;
  cst_pis: string;
  cst_cofins: string;
  cst_ibs_cbs: string;
  classificacao_ibs_cbs: string;
  codigo_tributacao_nacional: string;
  codigo_tributacao_municipal: string;
  nbs: string;
  item_lc116: string;
  municipio_prestacao: string;
  aliquota_iss: number;
  /** Exclusão lógica: o cadastro não participa mais das operações, mas identifica históricos. */
  excluido_em: string;
  atualizado_em: string;
};

export type RecursoCusto = {
  id: string;
  codigo: string;
  nome: string;
  categoria: string;
  unidade: string;
  custo: number;
  /** O mesmo item pode compor custos e também ser escolhido em operações fiscais. */
  habilitado_fiscal?: boolean;
  /** Cadastro mestre usado por estoque e emissão; nunca cria uma segunda identidade lógica. */
  produto_fiscal_id?: string;
  ncm?: string;
  unidade_tributavel?: string;
  codigo_barras?: string;
  origem_mercadoria?: string;
  fornecedor_id?: string;
};

export type FornecedorCustos = {
  id: string;
  nome: string;
  codigo: string;
};

export type ItemComposicao = {
  id: string;
  recursoId: string;
  quantidade: number;
  /** Quantas partes dividem a quantidade informada. Ausente nos dados legados = 1. */
  divisor?: number;
  perda: number;
};

export type ComposicaoCusto = {
  itens: ItemComposicao[];
  indiretos: number;
  impostos: number;
  taxas: number;
  margem: number;
  atualizadoEm: string;
};

export type CampoCenario = {
  id: string;
  nome: string;
  tipo: 'valor' | 'percentual';
  valor: number;
};

export type CenarioPreco = {
  id: string;
  nome: string;
  campos: CampoCenario[];
  atualizadoEm: string;
};

export type VersaoCusto = {
  id: string;
  produtoId: string;
  custoDireto: number;
  custoTotal: number;
  precoSugerido: number;
  criadoEm: string;
};

export type TabelaPreco = {
  id: string;
  empresa_id: string;
  codigo: string;
  nome: string;
  descricao: string;
  padrao: boolean;
  ativo: boolean;
  atualizado_em: string;
};

export type PrecoTabelaItem = {
  tabela_preco_id: string;
  produto_id: string;
  preco: number;
  atualizado_em: string;
};

export type TipoReajusteTabela = 'percentual' | 'valor';

export type ResultadoReajusteTabelas = {
  reajuste_id: string;
  tabelas_atualizadas: number;
  precos_atualizados: number;
};

export function calcularPrecoReajustado(precoAtual: number, tipo: TipoReajusteTabela, valor: number) {
  const base = Number.isFinite(precoAtual) ? Math.max(0, precoAtual) : 0;
  const ajuste = Number.isFinite(valor) ? Math.max(0, valor) : 0;
  const resultado = tipo === 'percentual' ? base * (1 + ajuste / 100) : base + ajuste;
  return Math.round((resultado + Number.EPSILON) * 100) / 100;
}

export type ColunaExportacaoTabelaPreco = {
  codigo: string;
  nome: string;
  cabecalho: string;
};

export function colunasExportacaoTabelasPreco(tabelas: Array<Pick<TabelaPreco, 'codigo' | 'nome' | 'padrao'>>) {
  const ocorrencias = new Map<string, number>();
  return tabelas.filter((tabela) => !tabela.padrao).map((tabela): ColunaExportacaoTabelaPreco => {
    const base = `Preço · ${tabela.nome.trim() || tabela.codigo}`;
    const ocorrencia = (ocorrencias.get(base) || 0) + 1;
    ocorrencias.set(base, ocorrencia);
    return {
      codigo: tabela.codigo,
      nome: tabela.nome,
      cabecalho: ocorrencia === 1 ? base : `${base} (${ocorrencia})`,
    };
  });
}

export type ResumoImportacaoCadastro = {
  produtos_criados: number;
  produtos_atualizados: number;
  precos_atualizados: number;
  aplicado: boolean;
};

export function precoEfetivoTabela(tabela: TabelaPreco | undefined, produto: ProdutoCustos, precos: PrecoTabelaItem[]) {
  if (!tabela || tabela.padrao) return produto.preco_venda;
  return precos.find((item) => item.tabela_preco_id === tabela.id && item.produto_id === produto.id)?.preco ?? produto.preco_venda;
}

export type DocumentoCustos = {
  version: 1;
  recursos: RecursoCusto[];
  composicoes: Record<string, ComposicaoCusto>;
  cenarios: CenarioPreco[];
  historico: VersaoCusto[];
};

export const documentoVazio = (): DocumentoCustos => ({
  version: 1,
  recursos: [],
  composicoes: {},
  cenarios: [],
  historico: [],
});

export const composicaoVazia = (): ComposicaoCusto => ({
  itens: [],
  indiretos: 0,
  impostos: 0,
  taxas: 0,
  margem: 30,
  atualizadoEm: new Date().toISOString(),
});

export function normalizarDocumento(valor: unknown): DocumentoCustos {
  if (!valor || typeof valor !== 'object') return documentoVazio();
  const dado = valor as Partial<DocumentoCustos>;
  const recursos = Array.isArray(dado.recursos) ? dado.recursos.map((recurso) => ({
    ...recurso,
    habilitado_fiscal: recurso.habilitado_fiscal === true,
    produto_fiscal_id: String(recurso.produto_fiscal_id || ''),
    ncm: String(recurso.ncm || '').replace(/\D/g, '').slice(0, 8),
    unidade_tributavel: String(recurso.unidade_tributavel || ''),
    codigo_barras: String(recurso.codigo_barras || ''),
    origem_mercadoria: String(recurso.origem_mercadoria || '0 - Nacional'),
    fornecedor_id: String(recurso.fornecedor_id || ''),
  })) : [];
  return {
    version: 1,
    recursos,
    composicoes: dado.composicoes && typeof dado.composicoes === 'object' ? dado.composicoes : {},
    cenarios: Array.isArray(dado.cenarios) ? dado.cenarios : [],
    historico: Array.isArray(dado.historico) ? dado.historico : [],
  };
}

export function novoProduto(tipo: TipoItem, catalogoId: string): ProdutoCustos {
  return {
    id: '', catalogo_id: catalogoId, sku: '', tipo_item: tipo, nome: '', marca: '', categoria: '', descricao: '',
    preco_custo: 0, preco_venda: 0, unidade: tipo === 'produto' ? 'un' : 'serviço', imagem_url: '', codigo_barras: '',
    ativo: true, disponivel_catalogo: true, habilitado_fiscal: false, fornecedor_id: '', ncm: '', cest: '', origem_mercadoria: '',
    usar_fiscal_empresa: true, cfop_interestadual: '',
    unidade_tributavel: tipo === 'produto' ? 'un' : 'serviço', cfop_padrao: '', cst: '', csosn: '', cst_pis: '',
    cst_cofins: '', cst_ibs_cbs: '', classificacao_ibs_cbs: '', codigo_tributacao_nacional: '',
    codigo_tributacao_municipal: '', nbs: '', item_lc116: '', municipio_prestacao: '', aliquota_iss: 0,
    excluido_em: '', atualizado_em: new Date().toISOString(),
  };
}

export function divisorDoItemComposicao(item: ItemComposicao) {
  const divisor = Number(item.divisor);
  return Number.isFinite(divisor) && divisor > 0 ? Math.min(48, divisor) : 1;
}

export function quantidadeEfetivaDoItemComposicao(item: ItemComposicao) {
  return item.quantidade / divisorDoItemComposicao(item);
}

export function custoDoItemComposicao(item: ItemComposicao, recurso?: RecursoCusto) {
  return (recurso?.custo || 0) * quantidadeEfetivaDoItemComposicao(item) * (1 + item.perda / 100);
}

export function calcularComposicao(composicao: ComposicaoCusto, recursos: RecursoCusto[]) {
  const linhas = composicao.itens.map((item) => {
    const recurso = recursos.find((registro) => registro.id === item.recursoId);
    const quantidadeEfetiva = quantidadeEfetivaDoItemComposicao(item);
    const custo = custoDoItemComposicao(item, recurso);
    return { item, recurso, quantidadeEfetiva, custo };
  });
  const direto = linhas.reduce((total, linha) => total + linha.custo, 0);
  const indireto = direto * composicao.indiretos / 100;
  const total = direto + indireto;
  const divisor = 1 - (composicao.impostos + composicao.taxas + composicao.margem) / 100;
  const preco = divisor > 0 ? total / divisor : 0;
  return { linhas, direto, indireto, total, preco, valido: divisor > 0 };
}

export function proximoCodigo(prefixoInformado: string, codigos: string[]) {
  const prefixo = prefixoInformado.toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'P';
  const exp = new RegExp(`^${prefixo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\d+)$`, 'i');
  const numeros = codigos.map((codigo) => codigo.match(exp)?.[1]).filter((item): item is string => Boolean(item));
  const largura = Math.max(3, ...numeros.map((numero) => numero.length));
  const maior = numeros.reduce((maximo, numero) => Math.max(maximo, Number(numero)), 0);
  return `${prefixo}${String(maior + 1).padStart(largura, '0')}`;
}

export type SugestaoCodigoEmpresa = {
  familia: string;
  codigo: string;
  motivo: string;
  ocorrencias: number;
};

const normalizarReferenciaCodigo = (valor: string) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleUpperCase('pt-BR');
const familiaDoCodigo = (codigo: string) => codigo.trim().toUpperCase().match(/^([A-Z]+(?:[-_][A-Z]+)*[-_]?)(\d+)$/)?.[1] || '';

/**
 * Encontra as famílias de códigos já usadas no catálogo atual. Não cria uma
 * sequência genérica: sem histórico, o primeiro código continua sendo escolha
 * da pessoa que está cadastrando o item.
 */
export function sugerirCodigosEmpresa(
  produtos: Array<Pick<ProdutoCustos, 'id' | 'sku' | 'tipo_item' | 'categoria' | 'marca'>>,
  atual: Pick<ProdutoCustos, 'id' | 'sku' | 'tipo_item' | 'categoria' | 'marca'>,
): SugestaoCodigoEmpresa[] {
  const familias = new Map<string, Array<Pick<ProdutoCustos, 'id' | 'sku' | 'tipo_item' | 'categoria' | 'marca'>>>();
  produtos.filter((produto) => produto.id !== atual.id).forEach((produto) => {
    const familia = familiaDoCodigo(produto.sku);
    if (!familia) return;
    familias.set(familia, [...(familias.get(familia) || []), produto]);
  });
  const familiaDigitada = atual.sku.trim().toUpperCase().match(/^([A-Z]+(?:[-_][A-Z]+)*[-_]?)/)?.[1] || '';
  const categoriaAtual = normalizarReferenciaCodigo(atual.categoria);
  const marcaAtual = normalizarReferenciaCodigo(atual.marca);
  const codigos = produtos.filter((produto) => produto.id !== atual.id).map((produto) => produto.sku);

  return [...familias.entries()].map(([familia, itens]) => {
    const mesmaCategoria = Boolean(categoriaAtual) && itens.some((item) => normalizarReferenciaCodigo(item.categoria) === categoriaAtual);
    const mesmaMarca = Boolean(marcaAtual) && itens.some((item) => normalizarReferenciaCodigo(item.marca) === marcaAtual);
    const mesmoTipo = itens.some((item) => item.tipo_item === atual.tipo_item);
    const motivos = [familia === familiaDigitada && 'Família digitada', mesmaCategoria && 'Categoria semelhante', mesmaMarca && 'Marca semelhante', mesmoTipo && 'Mesmo tipo'];
    return {
      familia,
      codigo: proximoCodigo(familia, codigos),
      motivo: motivos.find((motivo): motivo is string => Boolean(motivo)) || 'Família já usada nesta empresa',
      ocorrencias: itens.length,
      prioridade: (familia === familiaDigitada ? 1000 : 0) + (mesmaCategoria ? 100 : 0) + (mesmaMarca ? 30 : 0) + (mesmoTipo ? 10 : 0),
    };
  }).sort((a, b) => b.prioridade - a.prioridade || b.ocorrencias - a.ocorrencias || a.familia.localeCompare(b.familia, 'pt-BR')).slice(0, 6)
    .map(({ prioridade: _prioridade, ...sugestao }) => sugestao);
}

export function gerarCodigoTecnicoTabelaPreco(nome: string, codigos: string[]) {
  const normalizado = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const codigoNormalizado = normalizado.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  const base = codigoNormalizado.length >= 2 ? codigoNormalizado : 'TABELA';
  const usados = new Set(codigos.map((codigo) => codigo.trim().toUpperCase()));
  if (!usados.has(base)) return base;
  for (let sufixo = 2; sufixo <= 9999; sufixo += 1) {
    const final = `-${sufixo}`;
    const candidato = `${base.slice(0, 30 - final.length)}${final}`;
    if (!usados.has(candidato)) return candidato;
  }
  return `TABELA-${Date.now().toString(36).toUpperCase()}`.slice(0, 30);
}
