'use client';

import Image from 'next/image';
import { resolverFiscalProduto, usaFiscalEmpresa } from '@/app/lib/fiscal-produto.mjs';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import DetalhesRolaveis from '@/app/components/DetalhesRolaveis';
import CampoBusca from '@/app/components/CampoBusca';
import AvisoFormulario from '@/app/components/AvisoFormulario';
import ModalCadastroFornecedor from '@/app/components/ModalCadastroFornecedor';
import { nomesCategoriasCatalogo, opcoesSubcategoriasCatalogo, type SubcategoriaCatalogo } from '@/app/lib/categorias-catalogo';
import CampoCategoriaCatalogo from './CampoCategoriaCatalogo';
import ModalConfirmacao from '@/app/components/ModalConfirmacao';
import CarregamentoDadosModulo from '@/app/components/CarregamentoDadosModulo';
import { Modal } from '@/app/projetos/components/Modal';
import { Icon } from '@/app/projetos/components/Icon';
import { formatarMoeda, formatarMoedaDigitada, moedaDigitadaParaNumero, normalizarTexto } from '@/app/lib/formatters';
import { supabase } from '@/app/lib/supabase';
import type { CustosAccess } from './CustosClient';
import TabelasPrecosView from './TabelasPrecosView';
import { alterarPublicacaoAvantaVendasCatalogo, alterarStatusCatalogoEmpresa, aplicarAcaoLoteCatalogo, cadastrarFornecedorCustos, carregarCategoriasCatalogo, carregarSubcategoriasCatalogo, carregarCustos, carregarFornecedoresCustos, criarCatalogoComProdutos, enviarImagemProduto, excluirProdutoCustos, moverProdutosParaCatalogo, salvarCatalogoEmpresa, salvarDocumentoCustos, salvarPrecoTabela, salvarProdutoCustos, type AcaoLoteCatalogo } from './repository';
import { validarPlanilhaCatalogo, type ProdutoImportadoCatalogo } from './importacao-catalogo';
import {
  calcularComposicao, composicaoVazia, documentoVazio, novoProduto, precoEfetivoTabela, proximoCodigo, sugerirCodigosEmpresa,
  type CampoCenario, type CenarioPreco, type ComposicaoCusto, type DocumentoCustos,
  type CatalogoEmpresa, type FornecedorCustos, type ItemComposicao, type PrecoTabelaItem, type ProdutoCustos, type RecursoCusto, type TabelaPreco, type TipoItem,
} from './types';
import styles from './custos.module.css';
import ChaveAtivacao from '@/app/components/ChaveAtivacao';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { produtosParaCadastro, produtosParaTabelas } from './catalogos-visibilidade';
import { excluirCatalogoEmpresa } from './repository';

type Aba = 'visao' | 'catalogos' | 'produtos' | 'precos' | 'recursos' | 'simulacoes' | 'historico';

const navegacao: Array<{ id: Aba; rotulo: string; icone: string }> = [
  { id: 'visao', rotulo: 'Visão geral', icone: '▦' },
  { id: 'catalogos', rotulo: 'Catálogos', icone: '▤' },
  { id: 'produtos', rotulo: 'Produtos e serviços', icone: '≡' },
  { id: 'precos', rotulo: 'Tabelas de preços', icone: 'R$' },
  { id: 'recursos', rotulo: 'Insumos e recursos', icone: '◇' },
  { id: 'simulacoes', rotulo: 'Simulações', icone: '%' },
  { id: 'historico', rotulo: 'Histórico de custos', icone: '↺' },
];

const erroTexto = (erro: unknown) => erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.';
const divisoresPraticos = Array.from({ length: 48 }, (_, indice) => indice + 1);
const acoesLoteCatalogo: Array<{ valor: AcaoLoteCatalogo; rotulo: string; descricao: string; confirmacao?: string }> = [
  { valor: 'mover_catalogo', rotulo: 'Mover para catálogo', descricao: 'Transfere os itens para o catálogo escolhido, preservando preços, imagens, estoque, composição e histórico.', confirmacao: 'Os itens serão vinculados ao catálogo escolhido. O mesmo cadastro, seus preços, imagens, estoque, composição e histórico serão preservados.' },
  { valor: 'publicar_catalogo', rotulo: 'Disponibilizar no catálogo', descricao: 'Permite que os itens apareçam no catálogo ao qual já pertencem.' },
  { valor: 'retirar_catalogo', rotulo: 'Retirar do catálogo', descricao: 'Oculta os itens no catálogo ao qual pertencem, sem apagar o cadastro ou seus dados.', confirmacao: 'Os itens deixarão de aparecer no catálogo ao qual pertencem, mas seus preços, imagens, estoque e cadastro serão preservados.' },
  { valor: 'ativar', rotulo: 'Ativar cadastro', descricao: 'Reativa os cadastros para uso em Custos e, quando publicados, no catálogo.' },
  { valor: 'inativar', rotulo: 'Inativar cadastro', descricao: 'Torna os cadastros indisponíveis para uso, preservando dados e histórico.', confirmacao: 'Os cadastros selecionados ficarão indisponíveis no Catálogo e em Custos. Preços, imagens, estoque, composições e histórico serão preservados.' },
];

export default function CustosWorkspace({ companyId, access, initialNewType, initialProductId, embeddedProduct = false, onAberturaConcluida, onProductSaved, onProductCancel, onProductDirtyChange, onProductBusyChange }: { companyId: string; access: CustosAccess; initialNewType?: 'produto'; initialProductId?: string; embeddedProduct?: boolean; onAberturaConcluida?: (pronta: boolean) => void; onProductSaved?: (produto: ProdutoCustos) => void; onProductCancel?:()=>void; onProductDirtyChange?:(dirty:boolean)=>void; onProductBusyChange?:(busy:boolean)=>void }) {
  const [aba, setAba] = useState<Aba>(initialNewType || initialProductId ? 'produtos' : 'visao');
  const [catalogoId, setCatalogoId] = useState('');
  const [catalogoFiltroId, setCatalogoFiltroId] = useState('');
  const [catalogos, setCatalogos] = useState<CatalogoEmpresa[]>([]);
  const [perfilFiscal, setPerfilFiscal] = useState<object>({});
  const [produtos, setProdutos] = useState<ProdutoCustos[]>([]);
  const [tabelasPreco, setTabelasPreco] = useState<TabelaPreco[]>([]);
  const [precosTabela, setPrecosTabela] = useState<PrecoTabelaItem[]>([]);
  const [fornecedores, setFornecedores] = useState<FornecedorCustos[]>([]);
  const [documento, setDocumento] = useState<DocumentoCustos>(documentoVazio);
  const [produtoAtivoId, setProdutoAtivoId] = useState(initialProductId || '');
  const [carregando, setCarregando] = useState(true);
  const [visaoPronta, setVisaoPronta] = useState(false);
  const esperaAba = carregando && (aba !== 'visao' || !visaoPronta);
  useEffect(() => { if (!esperaAba) onAberturaConcluida?.(true); }, [esperaAba, onAberturaConcluida]);
  const [erro, setErro] = useState('');
  const [edicaoPendente, setEdicaoPendente] = useState(false);
  useEffect(()=>onProductDirtyChange?.(edicaoPendente),[edicaoPendente,onProductDirtyChange]);
  const [abaPendente, setAbaPendente] = useState<Aba | null>(null);
  const [solicitacaoInicioProdutos, setSolicitacaoInicioProdutos] = useState(0);
  const carregamentoRef = useRef(0);
  const empresaProntaRef = useRef('');
  const revisaoRef = useRef(0);
  const catalogoIdsAssinatura = catalogos.map((catalogo) => catalogo.id).sort().join(',');

  const recarregar = useCallback(async (silencioso = false) => {
    const chamada = ++carregamentoRef.current;
    if (!silencioso) setCarregando(true);
    setErro('');
    try {
      const dados = await carregarCustos(companyId, access.podeEditar, visao => {
        if (chamada !== carregamentoRef.current) return;
        setCatalogoId(visao.catalogoId);
        setCatalogos(visao.catalogos);
        setProdutos(visao.produtos);
        setDocumento(visao.documento);
        revisaoRef.current = visao.revisao;
        const disponiveis = visao.produtos.filter(produto => !produto.excluido_em);
        if (initialProductId && !disponiveis.some(produto => produto.id === initialProductId)) {
          setErro('O produto solicitado não está disponível neste perfil.');
        }
        setProdutoAtivoId(atual => disponiveis.some(produto => produto.id === atual) ? atual : disponiveis[0]?.id || '');
        setVisaoPronta(true);
      });
      if (chamada !== carregamentoRef.current) return;
      setPerfilFiscal(dados.perfilFiscal);
      setTabelasPreco(dados.tabelasPreco);
      setPrecosTabela(dados.precosTabela);
    } catch (falha) { setErro(erroTexto(falha)); }
    finally { if (chamada === carregamentoRef.current) { empresaProntaRef.current = companyId; setCarregando(false); } }
  }, [access.podeEditar, companyId, initialProductId]);

  useEffect(() => { const timer = window.setTimeout(() => void recarregar(empresaProntaRef.current === companyId), 0); return () => window.clearTimeout(timer); }, [companyId, recarregar]);
  useEffect(() => {
    let ativo = true;
    setFornecedores([]);
    void carregarFornecedoresCustos(companyId).then((lista) => {
      if (ativo) setFornecedores(atuais => [...new Map([...lista, ...atuais].map(fornecedor => [fornecedor.id, fornecedor])).values()]);
    }).catch(() => { /* O cadastro pode continuar mesmo se a lista estiver indisponível. */ });
    return () => { ativo = false; };
  }, [companyId]);
  useEffect(() => {
    const catalogoIds = catalogoIdsAssinatura.split(',').filter(Boolean);
    if (!catalogoIds.length) return;
    let canal = supabase.channel(`custos-produtos-${companyId}`);
    catalogoIds.forEach((id) => {
      canal = canal.on('postgres_changes', { event: '*', schema: 'public', table: 'vendas_mobile_catalogo_produtos', filter: `catalogo_id=eq.${id}` }, () => void recarregar(true));
    });
    canal.subscribe();
    return () => { void supabase.removeChannel(canal); };
  }, [catalogoIdsAssinatura, companyId, recarregar]);
  useEffect(() => {
    const canal = supabase.channel(`custos-catalogos-${companyId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vendas_mobile_catalogos', filter: `empresa_id=eq.${companyId}` }, () => void recarregar(true))
      .subscribe();
    return () => { void supabase.removeChannel(canal); };
  }, [companyId, recarregar]);
  useEffect(() => {
    const canal = supabase.channel(`custos-precos-${companyId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custos_tabelas_preco', filter: `empresa_id=eq.${companyId}` }, () => void recarregar(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custos_tabela_preco_itens' }, () => void recarregar(true))
      .subscribe();
    return () => { void supabase.removeChannel(canal); };
  }, [companyId, recarregar]);
  const salvarDocumento = async (proximo: DocumentoCustos, mostrarErro = true) => {
    setDocumento(proximo);
    try {
      revisaoRef.current = await salvarDocumentoCustos(companyId, proximo, revisaoRef.current);
    }
    catch (falha) { if (mostrarErro) setErro(erroTexto(falha)); void recarregar(true); throw falha; }
  };
  const salvarProduto = (produto: ProdutoCustos) => salvarProdutoCustos(produto);
  const enviarImagem = (arquivo: File) => enviarImagemProduto(companyId, arquivo);
  const selecionarProduto = (id: string) => setProdutoAtivoId(id);
  const produtosDisponiveis = produtos.filter((produto) => !produto.excluido_em);
  const produtoAtivo = produtosDisponiveis.find((produto) => produto.id === produtoAtivoId) || produtosDisponiveis[0];
  const abrirAba = (proximaAba: Aba) => {
    if (proximaAba === aba) {
      if (proximaAba === 'produtos') setSolicitacaoInicioProdutos((atual) => atual + 1);
      return;
    }
    if (aba === 'produtos' && edicaoPendente) { setAbaPendente(proximaAba); return; }
    setAba(proximaAba);
  };
  const descartarAoNavegar = () => {
    if (!abaPendente) return;
    setEdicaoPendente(false);
    setAba(abaPendente);
    setAbaPendente(null);
  };

  if (embeddedProduct && !initialNewType && !carregando && !produtosDisponiveis.some(produto=>produto.id===initialProductId)) return <div role="alert" className={styles.error}>Produto não localizado neste perfil ou indisponível para edição.</div>;
  return <div className={`${styles.workspace} ${embeddedProduct ? styles.embeddedWorkspace : ''}`}>
    <div className={styles.workspaceContent} hidden={esperaAba}>
    {!embeddedProduct && <aside className={styles.sidebar} aria-label="Áreas de Custos e Precificação">
      <nav>{navegacao.map((item) => <button key={item.id} type="button" className={aba === item.id ? styles.navActive : ''} onClick={() => abrirAba(item.id)}><span aria-hidden="true">{item.icone}</span>{item.rotulo}</button>)}</nav>
      <div className={styles.sharedNote}><strong>Catálogos da empresa</strong><p>Cada catálogo pode abastecer Vendas e Serviços, AvantaVendas, ambos ou nenhum destino. Desativar um destino não apaga pedidos já registrados.</p></div>
    </aside>}
    <section className={styles.content}>
      <div className={styles.feedbackBar} aria-live="polite">
        {erro && <div className={styles.error}><span>{erro}</span><button type="button" onClick={() => void recarregar()}>Tentar novamente</button></div>}
      </div>
      {aba === 'visao' && <VisaoGeral produtos={produtosDisponiveis} documento={documento} produtoAtivo={produtoAtivo} onSelecionar={selecionarProduto} onAbrir={() => abrirAba('produtos')} onAtualizar={() => void recarregar()} />}
      {aba === 'catalogos' && <CatalogosView onGerenciar={(id) => { setCatalogoFiltroId(id); abrirAba('produtos'); }} companyId={companyId} catalogos={catalogos} fornecedores={fornecedores} podeEditar={access.podeEditar} onRecarregar={() => recarregar(true)} onErro={setErro} />}
      {aba === 'produtos' && <ProdutosView key={companyId} catalogoFiltroId={catalogoFiltroId} onCatalogoFiltro={setCatalogoFiltroId} onProductCancel={onProductCancel} onProductBusyChange={onProductBusyChange} embeddedProduct={embeddedProduct} onProductSaved={onProductSaved} initialProductId={initialProductId} perfilFiscal={perfilFiscal} companyId={companyId} catalogoId={catalogoId} catalogos={catalogos} produtos={produtosDisponiveis} fornecedores={fornecedores} tabelas={tabelasPreco} precos={precosTabela} setProdutos={setProdutos} documento={documento} produtoAtivoId={produtoAtivoId} initialNewType={initialNewType} onFornecedorCadastrado={(fornecedor) => setFornecedores(atuais =>
        [fornecedor, ...atuais.filter(item => item.id !== fornecedor.id)].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))}
        solicitacaoInicio={solicitacaoInicioProdutos} onSelecionar={selecionarProduto} onDocumento={(proximo) => salvarDocumento(proximo, false)} onSalvarProduto={salvarProduto} onEnviarImagem={enviarImagem} podeEditar={access.podeEditar} onRecarregar={() => recarregar(true)} onEdicaoPendente={setEdicaoPendente} onErro={setErro} />}
      {aba === 'precos' && <TabelasPrecosView companyId={companyId} catalogoId={catalogoId} produtos={produtosParaTabelas(produtosDisponiveis, catalogos)} tabelas={tabelasPreco} precos={precosTabela} podeEditar={access.podeEditar} onRecarregar={() => recarregar(true)} onErro={setErro} />}
      {aba === 'recursos' && <RecursosView catalogoId={catalogoId} documento={documento} produtos={produtosDisponiveis} fornecedores={fornecedores} setProdutos={setProdutos} onDocumento={salvarDocumento} onSalvarProduto={salvarProduto} podeEditar={access.podeEditar} onErro={setErro} />}
      {aba === 'simulacoes' && <SimulacoesView documento={documento} onDocumento={salvarDocumento} podeEditar={access.podeEditar} onErro={setErro} />}
      {aba === 'historico' && <HistoricoView produtos={produtos} documento={documento} produtoAtivoId={produtoAtivoId} onSelecionar={selecionarProduto} />}
    </section>
    </div>
    <CarregamentoDadosModulo ativo={esperaAba} variante="local" esqueletos titulo="Custos e Precificação" mensagem="Carregando custos e produtos…" corPrimaria="var(--brand)" temaEscuro={access.empresa.temaEscuro} />
    <ModalConfirmacao aberto={Boolean(abaPendente)} titulo="Descartar alterações?" mensagem="Há alterações não salvas neste produto ou serviço. Se continuar, elas serão perdidas." textoCancelar="Continuar editando" textoConfirmar="Descartar e sair" corPrimaria="var(--custos-brand)" variante="alerta" aoCancelar={() => setAbaPendente(null)} aoConfirmar={descartarAoNavegar} />
  </div>;
}

