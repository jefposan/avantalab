import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');
const trecho = app.slice(app.indexOf('function tipoMidiaDivulgacaoRapida('), app.indexOf('function atualizarBotoesCompartilharMaterial('));
const pasta = (id, nome, pasta_pai_id = null, empresa_id = 'empresa-a') => ({ id, nome, pasta_pai_id, empresa_id });
const arquivo = (id, pasta_id, extensao, tipo, mime_type) => ({
  id, pasta_id, titulo: id, tipo, mime_type,
  arquivo_url: `https://materiais.example/${id}.${extensao}`,
});
const fotos = Array.from({ length: 8 }, (_, i) => arquivo(`foto-${i}`, 'sub', 'jpg', 'imagem', 'image/jpeg'));
const videos = Array.from({ length: 5 }, (_, i) => arquivo(`video-${i}`, 'onix', 'mp4', 'video', 'video/mp4'));
const pdf = arquivo('pdf', 'onix', 'pdf', 'pdf', 'application/pdf');
const pdfSozinho = arquivo('catalogo', 'pdfs', 'pdf', 'pdf', 'application/pdf');
const dados = {
  divulgacaoPastas: [pasta('onix', 'Ônix'), pasta('sub', 'Subpasta', 'onix'), pasta('pdfs', 'Catálogos'),
    pasta('easy', 'Easy Repair'), pasta('cruzada', 'Não autorizada', 'onix', 'empresa-b'),
    pasta('ciclo', 'Ciclo', 'ciclo')],
  divulgacaoMateriais: [...fotos, ...videos, pdf, pdfSozinho, fotos[0],
    arquivo('easy', 'easy', 'png', 'imagem', 'image/png'),
    arquivo('cruzada', 'cruzada', 'jpg', 'imagem', 'image/jpeg'),
    arquivo('ciclo', 'ciclo', 'mp4', 'video', 'video/mp4')],
};

const ambiente = (fetch = async () => { throw new Error('Rede não permitida no teste.'); }) => {
  const ctx = vm.createContext({ AbortController, Blob, File, fetch, setTimeout, clearTimeout, LIMITE_PREPARO_MATERIAL_MS: 45_000 });
  vm.runInContext(trecho, ctx);
  return ctx;
};
const ids = arquivos => Array.from(arquivos, item => item.id);

test('somente pastas principais em ordem pt-BR; subpastas autorizadas contam; PDF, ciclos, órfãos e duplicatas ficam fora', () => {
  const ctx = ambiente();
  const catalogo = ctx.organizarCatalogoDivulgacaoRapida(dados);
  assert.deepEqual(Array.from(catalogo, pasta => pasta.nome), ['Easy Repair', 'Ônix']);
  assert.deepEqual(ids(ctx.listarMidiasDivulgacaoRapida(catalogo, 'onix', 'ambos')), ids([...fotos, ...videos]));
  assert.deepEqual(ids(ctx.listarMidiasDivulgacaoRapida(catalogo, '', 'foto')), ['easy', ...ids(fotos)]);
  assert.equal(ctx.listarMidiasDivulgacaoRapida(catalogo, 'inexistente', 'ambos').length, 0);
  assert.equal(ctx.tipoMidiaDivulgacaoRapida({ ...fotos[0], mime_type: 'application/pdf' }), '');
  assert.equal(ctx.tipoMidiaDivulgacaoRapida({ ...fotos[0], arquivo_url: 'https://materiais.example/doc.PDF?download=1' }), '');
});

for (const [tipo, esperado] of [['ambos', 10], ['foto', 8], ['video', 5]]) {
  test(`seleção ${tipo} não mistura tipo não solicitado, respeita quantidade e não repete arquivos`, () => {
    const ctx = ambiente();
    const catalogo = ctx.organizarCatalogoDivulgacaoRapida(dados);
    const pool = ctx.listarMidiasDivulgacaoRapida(catalogo, 'onix', tipo);
    const escolhidos = ctx.sortearMidiasDivulgacaoRapida(pool, 10, tipo, () => 0);
    assert.equal(escolhidos.length, esperado);
    assert.equal(new Set(ids(escolhidos)).size, esperado);
    assert.ok(escolhidos.every(item => tipo === 'ambos' || ctx.tipoMidiaDivulgacaoRapida(item) === tipo));
    if (tipo === 'ambos') {
      const tres = ctx.sortearMidiasDivulgacaoRapida(pool, 3, tipo, () => 0);
      assert.deepEqual(new Set(Array.from(tres, ctx.tipoMidiaDivulgacaoRapida)), new Set(['foto', 'video']));
    }
  });
}

test('verifica os arquivos reais e preserva nomes únicos antes de entregar ao compartilhamento', async () => {
  const ctx = ambiente(async url => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': url.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' } }));
  const nomesUsados = new Map();
  const foto = await ctx.prepararArquivoMaterialDivulgacao(fotos[0], { tipoMidia: 'foto', nomesUsados });
  const outra = await ctx.prepararArquivoMaterialDivulgacao(fotos[0], { tipoMidia: 'foto', nomesUsados });
  const video = await ctx.prepararArquivoMaterialDivulgacao(videos[0], { tipoMidia: 'video', nomesUsados });
  assert.equal(foto.type, 'image/jpeg');
  assert.notEqual(foto.name, outra.name);
  assert.equal(video.type, 'video/mp4');
  await assert.rejects(ctx.prepararArquivoMaterialDivulgacao(videos[0], { tipoMidia: 'foto' }), /não corresponde/);
});

test('PDF disfarçado por extensão, tipo cadastrado ou cabeçalho HTTP não entra no atalho, e PDF manual continua aceito', async () => {
  const ctx = ambiente(async () => new Response('%PDF-1.5', { headers: { 'content-type': 'image/jpeg' } }));
  await assert.rejects(ctx.prepararArquivoMaterialDivulgacao(fotos[0], { tipoMidia: 'foto' }), /não corresponde/);
  const pdfManual = await ctx.prepararArquivoMaterialDivulgacao(pdf);
  assert.equal(pdfManual.type, 'application/pdf');
  assert.match(pdfManual.name, /\.pdf$/);
});
