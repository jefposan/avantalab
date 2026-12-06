import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const ast = ts.createSourceFile('app.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const names = ['comLimiteDeTempo', 'tipoMimeMaterialDivulgacao', 'extensaoMaterialDivulgacao', 'nomeArquivoMaterialDivulgacao',
  'baixarBlobMaterialDivulgacao', 'encerrarPreparoArquivoMaterialDivulgacao', 'obterArquivoVisualizacaoMaterialDivulgacao',
  'prepararArquivoMaterialDivulgacao', 'atualizarBotoesCompartilharMaterial', 'prepararCompartilhamentoMaterialDivulgacao',
  'aguardarEtapaPdfMaterial', 'carregarPdfMaterialDivulgacao', 'encerrarRenderizacaoPdfMaterial', 'compartilharMaterialDivulgacao'];
const functions = ast.statements.filter(n => ts.isFunctionDeclaration(n) && names.includes(n.name?.text));
assert.equal(functions.length, names.length, 'executar as funções reais do aplicativo');

class Elemento {
  constructor(tag = 'div') { this.tag = tag; this.dataset = {}; this.style = {}; this.children = []; this.isConnected = true; this.clientWidth = 380; this.clientHeight = 650; this.offsetTop = 0; }
  appendChild(node) { if (node.tag === 'fragment') this.children.push(...node.children); else this.children.push(node); return node; }
  replaceChildren(...nodes) { this.children = []; nodes.forEach(n => this.appendChild(n)); this.html = ''; }
  set innerHTML(html) { this.html = html; this.children = []; }
  get innerHTML() { return this.html || ''; }
  setAttribute(key, value) { this[key] = value; }
  querySelectorAll(selector) { return this.children.flatMap(n => [...(selector === '.material-preview-pdf-page' && n.className === 'material-preview-pdf-page' ? [n] : []), ...n.querySelectorAll(selector)]); }
  querySelector(selector) { return selector === '.material-preview-pdf-error' && this.html?.includes('material-preview-pdf-error') ? {} : null; }
  addEventListener() {}
  getBoundingClientRect() { return { top: 0, height: 650 }; }
  getContext() { return {}; }
}

const material = { id: 'pdf', tipo: 'pdf', titulo: 'Catálogo Tridium Salão', arquivo_url: 'https://example.test/catalogo.pdf', mime_type: 'application/pdf' };
const turno = () => new Promise(resolve => setImmediate(resolve));

function ambiente() {
  const timers = new Map(), chamadas = [], avisos = [], compartilhados = [], renderizados = [];
  let tid = 0, destruidos = 0;
  const container = new Elemento(); container.dataset.pdfUrl = material.arquivo_url;
  const button = new Elemento('button');
  const indicador = {};
  const c = vm.createContext({
    AbortController, Blob, File, Uint8Array, Map, Set, JSON, Promise,
    state: { divulgacaoMateriais: [{ ...material }] },
    divulgacaoMaterialAtualId: 'pdf', arquivoMaterialDivulgacaoPreparado: null, preparoArquivoVisualizacaoMaterial: null,
    revisaoPreparacaoArquivoMaterialDivulgacao: 0, revisaoContaVendasAtiva: 0, renderizacaoPdfMaterialAtual: 0,
    LIMITE_PREPARO_MATERIAL_MS: 45000,
    setTimeout: (fn, ms) => { timers.set(++tid, { fn, ms }); return tid; }, clearTimeout: id => timers.delete(id),
    document: { querySelector: () => container, querySelectorAll: () => [button], getElementById: () => indicador,
      createElement: tag => new Elemento(tag), createDocumentFragment: () => new Elemento('fragment') },
    window: { devicePixelRatio: 1, matchMedia: () => ({ matches: true }) },
    fetch: async (url, options) => { chamadas.push({ url, signal: options.signal }); return { ok: true, blob: async () => new Blob(['%PDF-1.7\ncatálogo'], { type: 'application/pdf' }) }; },
    usarDownloadProvisorioAndroidDivulgacao: () => false,
    svgIcon: () => '', escapeHtml: s => s, escapeAttr: s => s,
    traduzErroCompartilhamento: e => e.name === 'AbortError' ? '' : e.message, toast: s => avisos.push(s),
    atualizarIndicadorPaginaPdf: (node, pagina, total) => { node.__paginaPdfAtiva = pagina; indicador.textContent = `${pagina}/${total}`; },
    solicitarCompartilhamentoNativoDivulgacao: arquivos => { compartilhados.push(arquivos); return Promise.resolve(); },
    reconstruirVisualizacaoPdfMaterial: () => { c.encerrarRenderizacaoPdfMaterial(container); container.innerHTML = ''; void c.carregarPdfMaterialDivulgacao(); },
  });
  c.window.setTimeout = c.setTimeout; c.window.clearTimeout = c.clearTimeout;
  c.window.__avantalabCarregarPdfJs = async () => ({ getDocument: ({ data }) => {
    // Simula o worker alterando/transferindo seu buffer: não pode consumir o File para envio.
    data[0] = 0;
    const doc = { numPages: 2, destroy: async () => { destruidos++; }, getPage: async numero => ({
      getViewport: ({ scale }) => ({ width: 300 * scale, height: 500 * scale }),
      render: () => { renderizados.push(numero); return { promise: Promise.resolve() }; }, getAnnotations: async () => [],
    }) };
    return { promise: Promise.resolve(doc), destroy: doc.destroy };
  } });
  vm.runInContext(functions.map(n => n.getText(ast)).join('\n'), c);
  return { c, timers, chamadas, avisos, compartilhados, renderizados, container, button, indicador, destruidos: () => destruidos,
    expirar() { for (const [id, timer] of [...timers]) { timers.delete(id); timer.fn(); } } };
}