function PageHeader({ title, actions }: { title: string; actions?: React.ReactNode }) {
  return <header className={styles.pageHeader}><div><h1>{title}</h1></div>{actions && <div className={styles.headerActions}>{actions}</div>}</header>;
}

function Metric({ label, value, detail, accent = false }: { label: string; value: string; detail: string; accent?: boolean }) {
  return <article className={`${styles.metric} ${accent ? styles.metricAccent : ''}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function ProductStrip({ produtos, ativoId, documento, onSelecionar }: { produtos: ProdutoCustos[]; ativoId: string; documento: DocumentoCustos; onSelecionar: (id: string) => void }) {
  const [busca, setBusca] = useState('');
  const filtrados = produtos.filter((produto) => normalizarTexto(`${produto.sku} ${produto.nome} ${produto.categoria}`).includes(normalizarTexto(busca)));
  return <section className={styles.panel}>
    <div className={styles.panelTitle}><div><h2>Produtos cadastrados</h2><p>Selecione um card para visualizar e trabalhar o cadastro.</p></div><label className={styles.search}><span>Procurar</span><CampoBusca value={busca} onChange={setBusca} placeholder="Código ou nome" /></label></div>
    <div className={styles.productStrip} tabIndex={filtrados.length > 1 ? 0 : undefined}>
      {filtrados.map((produto) => {
        const calculo = calcularComposicao(documento.composicoes[produto.id] || composicaoVazia(), documento.recursos);
        return <button type="button" key={produto.id} className={`${styles.productCard} ${produto.id === ativoId ? styles.productCardActive : ''}`} onClick={() => onSelecionar(produto.id)}>
          <span className={`${styles.status} ${!produto.ativo ? styles.statusInactive : produto.disponivel_catalogo ? styles.statusPublished : styles.statusDraft}`}>{!produto.ativo ? 'Inativo' : produto.disponivel_catalogo ? 'No catálogo' : 'Em estudo'}</span>
          <strong>{produto.sku || 'Sem código'} · {produto.nome}</strong>
          <small>{produto.tipo_item === 'produto' ? 'Produto' : 'Serviço'} · {documento.composicoes[produto.id]?.itens.length || 0} componentes</small>
          <span>Custo atual <b>{formatarMoeda(calculo.total || produto.preco_custo)}</b></span>
          <span>Venda interna <b>{formatarMoeda(produto.preco_venda)}</b></span>
        </button>;
      })}
      {!filtrados.length && <div className={styles.emptyStrip}>Nenhum cadastro encontrado.</div>}
    </div>
  </section>;
}

function VisaoGeral({ produtos, documento, produtoAtivo, onSelecionar, onAbrir, onAtualizar }: { produtos: ProdutoCustos[]; documento: DocumentoCustos; produtoAtivo?: ProdutoCustos; onSelecionar: (id: string) => void; onAbrir: () => void; onAtualizar: () => void }) {
  const pendencias = produtos.filter((produto) => !produto.sku || (produto.tipo_item === 'produto' && (!produto.ncm || !produto.unidade_tributavel)) || !documento.composicoes[produto.id]?.itens.length).length;
  const publicados = produtos.filter((produto) => produto.ativo && produto.disponivel_catalogo).length;
  const emEstudo = produtos.filter((produto) => produto.ativo && !produto.disponivel_catalogo).length;
  const calculo = produtoAtivo ? calcularComposicao(documento.composicoes[produtoAtivo.id] || composicaoVazia(), documento.recursos) : null;
  return <>
    <PageHeader title="Visão geral" actions={<button className={styles.secondaryButton} type="button" onClick={onAtualizar}>Atualizar dados</button>} />
    <section className={`${styles.metrics} ${styles.overviewMetrics}`}>
      <Metric accent label="Produtos e serviços" value={String(produtos.length)} detail={`${produtos.filter((p) => p.tipo_item === 'produto').length} produtos · ${produtos.filter((p) => p.tipo_item === 'servico').length} serviços`} />
      <Metric label="No catálogo" value={String(publicados)} detail="Ativos e disponíveis para divulgação" />
      <Metric label="Em estudo" value={String(emEstudo)} detail="Ainda não publicados no catálogo" />
      <Metric label="Pendências" value={String(pendencias)} detail="Código, NCM, unidade tributável ou composição incompleta" />
    </section>
    <ProductStrip produtos={produtos} ativoId={produtoAtivo?.id || ''} documento={documento} onSelecionar={onSelecionar} />
    {produtoAtivo && calculo ? <>
      <section className={`${styles.metrics} ${styles.overviewMetrics}`}>
        <Metric label="Custos diretos" value={formatarMoeda(calculo.direto)} detail={`${calculo.linhas.length} componentes`} />
        <Metric label="Custos indiretos" value={formatarMoeda(calculo.indireto)} detail={`${(documento.composicoes[produtoAtivo.id]?.indiretos || 0).toFixed(2)}% sobre os diretos`} />
        <Metric accent label="Custo unitário" value={formatarMoeda(calculo.total)} detail="Composição vigente" />
        <Metric label="Venda interna calculada" value={calculo.valido ? formatarMoeda(calculo.preco) : 'Revisar percentuais'} detail={`Venda interna atual: ${formatarMoeda(produtoAtivo.preco_venda)}`} />
      </section>
      <section className={styles.twoColumns}><article className={styles.panel}><div className={styles.panelTitle}><div><h2>Composição de: {produtoAtivo.nome}</h2><p>Participação dos principais componentes no custo.</p></div><button type="button" className={styles.linkButton} onClick={onAbrir}>Abrir cadastro</button></div>
        <div className={styles.costBars}>{calculo.linhas.sort((a, b) => b.custo - a.custo).slice(0, 8).map((linha) => <div key={linha.item.id}><span>{linha.recurso?.nome || 'Recurso não localizado'}<b>{formatarMoeda(linha.custo)}</b></span><i><em style={{ width: `${calculo.total ? Math.max(3, linha.custo / calculo.total * 100) : 3}%` }} /></i></div>)}{!calculo.linhas.length && <p className={styles.empty}>Ainda não há componentes neste cadastro.</p>}</div>
      </article><article className={`${styles.panel} ${styles.quickRead}`}><span>Leitura rápida</span><h2>{produtoAtivo.disponivel_catalogo ? 'Disponível no catálogo' : 'Produto em estudo'}</h2><p>Alterações de identificação feitas no Catálogo aparecem aqui porque o registro é único.</p><ul><li>{produtoAtivo.sku ? '✓' : '!'} Código interno</li><li>{calculo.linhas.length ? '✓' : '!'} Composição de custo</li><li>{produtoAtivo.tipo_item === 'produto' ? (produtoAtivo.ncm && produtoAtivo.unidade_tributavel ? '✓ NCM e unidade tributável informados' : '! NCM ou unidade tributável pendente') : '✓ Tributação definida na emissão'}</li></ul></article></section>
  </> : <section className={styles.panel}><p className={styles.empty}>Cadastre o primeiro produto ou serviço na área Produtos e serviços.</p></section>}
  </>;
}

const descricaoOrigemCatalogo = (origem: CatalogoEmpresa['origem']) => origem === 'custos_local'
  ? { titulo: 'Custos e Precificação', texto: 'Itens selecionados no módulo de Custos. A fonte externa permanece separada.' }
  : origem === 'externa'
    ? { titulo: 'Fonte externa', texto: 'Catálogo preservado da fonte externa, com seus itens e imagens próprios.' }
    : { titulo: 'Catálogo independente', texto: 'Catálogo criado pela empresa, pronto para receber a sua seleção de itens.' };

const descricaoDestinosCatalogo = (catalogo?: CatalogoEmpresa) => {
  if (!catalogo) return 'Catálogo não localizado';
  if (catalogo.ativo && catalogo.publicado_avantavendas) return 'Vendas e Serviços e AvantaVendas';
  if (catalogo.ativo) return 'Vendas e Serviços';
  if (catalogo.publicado_avantavendas) return 'AvantaVendas';
  return 'Sem destino ativo';
};

function CatalogosView({ onGerenciar, companyId, catalogos, fornecedores, podeEditar, onRecarregar, onErro }: {
  onGerenciar: (catalogoId: string) => void;
  companyId: string; catalogos: CatalogoEmpresa[]; fornecedores: FornecedorCustos[]; podeEditar: boolean; onRecarregar: () => Promise<void>;
  onErro: (texto: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [catalogoExcluir, setCatalogoExcluir] = useState<CatalogoEmpresa | null>(null);
  const [erroExcluirCatalogo, setErroExcluirCatalogo] = useState('');
  const excluirCatalogo = async () => {
    if (!catalogoExcluir || salvando) return;
    setSalvando(true); setErroExcluirCatalogo('');
    try {
      await excluirCatalogoEmpresa(companyId, catalogoExcluir.id);
      setCatalogoExcluir(null);
      await onRecarregar();
    } catch (falha) { setErroExcluirCatalogo(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  const [rascunho, setRascunho] = useState<Partial<CatalogoEmpresa>>({});
  const [salvando, setSalvando] = useState(false);
  const [importacao, setImportacao] = useState<{ arquivo: string; produtos: ProdutoImportadoCatalogo[]; avisos: string[]; codigosGerar: number } | null>(null);
  const [errosImportacao, setErrosImportacao] = useState<string[]>([]);
  const [lendoArquivo, setLendoArquivo] = useState(false);
  const inputImportacaoRef = useRef<HTMLInputElement>(null);
  const abrirNovo = () => { setImportacao(null); setErrosImportacao([]); setRascunho({ nome: '', codigo: '', origem: 'manual' }); setAberto(true); };
  const abrirEdicao = (catalogo: CatalogoEmpresa) => { setImportacao(null); setErrosImportacao([]); setRascunho(catalogo); setAberto(true); };
  const lerPlanilha = async (arquivo: File) => {
    setLendoArquivo(true); setImportacao(null); setErrosImportacao([]);
    try {
      if (!/\.xlsx$/i.test(arquivo.name) || arquivo.size > 5 * 1024 * 1024) throw new Error('Selecione um arquivo .xlsx de até 5 MB.');
      const XLSX = await import('xlsx');
      const livro = XLSX.read(await arquivo.arrayBuffer(), { type: 'array', raw: true });
      const aba = livro.Sheets['Produtos'];
      if (!aba) throw new Error('A planilha precisa conter a aba Produtos do modelo AvantaLab.');
      const linhas = XLSX.utils.sheet_to_json<unknown[]>(aba, { header: 1, defval: '', raw: true });
      const validacao = validarPlanilhaCatalogo(linhas, fornecedores);
      setErrosImportacao(validacao.erros);
      if (!validacao.erros.length) setImportacao({ arquivo: arquivo.name, produtos: validacao.produtos, avisos: validacao.avisos, codigosGerar: validacao.codigosGerar });
    } catch (falha) { setErrosImportacao([erroTexto(falha)]); }
    finally { setLendoArquivo(false); if (inputImportacaoRef.current) inputImportacaoRef.current.value = ''; }
  };
  const salvar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setSalvando(true);
    try {
      if (importacao && !rascunho.id) await criarCatalogoComProdutos(companyId, rascunho, importacao.produtos);
      else await salvarCatalogoEmpresa(companyId, rascunho);
      await onRecarregar(); setAberto(false);
    } catch (falha) { if (rascunho.id) onErro(erroTexto(falha)); else setErrosImportacao([erroTexto(falha)]); }
    finally { setSalvando(false); }
  };
  const desativarCatalogo = async (catalogo: CatalogoEmpresa) => {
    setSalvando(true);
    try {
      const atualizado = await alterarStatusCatalogoEmpresa(companyId, catalogo.id, false);
      if (atualizado.publicado_avantavendas !== catalogo.publicado_avantavendas) throw new Error('A publicação no AvantaVendas foi preservada, mas a tela recebeu um estado incompatível. Atualize e tente novamente.');
      await onRecarregar();
    } catch (falha) { onErro(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  const ativarCatalogo = async (catalogo: CatalogoEmpresa) => {
    setSalvando(true);
    try {
      const atualizado = await alterarStatusCatalogoEmpresa(companyId, catalogo.id, true);
      if (atualizado.publicado_avantavendas !== catalogo.publicado_avantavendas) throw new Error('A publicação no AvantaVendas foi preservada, mas a tela recebeu um estado incompatível. Atualize e tente novamente.');
      await onRecarregar();
    }
    catch (falha) { onErro(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  const alterarPublicacao = async (catalogo: CatalogoEmpresa, publicado: boolean) => {
    setSalvando(true);
    try {
      const atualizado = await alterarPublicacaoAvantaVendasCatalogo(companyId, catalogo.id, publicado);
      if (atualizado.ativo !== catalogo.ativo) throw new Error('A ativação em Vendas e Serviços foi preservada, mas a tela recebeu um estado incompatível. Atualize e tente novamente.');
      await onRecarregar();
    }
    catch (falha) { onErro(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  return <>
    <PageHeader title="Catálogos" actions={podeEditar ? <button type="button" className={styles.primaryButton} onClick={abrirNovo}>Novo catálogo</button> : undefined} />
    <ModalConfirmacao aberto={Boolean(catalogoExcluir)} titulo={`Excluir catálogo ${catalogoExcluir?.nome || ''}?`} mensagem={erroExcluirCatalogo || 'Excluir este catálogo? O histórico será mantido, mas não serão disponibilizados para novas vendas'} textoConfirmar="Excluir catálogo" carregando={salvando} corPrimaria="var(--custos-brand)" variante="destrutiva" aoCancelar={() => { if (!salvando) setCatalogoExcluir(null); }} aoConfirmar={() => void excluirCatalogo()} />
    <section className={styles.catalogCards} aria-label="Catálogos desta empresa">
      {catalogos.map((catalogo) => {
        const origem = descricaoOrigemCatalogo(catalogo.origem);
        const ativoEmAlgumDestino = catalogo.ativo || catalogo.publicado_avantavendas;
        return <article key={catalogo.id} className={styles.catalogCard}>
          <div className={styles.catalogCardHeading}><div><span className={styles.catalogOrigin}>{origem.titulo}</span><h2>{catalogo.nome}</h2><small>{catalogo.codigo}</small></div>{!ativoEmAlgumDestino && <span className={styles.catalogInactiveBadge}>Sem destino ativo</span>}</div>
          <p>{origem.texto}</p>
          <div className={styles.catalogDestinationHeading}>EXIBIR EM</div>
          <div className={styles.catalogDestinations} aria-label={`Destinos do catálogo ${catalogo.nome}`}>
            <div className={catalogo.ativo ? styles.catalogDestinationActive : undefined}><span><strong>Vendas e Serviços</strong><small className={styles.destinationBadge}>{catalogo.ativo ? '✓ Ativo' : 'Desativado'}</small></span><ChaveAtivacao data-destino="vendas_servicos" aria-label={`Vendas e Serviços — ${catalogo.nome}`} checked={catalogo.ativo} disabled={!podeEditar || salvando} onChange={(ativo) => void (ativo ? ativarCatalogo(catalogo) : desativarCatalogo(catalogo))} /></div>
            <div className={catalogo.publicado_avantavendas ? styles.catalogDestinationActive : undefined}><span><strong>AvantaVendas</strong><small className={styles.destinationBadge}>{catalogo.publicado_avantavendas ? '✓ Ativo' : 'Desativado'}</small></span><ChaveAtivacao data-destino="avantavendas" aria-label={`AvantaVendas — ${catalogo.nome}`} checked={catalogo.publicado_avantavendas} disabled={!podeEditar || salvando} onChange={(ativo) => void alterarPublicacao(catalogo, ativo)} /></div>
          </div>
          <div className={styles.catalogMeta}><span>Atualizado {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(catalogo.atualizado_em))}</span></div>
          <div className={styles.catalogActionRow} role="group" aria-label={`Ações do catálogo ${catalogo.nome}`}>
            <BotaoAcaoCompacto disabled={salvando} onClick={() => onGerenciar(catalogo.id)}>Gerenciar produtos</BotaoAcaoCompacto>
            <BotaoAcaoCompacto disabled={!podeEditar || salvando} onClick={() => abrirEdicao(catalogo)}>Editar</BotaoAcaoCompacto>
            <BotaoAcaoCompacto variante="destrutivo" disabled={!podeEditar || salvando || catalogo.origem !== 'manual' || ['CUSTOS_LOCAL', 'PRINCIPAL'].includes(catalogo.codigo)} title={catalogo.origem !== 'manual' || ['CUSTOS_LOCAL', 'PRINCIPAL'].includes(catalogo.codigo) ? 'Catálogo do sistema: exclusão indisponível.' : 'Excluir catálogo'} aria-label={`Excluir catálogo ${catalogo.nome}`} onClick={() => { setErroExcluirCatalogo(''); setCatalogoExcluir(catalogo); }}>Excluir</BotaoAcaoCompacto>
          </div>
        </article>;
      })}
      {!catalogos.length && <div className={styles.empty}>Nenhum catálogo foi encontrado para esta empresa.</div>}
    </section>
    <p className={styles.catalogFooterNote}>Desativar apenas oculta os produtos nesse destino. Os históricos são preservados.</p>
    <Modal open={aberto} title={rascunho.id ? 'Editar catálogo' : 'Novo catálogo'} description={rascunho.id ? 'Altere o nome e, para catálogos independentes, o código de identificação.' : 'Crie um catálogo vazio ou importe produtos de uma planilha validada.'} onClose={() => !salvando && setAberto(false)} compact>
      <form className={styles.catalogForm} onSubmit={(evento) => void salvar(evento)}>
        <label><span>Nome do catálogo</span><input autoFocus required maxLength={90} value={rascunho.nome || ''} onChange={(evento) => setRascunho((atual) => ({ ...atual, nome: evento.target.value }))} /></label>
        <label><span>Código interno</span><input autoCapitalize="characters" maxLength={40} disabled={rascunho.origem !== 'manual'} placeholder={rascunho.id ? undefined : 'Gerado automaticamente se vazio'} value={rascunho.codigo || ''} onChange={(evento) => setRascunho((atual) => ({ ...atual, codigo: evento.target.value.toUpperCase() }))} /></label>
        {rascunho.origem && rascunho.origem !== 'manual' && <p className={styles.muted}>O código desta origem é protegido para não romper a integração.</p>}
        {!rascunho.id && <div className={styles.catalogImport}>
          <div className={styles.catalogImportActions}>
            <a className={styles.secondaryButton} href="/modelos/modelo-importacao-catalogo-produtos-avantalab.xlsx" download tabIndex={0}><Icon name="download" size={18} />Baixar modelo Excel</a>
            <input ref={inputImportacaoRef} type="file" accept=".xlsx" hidden aria-label="Selecionar planilha de produtos" onChange={(evento) => { const arquivo = evento.target.files?.[0]; if (arquivo) void lerPlanilha(arquivo); }} />
            <button type="button" className={`${styles.secondaryButton} ${styles.catalogImportTrigger}`} disabled={lendoArquivo || salvando} onClick={() => inputImportacaoRef.current?.click()}><Icon name="upload" size={18} />{lendoArquivo ? 'Lendo planilha…' : 'Importar produtos'}</button>
          </div>
          {importacao && <div className={styles.catalogImportPreview} role="status"><strong>{importacao.produtos.length} produtos válidos · {importacao.codigosGerar} códigos serão gerados · {importacao.produtos.filter((produto) => produto.ativo && produto.disponivel_catalogo).length} disponíveis no Vendas</strong><span>{importacao.arquivo} · {importacao.produtos.slice(0, 3).map((produto) => `${produto.sku || 'Código automático'} · ${produto.nome}`).join('  |  ')}{importacao.produtos.length > 3 ? '…' : ''}</span>{importacao.avisos.length > 0 && <small>{importacao.avisos.slice(0, 3).join(' ')}</small>}<button type="button" onClick={() => setImportacao(null)}>Remover planilha</button></div>}
          {errosImportacao.length > 0 && <div className={styles.catalogImportErrors} role="alert"><strong>Corrija a planilha antes de criar o catálogo.</strong><ul>{errosImportacao.slice(0, 8).map((erro, indice) => <li key={`${indice}-${erro}`}>{erro}</li>)}</ul>{errosImportacao.length > 8 && <small>Mais {errosImportacao.length - 8} erro(s). Corrija as primeiras linhas e valide novamente.</small>}<button type="button" onClick={() => setErrosImportacao([])}>Descartar planilha</button></div>}
        </div>}
        <div className={styles.formActions}><button type="button" className={styles.secondaryButton} disabled={salvando} onClick={() => setAberto(false)}>Cancelar</button><button type="submit" className={styles.primaryButton} disabled={salvando || lendoArquivo || errosImportacao.length > 0}>{salvando ? 'Salvando…' : importacao ? `Criar com ${importacao.produtos.length} produtos` : 'Salvar catálogo'}</button></div>
      </form>
    </Modal>
  </>;
}

function ProdutosView({ onFornecedorCadastrado, catalogoFiltroId, onCatalogoFiltro, perfilFiscal, companyId, catalogoId, catalogos, produtos, fornecedores, tabelas, precos, setProdutos, documento, produtoAtivoId, initialNewType, initialProductId, solicitacaoInicio, onSelecionar, onDocumento, onSalvarProduto, onEnviarImagem, podeEditar, onRecarregar, onEdicaoPendente, onErro, embeddedProduct = false, onProductSaved, onProductCancel, onProductBusyChange }: {
  embeddedProduct?: boolean; onProductSaved?: (produto: ProdutoCustos) => void; onProductCancel?:()=>void; onProductBusyChange?:(busy:boolean)=>void;
  onFornecedorCadastrado: (fornecedor: FornecedorCustos) => void;
  catalogoFiltroId: string; onCatalogoFiltro: (id: string) => void;
  perfilFiscal: object; companyId: string; catalogoId: string; catalogos: CatalogoEmpresa[]; produtos: ProdutoCustos[]; fornecedores: FornecedorCustos[]; tabelas: TabelaPreco[]; precos: PrecoTabelaItem[]; setProdutos: React.Dispatch<React.SetStateAction<ProdutoCustos[]>>;
  documento: DocumentoCustos; produtoAtivoId: string; initialNewType?: 'produto'; initialProductId?: string; solicitacaoInicio: number; onSelecionar: (id: string) => void;
  onDocumento: (proximo: DocumentoCustos) => Promise<void>; podeEditar: boolean;
  onSalvarProduto: (produto: ProdutoCustos) => Promise<ProdutoCustos>; onEnviarImagem: (arquivo: File) => Promise<string>;
  onRecarregar: () => Promise<void>; onEdicaoPendente: (pendente: boolean) => void; onErro: (texto: string) => void;
}) {
  const cabecalhoListaId = useId();
  const fornecedorId = useId();
  const [fornecedorAberto, setFornecedorAberto] = useState(false);
  const [fornecedorSalvando, setFornecedorSalvando] = useState(false);
  const produtoSelecionado = produtos.find((produto) => produto.id === produtoAtivoId);
  const [modo, setModo] = useState<'lista' | 'cadastro'>(initialNewType || (initialProductId && produtoSelecionado?.id === initialProductId) ? 'cadastro' : 'lista');
  const [tipoLista, setTipoLista] = useState<TipoItem>('produto');
  const [buscaLista, setBuscaLista] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [categoriasCadastradas, setCategoriasCadastradas] = useState<string[]>([]);
  const [subcategorias, setSubcategorias] = useState<SubcategoriaCatalogo[]>([]);
  const [subcategoriaFiltro, setSubcategoriaFiltro] = useState('');
  const geracaoCategorias = useRef(0);
  const atualizarCategorias = useCallback(async () => {
    const geracao = ++geracaoCategorias.current;
    const [categorias, filhas] = await Promise.allSettled([
      carregarCategoriasCatalogo(companyId),
      carregarSubcategoriasCatalogo(companyId),
    ]);
    if (geracao !== geracaoCategorias.current) return;
    if (categorias.status === 'fulfilled') setCategoriasCadastradas(categorias.value);
    if (filhas.status === 'fulfilled') setSubcategorias(filhas.value);
  }, [companyId]);
  useEffect(() => {
    void atualizarCategorias();
    return () => { geracaoCategorias.current += 1; };
  }, [atualizarCategorias]);
  const [produtosSelecionados, setProdutosSelecionados] = useState<string[]>([]);
  const [acaoLote, setAcaoLote] = useState<AcaoLoteCatalogo>('publicar_catalogo');
  const [catalogoDestinoLoteId, setCatalogoDestinoLoteId] = useState(catalogoId);
  const [processandoLote, setProcessandoLote] = useState(false);
  const [confirmarAcaoLote, setConfirmarAcaoLote] = useState(false);
  const [menuAcao, setMenuAcao] = useState<{ produtoId: string; top: number; left: number } | null>(null);
  const [precosDoProduto, setPrecosDoProduto] = useState<ProdutoCustos | null>(null);
  const [valoresTabela, setValoresTabela] = useState<Record<string, number>>({});
  const [rascunho, setRascunho] = useState<ProdutoCustos>(() => initialNewType ? novoProduto(initialNewType, catalogoId) : produtoSelecionado || novoProduto('produto', catalogoId));
  const fiscalHerdado = usaFiscalEmpresa(rascunho);
  const fiscalEfetivo = resolverFiscalProduto(rascunho, perfilFiscal);
  const [composicao, setComposicao] = useState<ComposicaoCusto>(() => !initialNewType && produtoSelecionado ? documento.composicoes[produtoSelecionado.id] || composicaoVazia() : composicaoVazia());
  const [referenciaEdicao, setReferenciaEdicao] = useState(() => JSON.stringify({ rascunho, composicao }));
  const [salvando, setSalvando] = useState(false);
  useEffect(() => onProductBusyChange?.(salvando || fornecedorSalvando), [salvando, fornecedorSalvando, onProductBusyChange]);
  const [confirmarInativacao, setConfirmarInativacao] = useState(false);
  const [produtoParaExcluir, setProdutoParaExcluir] = useState<ProdutoCustos | null>(null);
  const [erroExclusao, setErroExclusao] = useState('');
  const [confirmarDescarte, setConfirmarDescarte] = useState(false);
  const [confirmarRetornoInicio, setConfirmarRetornoInicio] = useState(false);
  const [produtoPendenteId, setProdutoPendenteId] = useState('');
  const [sugestoesCodigoAbertas, setSugestoesCodigoAbertas] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const initialNewAppliedRef = useRef(false);
  const solicitacaoInicioAnteriorRef = useRef(solicitacaoInicio);
  const menuAcoesRef = useRef<HTMLDivElement>(null);
  const sugestoesCodigoRef = useRef<HTMLDivElement>(null);
  const fichaRef = useRef<HTMLFieldSetElement>(null);
  const avisoSalvarId = useId();
  const [avisoSalvar, setAvisoSalvar] = useState<{
    titulo: string;
    mensagem: string;
    tom: 'atencao' | 'sucesso';
    campo?: string;
  } | null>(null);
  useEffect(() => {
    if (salvando || avisoSalvar?.tom !== 'atencao') return;
    const campo = !confirmarRetornoInicio && avisoSalvar.campo
      ? fichaRef.current?.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${avisoSalvar.campo}"]`)
      : null;
    if (campo) {
      campo.focus();
      if (campo instanceof HTMLInputElement) campo.select();
    } else {
      document.getElementById(avisoSalvarId)?.closest<HTMLElement>('[role="alert"]')?.focus();
    }
  }, [avisoSalvar, avisoSalvarId, confirmarRetornoInicio, salvando]);

  const catalogosVendasAssinatura = catalogoFiltroId;

  const calculo = calcularComposicao(composicao, documento.recursos);
  const codigos = produtos.filter((produto) => produto.id !== rascunho.id && produto.catalogo_id === rascunho.catalogo_id).map((produto) => produto.sku).filter(Boolean);
  const sugestoesCodigo = sugerirCodigosEmpresa(produtos, rascunho);
  const alterar = <K extends keyof ProdutoCustos>(campo: K, valor: ProdutoCustos[K]) => {
    setRascunho((atual) => ({ ...atual, [campo]: valor }));
    setAvisoSalvar((atual) => atual?.campo === campo ? null : atual);
  };
  const alterarItemComposicao = (id: string, patch: Partial<ItemComposicao>) => setComposicao((atual) => ({ ...atual, itens: atual.itens.map((linha) => linha.id === id ? { ...linha, ...patch } : linha) }));
  const registrarReferenciaEdicao = (produto: ProdutoCustos, proximaComposicao: ComposicaoCusto) => setReferenciaEdicao(JSON.stringify({ rascunho: produto, composicao: proximaComposicao }));
  const possuiEdicaoPendente = modo === 'cadastro' && JSON.stringify({ rascunho, composicao }) !== referenciaEdicao;
  const irParaInicioProdutos = useCallback(() => {
    setConfirmarRetornoInicio(false);
    setConfirmarDescarte(false);
    setProdutoPendenteId('');
    setMenuAcao(null);
    setPrecosDoProduto(null);
    setBuscaLista('');
    setTipoLista('produto');
    setModo('lista');
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }, []);

  useEffect(() => {
    const quadro = window.requestAnimationFrame(() => {
      setCatalogoDestinoLoteId((atual) => catalogos.some((catalogo) => catalogo.id === atual) ? atual : catalogoId);
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [catalogoId, catalogos]);
  useEffect(() => {
    const quadro = window.requestAnimationFrame(() => {
      setProdutosSelecionados([]);
      setMenuAcao(null);
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [catalogosVendasAssinatura]);
  const iniciar = (tipo: TipoItem) => { setAvisoSalvar(null); const novo = novoProduto(tipo, catalogoFiltroId || catalogoId); const novaComposicao = composicaoVazia(); setRascunho(novo); setComposicao(novaComposicao); registrarReferenciaEdicao(novo, novaComposicao); onSelecionar(''); setModo('cadastro'); };
  useEffect(() => {
    if (!initialNewType || !catalogoId || initialNewAppliedRef.current) return;
    initialNewAppliedRef.current = true;
    iniciar(initialNewType);
  }, [catalogoId, initialNewType]);
  const initialProductAppliedRef = useRef('');
  useEffect(() => {
    if (!initialProductId || initialProductAppliedRef.current === initialProductId || produtoSelecionado?.id !== initialProductId) return;
    initialProductAppliedRef.current = initialProductId;
    const proximaComposicao = documento.composicoes[produtoSelecionado.id] || composicaoVazia();
    setRascunho(produtoSelecionado);
    setComposicao(proximaComposicao);
    registrarReferenciaEdicao(produtoSelecionado, proximaComposicao);
    setModo('cadastro');
  }, [initialProductId, produtoSelecionado?.id]);
  const abrirIdentificacaoFiscal = Boolean(initialProductId && initialProductId === rascunho.id);
  useEffect(() => {
    if (modo !== 'cadastro') return;
    const quadro = window.requestAnimationFrame(() => {
      if (abrirIdentificacaoFiscal) document.getElementById('cadastro-fiscal-produto')?.scrollIntoView({ block: 'start', behavior: 'auto' });
      else window.scrollTo({ top: 0, behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [modo, abrirIdentificacaoFiscal]);
  useEffect(() => {
    if (solicitacaoInicioAnteriorRef.current === solicitacaoInicio) return;
    solicitacaoInicioAnteriorRef.current = solicitacaoInicio;
    const quadro = window.requestAnimationFrame(() => {
      if (possuiEdicaoPendente) { setConfirmarRetornoInicio(true); return; }
      irParaInicioProdutos();
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [irParaInicioProdutos, possuiEdicaoPendente, solicitacaoInicio]);
  useEffect(() => { onEdicaoPendente(possuiEdicaoPendente); }, [onEdicaoPendente, possuiEdicaoPendente]);
  useEffect(() => () => onEdicaoPendente(false), [onEdicaoPendente]);
  useEffect(() => {
    if (!menuAcao) return;
    const fechar = () => setMenuAcao(null);
    const fecharAoClicarFora = (evento: PointerEvent) => {
      if (!menuAcoesRef.current?.contains(evento.target as Node)) fechar();
    };
    const fecharAoPressionarTecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') fechar(); };
    document.addEventListener('pointerdown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharAoPressionarTecla);
    window.addEventListener('resize', fechar);
    window.addEventListener('scroll', fechar, true);
    return () => {
      document.removeEventListener('pointerdown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharAoPressionarTecla);
      window.removeEventListener('scroll', fechar, true);
      window.removeEventListener('resize', fechar);
    };
  }, [menuAcao]);
  useEffect(() => {
    if (!sugestoesCodigoAbertas) return;
    const fecharAoClicarFora = (evento: PointerEvent) => {
      if (!sugestoesCodigoRef.current?.contains(evento.target as Node)) setSugestoesCodigoAbertas(false);
    };
    const fecharAoPressionarTecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') setSugestoesCodigoAbertas(false); };
    document.addEventListener('pointerdown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharAoPressionarTecla);
    return () => {
      document.removeEventListener('pointerdown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharAoPressionarTecla);
    };
  }, [sugestoesCodigoAbertas]);
  const validar = () => {
    if (!rascunho.sku.trim()) return { campo: 'sku', mensagem: 'Informe o código interno.' };
    if (!rascunho.nome.trim()) return { campo: 'nome', mensagem: 'Informe o nome do produto ou serviço.' };
    if (!catalogos.some((catalogo) => catalogo.id === rascunho.catalogo_id)) return { campo: 'catalogo', mensagem: 'Selecione um catálogo desta empresa para este cadastro.' };
    if (codigos.some((codigo) => codigo.toUpperCase() === rascunho.sku.trim().toUpperCase())) return { campo: 'sku', mensagem: 'Este código já está sendo usado. Informe outro código interno.' };
    if (rascunho.tipo_item !== 'produto') return null;
    if (rascunho.ncm.trim() && !/^\d{8}$/.test(rascunho.ncm.trim())) return { campo: 'ncm', mensagem: 'O NCM informado deve ter 8 dígitos.' };
    if (rascunho.habilitado_fiscal) {
      if (!rascunho.ncm.trim()) return { campo: 'ncm', mensagem: 'Informe o NCM para habilitar o uso fiscal.' };
      if (!(rascunho.unidade_tributavel || rascunho.unidade).trim()) return { campo: 'unidade_tributavel', mensagem: 'Informe a unidade tributável para habilitar o uso fiscal.' };
    }
    if (!fiscalHerdado) {
      if (rascunho.cfop_padrao && !/^5\d{3}$/.test(rascunho.cfop_padrao)) return { campo: 'cfop_padrao', mensagem: 'O CFOP dentro da UF deve ter 4 dígitos e começar com 5.' };
      if (rascunho.cfop_interestadual && !/^6\d{3}$/.test(rascunho.cfop_interestadual)) return { campo: 'cfop_interestadual', mensagem: 'O CFOP fora da UF deve ter 4 dígitos e começar com 6.' };
    }
    return null;
  };
  const atributosCampo = (campo: string) => ({
    name: campo,
    'aria-invalid': avisoSalvar?.campo === campo || undefined,
    'aria-describedby': avisoSalvar?.campo === campo ? avisoSalvarId : undefined,
  });
  const salvar = async () => {
    if (salvando || !podeEditar) return false;
    onErro('');
    const falha = validar();
    if (falha) {
      setAvisoSalvar({ titulo: 'Revise o cadastro', tom: 'atencao', ...falha });
      return false;
    }
    const atualizada = { ...composicao, atualizadoEm: new Date().toISOString() };
    const calculoAtual = calcularComposicao(atualizada, documento.recursos);
    if (!calculoAtual.valido) {
      setAvisoSalvar({ titulo: 'Revise a formação do preço', tom: 'atencao', mensagem: 'A soma de impostos, taxas e margem deve ficar abaixo de 100%.' });
      return false;
    }
    setSalvando(true);
    setAvisoSalvar(null);
    let produtoGravado = false;
    try {
      const custoPersistido = atualizada.itens.length ? calculoAtual.total : rascunho.preco_custo;
      const precoSugerido = atualizada.itens.length ? calculoAtual.preco : rascunho.preco_venda;
      const salvo = await onSalvarProduto({ ...rascunho, preco_custo: custoPersistido });
      setProdutos((atuais) => atuais.some((produto) => produto.id === salvo.id) ? atuais.map((produto) => produto.id === salvo.id ? salvo : produto) : [salvo, ...atuais]);
      produtoGravado = true;
      setRascunho(salvo);
      onSelecionar(salvo.id);
      const ultima = documento.historico.find((versao) => versao.produtoId === salvo.id);
      const mudou = !ultima || Math.abs(ultima.custoTotal - custoPersistido) >= 0.005 || Math.abs(ultima.precoSugerido - precoSugerido) >= 0.005;
      const proximo: DocumentoCustos = {
        ...documento,
        composicoes: { ...documento.composicoes, [salvo.id]: atualizada },
        historico: mudou ? [{ id: crypto.randomUUID(), produtoId: salvo.id, custoDireto: atualizada.itens.length ? calculoAtual.direto : custoPersistido, custoTotal: custoPersistido, precoSugerido, criadoEm: new Date().toISOString() }, ...documento.historico] : documento.historico,
      };
      await onDocumento(proximo);
      setComposicao(atualizada);
      registrarReferenciaEdicao(salvo, atualizada);
      setAvisoSalvar({ titulo: salvo.tipo_item === 'produto' ? 'Produto salvo' : 'Serviço salvo', mensagem: `${salvo.sku} · ${salvo.nome}`, tom: 'sucesso' });
      onProductSaved?.(salvo);
      return true;
    } catch (falhaSalvamento) {
      setAvisoSalvar({
        titulo: produtoGravado ? 'Cadastro salvo. Custos pendentes.' : 'Não foi possível salvar o cadastro',
        mensagem: erroTexto(falhaSalvamento),
        tom: 'atencao',
      });
      return false;
    } finally { setSalvando(false); }
  };
  const inativar = async () => {
    setSalvando(true); setConfirmarInativacao(false);
    try { const salvo = await onSalvarProduto({ ...rascunho, ativo: false }); setProdutos((atuais) => atuais.map((produto) => produto.id === salvo.id ? salvo : produto)); setRascunho(salvo); registrarReferenciaEdicao(salvo, composicao); }
    catch (falha) { onErro(erroTexto(falha)); } finally { setSalvando(false); }
  };
  const solicitarExclusao = (produto: ProdutoCustos) => {
    setMenuAcao(null);
    setErroExclusao('');
    setProdutoParaExcluir(produto);
  };
  const excluirCadastro = async () => {
    if (!produtoParaExcluir) return;
    setSalvando(true);
    setErroExclusao('');
    onErro('');
    try {
      await excluirProdutoCustos(companyId, produtoParaExcluir.id);
      const restantes = produtos.filter((produto) => produto.id !== produtoParaExcluir.id);
      setProdutos(restantes);
      onSelecionar(restantes[0]?.id || '');
      setProdutoParaExcluir(null);
      await onRecarregar();
      irParaInicioProdutos();
    } catch (falha) {
      setErroExclusao(erroTexto(falha));
    } finally {
      setSalvando(false);
    }
  };
  const carregarImagem = async (arquivo?: File) => {
    if (!arquivo) return; setSalvando(true);
    try { alterar('imagem_url', await onEnviarImagem(arquivo)); }
    catch (falha) { onErro(erroTexto(falha)); } finally { setSalvando(false); }
  };

  const produtosCatalogo = produtosParaCadastro(produtos, catalogos, catalogoFiltroId);
  const haCatalogoVendasAtivo = catalogos.length > 0;
  const categorias = nomesCategoriasCatalogo([...categoriasCadastradas, ...produtos.map((produto) => produto.categoria)]);
  const opcoesSubcategorias = opcoesSubcategoriasCatalogo(subcategorias, categorias, categoriaFiltro);
  const listaFiltrada = produtosCatalogo.filter((produto) => produto.tipo_item === tipoLista
    && (!subcategoriaFiltro || produto.subcategorias_ids?.includes(subcategoriaFiltro))
    && (!categoriaFiltro || normalizarTexto(produto.categoria) === categoriaFiltro)
    && normalizarTexto(`${produto.sku} ${produto.nome} ${produto.marca} ${produto.categoria}`).includes(normalizarTexto(buscaLista)));
  const idsListaFiltrada = listaFiltrada.map((produto) => produto.id);
  const todosListadosSelecionados = idsListaFiltrada.length > 0 && idsListaFiltrada.every((id) => produtosSelecionados.includes(id));
  const itensSelecionados = produtosCatalogo.filter((produto) => produtosSelecionados.includes(produto.id));
  const quantidadeSelecionada = itensSelecionados.length;
  const catalogoDestinoLote = catalogos.find((catalogo) => catalogo.id === catalogoDestinoLoteId);
  const acaoLoteIndisponivel = (acao: AcaoLoteCatalogo) => {
    if (!itensSelecionados.length) return true;
    if (acao === 'mover_catalogo') return !catalogoDestinoLote || itensSelecionados.every((produto) => produto.catalogo_id === catalogoDestinoLoteId);
    if (acao === 'publicar_catalogo') return itensSelecionados.every((produto) => produto.disponivel_catalogo);
    if (acao === 'retirar_catalogo') return itensSelecionados.every((produto) => !produto.disponivel_catalogo);
    if (acao === 'ativar') return itensSelecionados.every((produto) => produto.ativo);
    return itensSelecionados.every((produto) => !produto.ativo);
  };
  const detalheAcaoBase = acoesLoteCatalogo.find((acao) => acao.valor === acaoLote)!;
  const detalheAcaoLote = acaoLote === 'mover_catalogo' && catalogoDestinoLote
    ? { ...detalheAcaoBase, descricao: `Transfere os itens para “${catalogoDestinoLote.nome}”, preservando preços, imagens, estoque, composição e histórico.`, confirmacao: `Os itens serão vinculados a “${catalogoDestinoLote.nome}”. O mesmo cadastro, seus preços, imagens, estoque, composição e histórico serão preservados.` }
    : detalheAcaoBase;
  const acaoSelecionadaIndisponivel = acaoLoteIndisponivel(acaoLote);
  const alternarSelecaoProduto = (produtoId: string) => setProdutosSelecionados((atuais) => atuais.includes(produtoId) ? atuais.filter((id) => id !== produtoId) : [...atuais, produtoId]);
  const alternarTodosListados = () => setProdutosSelecionados((atuais) => {
    const selecionadosAtuais = new Set(atuais);
    if (todosListadosSelecionados) idsListaFiltrada.forEach((id) => selecionadosAtuais.delete(id));
    else idsListaFiltrada.forEach((id) => selecionadosAtuais.add(id));
    return [...selecionadosAtuais];
  });
  const executarAcaoLote = async () => {
    if (!quantidadeSelecionada || acaoSelecionadaIndisponivel) return;
    setProcessandoLote(true);
    onErro('');
    try {
      if (acaoLote === 'mover_catalogo') await moverProdutosParaCatalogo(companyId, produtosSelecionados, catalogoDestinoLoteId);
      else await aplicarAcaoLoteCatalogo(companyId, produtosSelecionados, acaoLote);
      await onRecarregar();
      setProdutosSelecionados([]);
      setConfirmarAcaoLote(false);
    } catch (falha) { onErro(erroTexto(falha)); }
    finally { setProcessandoLote(false); }
  };
  const solicitarAcaoLote = () => {
    if (!quantidadeSelecionada || acaoSelecionadaIndisponivel) return;
    if (detalheAcaoLote.confirmacao) { setConfirmarAcaoLote(true); return; }
    void executarAcaoLote();
  };
  const alternarMenuAcoes = (produtoId: string, acionador: HTMLButtonElement) => {
    if (menuAcao?.produtoId === produtoId) { setMenuAcao(null); return; }
    const limites = acionador.getBoundingClientRect();
    const larguraMenu = 212;
    const alturaMenu = 154;
    const abreAbaixo = window.innerHeight - limites.bottom >= alturaMenu + 12;
    setMenuAcao({
      produtoId,
      top: abreAbaixo ? limites.bottom + 6 : Math.max(8, limites.top - alturaMenu - 6),
      left: Math.max(8, Math.min(limites.right - larguraMenu, window.innerWidth - larguraMenu - 8)),
    });
  };
  const abrirCadastro = (produto: ProdutoCustos) => {
    setAvisoSalvar(null);
    if (modo === 'cadastro') window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    const proximaComposicao = documento.composicoes[produto.id] || composicaoVazia();
    setRascunho(produto); setComposicao(proximaComposicao); registrarReferenciaEdicao(produto, proximaComposicao);
    setMenuAcao(null); onSelecionar(produto.id); setModo('cadastro');
  };
  const abrirPrecos = (produto: ProdutoCustos) => {
    setPrecosDoProduto(produto);
    setValoresTabela(Object.fromEntries(tabelas.filter((tabela) => tabela.ativo).map((tabela) => [tabela.id, precoEfetivoTabela(tabela, produto, precos)])));
    setMenuAcao(null);
  };
  const salvarListasPrecos = async () => {
    if (!precosDoProduto) return;
    setSalvando(true); onErro('');
    try {
      await Promise.all(tabelas.filter((tabela) => tabela.ativo).map((tabela) => salvarPrecoTabela(companyId, tabela.id, precosDoProduto.id, valoresTabela[tabela.id] ?? 0)));
      await onRecarregar(); setPrecosDoProduto(null);
    } catch (falha) { onErro(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  const salvarERetornarInicio = async () => {
    if (await salvar()) { if(!embeddedProduct)irParaInicioProdutos(); }
  };
  const descartarERetornarInicio = () => {
    onEdicaoPendente(false);
    irParaInicioProdutos();
  };
  const voltarParaLista = () => {
    if (possuiEdicaoPendente) { setConfirmarDescarte(true); return; }
    if(embeddedProduct){onProductCancel?.();return;}
    setModo('lista');
  };
  const selecionarProdutoNoEditor = (id: string) => {
    if (salvando || id === rascunho.id) return;
    if (possuiEdicaoPendente) { setProdutoPendenteId(id); setConfirmarDescarte(true); return; }
    const produto = produtos.find((item) => item.id === id);
    if (produto) abrirCadastro(produto);
  };
  const descartarEdicao = () => {
    setConfirmarDescarte(false);
    onEdicaoPendente(false);
    if (produtoPendenteId) {
      const proximoProduto = produtos.find((produto) => produto.id === produtoPendenteId);
      if (proximoProduto) abrirCadastro(proximoProduto);
      setProdutoPendenteId('');
      return;
    }
    if(embeddedProduct){onProductCancel?.();return;}
    setModo('lista');
  };

  if (modo === 'lista') return <>
    <div className={styles.productsPage}>
    <div id={cabecalhoListaId}>
    <PageHeader title="Produtos e serviços" actions={<><button className={styles.secondaryButton} type="button" disabled={!podeEditar} onClick={() => iniciar('servico')}>Novo serviço</button><button className={styles.primaryButton} type="button" disabled={!podeEditar} onClick={() => iniciar('produto')}>Novo produto</button></>} />
    </div>
    <section className={styles.panel}>
      <div className={styles.catalogListTools}>
        <div className={styles.listTabs} role="tablist" aria-label="Tipo de cadastro"><button type="button" role="tab" aria-selected={tipoLista === 'produto'} className={tipoLista === 'produto' ? styles.listTabActive : ''} onClick={() => setTipoLista('produto')}>Produtos <b>{produtosCatalogo.filter((produto) => produto.tipo_item === 'produto').length}</b></button><button type="button" role="tab" aria-selected={tipoLista === 'servico'} className={tipoLista === 'servico' ? styles.listTabActive : ''} onClick={() => setTipoLista('servico')}>Serviços <b>{produtosCatalogo.filter((produto) => produto.tipo_item === 'servico').length}</b></button></div>
        <label className={styles.listCatalogSelector}><span>Catálogo</span><select aria-label="Filtrar por catálogo" value={catalogoFiltroId} onChange={(evento) => { onCatalogoFiltro(evento.target.value); setProdutosSelecionados([]); }}><option value="">Todos os catálogos</option>{catalogos.map((catalogo) => <option key={catalogo.id} value={catalogo.id}>{catalogo.nome}</option>)}</select></label>
        <label className={styles.listCatalogSelector}><span>Categoria</span>
          <select value={categoriaFiltro} onChange={(evento) => { setCategoriaFiltro(evento.target.value); setSubcategoriaFiltro(''); setProdutosSelecionados([]); }}>
            <option value="">Todas as categorias</option>
            {categorias.map((nome) => <option key={nome} value={normalizarTexto(nome)}>{nome}</option>)}
          </select>
        </label>
        {opcoesSubcategorias.length > 0 && <label className={styles.listCatalogSelector}><span>Subcategoria</span>
          <select value={subcategoriaFiltro} onChange={(evento) => { setSubcategoriaFiltro(evento.target.value); setProdutosSelecionados([]); }}>
            <option value="">Todas as subcategorias</option>
            {opcoesSubcategorias.map(opcao => <option key={opcao.value} value={opcao.value}>{opcao.label}</option>)}
          </select>
        </label>}
        <label className={styles.search}><span>Localizar</span><CampoBusca value={buscaLista} onChange={setBuscaLista} placeholder="Código, nome, marca…" /></label>
      </div>
      {quantidadeSelecionada > 0 && <div className={`${styles.batchActions} ${acaoLote === 'mover_catalogo' ? styles.batchActionsMove : ''}`} aria-live="polite">
        <strong className={styles.batchSelectionCount}><b>{quantidadeSelecionada}</b><span>{quantidadeSelecionada === 1 ? 'item selecionado' : 'itens selecionados'}</span></strong>
        <label className={styles.batchActionField}>Ação<select value={acaoLote} disabled={!podeEditar || processandoLote} onChange={(evento) => setAcaoLote(evento.target.value as AcaoLoteCatalogo)}>{acoesLoteCatalogo.map((acao) => <option key={acao.valor} value={acao.valor} disabled={acaoLoteIndisponivel(acao.valor)}>{acao.rotulo}</option>)}</select></label>
        {acaoLote === 'mover_catalogo' && <label className={styles.batchActionField}>Destino<select value={catalogoDestinoLoteId} disabled={!podeEditar || processandoLote} onChange={(evento) => setCatalogoDestinoLoteId(evento.target.value)}>{catalogos.map((catalogo) => <option key={catalogo.id} value={catalogo.id}>{catalogo.nome} — {descricaoDestinosCatalogo(catalogo)}</option>)}</select></label>}
        <button type="button" className={`${styles.secondaryButton} ${styles.batchActionButton}`} disabled={!podeEditar || processandoLote} onClick={() => setProdutosSelecionados([])}>Limpar seleção</button>
        <button type="button" className={`${styles.primaryButton} ${styles.batchActionButton}`} disabled={!podeEditar || processandoLote || acaoSelecionadaIndisponivel} onClick={solicitarAcaoLote}>{processandoLote ? (acaoLote === 'mover_catalogo' ? 'Movendo…' : 'Aplicando…') : acaoLote === 'mover_catalogo' ? 'Mover' : 'Confirmar'}</button>
      </div>}
      <DetalhesRolaveis cabecalhoId={cabecalhoListaId} rotulo="Lista de produtos e serviços" className={styles.productsScroll}>
      <div className={styles.tableWrap}><table className={styles.catalogProductsTable}><colgroup><col /><col /><col /><col /><col /><col /><col /><col /></colgroup><thead><tr><th className={styles.selectionHeader}><button type="button" disabled={!podeEditar || !idsListaFiltrada.length || processandoLote} aria-label={todosListadosSelecionados ? 'Desmarcar todos os itens listados' : 'Selecionar todos os itens listados'} title={todosListadosSelecionados ? 'Desmarcar todos os itens listados' : 'Selecionar todos os itens listados'} onClick={alternarTodosListados}>{todosListadosSelecionados ? '−' : '✓'}</button></th><th>Código</th><th>{tipoLista === 'produto' ? 'Produto' : 'Serviço'}</th><th>Marca / categoria</th><th className={styles.numeric}>Preço padrão</th><th>Situação</th><th>Catálogo</th><th aria-label="Ações" /></tr></thead><tbody>{listaFiltrada.map((produto) => { const catalogoProduto = catalogos.find((catalogo) => catalogo.id === produto.catalogo_id); return <tr key={produto.id} className={produtosSelecionados.includes(produto.id) ? styles.selectedRow : undefined}><td className={styles.selectionCell}><input type="checkbox" checked={produtosSelecionados.includes(produto.id)} disabled={!podeEditar || processandoLote} onChange={() => alternarSelecaoProduto(produto.id)} aria-label={`Selecionar ${produto.nome}`} /></td><td title={produto.sku}><b>{produto.sku}</b></td><td title={produto.nome}><b>{produto.nome}</b><small>{produto.unidade}</small></td><td title={[produto.marca, produto.categoria].filter(Boolean).join(' · ')}>{produto.marca || '—'}<small>{produto.categoria || 'Sem categoria'}</small></td><td className={styles.numeric}>{formatarMoeda(produto.preco_venda)}</td><td><span className={`${styles.status} ${produto.ativo ? styles.statusActive : styles.statusInactive}`}>{produto.ativo ? 'Ativo' : 'Inativo'}</span></td><td title={catalogoProduto?.nome || 'Catálogo não localizado'}><b>{catalogoProduto?.nome || 'Catálogo não localizado'}</b><small>{produto.disponivel_catalogo ? descricaoDestinosCatalogo(catalogoProduto) : 'Em estudo'}</small></td><td className={styles.menuCell}><button type="button" className={styles.moreButton} disabled={!podeEditar || processandoLote} aria-label={`Ações de ${produto.nome}`} aria-expanded={menuAcao?.produtoId === produto.id} onClick={(evento) => alternarMenuAcoes(produto.id, evento.currentTarget)}>•••</button>{menuAcao?.produtoId === produto.id && <div ref={menuAcoesRef} className={`${styles.contextMenu} ${styles.contextMenuFloating}`} style={{ top: menuAcao.top, left: menuAcao.left }}><button type="button" onClick={() => abrirCadastro(produto)}>Editar cadastro</button><button type="button" onClick={() => abrirPrecos(produto)}>Editar listas de preços</button><button type="button" className={styles.dangerMenuAction} onClick={() => solicitarExclusao(produto)}>Excluir cadastro</button></div>}</td></tr>; })}{!listaFiltrada.length && <tr><td colSpan={8} className={styles.empty}>{!haCatalogoVendasAtivo ? 'Nenhum catálogo disponível para cadastro.' : `Nenhum ${tipoLista === 'produto' ? 'produto' : 'serviço'} localizado.`}</td></tr>}</tbody></table></div>
      </DetalhesRolaveis>
    </section>
    </div>
    <Modal open={Boolean(precosDoProduto)} onClose={() => !salvando && setPrecosDoProduto(null)} title="Atualizar listas de preços" description={precosDoProduto ? `${precosDoProduto.sku} · ${precosDoProduto.nome}` : ''}>
      {precosDoProduto && <div className={styles.productPriceList}>{tabelas.filter((tabela) => tabela.ativo).map((tabela) => <label key={tabela.id}><span>{tabela.nome}{tabela.padrao && <small>Preço principal</small>}</span><MoneyInput value={valoresTabela[tabela.id] ?? 0} onChange={(valor) => setValoresTabela((atuais) => ({ ...atuais, [tabela.id]: valor }))} label={`Preço ${tabela.nome}`} disabled={salvando || !podeEditar} /></label>)}<div className={styles.formActions}><button type="button" className={styles.secondaryButton} disabled={salvando} onClick={() => setPrecosDoProduto(null)}>Cancelar</button><button type="button" className={styles.primaryButton} disabled={salvando || !podeEditar} onClick={() => void salvarListasPrecos()}>{salvando ? 'Salvando…' : 'Salvar preços'}</button></div></div>}
    </Modal>
    <ModalConfirmacao aberto={confirmarAcaoLote} titulo={`${detalheAcaoLote.rotulo}?`} mensagem={detalheAcaoLote.confirmacao || ''} textoCancelar="Cancelar" textoConfirmar={detalheAcaoLote.rotulo} carregando={processandoLote} corPrimaria="var(--custos-brand)" variante="alerta" aoCancelar={() => { if (!processandoLote) setConfirmarAcaoLote(false); }} aoConfirmar={() => void executarAcaoLote()} />
    <ModalConfirmacao aberto={Boolean(produtoParaExcluir)} titulo={`Excluir ${produtoParaExcluir?.nome || 'cadastro'}?`} mensagem={erroExclusao ? `A exclusão não foi concluída: ${erroExclusao}` : 'O cadastro deixará de aparecer nas listas e não poderá mais ser usado. Composição, preços, versões de custos e todos os lançamentos anteriores serão preservados nos históricos.'} textoCancelar="Cancelar" textoConfirmar="Excluir cadastro" carregando={salvando} corPrimaria="var(--custos-brand)" variante="destrutiva" aoCancelar={() => { if (!salvando) setProdutoParaExcluir(null); }} aoConfirmar={() => void excluirCadastro()} />
  </>;

  const avisoDaFicha = avisoSalvar && (avisoSalvar.tom !== 'sucesso' || !possuiEdicaoPendente) ? (
    <AvisoFormulario className={styles.saveMessage} idMensagem={avisoSalvarId} titulo={avisoSalvar.titulo}
      mensagem={avisoSalvar.mensagem} tom={avisoSalvar.tom} role={avisoSalvar.tom === 'sucesso' ? 'status' : 'alert'} />
  ) : null;

  return <>
    <PageHeader title={rascunho.id ? 'Editar produto ou serviço' : 'Novo produto ou serviço'} actions={<button className={styles.secondaryButton} type="button" disabled={salvando} onClick={voltarParaLista}>‹ Voltar</button>} />
    {!embeddedProduct && <ProductStrip produtos={produtos} ativoId={rascunho.id} documento={documento} onSelecionar={selecionarProdutoNoEditor} />}
    <fieldset ref={fichaRef} className={styles.editor} disabled={!podeEditar || salvando}>
      <section className={styles.panel}><div className={styles.panelTitle}><div><h2>Identificação</h2></div><span className={`${styles.status} ${!rascunho.ativo ? styles.statusInactive : rascunho.disponivel_catalogo ? styles.statusPublished : styles.statusDraft}`}>{!rascunho.ativo ? 'Inativo' : rascunho.disponivel_catalogo ? 'No catálogo' : 'Em estudo'}</span></div>
        <div className={styles.identification}><div className={styles.imageBox}>{rascunho.imagem_url ? <Image src={rascunho.imagem_url} alt={`Imagem de ${rascunho.nome || 'cadastro'}`} width={135} height={135} unoptimized /> : <span>{rascunho.tipo_item === 'produto' ? 'Produto' : 'Serviço'}<small>Imagem opcional</small></span>}<input ref={arquivoRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void carregarImagem(e.target.files?.[0])} /><button type="button" className={styles.secondaryButton} onClick={() => arquivoRef.current?.click()}>Escolher imagem</button></div>
          <div className={`${styles.formGrid} ${styles.productIdentificationGrid}`}>
            <Field label="Tipo"><select value={rascunho.tipo_item} onChange={(e) => alterar('tipo_item', e.target.value as TipoItem)}><option value="produto">Produto</option><option value="servico">Serviço</option></select></Field>
            <Field label="Catálogo"><select {...atributosCampo('catalogo')} value={rascunho.catalogo_id} onChange={(e) => alterar('catalogo_id', e.target.value)}>{catalogos.map((catalogo) => <option key={catalogo.id} value={catalogo.id}>{catalogo.nome} — {descricaoDestinosCatalogo(catalogo)}</option>)}</select></Field>
            <Field label="Código interno *"><div ref={sugestoesCodigoRef} className={styles.codeField}><input {...atributosCampo('sku')} value={rascunho.sku} onChange={(e) => alterar('sku', e.target.value.toUpperCase())} placeholder={sugestoesCodigo[0]?.codigo || 'Digite o primeiro código'} /><button type="button" className={styles.codeSuggestButton} aria-expanded={sugestoesCodigoAbertas} aria-label="Pesquisar sequências de código desta empresa" onClick={() => setSugestoesCodigoAbertas((abertas) => !abertas)}>Sugerir</button>{sugestoesCodigoAbertas && <div className={styles.codeSuggestions} role="dialog" aria-label="Sugestões de sequência"><strong>Sequências desta empresa</strong>{sugestoesCodigo.length ? <div>{sugestoesCodigo.map((sugestao) => <button key={sugestao.familia} type="button" onClick={() => { alterar('sku', sugestao.codigo); setSugestoesCodigoAbertas(false); }}><b>{sugestao.codigo}</b><span>{sugestao.motivo} · {sugestao.ocorrencias} {sugestao.ocorrencias === 1 ? 'uso' : 'usos'}</span></button>)}</div> : <p>Esta empresa ainda não tem uma sequência reconhecida. Informe o primeiro código.</p>}</div>}</div></Field>
            <label className={`${styles.field} ${styles.nomeProdutoCatalogo}`}>Nome *
              <input {...atributosCampo('nome')} value={rascunho.nome} onChange={(e) => alterar('nome', e.target.value)} />
            </label>
            <CampoCategoriaCatalogo empresaId={companyId} categorias={categorias} valor={rascunho.categoria} disabled={!podeEditar || salvando}
              subcategorias={subcategorias} subcategoriasIds={rascunho.subcategorias_ids ?? []}
              onChange={(nome) => setRascunho(atual => ({
                ...atual, categoria: nome,
                subcategorias_ids: normalizarTexto(atual.categoria) === normalizarTexto(nome) ? atual.subcategorias_ids : [],
              }))}
              onChangeSubcategorias={(ids) => alterar('subcategorias_ids', ids)}
              onCriar={(nome) => {
                geracaoCategorias.current += 1;
                setCategoriasCadastradas((atuais) => [...atuais, nome]);
              }}
              onCriarSubcategoria={(subcategoria) => {
                geracaoCategorias.current += 1;
                setSubcategorias(atuais => [...atuais, subcategoria]);
              }} onAtualizar={() => void atualizarCategorias()} />
            <div className={styles.linhaComercialProduto}>
              <Field label="Marca"><input value={rascunho.marca} onChange={(e) => alterar('marca', e.target.value)} /></Field>
              <div className={styles.field}>
                <label htmlFor={fornecedorId}>Fornecedor</label>
                <div className={styles.categoriaControle}>
                  <select id={fornecedorId} value={rascunho.fornecedor_id} onChange={(e) => alterar('fornecedor_id', e.target.value)}>
                    <option value="">Não informado</option>
                    {rascunho.fornecedor_id && !fornecedores.some(fornecedor => fornecedor.id === rascunho.fornecedor_id) &&
                      <option value={rascunho.fornecedor_id}>Fornecedor indisponível</option>}
                    {fornecedores.map(fornecedor => <option key={fornecedor.id} value={fornecedor.id}>
                      {fornecedor.codigo ? fornecedor.codigo + ' · ' : ''}{fornecedor.nome}
                    </option>)}
                  </select>
                  <BotaoAcaoCompacto somenteIcone aria-label="Novo fornecedor" aria-haspopup="dialog"
                    disabled={!podeEditar || salvando} onClick={() => setFornecedorAberto(true)}>
                    <Icon name="plus" size={18} />
                  </BotaoAcaoCompacto>
                </div>
              </div>
              <Field label="Unidade" className={styles.unidadeComercialProduto}><input value={rascunho.unidade} onChange={(e) => alterar('unidade', e.target.value)} /></Field>
              <Field label="Preço de venda da empresa" className={styles.precoComercialProduto}><MoneyInput value={rascunho.preco_venda} onChange={(valor) => alterar('preco_venda', valor)} label="Preço de venda da empresa" mostrarAjustes={false} /></Field>
            </div>
            <Field label="Descrição" className={styles.descricaoProdutoCatalogo}><textarea rows={2} value={rascunho.descricao} onChange={(e) => alterar('descricao', e.target.value)} /></Field>
          </div>
        </div>
        <div className={styles.switches}><label><input type="checkbox" checked={rascunho.ativo} onChange={(e) => alterar('ativo', e.target.checked)} /> Cadastro ativo</label><label><input type="checkbox" checked={rascunho.disponivel_catalogo} onChange={(e) => alterar('disponivel_catalogo', e.target.checked)} /> Disponível no catálogo</label><small>Marcado: o item pode aparecer no Catálogo. Desmarcado: fica em estudo, disponível somente para organização interna.</small></div>
      </section>

      <section id="cadastro-fiscal-produto" className={styles.panel}><div className={styles.panelTitle}><div><h2>{rascunho.tipo_item === 'produto' ? 'Identificação fiscal do produto' : 'Emissão fiscal do serviço'}</h2><p>{rascunho.tipo_item === 'produto' ? 'NCM e unidade tributável podem ser completados depois; são necessários para habilitar o item na emissão fiscal.' : 'A classificação, incidência e tributação do serviço são definidas na emissão da NFS-e, conforme o município, a operação e a situação tributária da empresa.'}</p></div></div>
        {rascunho.tipo_item === 'produto' && <div className={`${styles.formGrid} ${styles.fiscalGrid}`}>
          <Field label="Configuração tributária" wide><select value={fiscalHerdado ? 'empresa' : 'produto'} onChange={(e) => alterar('usar_fiscal_empresa', e.target.value === 'empresa')}><option value="empresa">Usar dados fiscais da empresa</option><option value="produto">Personalizar neste produto</option></select></Field>
          <Field label="NCM"><input {...atributosCampo('ncm')} value={rascunho.ncm} onChange={(e) => alterar('ncm', e.target.value.replace(/\D/g, '').slice(0, 8))} inputMode="numeric" placeholder="00000000" maxLength={8} /></Field>
          <Field label="CEST"><input value={rascunho.cest} onChange={(e) => alterar('cest', e.target.value.replace(/\D/g, '').slice(0, 7))} inputMode="numeric" maxLength={7} /></Field>
          <Field label="Unidade tributável"><input {...atributosCampo('unidade_tributavel')} value={rascunho.unidade_tributavel} onChange={(e) => alterar('unidade_tributavel', e.target.value)} placeholder={rascunho.unidade || 'UN'} maxLength={20} /></Field>
          <Field label="CFOP dentro da UF"><input {...atributosCampo('cfop_padrao')} readOnly={fiscalHerdado} value={fiscalHerdado ? 'Conforme regra da operação' : rascunho.cfop_padrao} onChange={(e) => alterar('cfop_padrao', e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Conforme regra da operação" maxLength={fiscalHerdado ? undefined : 4} /></Field>
          <Field label="CFOP fora da UF"><input {...atributosCampo('cfop_interestadual')} readOnly={fiscalHerdado} value={fiscalHerdado ? 'Conforme regra da operação' : rascunho.cfop_interestadual || ''} onChange={(e) => alterar('cfop_interestadual', e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Conforme regra da operação" maxLength={fiscalHerdado ? undefined : 4} /></Field>
          {([
            ['origem_mercadoria', 'Origem da mercadoria', 'originCode', 1],
            ['csosn', 'CSOSN do ICMS', 'icmsCode', 3],
            ['cst', 'CST do ICMS', 'icmsCode', 2],
            ['cst_pis', 'CST do PIS', 'pisCst', 2],
            ['cst_cofins', 'CST da COFINS', 'cofinsCst', 2],
            ['cst_ibs_cbs', 'CST IBS/CBS', 'ibsCbsCst', 3],
            ['classificacao_ibs_cbs', 'Classificação IBS/CBS', 'ibsCbsClassification', 6],
          ] as const).filter(([campo]) => campo !== ((perfilFiscal as {regime_tributario?: string}).regime_tributario === 'simples_nacional' || (perfilFiscal as {regime_tributario?: string}).regime_tributario === 'mei_simei' ? 'cst' : 'csosn')).map(([campo, rotulo, efetivo, limite]) => <Field key={campo} label={rotulo}><input readOnly={fiscalHerdado} value={fiscalHerdado ? fiscalEfetivo[efetivo] : rascunho[campo]} onChange={(e) => alterar(campo, e.target.value.replace(/\D/g, '').slice(0, limite))} placeholder={fiscalHerdado ? 'Não informado na empresa' : fiscalEfetivo[efetivo] || 'Usar padrão da empresa'} inputMode="numeric" maxLength={limite} /></Field>)}
        </div>}
      </section>

      <section className={styles.panel}><div className={styles.panelTitle}><div><h2>Composição do custo</h2><p>Pesquise o recurso e defina a quantidade. Em “uso”, a fração divide o custo — por exemplo, 1,00 com 1/6 apropria um sexto da embalagem.</p></div><button type="button" className={styles.secondaryButton} disabled={!podeEditar} onClick={() => setComposicao((atual) => ({ ...atual, itens: [...atual.itens, { id: crypto.randomUUID(), recursoId: '', quantidade: 1, divisor: 1, perda: 0 }] }))}>Adicionar recurso</button></div>
        <div className={`${styles.tableWrap} ${styles.compositionTableWrap}`}><table className={styles.compositionTable}><thead><tr><th>Recurso</th><th>Quantidade</th><th>Uso</th><th>Perda</th><th className={styles.numeric}>Custo</th><th /></tr></thead><tbody>{composicao.itens.map((item) => { const recurso = documento.recursos.find((registro) => registro.id === item.recursoId); const custo = calculo.linhas.find((linha) => linha.item.id === item.id)?.custo || 0; return <tr key={item.id}><td><RecursoComposicaoPicker recursos={documento.recursos} recursoId={item.recursoId} disabled={!podeEditar} onSelecionar={(recursoId) => alterarItemComposicao(item.id, { recursoId })} /></td><td><QuantidadeComposicaoInput value={item.quantidade} disabled={!podeEditar} label={`Quantidade de ${recurso?.nome || 'recurso'}`} onChange={(quantidade) => alterarItemComposicao(item.id, { quantidade })} /></td><td><UsoFracionadoInput item={item} disabled={!podeEditar} onChange={(divisor) => alterarItemComposicao(item.id, { divisor })} /></td><td><PercentInput compact disabled={!podeEditar} value={item.perda} onChange={(perda) => alterarItemComposicao(item.id, { perda })} /></td><td className={styles.numeric}><b>{formatarMoeda(custo)}</b></td><td><button className={styles.rowAction} type="button" disabled={!podeEditar} aria-label={`Remover ${recurso?.nome || 'recurso'}`} onClick={() => setComposicao((atual) => ({ ...atual, itens: atual.itens.filter((linha) => linha.id !== item.id) }))}>×</button></td></tr>; })}{!composicao.itens.length && <tr><td colSpan={6} className={styles.empty}>Nenhum recurso adicionado.</td></tr>}</tbody></table></div>
      </section>

      <section className={styles.panel}><div className={styles.panelTitle}><div><h2>Formação do preço</h2><p>Percentuais próprios deste produto ou serviço.</p></div></div><div className={styles.priceParams}><Field label="Custos indiretos"><PercentInput value={composicao.indiretos} onChange={(valor) => setComposicao({ ...composicao, indiretos: valor })} /></Field><Field label="Impostos"><PercentInput value={composicao.impostos} onChange={(valor) => setComposicao({ ...composicao, impostos: valor })} /></Field><Field label="Taxas e comissões"><PercentInput value={composicao.taxas} onChange={(valor) => setComposicao({ ...composicao, taxas: valor })} /></Field><Field label="Margem desejada"><PercentInput value={composicao.margem} onChange={(valor) => setComposicao({ ...composicao, margem: valor })} /></Field></div>
        <div className={styles.priceResults}><div><span>Custo direto</span><b>{formatarMoeda(calculo.direto)}</b></div><div><span>Custo total</span><b>{formatarMoeda(calculo.total)}</b></div><div className={styles.priceHighlight}><span>Venda interna calculada</span><strong>{calculo.valido ? formatarMoeda(calculo.preco) : 'Revisar percentuais'}</strong></div><div><span>Preço de venda da empresa</span><b>{formatarMoeda(rascunho.preco_venda)}</b><button type="button" className={styles.linkButton} disabled={!calculo.valido} onClick={() => alterar('preco_venda', calculo.preco)}>Usar preço calculado</button></div></div>
      </section>
      <footer className={styles.saveBar}>
        {!confirmarRetornoInicio && avisoDaFicha}
        {rascunho.id && !embeddedProduct ? <div className={styles.saveDangerActions}>{rascunho.ativo && <button type="button" className={styles.dangerLink} onClick={() => setConfirmarInativacao(true)}>Inativar cadastro</button>}<button type="button" className={styles.dangerLink} onClick={() => solicitarExclusao(rascunho)}>Excluir cadastro</button></div> : <span />}
        <div><button type="button" className={styles.secondaryButton} onClick={voltarParaLista}>Cancelar</button><button type="button" className={styles.primaryButton} onClick={() => void salvar()}>{salvando ? 'Salvando…' : 'Salvar'}</button></div>
      </footer>
    </fieldset>
    <ModalCadastroFornecedor aberto={fornecedorAberto} onFechar={() => setFornecedorAberto(false)}
      onOcupado={setFornecedorSalvando} onSalvar={async (dados) => {
        const fornecedor = await cadastrarFornecedorCustos(companyId, dados);
        onFornecedorCadastrado(fornecedor);
        alterar('fornecedor_id', fornecedor.id);
        return { ok: true };
      }} />
    <ModalConfirmacao aberto={confirmarInativacao} titulo={`Inativar ${rascunho.nome || 'cadastro'}?`} mensagem="O item ficará inativo no Catálogo e em Custos. Composição e histórico serão preservados para consulta e eventual reativação." textoCancelar="Manter ativo" textoConfirmar="Inativar" carregando={salvando} corPrimaria="var(--custos-brand)" variante="alerta" aoCancelar={() => setConfirmarInativacao(false)} aoConfirmar={() => void inativar()} />
    <ModalConfirmacao aberto={Boolean(produtoParaExcluir)} titulo={`Excluir ${produtoParaExcluir?.nome || 'cadastro'}?`} mensagem={erroExclusao ? `A exclusão não foi concluída: ${erroExclusao}` : 'O cadastro deixará de aparecer nas listas e não poderá mais ser usado. Composição, preços, versões de custos e todos os lançamentos anteriores serão preservados nos históricos.'} textoCancelar="Cancelar" textoConfirmar="Excluir cadastro" carregando={salvando} corPrimaria="var(--custos-brand)" variante="destrutiva" aoCancelar={() => { if (!salvando) setProdutoParaExcluir(null); }} aoConfirmar={() => void excluirCadastro()} />
    <ModalConfirmacao aberto={confirmarDescarte} titulo="Descartar alterações?" mensagem={produtoPendenteId ? 'As mudanças ainda não foram salvas. Se continuar, a edição será descartada e o outro item será aberto.' : 'As mudanças ainda não foram salvas. Se continuar, a edição será descartada e a lista será aberta.'} textoCancelar="Continuar editando" textoConfirmar="Descartar alterações" corPrimaria="var(--custos-brand)" variante="alerta" aoCancelar={() => { setConfirmarDescarte(false); setProdutoPendenteId(''); }} aoConfirmar={descartarEdicao} />
    <Modal open={confirmarRetornoInicio} onClose={() => setConfirmarRetornoInicio(false)} title="Salvar antes de voltar à lista?" description="Há alterações não salvas neste produto ou serviço.">
      {confirmarRetornoInicio && avisoDaFicha}
      <div className={styles.formActions}><button type="button" className={styles.dangerLink} disabled={salvando} onClick={descartarERetornarInicio}>Descartar</button><button type="button" className={styles.primaryButton} disabled={salvando} onClick={() => void salvarERetornarInicio()}>{salvando ? 'Salvando…' : 'Salvar e ir à lista'}</button></div>
    </Modal>
  </>;
}

function RecursosView({ catalogoId, documento, produtos, fornecedores, setProdutos, onDocumento, onSalvarProduto, podeEditar, onErro }: {
  catalogoId: string; documento: DocumentoCustos; produtos: ProdutoCustos[]; fornecedores: FornecedorCustos[]; setProdutos: React.Dispatch<React.SetStateAction<ProdutoCustos[]>>;
  onDocumento: (proximo: DocumentoCustos) => Promise<void>; onSalvarProduto: (produto: ProdutoCustos) => Promise<ProdutoCustos>;
  podeEditar: boolean; onErro: (texto: string) => void;
}) {
  const vazio = (): RecursoCusto => ({ id: crypto.randomUUID(), codigo: '', nome: '', categoria: 'Matéria-prima', unidade: 'un', custo: 0, habilitado_fiscal: false, produto_fiscal_id: '', ncm: '', unidade_tributavel: 'UN', codigo_barras: '', origem_mercadoria: '0 - Nacional', fornecedor_id: '' });
  const [form, setForm] = useState<RecursoCusto>(vazio);
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [busca, setBusca] = useState('');
  const [menu, setMenu] = useState('');
  const [excluir, setExcluir] = useState<RecursoCusto | null>(null);
  const usados = documento.recursos.map((recurso) => recurso.codigo).filter((codigo) => codigo !== form.codigo);
  const prefixo = form.codigo.match(/^[A-Za-z_-]+/)?.[0] || (form.categoria === 'Embalagem' ? 'EMB' : 'MP');
  const proximo = proximoCodigo(prefixo, [...usados, ...produtos.map((produto) => produto.sku)]);
  const filtrados = documento.recursos.filter((recurso) => normalizarTexto(`${recurso.codigo} ${recurso.nome} ${recurso.categoria}`).includes(normalizarTexto(busca)));
  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.codigo.trim() || !form.nome.trim()) { onErro('Informe código e nome do recurso.'); return; }
    if (usados.some((codigo) => codigo.toUpperCase() === form.codigo.toUpperCase())) { onErro('Este código já está em uso.'); return; }
    if (form.habilitado_fiscal && form.ncm?.length !== 8) { onErro('Informe o NCM com 8 dígitos para habilitar este item na emissão fiscal.'); return; }
    if (form.habilitado_fiscal && !form.unidade_tributavel?.trim()) { onErro('Informe a unidade tributável para habilitar este item na emissão fiscal.'); return; }

    setSalvando(true);
    try {
      let pronto: RecursoCusto = { ...form, codigo: form.codigo.trim().toUpperCase(), nome: form.nome.trim(), ncm: form.ncm?.trim() || '', unidade_tributavel: form.unidade_tributavel?.trim().toUpperCase() || '', codigo_barras: form.codigo_barras?.trim() || '', origem_mercadoria: form.origem_mercadoria?.trim() || '0 - Nacional' };
      if (pronto.habilitado_fiscal) {
        const vinculado = produtos.find((produto) => produto.id === pronto.produto_fiscal_id)
          || produtos.find((produto) => produto.sku.toUpperCase() === pronto.codigo.toUpperCase());
        const jaVinculado = documento.recursos.find((recurso) => recurso.id !== pronto.id && recurso.habilitado_fiscal && recurso.produto_fiscal_id && recurso.produto_fiscal_id === vinculado?.id);
        if (jaVinculado) { onErro(`O item fiscal ${pronto.codigo} já está vinculado ao recurso ${jaVinculado.nome}.`); return; }
        const base = vinculado || novoProduto('produto', catalogoId);
        const produtoFiscal = await onSalvarProduto({
          ...base,
          id: base.id,
          catalogo_id: catalogoId,
          sku: pronto.codigo,
          tipo_item: 'produto',
          nome: pronto.nome,
          categoria: pronto.categoria,
          preco_custo: pronto.custo,
          preco_venda: base.preco_venda || 0,
          unidade: pronto.unidade || 'un',
          fornecedor_id: pronto.fornecedor_id || '',
          codigo_barras: pronto.codigo_barras || '',
          ncm: pronto.ncm || '',
          origem_mercadoria: pronto.origem_mercadoria || '0 - Nacional',
          unidade_tributavel: pronto.unidade_tributavel || '',
          cfop_padrao: '',
          ativo: true,
          // Novos cadastros ficam disponíveis internamente; edições preservam a escolha.
          disponivel_catalogo: base.id ? base.disponivel_catalogo : true,
          habilitado_fiscal: true,
        });
        pronto = { ...pronto, produto_fiscal_id: produtoFiscal.id };
        setProdutos((atuais) => atuais.some((produto) => produto.id === produtoFiscal.id) ? atuais.map((produto) => produto.id === produtoFiscal.id ? produtoFiscal : produto) : [produtoFiscal, ...atuais]);
      }
      const recursos = editando ? documento.recursos.map((recurso) => recurso.id === pronto.id ? pronto : recurso) : [pronto, ...documento.recursos];
      await onDocumento({ ...documento, recursos });
      setForm(vazio());
      setEditando(false);
    } catch (falha) { onErro(erroTexto(falha)); }
    finally { setSalvando(false); }
  };
  const confirmarExclusao = async () => { if (!excluir) return; if (Object.values(documento.composicoes).some((composicao) => composicao.itens.some((item) => item.recursoId === excluir.id))) { setExcluir(null); onErro('Este recurso está em uso e não pode ser excluído.'); return; } await onDocumento({ ...documento, recursos: documento.recursos.filter((recurso) => recurso.id !== excluir.id) }); setExcluir(null); };
  return <>
    <PageHeader title="Insumos e recursos" />
    <div className={styles.resourcesLayout}>
      <form className={styles.panel} onSubmit={(e) => void salvar(e)}>
        <div className={styles.panelTitle}><div><h2>{editando ? 'Editar recurso' : 'Novo recurso'}</h2><p>Matéria-prima, embalagem, mão de obra ou operação.</p></div></div>
        <div className={styles.formGrid}>
          <Field label="Código *"><input disabled={!podeEditar || salvando} value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value.toUpperCase() })} placeholder={proximo} /></Field>
          <Field label="Nome *"><input disabled={!podeEditar || salvando} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></Field>
          <Field label="Categoria"><select disabled={!podeEditar || salvando} value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}><option>Matéria-prima</option><option>Embalagem</option><option>Mão de obra</option><option>Operação</option><option>Terceirização</option><option>Outro</option></select></Field>
          <Field label="Fornecedor"><select disabled={!podeEditar || salvando} value={form.fornecedor_id || ''} onChange={(e) => setForm({ ...form, fornecedor_id: e.target.value })}><option value="">Não informado</option>{fornecedores.map((fornecedor) => <option key={fornecedor.id} value={fornecedor.id}>{fornecedor.codigo ? `${fornecedor.codigo} · ` : ''}{fornecedor.nome}</option>)}</select></Field>
          <div className={styles.resourceUnitCost}>
            <Field label="Unidade"><input disabled={!podeEditar || salvando} value={form.unidade} onChange={(e) => setForm({ ...form, unidade: e.target.value })} /></Field>
            <Field label="Custo unitário"><MoneyInput disabled={!podeEditar || salvando} value={form.custo} onChange={(custo) => setForm({ ...form, custo })} label="Custo unitário" zeroComoPlaceholder /></Field>
          </div>
        </div>
        <div className={styles.fiscalResourceToggle}>
          <label><input type="checkbox" disabled={!podeEditar || salvando || Boolean(form.produto_fiscal_id)} checked={form.habilitado_fiscal === true} onChange={(e) => setForm((atual) => ({ ...atual, habilitado_fiscal: e.target.checked, unidade_tributavel: atual.unidade_tributavel || atual.unidade.toUpperCase() || 'UN' }))} /> Habilitar como item fiscal</label>
          <p>{form.produto_fiscal_id ? 'O vínculo fiscal já existe para preservar estoque e histórico. Para retirar o item de uso, inative o cadastro mestre.' : 'O insumo continua na composição. Ao habilitar, ele usa o mesmo código no estoque e pode entrar em NF-e; CFOP e natureza pertencem à emissão.'}</p>
        </div>
        {form.habilitado_fiscal && <div className={styles.fiscalResourceFields}>
          <strong>Dados do item para NF-e</strong>
          <p>Preencha somente a identificação própria da mercadoria. A tributação da empresa e a operação serão aplicadas na emissão.</p>
          <div className={styles.formGrid}>
            <Field label="NCM *"><input disabled={!podeEditar || salvando} value={form.ncm || ''} onChange={(e) => setForm({ ...form, ncm: e.target.value.replace(/\D/g, '').slice(0, 8) })} inputMode="numeric" placeholder="00000000" maxLength={8} /></Field>
            <Field label="Unidade tributável *"><input disabled={!podeEditar || salvando} value={form.unidade_tributavel || ''} onChange={(e) => setForm({ ...form, unidade_tributavel: e.target.value.toUpperCase() })} placeholder="UN" maxLength={20} /></Field>
            <Field label="Código de barras"><input disabled={!podeEditar || salvando} value={form.codigo_barras || ''} onChange={(e) => setForm({ ...form, codigo_barras: e.target.value.replace(/\s/g, '') })} inputMode="numeric" /></Field>
            <Field label="Origem da mercadoria"><select disabled={!podeEditar || salvando} value={form.origem_mercadoria || '0 - Nacional'} onChange={(e) => setForm({ ...form, origem_mercadoria: e.target.value })}><option>0 - Nacional</option><option>1 - Estrangeira - importação direta</option><option>2 - Estrangeira - adquirida no mercado interno</option></select></Field>
          </div>
        </div>}
        <div className={styles.codeAssistant}><span>Próximo código <b>{proximo}</b></span><button type="button" className={styles.linkButton} disabled={!podeEditar} onClick={() => setForm({ ...form, codigo: proximo })}>Usar código</button></div>
        <div className={styles.formActions}>{editando && <button type="button" className={styles.secondaryButton} disabled={salvando} onClick={() => { setForm(vazio()); setEditando(false); }}>Cancelar</button>}<button type="submit" className={styles.primaryButton} disabled={!podeEditar || salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar recurso'}</button></div>
      </form>
      <section className={styles.panel}><div className={styles.panelTitle}><div><h2>Recursos cadastrados</h2><p>{documento.recursos.length} disponíveis nas composições.</p></div><label className={styles.search}><span>Procurar</span><CampoBusca value={busca} onChange={setBusca} placeholder="Código, recurso ou categoria" /></label></div><div className={styles.tableWrap}><table><thead><tr><th>Código</th><th>Recurso</th><th>Categoria</th><th>Unidade</th><th>Uso fiscal</th><th className={styles.numeric}>Custo</th><th /></tr></thead><tbody>{filtrados.map((recurso) => <tr key={recurso.id}><td><b>{recurso.codigo}</b></td><td>{recurso.nome}</td><td>{recurso.categoria}</td><td>{recurso.unidade}</td><td>{recurso.habilitado_fiscal ? <span className={styles.fiscalBadge}>Item fiscal</span> : <span className={styles.muted}>Somente custo</span>}</td><td className={styles.numeric}><b>{formatarMoeda(recurso.custo)}</b></td><td className={styles.menuCell}><button type="button" className={styles.moreButton} disabled={!podeEditar || salvando} aria-label={`Opções de ${recurso.nome}`} onClick={() => setMenu(menu === recurso.id ? '' : recurso.id)}>•••</button>{menu === recurso.id && <div className={styles.contextMenu}><button type="button" onClick={() => { setForm({ ...vazio(), ...recurso }); setEditando(true); setMenu(''); }}>Editar</button><button type="button" className={styles.dangerLink} onClick={() => { setExcluir(recurso); setMenu(''); }}>Excluir</button></div>}</td></tr>)}</tbody></table></div></section></div>
    <ModalConfirmacao aberto={Boolean(excluir)} titulo={`Excluir ${excluir?.nome || 'recurso'}?`} mensagem="A exclusão só será permitida se o recurso não estiver em nenhuma composição." textoConfirmar="Excluir" corPrimaria="var(--custos-brand)" aoCancelar={() => setExcluir(null)} aoConfirmar={() => void confirmarExclusao()} />
  </>;
}

const camposIniciais = (): CampoCenario[] => [{ id: crypto.randomUUID(), nome: 'Custo base', tipo: 'valor', valor: 0 }, { id: crypto.randomUUID(), nome: 'Frete e embalagem', tipo: 'valor', valor: 0 }, { id: crypto.randomUUID(), nome: 'Impostos', tipo: 'percentual', valor: 0 }, { id: crypto.randomUUID(), nome: 'Margem desejada', tipo: 'percentual', valor: 30 }];
const cenarioVazio = (): CenarioPreco => ({ id: crypto.randomUUID(), nome: '', campos: camposIniciais(), atualizadoEm: new Date().toISOString() });

function SimulacoesView({ documento, onDocumento, podeEditar, onErro }: { documento: DocumentoCustos; onDocumento: (proximo: DocumentoCustos) => Promise<void>; podeEditar: boolean; onErro: (texto: string) => void }) {
  const [cenario, setCenario] = useState<CenarioPreco>(cenarioVazio);
  const valores = cenario.campos.filter((campo) => campo.tipo === 'valor').reduce((total, campo) => total + campo.valor, 0);
  const percentuais = cenario.campos.filter((campo) => campo.tipo === 'percentual').reduce((total, campo) => total + campo.valor, 0);
  const valido = percentuais < 100; const preco = valido ? valores / (1 - percentuais / 100) : 0;
  const alterarCampo = (id: string, patch: Partial<CampoCenario>) => setCenario((atual) => ({ ...atual, campos: atual.campos.map((campo) => campo.id === id ? { ...campo, ...patch } : campo) }));
  const salvar = async () => { if (!cenario.nome.trim()) { onErro('Dê um nome ao cenário antes de salvar.'); return; } const pronto = { ...cenario, nome: cenario.nome.trim(), atualizadoEm: new Date().toISOString() }; const cenarios = documento.cenarios.some((item) => item.id === pronto.id) ? documento.cenarios.map((item) => item.id === pronto.id ? pronto : item) : [pronto, ...documento.cenarios]; await onDocumento({ ...documento, cenarios }); setCenario(pronto); };
  return <><PageHeader title="Simulações de preço" actions={<button type="button" className={styles.secondaryButton} disabled={!podeEditar} onClick={() => setCenario(cenarioVazio())}>Nova simulação</button>} />
    <section className={`${styles.panel} ${styles.simulationHeader}`}><Field label="Cenários salvos"><select value={documento.cenarios.some((item) => item.id === cenario.id) ? cenario.id : ''} onChange={(e) => { const encontrado = documento.cenarios.find((item) => item.id === e.target.value); if (encontrado) setCenario(structuredClone(encontrado)); }}><option value="">Selecione um estudo</option>{documento.cenarios.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></Field><Field label="Nome do estudo"><input disabled={!podeEditar} value={cenario.nome} onChange={(e) => setCenario({ ...cenario, nome: e.target.value })} /></Field><button type="button" className={styles.primaryButton} disabled={!podeEditar} onClick={() => void salvar()}>Salvar cenário</button></section>
    <div className={styles.simulationLayout}><section className={styles.panel}><div className={styles.panelTitle}><div><h2>Formação do preço</h2><p>Adicione valores ou percentuais com nomes próprios.</p></div><button type="button" className={styles.secondaryButton} disabled={!podeEditar} onClick={() => setCenario({ ...cenario, campos: [...cenario.campos, { id: crypto.randomUUID(), nome: 'Novo componente', tipo: 'valor', valor: 0 }] })}>Adicionar campo</button></div><div className={styles.scenarioRows}>{cenario.campos.map((campo) => <div key={campo.id}><input disabled={!podeEditar} aria-label="Nome da composição" value={campo.nome} onChange={(e) => alterarCampo(campo.id, { nome: e.target.value })} /><select disabled={!podeEditar} value={campo.tipo} onChange={(e) => alterarCampo(campo.id, { tipo: e.target.value as CampoCenario['tipo'] })}><option value="valor">Valor (R$)</option><option value="percentual">Percentual (%)</option></select>{campo.tipo === 'valor' ? <MoneyInput compact disabled={!podeEditar} value={campo.valor} onChange={(valor) => alterarCampo(campo.id, { valor })} label={campo.nome} /> : <PercentInput compact disabled={!podeEditar} value={campo.valor} onChange={(valor) => alterarCampo(campo.id, { valor })} />}<button type="button" className={styles.rowAction} disabled={!podeEditar} onClick={() => setCenario({ ...cenario, campos: cenario.campos.filter((item) => item.id !== campo.id) })}>×</button></div>)}</div></section><aside className={`${styles.panel} ${styles.simulationResult}`}><h2>Resultado do estudo</h2><div><span>Base em valores</span><b>{formatarMoeda(valores)}</b></div><div><span>Total de percentuais</span><b>{percentuais.toFixed(2)}%</b></div><div className={styles.priceHighlight}><span>Preço sugerido</span><strong>{valido ? formatarMoeda(preco) : 'Percentuais inválidos'}</strong></div><small>O cenário não altera produtos ou serviços cadastrados.</small></aside></div>
  </>;
}

function HistoricoView({ produtos, documento, produtoAtivoId, onSelecionar }: { produtos: ProdutoCustos[]; documento: DocumentoCustos; produtoAtivoId: string; onSelecionar: (id: string) => void }) {
  const versoes = documento.historico.filter((versao) => !produtoAtivoId || versao.produtoId === produtoAtivoId);
  return <><PageHeader title="Histórico de custos" /><section className={styles.panel}><div className={styles.panelTitle}><div><h2>Produto ou serviço</h2><p>O histórico permanece mesmo se o cadastro for inativado ou excluído.</p></div><label className={`${styles.search} ${styles.historyProductSelector}`}><span>Selecionar</span><select value={produtoAtivoId} onChange={(e) => onSelecionar(e.target.value)}><option value="">Todos</option>{produtos.map((produto) => <option key={produto.id} value={produto.id}>{produto.sku} · {produto.nome}{produto.excluido_em ? ' — excluído' : ''}</option>)}</select></label></div><div className={styles.tableWrap}><table><thead><tr><th>Data</th><th>Cadastro</th><th className={styles.numeric}>Custo direto</th><th className={styles.numeric}>Custo total</th><th className={styles.numeric}>Preço sugerido</th><th className={styles.numeric}>Variação</th></tr></thead><tbody>{versoes.map((versao, indice) => { const produto = produtos.find((item) => item.id === versao.produtoId); const anterior = versoes.slice(indice + 1).find((item) => item.produtoId === versao.produtoId); const variacao = anterior?.custoTotal ? (versao.custoTotal / anterior.custoTotal - 1) * 100 : null; return <tr key={versao.id}><td>{new Date(versao.criadoEm).toLocaleString('pt-BR')}</td><td><b>{produto?.sku || '—'}</b><small>{produto ? `${produto.nome}${produto.excluido_em ? ' · Excluído' : ''}` : 'Cadastro não localizado'}</small></td><td className={styles.numeric}>{formatarMoeda(versao.custoDireto)}</td><td className={styles.numeric}><b>{formatarMoeda(versao.custoTotal)}</b></td><td className={styles.numeric}>{formatarMoeda(versao.precoSugerido)}</td><td className={styles.numeric}>{variacao === null ? 'Versão inicial' : `${variacao >= 0 ? '+' : ''}${variacao.toFixed(2)}%`}</td></tr>; })}{!versoes.length && <tr><td colSpan={6} className={styles.empty}>Nenhuma versão registrada para esta seleção.</td></tr>}</tbody></table></div></section></>;
}

function RecursoComposicaoPicker({ recursos, recursoId, disabled = false, onSelecionar }: { recursos: RecursoCusto[]; recursoId: string; disabled?: boolean; onSelecionar: (recursoId: string) => void }) {
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(false);
  const seletorRef = useRef<HTMLDivElement>(null);
  const selecionado = recursos.find((recurso) => recurso.id === recursoId);
  const filtrados = recursos.filter((recurso) => normalizarTexto(`${recurso.codigo} ${recurso.nome} ${recurso.categoria} ${recurso.unidade}`).includes(normalizarTexto(busca))).slice(0, 60);
  const selecionar = (id: string) => { onSelecionar(id); setBusca(''); setAberto(false); };

  useEffect(() => {
    if (!aberto) return;
    const fecharAoClicarFora = (evento: PointerEvent) => {
      if (!seletorRef.current?.contains(evento.target as Node)) setAberto(false);
    };
    const fecharAoPressionarTecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') setAberto(false); };
    document.addEventListener('pointerdown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharAoPressionarTecla);
    return () => {
      document.removeEventListener('pointerdown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharAoPressionarTecla);
    };
  }, [aberto]);

  return <div ref={seletorRef} className={styles.resourcePicker}>
    <CampoBusca
      className={styles.resourcePickerInput}
      value={busca}
      disabled={disabled}
      role="combobox"
      aria-label="Pesquisar recurso da composição"
      aria-expanded={aberto}
      aria-autocomplete="list"
      placeholder={selecionado ? `${selecionado.codigo} · ${selecionado.nome}` : 'Digite código ou nome'}
      rotuloLimpar="Limpar pesquisa de recurso"
      onFocus={() => setAberto(true)}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') setAberto(false);
        if (evento.key === 'Enter' && filtrados[0]) { evento.preventDefault(); selecionar(filtrados[0].id); }
      }}
      onChange={(valor) => { setBusca(valor); setAberto(true); }}
    />
    {aberto && <div className={styles.resourcePickerResults} role="listbox" aria-label="Recursos localizados">
      {filtrados.map((recurso) => <button key={recurso.id} type="button" role="option" aria-selected={recurso.id === recursoId} onClick={() => selecionar(recurso.id)}><b>{recurso.codigo}</b><span>{recurso.nome}</span><small>{recurso.categoria} · {recurso.unidade}</small></button>)}
      {!filtrados.length && <p>Nenhum recurso localizado.</p>}
      {recursos.length > filtrados.length && !busca && <p>Digite para localizar entre os recursos disponíveis.</p>}
    </div>}
  </div>;
}

function formatarQuantidadeComposicao(valor: number) {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(Number.isFinite(valor) ? valor : 0);
}

function QuantidadeComposicaoInput({ value, onChange, label, disabled = false, className = '' }: { value: number; onChange: (valor: number) => void; label: string; disabled?: boolean; className?: string }) {
  const [texto, setTexto] = useState(formatarQuantidadeComposicao(value));
  const [editando, setEditando] = useState(false);
  const exibido = editando ? texto : formatarQuantidadeComposicao(value);
  return <input className={`${styles.compactNumber} ${className}`.trim()} disabled={disabled} aria-label={label} inputMode="decimal" value={exibido} onFocus={(evento) => { setTexto(formatarQuantidadeComposicao(value)); setEditando(true); evento.currentTarget.select(); }} onChange={(evento) => {
    const proximoTexto = evento.target.value.replace(/[^0-9,\.]/g, '').replace('.', ',').replace(/(,.*),/g, '$1');
    setTexto(proximoTexto);
    const proximoValor = Number(proximoTexto.replace(',', '.'));
    if (Number.isFinite(proximoValor)) onChange(Math.max(0, proximoValor));
  }} onBlur={() => { if (!texto) onChange(0); setEditando(false); }} />;
}

function UsoFracionadoInput({ item, disabled = false, onChange }: { item: ItemComposicao; disabled?: boolean; onChange: (divisor: number) => void }) {
  const divisorInformado = Number(item.divisor);
  const divisorAtual = Number.isFinite(divisorInformado) && divisorInformado > 0 ? divisorInformado : 1;
  return <div className={styles.fractionControl}>
    <select disabled={disabled} aria-label="Fração de uso do recurso" value={String(Math.min(48, divisorAtual))} onChange={(evento) => onChange(Number(evento.target.value))}>
      {divisoresPraticos.map((divisor) => <option key={divisor} value={divisor}>{divisor === 1 ? 'Integral' : `1/${divisor}`}</option>)}
    </select>
  </div>;
}

function Field({ label, wide = false, className = '', children }: { label: string; wide?: boolean; className?: string; children: React.ReactNode }) {
  return <label className={`${styles.field} ${wide ? styles.fieldWide : ''} ${className}`}><span>{label}</span>{children}</label>;
}

function MoneyInput({ value, onChange, label, compact = false, disabled = false, mostrarAjustes = true, zeroComoPlaceholder = false }: { value: number; onChange: (valor: number) => void; label: string; compact?: boolean; disabled?: boolean; mostrarAjustes?: boolean; zeroComoPlaceholder?: boolean }) {
  const [texto, setTexto] = useState(formatarMoeda(value).replace('R$ ', ''));
  const [editando, setEditando] = useState(false);
  const valorFormatado = formatarMoeda(value).replace('R$ ', '');
  const zeroSemValor = zeroComoPlaceholder && value === 0;
  const exibido = editando ? texto : zeroSemValor ? '' : valorFormatado;
  return <div className={`${styles.moneyInput} ${compact ? styles.inputCompact : ''} ${!mostrarAjustes ? styles.moneyInputSimple : ''}`}><span>R$</span><input disabled={disabled} aria-label={label} inputMode="numeric" placeholder={zeroComoPlaceholder ? '0,00' : undefined} value={exibido} onFocus={(e) => { setTexto(zeroSemValor ? '' : valorFormatado); setEditando(true); if (!zeroSemValor) e.currentTarget.select(); }} onChange={(e) => { const formatado = formatarMoedaDigitada(e.target.value); setTexto(formatado); onChange(moedaDigitadaParaNumero(formatado) || 0); }} onBlur={() => setEditando(false)} />{mostrarAjustes && <i><button type="button" disabled={disabled} aria-label={`Aumentar ${label}`} onClick={() => onChange(Math.round((value + .01) * 100) / 100)}>▲</button><button type="button" disabled={disabled} aria-label={`Diminuir ${label}`} onClick={() => onChange(Math.max(0, Math.round((value - .01) * 100) / 100))}>▼</button></i>}</div>;
}

function PercentInput({ value, onChange, compact = false, disabled = false }: { value: number; onChange: (valor: number) => void; compact?: boolean; disabled?: boolean }) {
  return <div className={`${styles.percentInput} ${compact ? styles.inputCompact : ''}`}><input disabled={disabled} type="number" min="0" step="0.01" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} /><span>%</span></div>;
}
