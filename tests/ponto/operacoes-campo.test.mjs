import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { PGlite } from '@electric-sql/pglite';

test('o Ponto inicia a interface imperativa após a hidratação e o carregamento da sessão', async () => {
  const ler = (arquivo) => readFile(new URL(arquivo, import.meta.url), 'utf8');
  const [tela, scripts, direto, campo] = await Promise.all([
    ler('../../app/ponto/PontoTela.tsx'),
    ler('../../app/ponto/PontoScripts.tsx'),
    ler('../../app/ponto/page.tsx'),
    ler('../../app/recebimentos/colaborador/ponto/page.tsx'),
  ]);
  assert.match(direto, /return <PontoTela \/>/);
  assert.match(campo, /return <PontoTela \/>/);
  assert.match(tela, /<PontoScripts \/>/);
  assert.doesNotMatch(tela, /<script[^>]+ponto-app/);
  assert.match(scripts, /mobile-supabase\.js" strategy="afterInteractive" onReady=\{\(\) => setSupabasePronto\(true\)\}/);
  assert.match(scripts, /\{supabasePronto && <Script src="\/ponto-app\.js\?v=\d+" strategy="afterInteractive"/);
});

test('o PWA de campo reutiliza a sessão de origem e seus dois botões voltam ao login de colaboradores', async () => {
  const codigo = await readFile(new URL('../../public/ponto-app.js', import.meta.url), 'utf8');
  const base = '/recebimentos/colaborador';
  const caminho = base + '/ponto';
  const chaveLogin = 'avantalab:recebimentos:login-apos-ponto:v1';
  for (const acao of ['ponto-sair', 'ponto-trocar-sistema']) {
    const storage = new Map();
    const eventos = new Map();
    const atributos = {
      'data-campo-rota': caminho,
      'data-campo-retorno': base,
      'data-campo-login': chaveLogin,
      'data-campo-sessao': 'avantalab-recebimentos-colaborador-auth',
      'data-supabase-url': 'https://example.invalid',
      'data-supabase-anon-key': 'chave-de-teste',
    };
    const root = { getAttribute: (nome) => atributos[nome], innerHTML: '' };
    let destino;
    let saiu = false;
    runInNewContext(codigo, {
      AbortController, setTimeout, clearTimeout, setInterval: () => 1, clearInterval: () => {},
      navigator: { userAgent: '' },
      localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
      window: {
        location: { pathname: caminho, replace: (url) => { destino = url; } },
        addEventListener: () => {},
        supabase: { createClient: (_url, _chave, opcoes) => {
          assert.equal(opcoes.auth.storageKey, atributos['data-campo-sessao']);
          return { auth: {
            getSession: async () => ({ data: { session: { access_token: 'sessao-colaborador' } } }),
            signInWithPassword: () => assert.fail('O Ponto não deve pedir a senha própria'),
            signOut: async (opts) => { assert.equal(opts.scope, 'local'); saiu = true; },
          } };
        } },
      },
      document: {
        addEventListener: () => {}, querySelector: () => null,
        getElementById: (id) => id === 'ponto-root' ? root : root.innerHTML.includes(`id="${id}"`) ? {
          addEventListener: (evento, fn) => eventos.set(`${id}:${evento}`, fn),
        } : null,
      },
      fetch: async (url, opcoes) => {
        assert.equal(opcoes.headers.Authorization, 'Bearer sessao-colaborador');
        if (url === '/api/ponto/campo') {
          assert.equal(JSON.parse(opcoes.body).acao, 'contexto');
          return Response.json({ funcionario: { nome: 'Pessoa Teste', ativo: true, empresa_id: 'empresa' }, empresa: { id: 'empresa', nome: 'Empresa Teste' }, configuracao: null, hoje: [] });
        }
        assert.match(url, /^\/api\/ponto\/reconhecimento-facial\/status/);
        return Response.json({ ativo: false, podeCadastrar: false });
      },
    });
    for (let i = 0; i < 10 && !eventos.has(`${acao}:click`); i++) {
      await new Promise((resolve) => setImmediate(resolve));
    }
    assert.match(root.innerHTML, /Olá, Pessoa/);
    assert.doesNotMatch(root.innerHTML, /ponto-senha/);
    await eventos.get(`${acao}:click`)();
    assert.equal(saiu, true);
    assert.equal(storage.get(chaveLogin), '1');
    assert.equal(destino, base);
  }
});

test('o vínculo de campo respeita empresa, CPF, concessão ativa e a identidade original da marcação', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create schema auth;
      create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create table ponto_funcionarios (id uuid primary key, user_id uuid, empresa_id uuid, cpf text, ativo boolean, dias_trabalho smallint[]);
      create table recebimentos_colaboradores (user_id uuid, empresa_id uuid, cpf text, ativo boolean,
        pode_recebimentos boolean default false, pode_servicos boolean default false, pode_agendamentos boolean default false);
      create table usuarios_empresa (user_id uuid, empresa_id uuid, perfil text, status text);
      create table empresa_modulos (empresa_id uuid, modulo_id text, ativo boolean);
      create table ponto_config (empresa_id uuid, latitude float8, longitude float8, raio_m integer);
      create table ponto_registros (id uuid primary key default gen_random_uuid(), empresa_id uuid, user_id uuid, tipo text,
        latitude float8, longitude float8, precisao_m float8, dispositivo text, distancia_m float8, registrado_em timestamptz default now(),
        dia date default ((now() at time zone 'America/Sao_Paulo')::date));
      create table ponto_facial_verificacoes (id uuid primary key, empresa_id uuid, funcionario_user_id uuid,
        sessao_provedor_id text, tipo text, status text, ponto_registro_id uuid, concluido_em timestamptz);
    `);
    await db.exec(await readFile(new URL('../../supabase/migrations/20261130223000_operacoes_campo_controle_ponto.sql', import.meta.url), 'utf8'));
    const empresa = '10000000-0000-0000-0000-000000000001';
    const outra = '10000000-0000-0000-0000-000000000002';
    const ator = '20000000-0000-0000-0000-000000000001';
    const funcionario = '20000000-0000-0000-0000-000000000002';
    const cadastro = '30000000-0000-0000-0000-000000000001';
    await db.query("insert into recebimentos_colaboradores (user_id, empresa_id, cpf, ativo) values ($1, $2, '11122233344', true)", [ator, empresa]);
    await db.query("insert into usuarios_empresa values ($1, $2, 'funcionario_ponto', 'ativo')", [funcionario, empresa]);
    await db.query("insert into empresa_modulos values ($1, 'ponto', true), ($1, 'recebimentos_presencial', true)", [empresa]);
    await db.query("insert into ponto_funcionarios values ($1, $2, $3, '11122233344', true, '{}')", [cadastro, funcionario, empresa]);
    await db.query('insert into ponto_config values ($1, -23, -46, 100)', [empresa]);
    const resolver = async (perfil = empresa) => (await db.query('select ponto_funcionario_de_campo($1, $2) as id', [ator, perfil])).rows[0].id;
    assert.equal(await resolver(), null);
    await db.query('update recebimentos_colaboradores set ponto_funcionario_id = $1', [cadastro]);
    assert.equal(await resolver(), funcionario);
    assert.equal(await resolver(outra), null);
    await db.exec("update ponto_funcionarios set cpf = '99999999999'");
    assert.equal(await resolver(), null);
    await db.exec("update ponto_funcionarios set cpf = '11122233344'");
    await db.exec('update ponto_funcionarios set ativo = false');
    assert.equal(await resolver(), null);
    await db.exec('update ponto_funcionarios set ativo = true');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [ator]);
    assert.equal((await db.query('select recebimentos_e_colaborador($1) as permitido', [empresa])).rows[0].permitido, false);

    await db.exec('set role authenticated');
    await assert.rejects(resolver, /permission denied/);
    await db.exec('reset role');
    const registrar = (tipo, facial, lat = -23) => db.query(
      "select id from ponto_registrar_de_campo($1, $2, $3, $4, $5, -46, 8, 'teste', $6, true)",
      [ator, empresa, funcionario, tipo, lat, facial],
    );
    await assert.rejects(registrar('entrada', null), /Confirme sua identidade/);
    await assert.rejects(registrar('entrada', null, -24), /Aproxime-se/);
    await db.query("insert into ponto_facial_verificacoes values (gen_random_uuid(), $1, $2, 'sessao-aprovada', 'marcacao', 'aprovada', null, now())", [empresa, funcionario]);
    const entrada = (await registrar('entrada', 'sessao-aprovada')).rows[0].id;
    assert.equal((await registrar('entrada', 'sessao-aprovada')).rows[0].id, entrada);
    await assert.rejects(registrar('saida', 'sessao-aprovada'), /Confirme sua identidade/);
    assert.deepEqual((await db.query('select empresa_id, user_id from ponto_registros')).rows, [{ empresa_id: empresa, user_id: funcionario }]);
    await db.exec('update recebimentos_colaboradores set ponto_funcionario_id = null');
    await assert.rejects(registrar('saida', null), /Acesso ao Controle de ponto indisponível/);
  } finally { await db.close(); }
});
