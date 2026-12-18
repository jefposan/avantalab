import {consultarPrecosCustos} from './consulta-precos';
import { usaFiscalEmpresa } from '@/app/lib/fiscal-produto.mjs';
import { supabase } from '@/app/lib/supabase';
import { mapearSubcategoriaCatalogo, type SubcategoriaCatalogo } from '@/app/lib/categorias-catalogo';
import type { ProdutoImportadoCatalogo } from './importacao-catalogo';
import {
  documentoVazio, normalizarDocumento, type CatalogoEmpresa, type DocumentoCustos, type FornecedorCustos, type PrecoTabelaItem,
  type ProdutoCustos, type ResumoImportacaoCadastro, type ResultadoReajusteTabelas, type TabelaPreco, type TipoReajusteTabela,
} from './types';

export async function carregarCategoriasCatalogo(empresaId: string): Promise<string[]> {
  const { data, error } = await supabase.from('custos_categorias_catalogo')
    .select('nome').eq('empresa_id', empresaId).order('nome');
  if (error) throw new Error('Não foi possível carregar as categorias cadastradas.');
  return (data ?? []).map(({ nome }) => String(nome));
}

export async function salvarCategoriaCatalogo(empresaId: string, nome: string): Promise<string> {
  const { data, error } = await supabase.from('custos_categorias_catalogo')
    .insert({ empresa_id: empresaId, nome }).select('nome').single();
  if (error?.code === '23505') throw new Error('Já existe uma categoria com esse nome. Selecione-a na lista.');
  if (error || !data) throw new Error('Não foi possível cadastrar a categoria. Tente novamente.');
  return String(data.nome);
}

export async function carregarSubcategoriasCatalogo(empresaId: string): Promise<SubcategoriaCatalogo[]> {
  const { data, error } = await supabase.from('custos_subcategorias_catalogo')
    .select('id,categoria_chave,nome').eq('empresa_id', empresaId).order('nome');
  if (error) throw new Error('Não foi possível carregar as subcategorias.');
  return (data ?? []).map(mapearSubcategoriaCatalogo);
}

export async function salvarSubcategoriaCatalogo(empresaId: string, categoria: string, nome: string): Promise<SubcategoriaCatalogo> {
  const { data, error } = await supabase.rpc('custos_criar_subcategoria_catalogo', {
    p_empresa_id: empresaId, p_categoria: categoria, p_nome: nome,
  }).single();
  if (error?.code === '23505') throw new Error('Já existe uma subcategoria com esse nome nesta categoria.');
  if (error || !data) throw new Error('Não foi possível cadastrar a subcategoria. Tente novamente.');
  return mapearSubcategoriaCatalogo(data as Record<string, unknown>);
}

const CAMPOS_PRODUTO_BASE = 'id,catalogo_id,sku,tipo_item,nome,marca,categoria,subcategorias_ids,descricao,preco_custo,preco_venda,unidade,imagem_url,codigo_barras,ativo,disponivel_catalogo,habilitado_fiscal,fornecedor_id,ncm,cest,origem_mercadoria,unidade_tributavel,cfop_padrao,cst,csosn,cst_pis,cst_cofins,cst_ibs_cbs,classificacao_ibs_cbs,codigo_tributacao_nacional,codigo_tributacao_municipal,nbs,item_lc116,municipio_prestacao,aliquota_iss,atualizado_em';
const CAMPOS_PRODUTO = CAMPOS_PRODUTO_BASE.replace(',atualizado_em', ',usar_fiscal_empresa,cfop_interestadual,excluido_em,atualizado_em');

