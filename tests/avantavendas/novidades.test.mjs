import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const app = readFileSync(new URL('../../app/avantavendas/sistema/app.js', import.meta.url), 'utf8');

test('o aviso pertence ao botão Novidades antes e depois da mudança de posição', () => {
  const dadosLocais = new Map();
  const state = {
    usuario: { id: 'vendedor' },
    conteudosVendas: [
      { id: 'nova', pagina: 'novidades' },
      { id: 'relatorio', pagina: 'informacoes' },
    ],
  };
  let perfil = 'principal';
  const itens = [['dashboard', 'dashboard.png', 'Dashboard'], ['novidades', 'novidades.png', 'Novidades']];
  const menu = app.slice(app.indexOf('function renderMenuMobile()'));
  const funcoes = app.slice(app.indexOf('function conteudosPaginaVendas'), app.indexOf('function renderPublicacoes'));
  const novoAmbiente = (window = { location: { href: 'https://vendas.example/' } }, lote = []) => runInNewContext(`
    const novidadesVistasPorPerfil = new Map();
    const NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026 = lote;
    const conteudosSecundariosCarregados = true;
    const trocaContaVendasEmCurso = null;
    ${funcoes}
    ${menu.slice(0, menu.indexOf('\n}\n') + 3)}
    ({ renderMenuMobile, marcarNovidadesVistas });
  `, {
    state,
    URL,
    window,
    lote,
    localStorage: { getItem: (key) => dadosLocais.get(key), setItem: (key, value) => dadosLocais.set(key, value) },
    contaVendasDoContextoAtual: () => perfil,
    itensSalaBotoesOrdenados: () => itens,
    aniversariosHojeVendas: () => [],
    agendamentosHojeVendas: () => [],
    solicitacoesVozPendentes: () => [],
    estaSemRedeVendas: () => false,
    logoVendas: () => '',
    acoesCabecalhoSistema: () => '',
    iconeOrganizarSala: () => '',
    svgIconEstavel: () => '',
    escapeHtml: String,
  });

  const controles = (html) => [...html.matchAll(/data-sala-botao="([^"]+)"([^]*?)<\/button>/g)];
  const verificar = (ambiente, ordem, aviso) => {
    const botoes = controles(ambiente.renderMenuMobile());
    assert.deepEqual(botoes.map((botao) => botao[1]), ordem);
    assert.doesNotMatch(botoes.find((botao) => botao[1] === 'dashboard')[2], /data-novidades-contador/);
    assert.match(botoes.find((botao) => botao[1] === 'novidades')[2], aviso);
  };

  const ambiente = novoAmbiente();
  verificar(ambiente, ['dashboard', 'novidades'], /aria-label="1 novidade não lida">1<\/span>/);
  itens.reverse();
  state.organizandoSalaBotoes = true;
  verificar(ambiente, ['novidades', 'dashboard'], /aria-label="1 novidade não lida">1<\/span>/);

  ambiente.marcarNovidadesVistas();
  verificar(novoAmbiente(), ['novidades', 'dashboard'], /data-novidades-contador hidden/);

  state.conteudosVendas.push({ id: 'posterior', pagina: 'novidades' });
  verificar(ambiente, ['novidades', 'dashboard'], /aria-label="1 novidade não lida">1<\/span>/);

  const janelaLocal = {
    location: { href: 'http://127.0.0.1:3445/avantavendas?rever-novidades=1' },
    history: { replaceState: (_state, _title, url) => { janelaLocal.location.href = url.href; } },
  };
  const previa = novoAmbiente(janelaLocal, Array(13).fill({ id: 'nova', pagina: 'novidades' }));
  verificar(previa, ['novidades', 'dashboard'], /aria-label="13 novidades não lidas">13<\/span>/);
  previa.marcarNovidadesVistas();
  verificar(previa, ['novidades', 'dashboard'], /data-novidades-contador hidden/);

  perfil = 'outro';
  verificar(ambiente, ['novidades', 'dashboard'], /aria-label="2 novidades não lidas">2<\/span>/);
});

test('Novidades exibe as publicações mais recentes primeiro mesmo fora de ordem no cache', () => {
  const state = {
    conteudosVendas: [
      { id: 'antiga', pagina: 'novidades', criado_em: '2026-12-01T10:00:00Z' },
      { id: 'sem-data', pagina: 'novidades' },
      { id: 'recente', pagina: 'novidades', criado_em: '2026-12-06T18:00:00Z' },
      { id: 'intermediaria', pagina: 'novidades', criado_em: '2026-12-06T09:00:00Z' },
    ],
  };
  const funcao = app.slice(app.indexOf('function conteudosPaginaVendas'), app.indexOf('function leituraNovidades'));
  const ordenados = runInNewContext(funcao + "\nconteudosPaginaVendas('novidades')", { state, NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026: [] });
  assert.deepEqual(Array.from(ordenados, (item) => item.id), ['recente', 'intermediaria', 'antiga', 'sem-data']);
  assert.equal(state.conteudosVendas[0].id, 'antiga');
});

test('o lote aprovado tem 13 comunicados e mantém Divulgação rápida no fim do lote', () => {
  const lote = app.slice(app.indexOf('const NOVIDADES_AVANTAVENDAS_DEZEMBRO_2026'), app.indexOf('function apresentacaoTipoConteudoVendas'));
  const filtro = app.slice(app.indexOf('function conteudosPaginaVendas'), app.indexOf('function leituraNovidades'));
  const state = { conteudosVendas: [{ id: 'novo', pagina: 'novidades', criado_em: '2026-12-07T12:00:00Z' }] };
  const conteudos = runInNewContext(lote + filtro + "conteudosPaginaVendas('novidades')", { state });
  assert.equal(conteudos.length, 14);
  assert.equal(conteudos[0].id, 'novo');
  assert.equal(conteudos.at(-1).titulo, 'Divulgação rápida de materiais');
  assert.equal(new Set(conteudos.map((item) => item.id)).size, 14);
});
