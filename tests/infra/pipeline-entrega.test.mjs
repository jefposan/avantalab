import assert from 'node:assert/strict';
import {createHash,generateKeyPairSync,randomBytes} from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { ambienteTeste, arquivosTeste, concorrenciaTestes } from '../../scripts/executar-testes.mjs';
import { conferirBuildTecnicoPonto, metadadosGitProducao, conferirPrimeiraProducaoAvantaVendas, conferirPublicacaoConjuntaGestao, conferirPrimeiraProducaoCustos, comTrava, conferirBase, conferirBuildProjeto, conferirFila, conferirIdentificacao, conferirPrimeiraProducaoAvantaPrecos, conferirProducaoDoDominio, publicar } from '../../scripts/publicar-vercel.mjs';

test('Enhanced expressamente autorizada mantém limites exatos e build completo',()=>{
 const resourceConfig={buildMachineSelection:'elastic',buildMachineType:'enhanced',elasticBuildMachine:{label:'enhanced',cores:8,memory:16384}};
 assert.doesNotThrow(()=>conferirBuildProjeto({resourceConfig,buildCommand:'npm run build'}));
 for(const change of [{cores:16},{memory:32768},{label:'turbo'}])assert.throws(()=>conferirBuildProjeto({resourceConfig:{...resourceConfig,elasticBuildMachine:{...resourceConfig.elasticBuildMachine,...change}}}),/bloqueado/);
 assert.throws(()=>conferirBuildProjeto({resourceConfig,buildCommand:'next build'}),/bloqueado/);
 assert.doesNotThrow(()=>conferirBuildProjeto({resourceConfig:{...resourceConfig,buildMachineSelection:'fixed'}}));
});

const root = resolve(import.meta.dirname, '../..');
test('base é o deployment READY do domínio oficial, não uma tentativa de publicação falha',()=>{
 const projectId='prj_AiYSXppfsqysQ4z0khaxb7EOFJP3';
 const alias={alias:'avantalab.com.br',projectId,deploymentId:'dpl_real',deployment:{id:'dpl_real'}};
 const ready={id:'dpl_real',projectId,readyState:'READY'};
 assert.doesNotThrow(()=>conferirBase({baseDeploymentId:'dpl_real'},conferirProducaoDoDominio(alias,ready)));
 assert.throws(()=>conferirBase({baseDeploymentId:'dpl_falho'},conferirProducaoDoDominio(alias,ready)),/base de produção mudou/);
 for(const bad of [{...ready,readyState:'ERROR'},{...ready,readyState:'BUILDING'},{...ready,id:'outro'},{...ready,projectId:'outro'}])assert.throws(()=>conferirProducaoDoDominio(alias,bad),/bloqueado/);
 for(const bad of [{...alias,alias:'outro.com.br'},{...alias,projectId:'outro'},{...alias,deploymentId:'outro'},{...alias,deployment:null}])assert.throws(()=>conferirProducaoDoDominio(bad,ready),/bloqueado/);
});
async function temporario(acao) {
  const pasta = await mkdtemp(resolve(tmpdir(), 'avanta-pipeline-test-'));
  try { return await acao(pasta); } finally { await rm(pasta, { recursive: true }); }
}

test('concorrência limitada usa dois processos em dois núcleos, sem aumentar a máquina', () => {
  assert.equal(concorrenciaTestes(undefined, 2, {}), 2);
  assert.equal(concorrenciaTestes(undefined, 1, {}), 1);
  assert.equal(concorrenciaTestes('1', 8, {}), 1);
  assert.equal(concorrenciaTestes(undefined, 8, {}), 2);
  for (const valor of ['0', '3', '4', '7', '8', 'texto', '']) assert.throws(() => concorrenciaTestes(valor, 8, {}), /1 ou 2/);
});

test('Vercel aproveita a máquina existente com teto de quatro e orçamento de memória', () => {
  const gib=1024**3, vercel={VERCEL:'1'};
  assert.equal(concorrenciaTestes(undefined,8,vercel,16*gib),4);
  assert.equal(concorrenciaTestes(undefined,4,vercel,8*gib),2);
  assert.equal(concorrenciaTestes(undefined,1,vercel,16*gib),1);
  assert.equal(concorrenciaTestes(undefined,8,vercel,6*gib),1);
  assert.equal(concorrenciaTestes(undefined,8,vercel,NaN),2);
  assert.equal(concorrenciaTestes(undefined,30,vercel,60*gib),4);
  assert.equal(concorrenciaTestes('2',8,vercel,16*gib),2);
  assert.equal(concorrenciaTestes('3',8,vercel,16*gib),3);
  assert.equal(concorrenciaTestes('4',8,vercel,8*gib),2);
  assert.equal(concorrenciaTestes(undefined,8,{VERCEL:'true'},16*gib),2);
  for(const valor of ['0','5','8','2.5','texto','']) assert.throws(()=>concorrenciaTestes(valor,8,vercel,16*gib),/1, 2, 3 ou 4/);
});