const texto = (valor: unknown) => String(valor || '');
const rpcDestinoAindaForaDoCache = (erro: { code?: string; message?: string } | null) => {
  const mensagem = String(erro?.message || '').toLowerCase();
  return erro?.code === 'PGRST202' || (mensagem.includes('could not find the function') && mensagem.includes('custos_alterar_destino_catalogo_rpc'));
};
const mapearCatalogo = (linha: Record<string, unknown>): CatalogoEmpresa => ({
  id: texto(linha.id), empresa_id: texto(linha.empresa_id), nome: texto(linha.nome), codigo: texto(linha.codigo),
  origem: linha.origem === 'custos_local' ? 'custos_local' : linha.origem === 'manual' ? 'manual' : 'externa',
  ativo: linha.ativo !== false, publicado_avantavendas: linha.publicado_avantavendas === true,
  padrao: linha.padrao === true, atualizado_em: texto(linha.atualizado_em),
});
const mapearProduto = (linha: Record<string, unknown>): ProdutoCustos => ({
  id: texto(linha.id), catalogo_id: texto(linha.catalogo_id), sku: texto(linha.sku),
  tipo_item: linha.tipo_item === 'servico' ? 'servico' : 'produto', nome: texto(linha.nome), marca: texto(linha.marca),
  categoria: texto(linha.categoria),
  subcategorias_ids: Array.isArray(linha.subcategorias_ids) ? linha.subcategorias_ids.map(texto) : [],
  descricao: texto(linha.descricao), preco_custo: Number(linha.preco_custo) || 0,
  preco_venda: Number(linha.preco_venda) || 0, unidade: texto(linha.unidade) || 'un', imagem_url: texto(linha.imagem_url),
  codigo_barras: texto(linha.codigo_barras), ativo: linha.ativo !== false, disponivel_catalogo: linha.disponivel_catalogo !== false, habilitado_fiscal: linha.habilitado_fiscal === true, fornecedor_id: texto(linha.fornecedor_id),
  ncm: texto(linha.ncm), cest: texto(linha.cest), origem_mercadoria: texto(linha.origem_mercadoria),
  usar_fiscal_empresa: typeof linha.usar_fiscal_empresa === 'boolean' ? linha.usar_fiscal_empresa : null,
  cfop_interestadual: texto(linha.cfop_interestadual),
  unidade_tributavel: texto(linha.unidade_tributavel), cfop_padrao: texto(linha.cfop_padrao), cst: texto(linha.cst),
  csosn: texto(linha.csosn), cst_pis: texto(linha.cst_pis), cst_cofins: texto(linha.cst_cofins),
  cst_ibs_cbs: texto(linha.cst_ibs_cbs), classificacao_ibs_cbs: texto(linha.classificacao_ibs_cbs),
  codigo_tributacao_nacional: texto(linha.codigo_tributacao_nacional), codigo_tributacao_municipal: texto(linha.codigo_tributacao_municipal),
  nbs: texto(linha.nbs), item_lc116: texto(linha.item_lc116), municipio_prestacao: texto(linha.municipio_prestacao),
  aliquota_iss: Number(linha.aliquota_iss) || 0, excluido_em: texto(linha.excluido_em), atualizado_em: texto(linha.atualizado_em),
});

async function consultarProdutosCustos(catalogoIds: string[]) {
  let campos = CAMPOS_PRODUTO;
  for (let tentativa = 0; tentativa < 4; tentativa += 1) {
    const resultado = await supabase.from('vendas_mobile_catalogo_produtos').select(campos).in('catalogo_id', catalogoIds).order('nome');
    if (!resultado.error) return resultado;
    const mensagem = resultado.error.message.toLowerCase();
    if (mensagem.includes('usar_fiscal_empresa') || mensagem.includes('cfop_interestadual')) {
      campos = campos.replace(',usar_fiscal_empresa,cfop_interestadual', '');
    } else if (mensagem.includes('excluido_em')) campos = campos.replace(',excluido_em', '');
    else if (mensagem.includes('subcategorias_ids')) campos = campos.replace(',subcategorias_ids', '');
    else return resultado;
  }
  return supabase.from('vendas_mobile_catalogo_produtos').select(campos).in('catalogo_id', catalogoIds).order('nome');
}

type VisaoGeralCustos = { catalogoId: string; catalogos: CatalogoEmpresa[]; produtos: ProdutoCustos[]; documento: DocumentoCustos; revisao: number };