test('prévia e envio baixam uma vez, leem páginas e preservam o PDF original para compartilhar', async () => {
  const a = ambiente();
  await Promise.all([a.c.carregarPdfMaterialDivulgacao(), a.c.prepararCompartilhamentoMaterialDivulgacao('pdf')]);
  assert.equal(a.chamadas.length, 1);
  assert.deepEqual(a.renderizados, [1, 2]);
  const file = a.c.arquivoMaterialDivulgacaoPreparado.arquivo;
  assert.match(await file.text(), /^%PDF/);
  assert.equal(file.name, 'Catalogo-Tridium-Salao.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.equal(a.button.disabled, false);
  const share = a.c.compartilharMaterialDivulgacao('pdf');
  assert.equal(a.compartilhados.length, 1, 'ponte nativa chamada diretamente no gesto do usuário');
  await share;
  assert.equal(a.compartilhados[0][0], file);
  assert.equal(a.chamadas.length, 1);
  assert.equal(a.timers.size, 0);
});

test('redimensionar/reabrir a leitura reaproveita o File sem cancelar o compartilhamento', async () => {
  const a = ambiente();
  await Promise.all([a.c.carregarPdfMaterialDivulgacao(), a.c.prepararCompartilhamentoMaterialDivulgacao('pdf')]);
  const file = a.c.arquivoMaterialDivulgacaoPreparado.arquivo;
  a.c.encerrarRenderizacaoPdfMaterial(a.container);
  await a.c.carregarPdfMaterialDivulgacao();
  assert.equal(a.chamadas.length, 1);
  assert.equal(a.c.arquivoMaterialDivulgacaoPreparado.arquivo, file);
  assert.equal(a.destruidos(), 1);
});

for (const etapa of ['cabeçalhos', 'corpo']) test(`timeout durante ${etapa} aborta a rede, libera nova tentativa e não fica preparando`, async () => {
  const a = ambiente();
  a.c.fetch = (url, options) => {
    a.chamadas.push({ url, signal: options.signal });
    return etapa === 'cabeçalhos' ? new Promise(() => {}) : Promise.resolve({ ok: true, blob: () => new Promise(() => {}) });
  };
  const loading = Promise.all([a.c.carregarPdfMaterialDivulgacao(), a.c.prepararCompartilhamentoMaterialDivulgacao('pdf')]);
  await turno(); a.expirar(); await loading;
  assert.equal(a.chamadas.length, 1);
  assert.equal(a.chamadas[0].signal.aborted, true);
  assert.equal(a.button.disabled, false);
  assert.match(a.button.innerHTML, /Tentar preparar novamente/);
  assert.match(a.container.innerHTML, /Abrir PDF/);
  assert.equal(a.c.preparoArquivoVisualizacaoMaterial, null);
  assert.equal(a.c.arquivoMaterialDivulgacaoPreparado, null);
  assert.equal(a.timers.size, 0);
});

test('falha de rede não fica memorizada; novo toque recupera prévia e envio com um novo download', async () => {
  const a = ambiente(), fetchOk = a.c.fetch;
  a.c.fetch = async () => { throw new TypeError('Load failed'); };
  await Promise.all([a.c.carregarPdfMaterialDivulgacao(), a.c.prepararCompartilhamentoMaterialDivulgacao('pdf')]);
  assert.match(a.button.innerHTML, /Tentar preparar novamente/);
  a.c.fetch = fetchOk;
  await a.c.compartilharMaterialDivulgacao('pdf'); await turno();
  assert.equal(a.chamadas.length, 1);
  assert.ok(a.c.arquivoMaterialDivulgacaoPreparado);
  assert.equal(a.button.disabled, false);
  assert.deepEqual(a.renderizados, [1, 2]);
});

for (const falha of ['http', 'vazio']) test(`resposta ${falha} não vira arquivo compartilhável e pode ser tentada novamente`, async () => {
  const a = ambiente();
  a.c.fetch = async () => ({ ok: falha !== 'http', blob: async () => new Blob([]) });
  await assert.rejects(a.c.obterArquivoVisualizacaoMaterialDivulgacao(material), /Não foi possível baixar|vazio/);
  assert.equal(a.c.preparoArquivoVisualizacaoMaterial, null);
  assert.equal(a.timers.size, 0);
});

test('cancelar encerra mesmo fetch que ignora abort; resposta tardia não reativa botão nem cache', async () => {
  const a = ambiente(); let resolver;
  a.c.fetch = (url, options) => { a.chamadas.push({ url, signal: options.signal }); return new Promise(r => { resolver = r; }); };
  const p = a.c.prepararCompartilhamentoMaterialDivulgacao('pdf');
  a.c.encerrarPreparoArquivoMaterialDivulgacao(); await p;
  assert.equal(a.chamadas[0].signal.aborted, true);
  resolver({ ok: true, blob: async () => new Blob(['antigo']) }); await turno();
  assert.equal(a.c.arquivoMaterialDivulgacaoPreparado, null);
  assert.equal(a.c.preparoArquivoVisualizacaoMaterial, null);
  assert.equal(a.avisos.length, 0, 'cancelamento não é erro para o usuário');
  assert.equal(a.timers.size, 0);
});

test('troca de conta, URL ou material nunca reutiliza preparo de outro contexto', async () => {
  const a = ambiente();
  await a.c.obterArquivoVisualizacaoMaterialDivulgacao(material);
  a.c.revisaoContaVendasAtiva++;
  await a.c.obterArquivoVisualizacaoMaterialDivulgacao(material);
  await a.c.obterArquivoVisualizacaoMaterialDivulgacao({ ...material, arquivo_url: 'https://example.test/novo.pdf' });
  await a.c.obterArquivoVisualizacaoMaterialDivulgacao({ ...material, id: 'outro' });
  assert.equal(a.chamadas.length, 4);
});

test('trocar para outro material descarta a conclusão antiga sem sobrescrever o arquivo atual', async () => {
  const a = ambiente(), fetchOk = a.c.fetch;
  a.c.fetch = () => new Promise(() => {});
  const antigo = a.c.prepararCompartilhamentoMaterialDivulgacao('pdf');
  a.c.divulgacaoMaterialAtualId = 'novo';
  a.c.state.divulgacaoMateriais.push({ ...material, id: 'novo', arquivo_url: 'https://example.test/novo.pdf' });
  a.c.fetch = fetchOk;
  await a.c.prepararCompartilhamentoMaterialDivulgacao('novo'); await antigo;
  assert.equal(a.c.arquivoMaterialDivulgacaoPreparado.materialId, 'novo');
  assert.equal(a.button.disabled, false);
  assert.equal(a.timers.size, 0);
});

test('falha do leitor não impede compartilhar o File já preparado', async () => {
  const a = ambiente(); a.c.window.__avantalabCarregarPdfJs = async () => { throw new Error('ChunkLoadError'); };
  await Promise.all([a.c.carregarPdfMaterialDivulgacao(), a.c.prepararCompartilhamentoMaterialDivulgacao('pdf')]);
  assert.match(a.container.innerHTML, /Abrir PDF/);
  await a.c.compartilharMaterialDivulgacao('pdf');
  assert.equal(a.compartilhados.length, 1);
  assert.equal(a.chamadas.length, 1);
});

test('leitor sem resposta também tem limite de espera e não bloqueia o envio preparado', async () => {
  const a = ambiente(); a.c.window.__avantalabCarregarPdfJs = () => new Promise(() => {});
  const preview = a.c.carregarPdfMaterialDivulgacao();
  await a.c.prepararCompartilhamentoMaterialDivulgacao('pdf');
  a.expirar(); await preview;
  assert.match(a.container.innerHTML, /Abrir PDF/);
  assert.equal(a.button.disabled, false);
  assert.ok(a.c.arquivoMaterialDivulgacaoPreparado);
  assert.equal(a.timers.size, 0);
});

test('worker de leitura preso é destruído ao expirar sem inutilizar o PDF para envio', async () => {
  const a = ambiente(); let destruicoes = 0;
  a.c.window.__avantalabCarregarPdfJs = async () => ({ getDocument: () => ({ promise: new Promise(() => {}), destroy: async () => { destruicoes++; } }) });
  const preview = a.c.carregarPdfMaterialDivulgacao();
  await a.c.prepararCompartilhamentoMaterialDivulgacao('pdf'); await turno();
  a.expirar(); await preview;
  assert.equal(destruicoes, 1);
  assert.equal(a.button.disabled, false);
  assert.equal(a.timers.size, 0);
});

test('fechar enquanto a biblioteca ainda carrega encerra a espera sem deixar timer ou mudar a tela depois', async () => {
  const a = ambiente(); a.c.window.__avantalabCarregarPdfJs = () => new Promise(() => {});
  const preview = a.c.carregarPdfMaterialDivulgacao();
  await a.c.prepararCompartilhamentoMaterialDivulgacao('pdf');
  a.c.encerrarRenderizacaoPdfMaterial(a.container);
  a.c.encerrarPreparoArquivoMaterialDivulgacao();
  a.container.innerHTML = 'fechado';
  await preview;
  assert.equal(a.timers.size, 0);
  assert.equal(a.container.innerHTML, 'fechado');
  assert.equal(a.c.arquivoMaterialDivulgacaoPreparado, null);
});

test('depois de redimensionar, fechar destrói o novo worker em preparo e não uma referência já encerrada', async () => {
  const a = ambiente();
  await a.c.carregarPdfMaterialDivulgacao();
  a.c.encerrarRenderizacaoPdfMaterial(a.container);
  assert.equal(a.container.__documentoPdf, null);
  let destruicoes = 0;
  a.c.window.__avantalabCarregarPdfJs = async () => ({ getDocument: () => ({ promise: new Promise(() => {}), destroy: async () => { destruicoes++; } }) });
  const preview = a.c.carregarPdfMaterialDivulgacao(); await turno();
  a.c.encerrarRenderizacaoPdfMaterial(a.container); await preview;
  assert.equal(destruicoes, 1);
  assert.equal(a.timers.size, 0);
});

test('cancelamento prévio não começa download; nomes duplicados e MIME de outros materiais são preservados', async () => {
  const a = ambiente(), controller = new AbortController(); controller.abort();
  await assert.rejects(a.c.prepararArquivoMaterialDivulgacao(material, { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(a.chamadas.length, 0);
  const nomes = new Map();
  const foto = { ...material, tipo: 'imagem', mime_type: 'image/jpeg', titulo: 'Foto', arquivo_url: 'https://example.test/foto.jpg' };
  assert.equal((await a.c.prepararArquivoMaterialDivulgacao(foto, { nomesUsados: nomes })).name, 'Foto.jpg');
  assert.equal((await a.c.prepararArquivoMaterialDivulgacao(foto, { nomesUsados: nomes })).name, 'Foto-2.jpg');
  assert.equal(a.timers.size, 0);
});

test('vídeos grandes preservam a espera original sem o novo timeout de PDF e continuam canceláveis', async () => {
  const a = ambiente(), controller = new AbortController();
  a.c.fetch = () => new Promise(() => {});
  const preparo = a.c.prepararArquivoMaterialDivulgacao({ ...material, tipo: 'video', mime_type: 'video/mp4' }, { signal: controller.signal });
  assert.equal(a.timers.size, 0, 'não impor um limite novo ao envio de vídeos');
  controller.abort();
  await assert.rejects(preparo, { name: 'AbortError' });
});

test('fechar/navegar/trocar de conta liberam o preparo; bootstrap permite tentar novamente depois de erro ao importar PDF.js', () => {
  const bootstrap = readFileSync(new URL('../../app/avantavendas/AvantaVendasBootstrap.tsx', import.meta.url), 'utf8');
  assert.match(bootstrap, /import\('pdfjs-dist\/webpack.mjs'\)\.catch\([\s\S]*?carregamentoPdfJs = null/);
  for (const name of ['fecharSheet', 'navegarMaterialDivulgacao', 'prepararTrocaContaVendas']) {
    const fn = ast.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === name).getText(ast);
    assert.match(fn, /encerrarPreparoArquivoMaterialDivulgacao\(\)/);
  }
});