test('descoberta não perde testes na raiz/profundos, não segue symlink e recusa seleção vazia/externa', () => temporario(async pasta => {
  await mkdir(resolve(pasta, 'tests/a/b'), { recursive: true });
  for (const file of ['tests/raiz.test.mjs', 'tests/a/b/profundo.test.mjs', 'tests/a/helper.mjs']) await writeFile(resolve(pasta, file), '');
  await symlink(resolve(pasta, 'tests/raiz.test.mjs'), resolve(pasta, 'tests/link.test.mjs'));
  assert.equal(arquivosTeste(pasta).length, 2);
  assert.equal(arquivosTeste(pasta, ['tests', 'tests/raiz.test.mjs']).length, 2);
  assert.throws(() => arquivosTeste(pasta, ['package.json']), /dentro de tests/);
  assert.throws(() => arquivosTeste(pasta, ['tests/a/helper.mjs']), /Nenhum/);
  assert.throws(() => arquivosTeste(pasta, ['tests/ausente.test.mjs']), /não encontrado/);
  assert.throws(() => arquivosTeste(pasta, ['tests/link.test.mjs']), /simbólicos/);
}));

test('não cria cache extra de aprovação/compilação; cobertura desativa opt-in externo', () => {
  const normal = ambienteTeste({});
  assert.equal(normal.NODE_COMPILE_CACHE, undefined);
  assert.equal(ambienteTeste({ NODE_COMPILE_CACHE: '/opt-in-explicito' }).NODE_COMPILE_CACHE, '/opt-in-explicito');
  const cobertura = ambienteTeste({ NODE_V8_COVERAGE: '/coverage', NODE_COMPILE_CACHE: '/antigo' });
  assert.equal(cobertura.NODE_COMPILE_CACHE, undefined);
  assert.equal(cobertura.NODE_DISABLE_COMPILE_CACHE, '1');
  assert.equal(ambienteTeste({ NODE_DISABLE_COMPILE_CACHE: '1' }).NODE_COMPILE_CACHE, undefined);
  assert.equal(ambienteTeste({ NODE_TEST_CONTEXT: 'child-v8' }).NODE_TEST_CONTEXT, undefined);
});