export async function carregarCustos(empresaId: string, podeEditar: boolean, onVisaoPronta?: (dados: VisaoGeralCustos) => void) {
  const [catalogosResultado, documentoResultado] = await Promise.all([
    supabase.from('vendas_mobile_catalogos')
      .select('id,empresa_id,nome,codigo,origem,ativo,publicado_avantavendas,padrao,atualizado_em,excluido_em').eq('empresa_id', empresaId)
      .order('padrao', { ascending: false }).order('ativo', { ascending: false }).order('nome'),
    supabase.from('custos_documentos').select('documento,revisao').eq('empresa_id', empresaId).maybeSingle(),
  ]);
  if (documentoResultado.error) throw new Error('Não foi possível carregar composições e simulações.');
  if (catalogosResultado.error) throw new Error('Não foi possível carregar os catálogos desta empresa.');
  const todosCatalogos = ((catalogosResultado.data || []) as unknown as Record<string, unknown>[]);
  if (podeEditar && !todosCatalogos.some((item) => !item.excluido_em)) {
    const inicial = await supabase.rpc('custos_garantir_catalogo_inicial_rpc', { p_empresa_id: empresaId });
    const catalogo = inicial.data as unknown as Record<string, unknown> | null;
    if (inicial.error || !catalogo?.id || catalogo.empresa_id !== empresaId || catalogo.excluido_em) {
      throw new Error('Não foi possível iniciar o catálogo local. Tente atualizar o cadastro.');
    }
    todosCatalogos.push(catalogo);
  }
  const catalogos = todosCatalogos.filter((item) => !item.excluido_em).map(mapearCatalogo);

  // O catálogo administrativo atual não depende de estar publicado em nenhum
  // destino. Assim, todos os destinos podem ser desligados sem impedir a
  // manutenção dos cadastros no módulo de Custos.
  const catalogoAtual = catalogos.find((item) => item.padrao) || catalogos[0];

  const produtosResultado = todosCatalogos.length
    ? await consultarProdutosCustos(todosCatalogos.map((item) => String(item.id)))
    : { data: [], error: null };
  if (produtosResultado.error) throw new Error('A atualização de banco do módulo ainda não foi aplicada neste ambiente.');

  let documento = normalizarDocumento(documentoResultado.data?.documento);
  let revisao = Number(documentoResultado.data?.revisao) || 0;
  if (!documentoResultado.data && podeEditar) {
    const vazio = documentoVazio();
    const criado = await supabase.from('custos_documentos').insert({ empresa_id: empresaId, documento: vazio }).select('documento,revisao').single();
    if (criado.error) throw new Error('Não foi possível iniciar os dados de custos desta empresa.');
    documento = normalizarDocumento(criado.data?.documento);
    revisao = Number(criado.data?.revisao) || 1;
  }
  const visao: VisaoGeralCustos = {
    catalogoId: catalogoAtual?.id || '',
    catalogos,
    produtos: ((produtosResultado.data || []) as unknown as Record<string, unknown>[]).map(mapearProduto),
    documento,
    revisao,
  };
  onVisaoPronta?.(visao);

  const [tabelaPadrao, perfilResultado] = await Promise.all([
    supabase.rpc('custos_garantir_tabela_padrao_rpc', { p_empresa_id: empresaId }),
    supabase.from('cadastros_perfil').select('regime_tributario,configuracao_fiscal').eq('empresa_id', empresaId).maybeSingle(),
  ]);
  if (tabelaPadrao.error && podeEditar) throw new Error('Não foi possível preparar a tabela de preços padrão.');
  if (perfilResultado.error) throw new Error('Não foi possível consultar os padrões fiscais desta empresa.');
  const tabelasResultado = await supabase.from('custos_tabelas_preco')
    .select('id,empresa_id,codigo,nome,descricao,padrao,ativo,atualizado_em')
    .eq('empresa_id', empresaId).order('padrao', { ascending: false }).order('nome');
  if (tabelasResultado.error) throw new Error('Não foi possível carregar as tabelas de preços.');

  const tabelasPreco = ((tabelasResultado.data || []) as unknown as TabelaPreco[])
    .map(tabela => ({ ...tabela, descricao: tabela.descricao || '' }));
  const precosTabela = await consultarPrecosCustos(supabase, tabelasPreco.map(tabela => String(tabela.id)));
  return { ...visao, perfilFiscal: perfilResultado.data || {}, tabelasPreco, precosTabela };
}

export async function excluirCatalogoEmpresa(empresaId: string, catalogoId: string) {
  const { data, error } = await supabase.rpc('custos_excluir_catalogo_rpc', { p_empresa_id: empresaId, p_catalogo_id: catalogoId });
  if (error) throw new Error(error.message || 'Não foi possível excluir o catálogo.');
  return data;
}

export async function salvarCatalogoEmpresa(empresaId: string, catalogo: Partial<CatalogoEmpresa>) {
  const { data, error } = await supabase.rpc('custos_salvar_catalogo_empresa_rpc', {
    p_empresa_id: empresaId, p_catalogo_id: catalogo.id || null,
    p_nome: String(catalogo.nome || '').trim(), p_codigo: String(catalogo.codigo || '').trim() || null,
  });
  if (error) throw new Error(error.message || 'Não foi possível salvar o catálogo.');
  return mapearCatalogo(data as unknown as Record<string, unknown>);
}

export async function criarCatalogoComProdutos(empresaId: string, catalogo: Partial<CatalogoEmpresa>, produtos: ProdutoImportadoCatalogo[]) {
  const { data, error } = await supabase.rpc('custos_criar_catalogo_com_produtos_rpc', {
    p_empresa_id: empresaId, p_nome: String(catalogo.nome || '').trim(),
    p_codigo: String(catalogo.codigo || '').trim() || null, p_produtos: produtos,
  });
  if (error) throw new Error(error.message || 'Não foi possível criar o catálogo com os produtos.');
  return mapearCatalogo(data as unknown as Record<string, unknown>);
}

export async function alterarStatusCatalogoEmpresa(empresaId: string, catalogoId: string, ativo: boolean) {
  let resultado = await supabase.rpc('custos_alterar_destino_catalogo_rpc', {
    p_empresa_id: empresaId, p_catalogo_id: catalogoId, p_destino: 'vendas_servicos', p_ativo: ativo,
  });
  if (rpcDestinoAindaForaDoCache(resultado.error)) {
    resultado = await supabase.rpc('custos_alterar_status_catalogo_empresa_rpc', {
      p_empresa_id: empresaId, p_catalogo_id: catalogoId, p_ativo: ativo,
    });
  }
  const { data, error } = resultado;
  if (error) throw new Error(error.message || 'Não foi possível alterar o status do catálogo.');
  const catalogo = mapearCatalogo(data as unknown as Record<string, unknown>);
  if (catalogo.ativo !== ativo) throw new Error('Vendas e Serviços não confirmou a alteração solicitada.');
  return catalogo;
}

export async function alterarPublicacaoAvantaVendasCatalogo(empresaId: string, catalogoId: string, publicado: boolean) {
  let resultado = await supabase.rpc('custos_alterar_destino_catalogo_rpc', {
    p_empresa_id: empresaId, p_catalogo_id: catalogoId, p_destino: 'avantavendas', p_ativo: publicado,
  });
  if (rpcDestinoAindaForaDoCache(resultado.error)) {
    resultado = await supabase.rpc('custos_alterar_publicacao_avantavendas_catalogo_rpc', {
      p_empresa_id: empresaId, p_catalogo_id: catalogoId, p_publicado: publicado,
    });
  }
  const { data, error } = resultado;
  if (error) throw new Error(error.message || 'Não foi possível alterar a publicação no AvantaVendas.');
  const catalogo = mapearCatalogo(data as unknown as Record<string, unknown>);
  if (catalogo.publicado_avantavendas !== publicado) throw new Error('AvantaVendas não confirmou a alteração solicitada.');
  return catalogo;
}

export async function definirCatalogoAtual(empresaId: string, catalogoId: string) {
  const { data, error } = await supabase.rpc('custos_definir_catalogo_atual_rpc', { p_empresa_id: empresaId, p_catalogo_id: catalogoId });
  if (error) throw new Error(error.message || 'Não foi possível definir o catálogo atual.');
  return mapearCatalogo(data as unknown as Record<string, unknown>);
}