test('falha real em assert propaga saída não zero; nenhum teste é pulado pelo runner', () => temporario(async pasta => {
  await mkdir(resolve(pasta, 'tests'));
  await writeFile(resolve(pasta, 'tests/falha.test.mjs'), "import test from 'node:test'; import assert from 'node:assert/strict'; test('falha proposital',()=>assert.equal(1,2));");
  const r = spawnSync(process.execPath, [resolve(root, 'scripts/executar-testes.mjs')], { cwd: pasta, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /falha proposital/);
}));

test('tipagem mantém todo app e tipos Next, removendo só raízes de artefatos', () => {
  const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile).config;
  const lido = ts.parseJsonConfigFileContent(config, ts.sys, root);
  assert.equal(lido.errors.length, 0);
  assert.ok(lido.fileNames.some(f => f.endsWith('/app/gestao/page.tsx')));
  assert.ok(lido.fileNames.some(f => f.endsWith('/app/lib/acessos-usuario-servidor.ts')));
  assert.ok(config.include.includes('.next/types/**/*.ts'));
  assert.equal(config.compilerOptions.strict, true);
  assert.ok(!lido.fileNames.some(f => /\/(outputs|output|native|ios|android)\//.test(f)));
});

test('build obrigatório continua com suíte completa, validadores e Next; sem salto de TypeScript', async () => {
  const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.test, 'node scripts/executar-testes.mjs');
  assert.match(pkg.scripts.build, /npm test/);
  for (const nome of ['padrao-avanta', 'conhecimento-ava', 'acesso-mobile', 'acesso-web', 'notificacoes-perfil']) assert.ok(pkg.scripts.build.includes('verificar-' + nome));
  assert.match(pkg.scripts.build, /next build --webpack$/);
  assert.doesNotMatch(await readFile(resolve(root, 'next.config.ts'), 'utf8'), /ignoreBuildErrors\s*:\s*true/);
});

test('fila bloqueia segundo envio, não cancela trabalho e falha fechada em resposta inválida', () => {
  for (const state of ['BUILDING', 'QUEUED', 'INITIALIZING']) assert.throws(() => conferirFila({ deployments: [{ state }] }), /andamento/);
  assert.throws(() => conferirFila({}), /bloqueado/);
  assert.doesNotThrow(() => conferirFila({ deployments: [{ state: 'READY' }, { state: 'ERROR' }] }));
});

test('produção exige base atual; pacote antigo não sobrescreve uma entrega concorrente', () => {
  const atual = { targets: { production: { id: 'dpl_atual' } } };
  assert.doesNotThrow(() => conferirBase({ baseDeploymentId: 'dpl_atual' }, atual));
  assert.throws(() => conferirBase({ baseDeploymentId: 'dpl_anterior' }, atual), /base de produção/);
  assert.throws(() => conferirBase({}, atual), /base de produção/);
  assert.throws(() => conferirBase({ baseDeploymentId: 'dpl_atual' }, {}), /base de produção/);
});

test('configuração remota não pode dispensar o gate nem elevar a máquina por este fluxo', () => {
  const base = { resourceConfig: { buildMachineType: 'basic' }, buildCommand: null };
  assert.doesNotThrow(() => conferirBuildProjeto(base));
  assert.doesNotThrow(() => conferirBuildProjeto({ ...base, buildCommand: 'npm run build' }));
  assert.throws(() => conferirBuildProjeto({ ...base, buildCommand: 'next build' }), /bloqueado/);
  assert.throws(() => conferirBuildProjeto({ ...base, resourceConfig: { buildMachineType: 'turbo' } }), /bloqueado/);
  assert.throws(() => conferirBuildProjeto({}), /bloqueado/);
});

test('Elastic/Standard existente é aceito sem alteração remota nem dispensa do build completo', () => {
  const atual = { resourceConfig: { buildMachineType: 'standard', buildMachineSelection: 'elastic', elasticConcurrencyEnabled: true, elasticBuildMachine: { label: 'standard', cores: 4, memory: 8192 } }, buildCommand: null };
  const original = structuredClone(atual);
  assert.doesNotThrow(() => conferirBuildProjeto(atual));
  assert.doesNotThrow(() => conferirBuildProjeto({ ...atual, buildCommand: 'npm run build' }));
  assert.deepEqual(atual, original);
  for (const buildCommand of ['next build', 'npm test', 'npm run build -- --ignore-errors']) {
    assert.throws(() => conferirBuildProjeto({ ...atual, buildCommand }), /bloqueado/);
  }
  for (const elasticBuildMachine of [undefined, { label: 'turbo', cores: 30, memory: 61440 }, { label: 'standard', cores: 8, memory: 8192 }, { label: 'standard', cores: 4, memory: 16384 }]) {
    assert.throws(() => conferirBuildProjeto({ ...atual, resourceConfig: { ...atual.resourceConfig, elasticBuildMachine } }), /bloqueado/);
  }
  assert.throws(() => conferirBuildProjeto({ ...atual, resourceConfig: { ...atual.resourceConfig, buildMachineSelection: 'fixed' } }), /bloqueado/);
});

test('trava é exclusiva, preserva trava existente e libera em sucesso ou erro', () => temporario(async pasta => {
  const lock = resolve(pasta, 'envio.lock');
  await comTrava(lock, async () => assert.rejects(comTrava(lock, async () => {}), /Outro envio/));
  await assert.rejects(comTrava(lock, async () => { throw Error('falha controlada'); }), /controlada/);
  await comTrava(lock, async () => {});
}));

test('snapshot exige versão/resumo e rejeita segredos; raiz compartilhada nunca é enviada', async () => {
  const resumo = '3.2.0.85 — Infraestrutura: build seguro';
  assert.doesNotThrow(() => conferirIdentificacao('3.2.0.85', resumo, ['app/page.tsx']));
  for (const file of ['.env.local', 'pasta/.env', '.backups/db.sql', 'certificado.p12']) assert.throws(() => conferirIdentificacao('3.2.0.85', resumo, [file]), /sensíveis/);
  assert.throws(() => conferirIdentificacao('3.2.0.85', 'resumo sem versão', []), /identificação/);
  await assert.rejects(publicar({ pasta: root, executar: () => { throw Error('Não chamar rede'); } }), /checkout compartilhado/);
});

test('upload simulado conserva build remoto, identificação visível e preview por padrão', () => temporario(async pasta => {
  pasta = await realpath(pasta);
  await mkdir(resolve(pasta, '.vercel'));
  await mkdir(resolve(pasta, 'app/lib'), { recursive: true });
  await writeFile(resolve(pasta, '.vercel/project.json'), JSON.stringify({ projectId: 'prj_AiYSXppfsqysQ4z0khaxb7EOFJP3', orgId: 'team_4AGRJbnDI1pfFrCMbqZM0U6U' }));
  await writeFile(resolve(pasta, 'app/lib/version.ts'), "export const APP_VERSION = '3.2.0.85';");
  await writeFile(resolve(pasta, 'package.json'), JSON.stringify({ scripts: { build: 'npm test && next build', test: 'node scripts/executar-testes.mjs' } }));
  const resumo = '3.2.0.85 — Infraestrutura: build seguro', chamadas = [];
  const executar = async (bin, args) => {
    chamadas.push({ bin, args });
    if (bin === 'git') {
      const chave = args.join(' ');
      return { stdout: chave === 'rev-parse --show-toplevel' ? pasta : chave === 'status --porcelain' ? '' : chave === 'rev-parse HEAD' ? 'pipeline-fixture-unico' : chave === 'ls-files -z' ? 'app/lib/version.ts' : resumo };
    }
    if (args[0] === 'deploy') return { stdout: 'https://fixture-pipeline.vercel.app' };
    if (args[1].startsWith('/v6/')) return { stdout: JSON.stringify({ deployments: [] }) };
    if (args[1].startsWith('/v9/')) return { stdout: JSON.stringify({ resourceConfig: { buildMachineType: 'basic' }, buildCommand: null }) };
    return { stdout: JSON.stringify({ id: 'dpl_simulado', projectId: 'prj_AiYSXppfsqysQ4z0khaxb7EOFJP3', readyState: 'BUILDING', meta: { githubCommitMessage: resumo } }) };
  };
  const recibo = await publicar({ pasta, cli: 'vercel-simulado', executar });
  assert.equal(recibo.estado, 'BUILDING');
  assert.equal(recibo.destino, 'preview');
  assert.equal(recibo.identificacaoConferida, true);
  const envio = chamadas.find(c => c.args[0] === 'deploy').args;
  for (const proibido of ['--prod', '--prebuilt', '--force', '--turbo']) assert.ok(!envio.includes(proibido));
  assert.ok(chamadas.every(c => c.bin === 'git' || c.args[0] === 'api' || c.args[0] === 'deploy'));
  assert.ok(chamadas.filter(c => c.args[0] === 'api').every(c => !c.args.some(a => /^(POST|PATCH|PUT|DELETE)$/.test(a))));
  assert.ok(envio.includes('--no-wait'));
  assert.ok(envio.includes('--environment'));assert.equal(envio[envio.indexOf('--environment')+1],'preview');
  assert.ok(envio.includes('githubCommitMessage=' + resumo));
}));

test('produção identifica main e GitHub completos, recusa metadados parciais de CLI', async()=>{
 const {metadadosGitProducao,conferirMetadadosGitProducao}=await import('../../scripts/publicar-vercel.mjs');
 const expected={mensagem:'3.2.0.443 — Vendas e Serviços: foco e consulta',hash:'a'.repeat(40)};
 const meta=metadadosGitProducao(expected);
 assert.equal(meta.githubCommitRef,'main');assert.equal(meta.githubDeployment,'1');assert.equal(meta.githubCommitRepo,'avantalab');
 assert.equal(conferirMetadadosGitProducao(meta,expected),true);
 for(const key of Object.keys(meta)){const partial={...meta};delete partial[key];assert.equal(conferirMetadadosGitProducao(partial,expected),false,key);}
 assert.equal(conferirMetadadosGitProducao({...meta,githubCommitRef:'codex/rascunho'},expected),false);
});

test('produção isolada confirma somente o domínio e o deployment do projeto de Anúncios', () => {
 const destino = { dominio: 'avanta-anuncios-marketplaces.vercel.app', projeto: 'prj_anuncios' };
 const alias = { alias: destino.dominio, projectId: destino.projeto, deploymentId: 'dpl_anuncios', deployment: { id: 'dpl_anuncios' } };
 const deployment = { id: 'dpl_anuncios', projectId: destino.projeto, readyState: 'READY' };
 assert.deepEqual(conferirProducaoDoDominio(alias, deployment, destino), { targets: { production: { id: deployment.id } } });
 assert.throws(() => conferirProducaoDoDominio({ ...alias, alias: 'avantalab.com.br' }, deployment, destino), /envio bloqueado/);
 assert.throws(() => conferirProducaoDoDominio(alias, { ...deployment, projectId: 'prj_gestao' }, destino), /envio bloqueado/);
});


test('primeiro AvantaPreços exige projeto correto, sem Git nem produção anterior', () => {
 const projeto = { id: 'prj_jMbhQZ4EBNPHw6ijXhEDISIn1qFW', name: 'avanta-precos', targets: {} };
 const manifesto = { baseDeploymentId: null };
 assert.doesNotThrow(() => conferirPrimeiraProducaoAvantaPrecos(manifesto, projeto, {deployments: []}));
 assert.throws(() => conferirPrimeiraProducaoAvantaPrecos(manifesto, {...projeto, link: {}}, {deployments: []}));
 assert.throws(() => conferirPrimeiraProducaoAvantaPrecos(manifesto, projeto, {deployments: [{target: 'production', readyState: 'READY'}]}));
 assert.throws(() => conferirPrimeiraProducaoAvantaPrecos(manifesto, {...projeto, targets:{production: {id:'dpl_antigo'}}}, {deployments: []}));
 assert.throws(() => conferirPrimeiraProducaoAvantaPrecos({}, projeto, {deployments: []}));
});

test('preview do PWA usa somente seu projeto e mantém gate remoto e promoção desativada', () => temporario(async pasta => {
  pasta = await realpath(pasta);
  await mkdir(resolve(pasta, '.vercel'));
  await mkdir(resolve(pasta, 'app/lib'), { recursive: true });
  await writeFile(resolve(pasta, '.vercel/project.json'), JSON.stringify({ projectId: 'prj_RczSTdcjz7AQ0cewzVoWiVZIL6Kw', orgId: 'team_4AGRJbnDI1pfFrCMbqZM0U6U' }));
  await writeFile(resolve(pasta, 'app/lib/version.ts'), "export const APP_VERSION = '3.2.0.85';");
  await writeFile(resolve(pasta, 'package.json'), JSON.stringify({ scripts: { build: 'npm test && next build', test: 'node scripts/executar-testes.mjs' } }));
  await mkdir(resolve(pasta, 'services/saldao-aline'), {recursive: true});
  await writeFile(resolve(pasta, 'services/saldao-aline/vercel.json'), JSON.stringify({buildCommand: 'npm test && npm run build'}));
  await writeFile(resolve(pasta, 'services/saldao-aline/package.json'), JSON.stringify({scripts:{test:'node --test handler.test.mjs',build:'node copiar-ativos.mjs && next build --webpack'}}));
  const resumo = '3.2.0.85 — Infraestrutura: build seguro', chamadas = [];
  const executar = async (bin, args) => {
    chamadas.push({ bin, args });
    if (bin === 'git') {
      const chave = args.join(' ');
      return { stdout: chave === 'rev-parse --show-toplevel' ? pasta : chave === 'status --porcelain' ? '' : chave === 'rev-parse HEAD' ? 'pipeline-fixture-unico' : chave === 'ls-files -z' ? 'app/lib/version.ts' : resumo };
    }
    if (args[0] === 'deploy') return { stdout: 'https://fixture-pipeline.vercel.app' };
    if (args[1].startsWith('/v6/')) return { stdout: JSON.stringify({ deployments: [] }) };
    if (args[1].startsWith('/v9/')) return { stdout: JSON.stringify({ id: 'prj_RczSTdcjz7AQ0cewzVoWiVZIL6Kw', name: 'avanta-saldao-aline', rootDirectory: 'services/saldao-aline', sourceFilesOutsideRootDirectory: true, resourceConfig: { buildMachineType: 'basic' }, buildCommand: null }) };
    return { stdout: JSON.stringify({ id: 'dpl_simulado', projectId: 'prj_RczSTdcjz7AQ0cewzVoWiVZIL6Kw', readyState: 'BUILDING', meta: { githubCommitMessage: resumo } }) };
  };
  const recibo = await publicar({ pasta, saldao:true, cli: 'vercel-simulado', executar });
  assert.equal(recibo.estado, 'BUILDING');
  assert.equal(recibo.destino, 'preview');
  assert.equal(recibo.identificacaoConferida, true);
  const envio = chamadas.find(c => c.args[0] === 'deploy').args;
  for (const proibido of ['--prod', '--prebuilt', '--force', '--turbo']) assert.ok(!envio.includes(proibido));
  assert.ok(chamadas.every(c => c.bin === 'git' || c.args[0] === 'api' || c.args[0] === 'deploy'));
  assert.ok(chamadas.filter(c => c.args[0] === 'api').every(c => !c.args.some(a => /^(POST|PATCH|PUT|DELETE)$/.test(a))));
  assert.ok(envio.includes('--no-wait'));
  assert.ok(envio.includes('--environment'));assert.equal(envio[envio.indexOf('--environment')+1],'preview');
  assert.ok(envio.includes('githubCommitMessage=' + resumo));
}));

test('preview AvantaVendas empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — AvantaVendas: preparar separação';
 try{
  for(const d of ['app/lib','services/avantavendas','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/avantavendas/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/avantavendas/*.test.mjs && node scripts/gerar-vendas-otimizado.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/avantavendas/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-avantavendas.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_1oYfhD38clekjyxQl2FJex5dYn16',name:'avanta-avantavendas',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_1oYfhD38clekjyxQl2FJex5dYn16',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloAvantaVendas:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/avantavendas/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

 test('primeira produção AvantaVendas admite só tentativa cancelada comprovada e nunca produção existente',()=>{
 const project={id:'prj_1oYfhD38clekjyxQl2FJex5dYn16',name:'avanta-avantavendas',targets:{production:{id:'cancelada'}}};
 const attempt={id:'cancelada',projectId:project.id,readyState:'CANCELED',aliasAssigned:false,alias:[]};
 const queue={deployments:[{target:'production',readyState:'CANCELED',alias:[]}]};
 const check=(p=project,q=queue,a=attempt)=>conferirPrimeiraProducaoAvantaVendas({baseDeploymentId:null},p,q,a);
 assert.doesNotThrow(()=>check());
 for(const patch of [{readyState:'READY'},{readyState:'BUILDING'},{aliasAssigned:true},{id:'outra'},{projectId:'outro'},{alias:['avanta-avantavendas.vercel.app']}])assert.throws(()=>check(project,queue,{...attempt,...patch}));
 assert.throws(()=>check(project,{deployments:[{target:'production',readyState:'READY'}]}));
 assert.throws(()=>check({...project,link:{repo:'qualquer'}}));
 assert.throws(()=>check(project,queue,null));
 });

test('preview Custos empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Custos: preparar separação';
 try{
  for(const d of ['app/lib','services/custos-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/custos-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/custos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/custos-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-custos-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',name:'avanta-custos',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloCustos:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/custos-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('publicação conjunta bloqueia Gestão até liberar o lote e não bloqueia pacotes sem plano',()=>{
 assert.throws(()=>conferirPublicacaoConjuntaGestao({gestaoPublicacaoConjuntaLiberada:false}),/entrega conjunta/);
 assert.throws(()=>conferirPublicacaoConjuntaGestao({}),/entrega conjunta/);
 assert.doesNotThrow(()=>conferirPublicacaoConjuntaGestao({gestaoPublicacaoConjuntaLiberada:true}));
 assert.doesNotThrow(()=>conferirPublicacaoConjuntaGestao(null));
});
test('primeira produção Custos exige destino correto sem produção, vínculo Git ou domínio ativo',()=>{
 const p={id:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',name:'avanta-custos'};
 const check=(project=p,queue={deployments:[]})=>conferirPrimeiraProducaoCustos({baseDeploymentId:null},project,queue);
 assert.doesNotThrow(()=>check());
 for(const patch of [{id:'outro'},{name:'outro'},{targets:{production:{id:'dpl'}}},{link:{repo:'avantalab'}}])assert.throws(()=>check({...p,...patch}));
 assert.throws(()=>check(p,{deployments:[{target:'production'}]}));
 assert.throws(()=>check(p,{deployments:[{alias:['avanta-custos.vercel.app']}]}));
});

test('Custos conserva a tentativa inicial cancelada sem tratá-la como produção servida',()=>{
 const p={id:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',name:'avanta-custos',targets:{production:{id:'cancelada'}}};
 const q={deployments:[{target:'production',readyState:'CANCELED',alias:[]}]};
 const attempt={id:'cancelada',projectId:p.id,readyState:'CANCELED',aliasAssigned:false,alias:[]};
 assert.doesNotThrow(()=>conferirPrimeiraProducaoCustos({baseDeploymentId:null},p,q,attempt));
 for(const patch of [{id:'outra'},{readyState:'READY'},{aliasAssigned:true},{alias:['avanta-custos.vercel.app']},{projectId:'outro'}])assert.throws(()=>conferirPrimeiraProducaoCustos({baseDeploymentId:null},p,q,{...attempt,...patch}));
});

test('preview Projetos empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Projetos: preparar separação';
 try{
  for(const d of ['app/lib','services/projetos-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/projetos-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/projetos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/projetos-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-projetos-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',name:'avanta-projetos',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloProjetos:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/projetos-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('cancelamento imediato atua somente no preview Projetos criado neste envio',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Projetos: preparar separação';
 try{
  for(const d of ['app/lib','services/projetos-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/projetos-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/projetos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/projetos-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-projetos-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',name:'avanta-projetos',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   if(args[1]?.startsWith('/v12/'))return {stdout:JSON.stringify({id:'dpl_mock',readyState:'CANCELED'})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:'production',projectId:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',readyState:'BUILDING',meta:{githubCommitMessage:resumo,githubCommitSha:'a'.repeat(40)}})};
  };
  await assert.rejects(()=>publicar({pasta:source,moduloProjetos:true,cli:'vercel-mock',executar}),/identificação não confirmada/);assert.equal(calls.filter(c=>c.args[1]?.startsWith('/v12/')).length,1);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/projetos-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('preview não cancela deployment de outro projeto',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Projetos: preparar separação';
 try{
  for(const d of ['app/lib','services/projetos-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/projetos-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/projetos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/projetos-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-projetos-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',name:'avanta-projetos',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   if(args[1]?.startsWith('/v12/'))return {stdout:JSON.stringify({id:'dpl_mock',readyState:'CANCELED'})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:'production',projectId:'prj_outro',readyState:'BUILDING',meta:{githubCommitMessage:resumo,githubCommitSha:'a'.repeat(40)}})};
  };
  await assert.rejects(()=>publicar({pasta:source,moduloProjetos:true,cli:'vercel-mock',executar}),/identificação não confirmada/);assert.equal(calls.filter(c=>c.args[1]?.startsWith('/v12/')).length,0);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/projetos-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('preview não cancela deployment com SHA divergente',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Projetos: preparar separação';
 try{
  for(const d of ['app/lib','services/projetos-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/projetos-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/projetos-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/projetos-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-projetos-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',name:'avanta-projetos',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   if(args[1]?.startsWith('/v12/'))return {stdout:JSON.stringify({id:'dpl_mock',readyState:'CANCELED'})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:'production',projectId:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',readyState:'BUILDING',meta:{githubCommitMessage:resumo,githubCommitSha:'b'.repeat(40)}})};
  };
  await assert.rejects(()=>publicar({pasta:source,moduloProjetos:true,cli:'vercel-mock',executar}),/identificação não confirmada/);assert.equal(calls.filter(c=>c.args[1]?.startsWith('/v12/')).length,0);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/projetos-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('preview Crm empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Crm: preparar separação';
 try{
  for(const d of ['app/lib','services/crm-web','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/crm-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/crm-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/crm-web/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-crm-web.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_XLNc3um4WHa1AB0IFwxrOIt7d917',name:'avanta-crm',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_XLNc3um4WHa1AB0IFwxrOIt7d917',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloCrm:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/crm-web/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('preview Gestão Mobile empacota só seu destino, mantém gate e não promove produção',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-app-publicacao-test-'));const source=await realpath(base),output=join(source,'isolado');const calls=[];const resumo='3.4.0.122 — Gestão Mobile: preparar separação';
 try{
  for(const d of ['app/lib','services/gestao-mobile','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.122';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/gestao-mobile/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(output,'vercel.json'),JSON.stringify({buildCommand:'node --test services/gestao-mobile/*.test.mjs && node scripts/gerar-mobile-otimizado.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const executar=async(bin,args)=>{calls.push({bin,args});if(bin==='git'){const key=args.join(' ');return {stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':resumo};}
   if(bin===process.execPath&&args[0]==='services/gestao-mobile/package-build.mjs')return {stdout:output};
   if(args[0]==='deploy')return {stdout:'https://fixture-gestao-mobile.vercel.app'};
   if(args[1]?.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
   if(args[1]?.startsWith('/v9/'))return {stdout:JSON.stringify({id:'prj_WLSQq7eNVjS4drMtx7kXPHCL6j0V',name:'avanta-gestao-mobile',resourceConfig:{buildMachineType:'basic'},buildCommand:null})};
   return {stdout:JSON.stringify({id:'dpl_mock',target:null,projectId:'prj_WLSQq7eNVjS4drMtx7kXPHCL6j0V',readyState:'BUILDING',meta:{githubCommitMessage:resumo}})};
  };
  const receipt=await publicar({pasta:source,moduloMobile:true,cli:'vercel-mock',executar});assert.equal(receipt.destino,'preview');assert.equal(receipt.identificacaoConferida,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;assert.equal(deploy.includes('--prod'),false);assert.equal(deploy[deploy.indexOf('--environment')+1],'staging');assert.ok(calls.some(c=>c.args[0]==='services/gestao-mobile/package-build.mjs'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.ok(!c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'));
 }finally{await rm(source,{recursive:true,force:true});}
});

test('resumo por módulo não encobre snapshot Git sem identificação oficial',async()=>{
 const base=await mkdtemp(join(tmpdir(),'avanta-resumo-origem-test-')),source=await realpath(base);let providerCalls=0;
 try{await mkdir(join(source,'app/lib'),{recursive:true});await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.135';");
  const executar=async(bin,args)=>{if(bin!=='git'){providerCalls++;return{stdout:'{}'}}const key=args.join(' ');return{stdout:key==='rev-parse --show-toplevel'?source:key==='status --porcelain'?'':key==='rev-parse HEAD'?'a'.repeat(40):key==='ls-files -z'?'app/lib/version.ts':'snapshot sem descrição'}};
  await assert.rejects(()=>publicar({pasta:source,moduloCrm:true,mensagemEntrega:'3.4.0.135 — CRM: ajustar formulário',executar}),/Snapshot precisa/);assert.equal(providerCalls,0);
 }finally{await rm(source,{recursive:true,force:true})}
});


test('build técnico autorizado usa produção sem domínio, mantém guardas e impede repetição',async()=>{
 const source=await realpath(await mkdtemp(join(tmpdir(),'avanta-tecnico-ponto-'))),calls=[];
 const id=randomBytes(16).toString('hex'),hash='b'.repeat(40),version='3.4.0.137',summary=version+' — Gestão: preparar conexão criptografada do Ponto sem ativar módulos';
 const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072,publicKeyEncoding:{type:'spki',format:'pem'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
 const request={id,target:'ponto',expiresAt:Date.now()+20*60_000,publicKey};
 const plan={gestaoPublicacaoConjuntaLiberada:false,tecnicoPontoAutorizado:{autorizado:true,semPromocao:true,projeto:'prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q',id,expiresAt:request.expiresAt,publicKeySha256:createHash('sha256').update(publicKey).digest('hex')}};
 assert.doesNotThrow(()=>conferirBuildTecnicoPonto(plan,request));
 for(const invalid of [{...request,target:'anuncios'},{...request,publicKey:privateKey},{...request,secret:'nao-permitido'},{...request,id:'0'.repeat(32)}])assert.throws(()=>conferirBuildTecnicoPonto(plan,invalid));
 assert.throws(()=>conferirBuildTecnicoPonto(plan,request,request.expiresAt));
 const projectId='prj_AiYSXppfsqysQ4z0khaxb7EOFJP3',base='dpl_base';
 const executar=async(bin,args)=>{
  calls.push({bin,args});
  if(bin==='git'){
   const k=args.join(' '),values={
    'rev-parse --show-toplevel':source,'status --porcelain':'','log -1 --format=%s':summary,'rev-parse HEAD':hash,'ls-files -z':'app/lib/version.ts',
    'remote get-url origin':'https://github.com/jefposan/avantalab.git',
    'log -1 --format=%an <%ae>%n%cn <%ce>':'Jeff <jefposan@hotmail.com>\nJeff <jefposan@hotmail.com>',
    'branch --show-current':'main','ls-remote --exit-code origin refs/heads/main':hash+'	refs/heads/main',
   };if(!(k in values))throw Error('Git inesperado: '+k);return {stdout:values[k]};
  }
  if(args[0]==='deploy')return {stdout:'https://tecnico-fixture.vercel.app'};
  const path=args[1];
  if(path.startsWith('/v6/'))return {stdout:JSON.stringify({deployments:[]})};
  if(path.startsWith('/v9/'))return {stdout:JSON.stringify({id:projectId,buildCommand:null,resourceConfig:{buildMachineType:'basic'}})};
  if(path.startsWith('/v4/'))return {stdout:JSON.stringify({alias:'avantalab.com.br',projectId,deploymentId:base,deployment:{id:base}})};
  if(path.endsWith('/'+base))return {stdout:JSON.stringify({id:base,projectId,readyState:'READY'})};
  if(path.endsWith('/tecnico-fixture.vercel.app'))return {stdout:JSON.stringify({id:'dpl_tecnico',projectId,target:'production',readyState:'BUILDING',aliasAssigned:false,alias:[],meta:metadadosGitProducao({mensagem:summary,hash})})};
  throw Error('Vercel inesperado: '+args.join(' '));
 };
 try{
  for(const d of ['app/lib','.vercel','planejamento'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),`export const APP_VERSION='${version}';`);
  await writeFile(join(source,'.vercel/project.json'),JSON.stringify({projectId,orgId:'team_4AGRJbnDI1pfFrCMbqZM0U6U'}));
  await writeFile(join(source,'planejamento/separacoes-modulos-em-lote.json'),JSON.stringify(plan));
  await writeFile(join(source,'avanta-entrega.json'),JSON.stringify({baseDeploymentId:base,migrations:[]}));
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  const requestFile=join(source,'solicitacao.json');await writeFile(requestFile,JSON.stringify(request));
  await assert.rejects(()=>publicar({pasta:source,producao:true,cli:'vercel-mock',executar}),/aguarda/);
  const receipt=await publicar({pasta:source,tecnicoPonto:true,solicitacaoPonto:requestFile,cli:'vercel-mock',executar});
  assert.equal(receipt.destino,'tecnico-sem-promocao');assert.equal(receipt.promocao,'proibida-build-tecnico');assert.equal(receipt.dominioPreservado,true);
  const deploy=calls.find(c=>c.args[0]==='deploy').args;
  for(const flag of ['--prod','--skip-domain','--no-wait'])assert.ok(deploy.includes(flag));
  assert.equal(deploy.includes('--environment'),false);
  assert.deepEqual(JSON.parse(deploy[deploy.indexOf('--build-env')+1].slice('MARKETPLACE_TRANSFER_REQUEST='.length)),request);
  assert.equal(JSON.stringify(calls).includes(privateKey),false);
  await assert.rejects(()=>publicar({pasta:source,tecnicoPonto:true,solicitacaoPonto:requestFile,cli:'vercel-mock',executar}),/já foi enviada/);
  assert.equal(calls.filter(c=>c.args[0]==='deploy').length,1);
  assert.ok(calls.filter(c=>c.bin==='git'&&c.args[0]==='ls-remote').length>=2);
 }finally{await rm(source,{recursive:true,force:true});await rm(resolve(root,'output/pipeline/tecnico-ponto-'+id+'.json'),{force:true});}
});


test('candidato Ponto usa só o projeto próprio, exige main e não atribui domínio',async()=>{
 const source=await realpath(await mkdtemp(join(tmpdir(),'avanta-candidato-ponto-'))),out=join(source,'isolado'),calls=[];
 const hash='c'.repeat(40),summary='3.4.0.139 — Controle de Ponto: validar módulo separado',projectId='prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q';
 const executar=async(bin,args)=>{
  calls.push({bin,args});
  if(bin==='git'){const k=args.join(' ');return{stdout:k==='rev-parse --show-toplevel'?source:k==='status --porcelain'?'':k==='rev-parse HEAD'?hash:k==='ls-files -z'?'app/lib/version.ts\0':k==='remote get-url origin'?'https://github.com/jefposan/avantalab.git':k==='log -1 --format=%an <%ae>%n%cn <%ce>'?'Jeff <jefposan@hotmail.com>\nJeff <jefposan@hotmail.com>':k==='branch --show-current'?'main':k.startsWith('ls-remote ')?hash+'	refs/heads/main':summary};}
  if(bin===process.execPath)return{stdout:out};
  if(args[0]==='deploy')return{stdout:'https://avanta-ponto-ficticio-jeff-projetos.vercel.app'};
  const path=args[1];if(path.startsWith('/v6/'))return{stdout:JSON.stringify({deployments:[]})};if(path.startsWith('/v9/'))return{stdout:JSON.stringify({id:projectId,name:'avanta-ponto',buildCommand:null,resourceConfig:{buildMachineType:'basic'}})};
  if(path.startsWith('/v4/'))return{stdout:JSON.stringify({aliases:[],pagination:{next:null}})};
  return{stdout:JSON.stringify({id:'dpl_candidato',projectId,target:'production',readyState:'BUILDING',alias:[],meta:{...metadadosGitProducao({mensagem:summary,hash}),avantaCandidate:'lote-sem-promocao'}})};
 };
 try{
  for(const d of ['app/lib','services/ponto-web','planejamento','isolado'])await mkdir(join(source,d),{recursive:true});
  await writeFile(join(source,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.139';");
  await writeFile(join(source,'package.json'),JSON.stringify({scripts:{build:'npm test && next build',test:'node scripts/executar-testes.mjs'}}));
  await writeFile(join(source,'services/ponto-web/avanta-entrega.json'),JSON.stringify({baseDeploymentId:null,migrations:[]}));
  await writeFile(join(source,'planejamento/separacoes-modulos-em-lote.json'),JSON.stringify({validacaoConjuntaAutorizada:true,gestaoPublicacaoConjuntaLiberada:false,modulos:[{id:'ponto',ativado:false}]}));
  await writeFile(join(out,'vercel.json'),JSON.stringify({buildCommand:'node --test services/ponto-web/*.test.mjs && next build --webpack',git:{deploymentEnabled:false}}));
  const receipt=await publicar({pasta:source,candidatoLote:true,moduloPonto:true,mensagemEntrega:summary,cli:'vercel-mock',executar});assert.equal(receipt.destino,'candidato-sem-promocao');assert.equal(receipt.promocao,'aguardando-validacao-autenticada');
  const args=calls.find(c=>c.args[0]==='deploy').args;assert.ok(args.includes('--prod'));assert.ok(args.includes('--skip-domain'));assert.ok(args.includes('avantaCandidate=lote-sem-promocao'));
  for(const c of calls.filter(c=>c.args[0]==='api'))assert.equal(c.args[1].includes('prj_AiYSXppfsqysQ4z0khaxb7EOFJP3'),false);
  assert.ok(calls.filter(c=>c.bin==='git'&&c.args[0]==='ls-remote').length>=2);
  await assert.rejects(()=>publicar({pasta:source,candidatoLote:true,producao:true,moduloPonto:true,cli:'vercel-mock',executar}),/não pode promover/);
 }finally{await rm(source,{recursive:true,force:true})}
});