export async function salvarTabelaPreco(empresaId: string, tabela: Partial<TabelaPreco>) {
  const { data, error } = await supabase.rpc('custos_salvar_tabela_preco_rpc', {
    p_empresa_id: empresaId,
    p_tabela_id: tabela.id || null,
    p_codigo: String(tabela.codigo || '').trim().toUpperCase(),
    p_nome: String(tabela.nome || '').trim(),
    p_descricao: String(tabela.descricao || '').trim() || null,
    p_ativo: tabela.ativo !== false,
  });
  if (error) throw new Error(error.message || 'Não foi possível salvar a tabela de preços.');
  return data as TabelaPreco;
}

export async function salvarPrecoTabela(empresaId: string, tabelaId: string, produtoId: string, preco: number) {
  const { error } = await supabase.rpc('custos_salvar_preco_tabela_rpc', {
    p_empresa_id: empresaId, p_tabela_id: tabelaId, p_produto_id: produtoId, p_preco: preco,
  });
  if (error) throw new Error(error.message || 'Não foi possível atualizar o preço.');
}

export async function aplicarReajusteTabelas(
  empresaId: string,
  reajusteId: string,
  tabelaIds: string[],
  tipo: TipoReajusteTabela,
  valor: number,
) {
  const ids = [...new Set(tabelaIds.filter(Boolean))];
  if (!ids.length) throw new Error('Selecione ao menos uma tabela de preços.');
  if (!Number.isFinite(valor) || valor <= 0) throw new Error('Informe um reajuste maior que zero.');
  const { data, error } = await supabase.rpc('custos_aplicar_reajuste_tabelas_rpc', {
    p_empresa_id: empresaId,
    p_reajuste_id: reajusteId,
    p_tabela_ids: ids,
    p_tipo: tipo,
    p_valor: valor,
  });
  if (error) throw new Error(error.message || 'Não foi possível aplicar o reajuste.');
  return data as ResultadoReajusteTabelas;
}

export type AcaoLoteCatalogo = 'publicar_catalogo' | 'retirar_catalogo' | 'ativar' | 'inativar' | 'mover_catalogo';

export async function aplicarAcaoLoteCatalogo(empresaId: string, produtoIds: string[], acao: AcaoLoteCatalogo) {
  const ids = [...new Set(produtoIds.filter(Boolean))];
  if (!ids.length) throw new Error('Selecione ao menos um produto ou serviço.');
  const { data, error } = await supabase.rpc('custos_aplicar_acao_produtos_lote_rpc', {
    p_empresa_id: empresaId,
    p_produto_ids: ids,
    p_acao: acao,
  });
  if (error) throw new Error(error.message || 'Não foi possível aplicar a ação aos itens selecionados.');
  return Number(data) || 0;
}

export async function moverProdutosParaCatalogo(empresaId: string, produtoIds: string[], catalogoDestinoId: string) {
  const ids = [...new Set(produtoIds.filter(Boolean))];
  if (!ids.length) throw new Error('Selecione ao menos um produto ou serviço.');
  if (!catalogoDestinoId) throw new Error('Selecione o catálogo de destino.');
  const { data, error } = await supabase.rpc('custos_mover_produtos_catalogo_rpc', {
    p_empresa_id: empresaId,
    p_produto_ids: ids,
    p_catalogo_destino_id: catalogoDestinoId,
  });
  if (error) throw new Error(error.message || 'Não foi possível mover os itens para o catálogo selecionado.');
  return Number(data) || 0;
}

export async function importarCadastroProdutosPrecos(
  empresaId: string,
  catalogoId: string,
  arquivoNome: string,
  exportadoEm: string | null,
  produtos: Array<Record<string, unknown>>,
  precos: Array<Record<string, unknown>>,
  aplicar: boolean,
) {
  const { data, error } = await supabase.rpc('custos_importar_produtos_precos_seletivo_rpc', {
    p_empresa_id: empresaId,
    p_catalogo_id: catalogoId,
    p_arquivo_nome: arquivoNome,
    p_exportado_em: exportadoEm,
    p_produtos: produtos,
    p_precos: precos,
    p_aplicar: aplicar,
  });
  if (error) throw new Error(error.message || 'Não foi possível validar a planilha.');
  return data as ResumoImportacaoCadastro;
}

export async function salvarDocumentoCustos(empresaId: string, documento: DocumentoCustos, revisaoEsperada: number) {
  const { data, error } = await supabase.from('custos_documentos')
    .update({ documento })
    .eq('empresa_id', empresaId)
    .eq('revisao', revisaoEsperada)
    .select('revisao')
    .maybeSingle();
  if (error) throw new Error('Não foi possível salvar os dados de custos.');
  if (!data) throw new Error('Os dados foram atualizados por outra pessoa. Recarregue a página antes de salvar novamente.');
  return Number(data.revisao);
}

export async function carregarFornecedoresCustos(empresaId: string): Promise<FornecedorCustos[]> {
  const { data: sessao } = await supabase.auth.getSession();
  const token = sessao.session?.access_token;
  if (!token) throw new Error('Confirme novamente sua sessão para carregar os fornecedores.');
  const resposta = await fetch(`/api/modulos/custos/fornecedores?empresaId=${encodeURIComponent(empresaId)}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok || corpo.ok !== true || !Array.isArray(corpo.fornecedores)) throw new Error(corpo.mensagem || 'Não foi possível carregar os fornecedores.');
  return corpo.fornecedores.map((fornecedor: Record<string, unknown>) => ({ id: texto(fornecedor.id), nome: texto(fornecedor.nome), codigo: texto(fornecedor.codigo) }));
}

export async function cadastrarFornecedorCustos(
  empresaId: string, fornecedor: import('@/app/components/ModalCadastroFornecedor').DadosCadastroFornecedor,
): Promise<FornecedorCustos> {
  const { data: sessao } = await supabase.auth.getSession();
  const token = sessao.session?.access_token;
  if (!token) throw new Error('Confirme novamente sua sessão para cadastrar o fornecedor.');
  const resposta = await fetch('/api/modulos/custos/fornecedores?empresaId=' + encodeURIComponent(empresaId), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fornecedor }),
    cache: 'no-store',
  });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok || corpo.ok !== true || !corpo.fornecedor?.id) {
    throw new Error(corpo.mensagem || 'Não foi possível cadastrar o fornecedor.');
  }
  return corpo.fornecedor;
}

export async function salvarProdutoCustos(produto: ProdutoCustos) {
  const payload = {
    catalogo_id: produto.catalogo_id, sku: produto.sku.trim().toUpperCase(), tipo_item: produto.tipo_item,
    nome: produto.nome.trim(), marca: produto.marca.trim() || null, categoria: produto.categoria.trim() || null,
    subcategorias_ids: produto.subcategorias_ids ?? [],
    descricao: produto.descricao.trim() || null, preco_custo: produto.preco_custo, preco_venda: produto.preco_venda,
    unidade: produto.unidade.trim() || 'un', imagem_url: produto.imagem_url.trim() || null,
    codigo_barras: produto.codigo_barras.trim() || null, ativo: produto.ativo,
    disponivel_catalogo: produto.disponivel_catalogo, habilitado_fiscal: produto.habilitado_fiscal, fornecedor_id: produto.fornecedor_id || null, ncm: produto.ncm.trim() || null, cest: produto.cest.trim() || null,
    origem_mercadoria: produto.origem_mercadoria.trim() || null, unidade_tributavel: produto.unidade_tributavel.trim() || null,
    usar_fiscal_empresa: usaFiscalEmpresa(produto), cfop_interestadual: produto.cfop_interestadual?.trim() || null,
    cfop_padrao: produto.cfop_padrao.trim() || null, cst: produto.cst.trim() || null, csosn: produto.csosn.trim() || null,
    cst_pis: produto.cst_pis.trim() || null, cst_cofins: produto.cst_cofins.trim() || null,
    cst_ibs_cbs: produto.cst_ibs_cbs.trim() || null, classificacao_ibs_cbs: produto.classificacao_ibs_cbs.trim() || null,
    codigo_tributacao_nacional: produto.codigo_tributacao_nacional.trim() || null,
    codigo_tributacao_municipal: produto.codigo_tributacao_municipal.trim() || null, nbs: produto.nbs.trim() || null,
    item_lc116: produto.item_lc116.trim() || null, municipio_prestacao: produto.municipio_prestacao.trim() || null,
    aliquota_iss: produto.aliquota_iss, atualizado_em: new Date().toISOString(),
  };
  const consulta = produto.id
    ? supabase.from('vendas_mobile_catalogo_produtos').update(payload).eq('id', produto.id)
    : supabase.from('vendas_mobile_catalogo_produtos').insert(payload);
  const { data, error, status } = await consulta.select(CAMPOS_PRODUTO).single();
  if (error) {
    if (status === 0) throw new Error('A conexão com o servidor falhou. Confira sua conexão e tente salvar novamente.');
    if (status === 401) throw new Error('Confirme sua sessão novamente para salvar este cadastro.');
    if (status === 403 || error.code === '42501') throw new Error('Seu acesso não permite salvar neste catálogo. Confira suas permissões com o administrador.');
    if (/usar_fiscal_empresa|cfop_interestadual/i.test(error.message)) throw new Error('A atualização fiscal do banco ainda precisa ser aplicada neste ambiente. O cadastro não foi salvo.');
    if (error.message.toLowerCase().includes('sku')) throw new Error('Este código já está sendo usado neste catálogo.');
    if (error.code === '23514' && /subcategorias/i.test(error.message)) throw new Error(error.message);
    if (status >= 500) throw new Error('O servidor não confirmou a gravação. Confira se o produto aparece na lista antes de tentar novamente.');
    throw new Error('Confira os dados da ficha e tente salvar novamente. Se o erro persistir, entre em contato com o suporte.');
  }
  return mapearProduto(data as unknown as Record<string, unknown>);
}

export async function excluirProdutoCustos(empresaId: string, produtoId: string) {
  if (!empresaId || !produtoId) throw new Error('Selecione um produto ou serviço válido para excluir.');
  const { data, error } = await supabase.rpc('custos_excluir_produto_rpc', {
    p_empresa_id: empresaId,
    p_produto_id: produtoId,
  });
  if (error) throw new Error(error.message || 'Não foi possível excluir o produto ou serviço.');
  return data as { produto_id: string; excluido: boolean; excluido_em: string };
}

export async function enviarImagemProduto(empresaId: string, arquivo: File) {
  if (!arquivo.type.startsWith('image/') || arquivo.size > 5 * 1024 * 1024) throw new Error('Use uma imagem JPG, PNG ou WebP de até 5 MB.');
  const extensao = arquivo.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '') || 'jpg';
  const caminho = `catalogos/${empresaId}/${crypto.randomUUID()}.${extensao}`;
  const { error } = await supabase.storage.from('vendas-produtos').upload(caminho, arquivo, { upsert: false, contentType: arquivo.type });
  if (error) throw new Error('Não foi possível enviar a imagem.');
  return supabase.storage.from('vendas-produtos').getPublicUrl(caminho).data.publicUrl;
}

export type RevisaoPrecosImportados = {
 revisao:string;alterados:number;preservados:number;produtos:number;aplicado:boolean;
 mudancas:Array<{produto_id:string;sku:string;tabela_id:string;tabela:string;padrao:boolean;anterior:number;novo:number}>;
};
export async function importarSomentePrecos(empresaId:string,arquivo:string,precos:import('./importacao-precos').PrecoImportado[],revisao:string|null=null){
 const {data,error}=await supabase.rpc('custos_importar_somente_precos_rpc',{p_empresa_id:empresaId,p_arquivo_nome:arquivo,p_precos:precos,p_revisao:revisao});
 if(error)throw Error(error.code==='PGRST202'?'A importação de preços precisa da atualização de banco desta versão.':error.message||'Não foi possível conferir os preços.');
 return data as RevisaoPrecosImportados;
}
