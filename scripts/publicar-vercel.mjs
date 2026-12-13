import {verificarReusoCandidato} from './verificar-reuso-candidatos.mjs';
import {loteModules,validateLoteConfig} from '../app/lib/lote-preview-routing.mjs';
import { createHash, createPublicKey } from 'node:crypto';
import { conferirInventarioFontes } from './fontes-publicacao.mjs';
import { conferirOrigemProducao } from './conferir-origem-producao.mjs';
import { execFile } from 'node:child_process';
import { mkdir, readFile, realpath, rmdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const exec = promisify(execFile);
const raiz = resolve(import.meta.dirname, '..');
const projeto = 'prj_AiYSXppfsqysQ4z0khaxb7EOFJP3';
const projetoSaldao = 'prj_RczSTdcjz7AQ0cewzVoWiVZIL6Kw';
const equipe = 'team_4AGRJbnDI1pfFrCMbqZM0U6U';
const scope = 'jeff-projetos';
const anuncios = {
  projeto: 'prj_KqnLQ89YN1xLvQUxce38egTKwlNk',
  nome: 'avanta-anuncios-marketplaces',
  dominio: 'avanta-anuncios-marketplaces.vercel.app',
};
const avantaprecos = {
  projeto: 'prj_jMbhQZ4EBNPHw6ijXhEDISIn1qFW',
  nome: 'avanta-precos',
  dominio: 'avanta-precos.vercel.app',
};
const vendas = {projeto:'prj_tZ2AIToxcY3rIjn3uEpY2zXb9AaV',nome:'avanta-vendas-web',dominio:'avanta-vendas-web.vercel.app'};
const avantavendas={projeto:'prj_1oYfhD38clekjyxQl2FJex5dYn16',nome:'avanta-avantavendas',dominio:'avanta-avantavendas.vercel.app'};
const avantavendasBuild='node --test services/avantavendas/*.test.mjs && node scripts/gerar-vendas-otimizado.mjs && next build --webpack';
const custos={projeto:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',nome:'avanta-custos',dominio:'avanta-custos.vercel.app'};
const projetos={projeto:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',nome:'avanta-projetos',dominio:'avanta-projetos.vercel.app'};
const mobile={projeto:'prj_WLSQq7eNVjS4drMtx7kXPHCL6j0V',nome:'avanta-gestao-mobile',dominio:'avanta-gestao-mobile.vercel.app'};
const mobileBuild='node --test services/gestao-mobile/*.test.mjs && node scripts/gerar-mobile-otimizado.mjs && next build --webpack';
const crm={projeto:'prj_XLNc3um4WHa1AB0IFwxrOIt7d917',nome:'avanta-crm',dominio:'avanta-crm-one.vercel.app'};
const crmBuild='node --test services/crm-web/*.test.mjs && next build --webpack';
const projetosBuild='node --test services/projetos-web/*.test.mjs && next build --webpack';
const custosBuild='node --test services/custos-web/*.test.mjs && next build --webpack';
const gestao = { projeto, dominio: 'avantalab.com.br' };
const pwaSaldao = { projeto: projetoSaldao, nome: 'avanta-saldao-aline', dominio: 'avanta-saldao-aline.vercel.app' };

const novosModulos={
 ponto:{projeto:'prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q',nome:'avanta-ponto',dominio:'avanta-ponto.vercel.app',service:'ponto-web'},
 campo:{projeto:'prj_iW4P5avASE0vPRpysdBQg886engO',nome:'avanta-campo',dominio:'avanta-campo.vercel.app',service:'campo-web'},
 importador:{projeto:'prj_ZN4RMEKzJCh2FBcvduSXQrzKGCy8',nome:'avanta-importador',dominio:'avanta-importador.vercel.app',service:'importador-web'},
};
export function conferirPrimeiraProducaoModulo(id,manifesto,projeto,fila,tentativa){
 const destino=novosModulos[id];if(!destino)throw Error('Projeto modular desconhecido.');
 const target=projeto?.targets?.production;
 const cancelada=!target||(tentativa?.id===target.id&&tentativa.projectId===destino.projeto&&tentativa.readyState==='CANCELED'&&tentativa.aliasAssigned===false&&!(tentativa.alias??[]).includes(destino.dominio));
 if(manifesto?.baseDeploymentId!==null||projeto?.id!==destino.projeto||projeto.name!==destino.nome||projeto.link||!cancelada||!Array.isArray(fila?.deployments)||fila.deployments.some(d=>(d.target==='production'&&d.readyState!=='CANCELED')||d.alias?.includes(destino.dominio)))throw Error('Projeto '+id+' já possui produção ou tentativa não confirmada; envio bloqueado.');
}

export function metadadosGitProducao({ mensagem, hash }) {
  return { githubCommitMessage: mensagem, githubCommitSha: hash, githubCommitRef: 'main',
    githubCommitOrg: 'jefposan', githubCommitRepo: 'avantalab', githubOrg: 'jefposan', githubRepo: 'avantalab',
    githubDeployment: '1', githubCommitAuthorName: 'Jeff', githubCommitAuthorEmail: 'jefposan@hotmail.com' };
}
export function conferirMetadadosGitProducao(meta, expected) {
  return Object.entries(metadadosGitProducao(expected)).every(([key, value]) => meta?.[key] === value);
}

export function conferirFila(resposta) {
  if (!resposta || !Array.isArray(resposta.deployments)) throw new Error('Não foi possível conferir a fila; envio bloqueado.');
  const pendentes = resposta.deployments.filter(d => ['BUILDING', 'QUEUED', 'INITIALIZING'].includes(d.readyState ?? d.state));
  if (pendentes.length) throw new Error(`Já há ${pendentes.length} publicação(ões) em andamento. Aguarde antes de preparar/enviar outro pacote; nada foi cancelado.`);
}

export function conferirIdentificacao(versao, mensagem, arquivos) {
  if (!/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(versao ?? '') ||
      !(mensagem.startsWith(versao + ' — ') || mensagem.startsWith(versao + '-')) || !/ — [^:]+: .+/.test(mensagem)) {
    throw new Error('Snapshot precisa de identificação: VERSÃO — Módulo: resumo.');
  }
  const sensiveis = arquivos.filter(a => /(^|\/)(\.env(?:\.|$)|\.backups\/|backups\/|\.codex\/)|\.(?:pem|p12|p8|pfx|key|jks|keystore|mobileprovision)$/.test(a));
  if (sensiveis.length) throw new Error('Snapshot contém arquivos sensíveis; envio bloqueado.');
}

export function conferirBase(manifesto, atual) {
  if (!manifesto?.baseDeploymentId || !atual?.targets?.production?.id ||
      manifesto.baseDeploymentId !== atual.targets.production.id) {
    throw new Error('A base de produção mudou ou não foi registrada. Refaça o pacote sobre a produção atual para não sobrescrever outra entrega.');
  }
}

export function conferirProducaoDoDominio(alias, deployment, destino = gestao) {
  if (alias?.alias !== destino.dominio || alias.projectId !== destino.projeto ||
      !alias.deploymentId || alias.deployment?.id !== alias.deploymentId ||
      deployment?.id !== alias.deploymentId || deployment.projectId !== destino.projeto ||
      deployment.readyState !== 'READY') {
    throw new Error('Não foi possível confirmar a produção READY do domínio oficial; envio bloqueado.');
  }
  return { targets: { production: { id: deployment.id } } };
}

export function conferirPrimeiraProducaoAvantaPrecos(manifesto, projeto, fila) {
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== avantaprecos.projeto || projeto?.name !== avantaprecos.nome ||
      projeto.targets?.production || projeto.link || !Array.isArray(fila?.deployments) ||
      fila.deployments.some(deploy => deploy.target === 'production' || deploy.alias?.includes(avantaprecos.dominio))) {
    throw new Error('Não foi possível confirmar que o projeto AvantaPreços está sem implantação de produção.');
  }
}

export function conferirPrimeiraProducaoAvantaVendas(manifesto, projeto, fila, tentativa) {
  const target = projeto?.targets?.production;
  const cancelada = !target || (tentativa?.id === target.id && tentativa.projectId === avantavendas.projeto && tentativa.readyState === 'CANCELED' && tentativa.aliasAssigned === false && !(tentativa.alias ?? []).includes(avantavendas.dominio));
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== avantavendas.projeto || projeto.name !== avantavendas.nome || projeto.link || !cancelada || !Array.isArray(fila?.deployments) || fila.deployments.some(d => (d.target === 'production' && d.readyState !== 'CANCELED') || d.alias?.includes(avantavendas.dominio))) throw Error('AvantaVendas já possui produção ou tentativa não confirmada; envio bloqueado.');
}

export function conferirPrimeiraProducaoCustos(manifesto, projeto, fila, tentativa) {
  const target = projeto?.targets?.production;
  const cancelada = !target || (tentativa?.id === target.id && tentativa.projectId === custos.projeto && tentativa.readyState === 'CANCELED' && tentativa.aliasAssigned === false && !(tentativa.alias ?? []).includes(custos.dominio));
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== custos.projeto || projeto.name !== custos.nome || projeto.link || !cancelada || !Array.isArray(fila?.deployments) || fila.deployments.some(d => (d.target === 'production' && d.readyState !== 'CANCELED') || d.alias?.includes(custos.dominio))) throw Error('Custos já possui produção ou tentativa não confirmada; envio bloqueado.');
}

export function conferirPrimeiraProducaoProjetos(manifesto, projeto, fila, tentativa) {
  const target = projeto?.targets?.production;
  const cancelada = !target || (tentativa?.id === target.id && tentativa.projectId === projetos.projeto && tentativa.readyState === 'CANCELED' && tentativa.aliasAssigned === false && !(tentativa.alias ?? []).includes(projetos.dominio));
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== projetos.projeto || projeto.name !== projetos.nome || projeto.link || !cancelada || !Array.isArray(fila?.deployments) || fila.deployments.some(d => (d.target === 'production' && d.readyState !== 'CANCELED') || d.alias?.includes(projetos.dominio))) throw Error('Projetos já possui produção ou tentativa não confirmada; envio bloqueado.');
}

export function conferirPrimeiraProducaoCrm(manifesto, projeto, fila, tentativa) {
  const target = projeto?.targets?.production;
  const cancelada = !target || (tentativa?.id === target.id && tentativa.projectId === crm.projeto && tentativa.readyState === 'CANCELED' && tentativa.aliasAssigned === false && !(tentativa.alias ?? []).includes(crm.dominio));
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== crm.projeto || projeto.name !== crm.nome || projeto.link || !cancelada || !Array.isArray(fila?.deployments) || fila.deployments.some(d => (d.target === 'production' && d.readyState !== 'CANCELED') || d.alias?.includes(crm.dominio))) throw Error('CRM já possui produção ou tentativa não confirmada; envio bloqueado.');
}
export function conferirPrimeiraProducaoMobile(manifesto, projeto, fila, tentativa) {
  const target = projeto?.targets?.production;
  const cancelada = !target || (tentativa?.id === target.id && tentativa.projectId === mobile.projeto && tentativa.readyState === 'CANCELED' && tentativa.aliasAssigned === false && !(tentativa.alias ?? []).includes(mobile.dominio));
  if (manifesto?.baseDeploymentId !== null || projeto?.id !== mobile.projeto || projeto.name !== mobile.nome || projeto.link || !cancelada || !Array.isArray(fila?.deployments) || fila.deployments.some(d => (d.target === 'production' && d.readyState !== 'CANCELED') || d.alias?.includes(mobile.dominio))) throw Error('Gestão Mobile já possui produção ou tentativa não confirmada; envio bloqueado.');
}

export function conferirBuildTecnicoPonto(plano, request, now = Date.now()) {
 const grant=plano?.tecnicoPontoAutorizado;
 if(grant?.autorizado!==true||grant.semPromocao!==true||grant.projeto!=='prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q'||grant.id!==request?.id||request?.target!=='ponto'||!/^[a-f0-9]{32}$/.test(request?.id??'')||grant.expiresAt!==request.expiresAt||!Number.isFinite(request.expiresAt)||request.expiresAt<=now||request.expiresAt>now+30*60_000)throw Error('Build técnico do Ponto sem autorização específica válida; nenhum envio.');
 if(typeof request.publicKey!=='string'||request.publicKey.length>8192||!request.publicKey.startsWith('-----BEGIN PUBLIC KEY-----')||request.publicKey.includes('PRIVATE'))throw Error('Build técnico aceita somente a chave pública de transferência.');
 if(grant.publicKeySha256!==createHash('sha256').update(request.publicKey).digest('hex'))throw Error('Chave pública diverge da solicitação técnica autorizada.');
 const key=createPublicKey(request.publicKey);
 if(key.asymmetricKeyType!=='rsa'||key.asymmetricKeyDetails.modulusLength<3072)throw Error('Build técnico exige chave pública RSA de transferência.');
 if(Object.keys(request).some(k=>!['id','target','expiresAt','publicKey'].includes(k)))throw Error('Solicitação técnica contém campos não permitidos.');
 return request;
}

export function conferirPublicacaoConjuntaGestao(plano) {
 if(plano && plano.gestaoPublicacaoConjuntaLiberada!==true)throw Error('Gestão aguarda a entrega conjunta das separações. Nenhum upload realizado. Consulte planejamento/separacoes-modulos-em-lote.json.');
}

export function conferirBuildProjeto(atual, comando = 'npm run build', permiteTipoElastic = false) {
  const recursos = atual?.resourceConfig;
  // Configuração Elastic/Standard já contratada e autorizada pelo titular.
  // Apenas leitura: este fluxo não altera plano, máquina ou concorrência.
  const elasticStandardAutorizado = recursos?.buildMachineSelection === 'elastic'
    && (recursos.buildMachineType === 'standard' || (permiteTipoElastic && recursos.buildMachineType === 'elastic'))
    && recursos.elasticBuildMachine?.label === 'standard'
    && recursos.elasticBuildMachine.cores === 4
    && recursos.elasticBuildMachine.memory === 8192;
  // Enhanced ativada pelo provedor e autorizada expressamente em 24/10/2026.
  // Apenas aceita a configuração atual; não modifica recursos nem plano.
  const elasticEnhancedAutorizado = recursos?.buildMachineSelection === 'elastic'
    && recursos.buildMachineType === 'enhanced'
    && recursos.elasticBuildMachine?.label === 'enhanced'
    && recursos.elasticBuildMachine.cores === 8
    && recursos.elasticBuildMachine.memory === 16384;
  // Enhanced fixa autorizada pelo titular em 26/10/2026 (8 vCPUs/16 GB).
  const fixedEnhancedAutorizado = recursos?.buildMachineSelection === 'fixed'
    && recursos.buildMachineType === 'enhanced';
  if (!(recursos?.buildMachineType === 'basic' || elasticStandardAutorizado || elasticEnhancedAutorizado || fixedEnhancedAutorizado) ||
      (atual.buildCommand != null && atual.buildCommand.trim() !== comando)) {
    throw new Error('Configuração remota não confirma máquina básica, Elastic/Standard, Elastic/Enhanced ou Enhanced fixa autorizada e build completo; envio bloqueado, sem alterar recursos ou custos.');
  }
}

export async function comTrava(pasta, acao) {
  try { await mkdir(pasta); }
  catch (erro) {
    if (erro.code === 'EEXIST') throw new Error('Outro envio local está em andamento. Trava preservada; não será removida automaticamente.');
    throw erro;
  }
  try { return await acao(); }
  finally { await rmdir(pasta); }
}

export async function publicar({ pasta, mensagemEntrega, tecnicoPonto = false, solicitacaoPonto, candidatoLote = false, configuracaoValidacao, producao = false, moduloAnuncios = false, moduloPrecos = false, moduloVendas = false, moduloAvantaVendas = false, moduloCustos = false, moduloProjetos = false, moduloMobile = false, moduloCrm = false, moduloPonto = false, moduloCampo = false, moduloImportador = false, saldao = false, cli = process.env.AVANTA_VERCEL_CLI ?? 'vercel', executar = exec } = {}) {
  if (!pasta) throw new Error('Informe --diretorio com um pacote isolado e snapshot Git.');
  const pacote = await realpath(resolve(pasta));
  const workspace = await realpath(raiz);
  if (pacote === workspace) throw new Error('Não publicar o checkout compartilhado. Prepare um pacote isolado.');
  const rodarBruto = async (bin, args, cwd = pacote,environment) => {
    const r = await executar(bin, args, { cwd, maxBuffer: 8 * 1024 * 1024,...(environment?{env:{...process.env,...environment}}:{}) });
    return r.stdout;
  };
  const rodar = async (...args) => (await rodarBruto(...args)).trim();
  const vc = (args, cwd = pacote) => cli.endsWith('.js') ? rodar(process.execPath, [cli, ...args], cwd) : rodar(cli, args, cwd);
  const novoId=moduloPonto?'ponto':moduloCampo?'campo':moduloImportador?'importador':null;
  const novo=novoId?novosModulos[novoId]:null;
  if ([moduloPonto,moduloCampo,moduloImportador,saldao,moduloAnuncios,moduloPrecos,moduloVendas,moduloAvantaVendas,moduloCustos,moduloProjetos,moduloCrm,moduloMobile].filter(Boolean).length>1)throw Error('Selecione somente um módulo por publicação.');
  if (saldao && (moduloAnuncios || moduloPrecos)) throw new Error('Use --saldao-aline sem outro módulo.');
  if (moduloPrecos && (moduloAnuncios || saldao || !producao)) throw new Error('Use --avantaprecos somente com --producao e sem outro módulo.');
  const isolado = Boolean(novo) || moduloMobile || moduloCrm || moduloProjetos || moduloCustos || moduloAnuncios || moduloPrecos || moduloVendas || moduloAvantaVendas;
  const destino = novo || (moduloMobile ? mobile : moduloCrm ? crm : moduloProjetos ? projetos : moduloCustos ? custos : moduloAvantaVendas ? avantavendas : moduloVendas ? vendas : saldao ? pwaSaldao : moduloAnuncios ? anuncios : moduloPrecos ? avantaprecos : gestao);
  const contextoProducao=producao||tecnicoPonto||candidatoLote;
  const moduloLote=moduloPonto?'ponto':moduloCampo?'campo':moduloImportador?'importador':moduloMobile?'gestao_mobile':moduloCrm?'crm':moduloCustos?'custos':moduloProjetos?'projetos':null;
  if(candidatoLote&&(producao||tecnicoPonto||saldao||isolado&&!moduloLote))throw Error('Candidato do lote não pode promover ou publicar outro módulo.');
  if(candidatoLote){const fila=JSON.parse(await readFile(resolve(pacote,'planejamento/separacoes-modulos-em-lote.json'),'utf8'));if(fila.validacaoConjuntaAutorizada!==true)throw Error('Preview conjunto não autorizado.');if(moduloLote&&!fila.modulos.some(m=>m.id===(moduloLote==='campo'?'recebimentos_presencial':moduloLote)&&m.ativado===false))throw Error('Candidato exige módulo ainda não ativado.');}
  let requestTecnico=null;
  if(tecnicoPonto&&(producao||isolado||saldao))throw Error('Build técnico do Ponto só pode usar Gestão sem promoção.');
  if(!isolado&&!saldao){const plano=await readFile(resolve(pacote,'planejamento/separacoes-modulos-em-lote.json'),'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});if(tecnicoPonto){requestTecnico=conferirBuildTecnicoPonto(plano?JSON.parse(plano):null,JSON.parse(await readFile(resolve(solicitacaoPonto??''),'utf8')));}else if(!candidatoLote)conferirPublicacaoConjuntaGestao(plano?JSON.parse(plano):null);}
  const manifestoEntrega = novo ? 'services/'+novo.service+'/avanta-entrega.json' : moduloMobile ? 'services/gestao-mobile/avanta-entrega.json' : moduloCrm ? 'services/crm-web/avanta-entrega.json' : moduloProjetos ? 'services/projetos-web/avanta-entrega.json' : moduloCustos ? 'services/custos-web/avanta-entrega.json' : moduloAvantaVendas ? 'services/avantavendas/avanta-entrega.json' : moduloVendas ? 'services/vendas-web/avanta-entrega.json' : saldao ? 'services/saldao-aline/avanta-entrega.json'
    : moduloAnuncios ? 'avanta-entrega-anuncios.json' : moduloPrecos ? 'avanta-entrega-avantaprecos.json' : 'avanta-entrega.json';
  if (moduloAnuncios && !producao) throw new Error('O fluxo isolado de Anúncios exige --producao.');
  if (!isolado) {
    const identidade = JSON.parse(await readFile(resolve(pacote, '.vercel/project.json'), 'utf8'));
    if (identidade.projectId !== destino.projeto || identidade.orgId !== equipe) throw new Error('Projeto/equipe do pacote divergentes.');
  }
  if (await rodar('git', ['rev-parse', '--show-toplevel']) !== pacote) throw new Error('O snapshot Git deve pertencer somente ao pacote isolado.');
  if (await rodar('git', ['status', '--porcelain'])) throw new Error('Pacote mudou após o snapshot; refaça os testes e o snapshot antes de enviar.');
  const mensagemOriginal = await rodar('git', ['log', '-1', '--format=%s']);
  const mensagem=mensagemEntrega??mensagemOriginal;
  const hash = await rodar('git', ['rev-parse', 'HEAD']);
  const versao = (await readFile(resolve(pacote, 'app/lib/version.ts'), 'utf8')).match(/APP_VERSION\s*=\s*'([^']+)'/)?.[1];
  const arquivosDoSnapshot=(await rodarBruto('git',['ls-files','-z'])).split('\0').filter(Boolean);
  conferirIdentificacao(versao,mensagemOriginal,arquivosDoSnapshot);
  conferirIdentificacao(versao,mensagem,arquivosDoSnapshot);
  // O build remoto continua obrigatório. Não há --prebuilt, --force ou salto de testes.
  const config = JSON.parse(await readFile(resolve(pacote, 'package.json'), 'utf8'));
  if (saldao) {
    const raizSaldao = resolve(pacote, 'services/saldao-aline');
    const configSaldao = JSON.parse(await readFile(resolve(raizSaldao, 'vercel.json'), 'utf8'));
    const scriptsSaldao = JSON.parse(await readFile(resolve(raizSaldao, 'package.json'), 'utf8')).scripts;
    if (configSaldao.buildCommand !== 'npm test && npm run build' ||
        scriptsSaldao.test !== 'node --test handler.test.mjs' || !scriptsSaldao.build.includes('next build')) {
      throw new Error('Publicação do Saldão exige testes e build no projeto independente.');
    }
  } else if (!config.scripts?.build?.includes('npm test') || !config.scripts.build.includes('next build') ||
      config.scripts.test !== 'node scripts/executar-testes.mjs') {
    throw new Error('Build deve manter a suíte completa e a compilação verificadas.');
  }
  const estado = resolve(raiz, 'output/pipeline');
  await mkdir(estado, { recursive: true });
  return comTrava(resolve(estado, 'publicacao-vercel.lock'), async () => {
    if(tecnicoPonto){const anterior=await readFile(resolve(estado,'tecnico-ponto-'+requestTecnico.id+'.json'),'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e;});if(anterior)throw Error('Esta solicitação técnica já foi enviada; confira o recibo antes de repetir.');}
    const fila = JSON.parse(await vc(['api', `/v6/deployments?projectId=${destino.projeto}&limit=100`, '--scope', scope]));
    conferirFila(fila);
    const atual = JSON.parse(await vc(['api', `/v9/projects/${destino.projeto}`, '--scope', scope]));
    conferirBuildProjeto(atual, saldao ? 'npm test && npm run build' : 'npm run build', Boolean(novo) || saldao || moduloPrecos || moduloVendas || moduloAvantaVendas || moduloCustos || moduloProjetos || moduloCrm || moduloMobile);
    if (saldao && (atual.id !== pwaSaldao.projeto || atual.name !== pwaSaldao.nome || atual.rootDirectory !== 'services/saldao-aline' || atual.sourceFilesOutsideRootDirectory !== true)) throw new Error('Raiz remota divergente do PWA independente.');
    if (isolado && (atual.id !== destino.projeto || atual.name !== destino.nome || atual.buildCommand != null)) {
      throw new Error('O projeto independente precisa usar o comando de build incluído no pacote.');
    }
    let pastaEnvio = pacote;
    const manifesto = candidatoLote || tecnicoPonto || novo || producao || moduloVendas || moduloAvantaVendas || moduloCustos || moduloProjetos || moduloCrm || moduloMobile ? JSON.parse(await readFile(resolve(pacote, manifestoEntrega), 'utf8')) : null;
    if(!isolado&&!saldao&&manifesto?.sourceInventory){if(manifesto.sourceInventory!=='scripts/fontes-publicacao.json')throw Error('Caminho do inventário divergente.');conferirInventarioFontes(JSON.parse(await readFile(resolve(pacote,manifesto.sourceInventory),'utf8')),versao,arquivosDoSnapshot);}
    if (contextoProducao) {
      await conferirOrigemProducao({ rodar: async (bin, args) => args[0] === 'show' ? rodarBruto(bin, args) : rodar(bin, args), manifesto });
      // targets.production pode apontar a última tentativa que falhou. O domínio
      // oficial e o deployment READY são a fonte da produção efetivamente servida.
      if(candidatoLote&&isolado){
        const aliases=JSON.parse(await vc(['api',`/v4/aliases?projectId=${destino.projeto}&limit=100`,'--scope',scope]));
        if(atual.link||!Array.isArray(aliases.aliases)||aliases.pagination?.next||aliases.aliases.some(a=>a.alias===destino.dominio||a.alias.endsWith('.avantalab.com.br')))throw Error('Projeto possui domínio ativo ou aliases não conferidos; candidato bloqueado.');
      } else if ((novo || moduloPrecos || moduloVendas || moduloAvantaVendas || moduloCustos || moduloProjetos || moduloCrm || moduloMobile) && manifesto.baseDeploymentId === null) {
        if(novo){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoModulo(novoId,manifesto,atual,fila,tentativa);}
        else if(moduloMobile){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoMobile(manifesto,atual,fila,tentativa);}
        else if(moduloCrm){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoCrm(manifesto,atual,fila,tentativa);}
        else if(moduloProjetos){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoProjetos(manifesto,atual,fila,tentativa);}
        else if(moduloCustos){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoCustos(manifesto,atual,fila,tentativa);}
        else if(moduloAvantaVendas){const tentativa=atual.targets?.production?JSON.parse(await vc(['api', `/v13/deployments/${atual.targets.production.id}`, '--scope', scope])):null;conferirPrimeiraProducaoAvantaVendas(manifesto,atual,fila,tentativa);}
        else if(moduloVendas){if(atual.targets?.production||atual.link||fila.deployments.some(d=>d.target==='production'||d.alias?.includes(destino.dominio)))throw Error('Vendas já possui produção; registre a base atual.');}
        else conferirPrimeiraProducaoAvantaPrecos(manifesto, atual, fila);
      } else {
        const alias = JSON.parse(await vc(['api', `/v4/aliases/${destino.dominio}`, '--scope', scope]));
        const deployment = JSON.parse(await vc(['api', `/v13/deployments/${alias.deploymentId}`, '--scope', scope]));
        conferirBase(manifesto, conferirProducaoDoDominio(alias, deployment, destino));
      }
    }
      if (isolado) {
        const comandoPacote = [novo?'services/'+novo.service+'/package-build.mjs':moduloMobile?'services/gestao-mobile/package-build.mjs':moduloCrm?'services/crm-web/package-build.mjs':moduloProjetos?'services/projetos-web/package-build.mjs':moduloCustos?'services/custos-web/package-build.mjs':moduloAvantaVendas?'services/avantavendas/package-build.mjs':moduloVendas?'services/vendas-web/package-build.mjs':'services/marketplace-web/package-build.mjs'];
        if (moduloPrecos) comandoPacote.push('--avantaprecos');
        const lote=moduloMobile?JSON.parse(await readFile(resolve(pacote,'planejamento/separacoes-modulos-em-lote.json'),'utf8').catch(e=>{if(e.code==='ENOENT')return 'null';throw e;})):null;
        const campoRemoto=candidatoLote||lote?.modulos?.some(m=>m.id==='recebimentos_presencial'&&m.ativado===true);
        pastaEnvio = await rodar(process.execPath, comandoPacote,pacote,moduloMobile?{CAMPO_WEB_INDEPENDENTE:campoRemoto?'1':process.env.CAMPO_WEB_INDEPENDENTE??'0'}:undefined);
        const configuracao = JSON.parse(await readFile(resolve(pastaEnvio, 'vercel.json'), 'utf8'));
        if (configuracao.buildCommand !== (novo?'node --test services/'+novo.service+'/*.test.mjs && next build --webpack':moduloMobile?mobileBuild:moduloCrm?crmBuild:moduloProjetos?projetosBuild:moduloCustos?custosBuild:moduloAvantaVendas?avantavendasBuild:'next build --webpack') || configuracao.git?.deploymentEnabled !== false) {
          throw new Error('O pacote isolado deve compilar o módulo com tipagem e gatilhos Git desativados.');
        }
        await mkdir(resolve(pastaEnvio, '.vercel'));
        await writeFile(resolve(pastaEnvio, '.vercel/project.json'), JSON.stringify({
          projectId: destino.projeto, orgId: equipe, projectName: destino.nome,
        }));
        await writeFile(resolve(pastaEnvio, '.gitignore'), '.vercel/\n');
        await writeFile(resolve(pastaEnvio, 'avanta-entrega.json'), JSON.stringify({ ...manifesto, sourceMainSha: hash }));
        await rodar('git', ['init', '-q', '-b', 'main'], pastaEnvio);
        await rodar('git', ['config', 'user.name', 'Jeff'], pastaEnvio);
        await rodar('git', ['config', 'user.email', 'jefposan@hotmail.com'], pastaEnvio);
        await rodar('git', ['remote', 'add', 'origin', 'https://github.com/jefposan/avantalab.git'], pastaEnvio);
        await rodar('git', ['add', '.'], pastaEnvio);
        conferirIdentificacao(versao, mensagem, (await rodarBruto('git', ['ls-files','-z'], pastaEnvio)).split('\0').filter(Boolean));
        await rodar('git', ['-c', 'commit.gpgsign=false', 'commit', '-qm', mensagem], pastaEnvio);
        if (await rodar('git', ['status', '--porcelain'], pastaEnvio)) throw new Error('O pacote isolado mudou após o snapshot.');
      }
    if (await rodar('git', ['status', '--porcelain']) || await rodar('git', ['rev-parse', 'HEAD']) !== hash) throw new Error('Pacote mudou durante a conferência; envio bloqueado.');
    if (contextoProducao) await conferirOrigemProducao({ rodar: async (bin, args) => args[0] === 'show' ? rodarBruto(bin, args) : rodar(bin, args), manifesto: JSON.parse(await readFile(resolve(pacote, manifestoEntrega), 'utf8')) });
    if(tecnicoPonto)conferirBuildTecnicoPonto(JSON.parse(await readFile(resolve(pacote,'planejamento/separacoes-modulos-em-lote.json'),'utf8')),requestTecnico);
    const inicio = Date.now();
    const args = ['deploy', '--yes', '--no-wait', '--scope', scope,
      '--meta', `githubCommitMessage=${mensagem}`, '--meta', `githubCommitSha=${hash}`,
      '--meta', `avantaVersion=${versao}`, '--meta', `avantaSummary=${mensagem}`];
    if (!contextoProducao) args.push('--environment', (novo || moduloMobile || moduloCrm || moduloProjetos || moduloCustos || moduloAvantaVendas) ? 'staging' : 'preview');
    if (contextoProducao) {
      args.push('--prod');
      if(candidatoLote)args.push('--skip-domain','--meta','avantaCandidate=lote-sem-promocao');
      if(tecnicoPonto)args.push('--skip-domain','--build-env','MARKETPLACE_TRANSFER_REQUEST='+JSON.stringify(requestTecnico),'--meta','avantaTechnicalPurpose=ponto-config-sem-promocao');
      for (const [key, value] of Object.entries(metadadosGitProducao({mensagem, hash}))) args.push('--meta', `${key}=${value}`);
    }
    if(candidatoLote&&!isolado){
      if(!configuracaoValidacao)throw Error('Gestão candidata exige as sete origens de validação.');
      const config=validateLoteConfig(JSON.parse(await readFile(resolve(configuracaoValidacao),'utf8')),hash);
      for(const [id,origin]of Object.entries(config.origins)){
        const d=JSON.parse(await vc(['api','/v13/deployments/'+new URL(origin).hostname,'--scope',scope]));
        if(d.projectId!==loteModules[id].project||d.readyState!=='READY'||d.meta?.avantaCandidate!=='lote-sem-promocao')throw Error('Candidato do módulo não está READY no projeto esperado.');
        await verificarReusoCandidato({pasta:pacote,sourceHash:d.meta?.githubCommitSha,hash});
      }
      args.push('--build-env','AVANTA_LOTE_PREVIEW_CONFIG='+JSON.stringify(config),'--env','AVANTA_LOTE_PREVIEW_CONFIG='+JSON.stringify(config),'--env','AVANTA_LOTE_SHA='+hash);
      for(const m of Object.values(loteModules))args.push('--build-env',m.flag+'=1','--env',m.flag+'=1');
    }
    const saida = await vc(args, pastaEnvio);
    const url = saida.match(/https:\/\/[^\s]+\.vercel\.app\b/)?.[0];
    if (!url) throw new Error('Vercel não devolveu URL; confira o histórico antes de repetir o envio.');
    const detalhe = JSON.parse(await vc(['api', `/v13/deployments/${new URL(url).hostname}`, '--scope', scope]));
    const recibo = { versao, resumo: mensagem, hash, url, id: detalhe.id, destino: candidatoLote ? 'candidato-sem-promocao' : tecnicoPonto ? 'tecnico-sem-promocao' : producao ? 'production' : 'preview',
      estado: detalhe.readyState, ambienteVercel:detalhe.target??'preview', branch: detalhe.meta?.githubCommitRef ?? null,
      identificacaoConferida: detalhe.projectId === destino.projeto && detalhe.meta?.githubCommitMessage === mensagem && (contextoProducao || detalhe.target!=='production') &&
        (!contextoProducao || conferirMetadadosGitProducao(detalhe.meta, {mensagem, hash})),
      inicio, enviadoEm: Date.now(), promocao: candidatoLote ? 'aguardando-validacao-autenticada' : tecnicoPonto ? 'proibida-build-tecnico' : producao ? 'automatica-apos-build-aprovado' : 'nao-autorizada-por-este-comando' };
    // A Vercel pode reclassificar o primeiro envio de projeto como produção.
    // Interrompe só o deployment acabado de criar e comprovado como nosso, antes de gastar o build inteiro.
    if(!contextoProducao&&(novo||moduloMobile||moduloProjetos||moduloCrm)&&detalhe.target==='production'&&detalhe.projectId===destino.projeto&&detalhe.meta?.githubCommitSha===hash&&detalhe.meta?.githubCommitMessage===mensagem&&['QUEUED','BUILDING','INITIALIZING'].includes(detalhe.readyState)){
      const cancelado=JSON.parse(await vc(['api',`/v12/deployments/${detalhe.id}/cancel`,'-X','PATCH','--scope',scope]));
      if(cancelado.id===detalhe.id&&cancelado.readyState==='CANCELED'){recibo.estado='CANCELED';recibo.canceladoPorAmbienteDivergente=true;}
    }
    if(tecnicoPonto){
      const aliasDepois=JSON.parse(await vc(['api','/v4/aliases/'+gestao.dominio,'--scope',scope]));
      recibo.transferencia=requestTecnico.id;
      recibo.dominioPreservado=aliasDepois.deploymentId===manifesto.baseDeploymentId;
      recibo.identificacaoConferida=recibo.identificacaoConferida&&recibo.dominioPreservado&&!(detalhe.alias??[]).includes(gestao.dominio);
      await writeFile(resolve(estado,'tecnico-ponto-'+requestTecnico.id+'.json'),JSON.stringify(recibo,null,2)+'\n');
    }
    await writeFile(resolve(estado, `publicacao-${hash.slice(0, 12)}.json`), JSON.stringify(recibo, null, 2) + '\n');
    if (!recibo.identificacaoConferida) throw new Error(`Envio recebido (${url}), mas identificação não confirmada. Não repetir; confira a Vercel.`);
    console.log(JSON.stringify(recibo, null, 2));
    console.log('Envio concluído. Em fila/em build NÃO significa publicado. Confira READY e os domínios antes de comunicar conclusão.');
    return recibo;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if(process.argv.includes('--reconstruir-gestao-lote')){
      const args=process.argv.slice(2);if(args.length!==5||args[0]!=='--reconstruir-gestao-lote'||args[1]!=='--diretorio'||args[3]!=='--configuracao-validacao')throw Error('Reconstrução exige pacote oficial e configuração pública validada.');
      const receipt=await publicar({pasta:args[2],candidatoLote:true,configuracaoValidacao:args[4],mensagemEntrega:'3.4.0.139 — Gestão: corrigir origem de produção do CRM e ativar encaminhamentos dos módulos separados'});
      const path=resolve(args[2],'output/pipeline/candidatos-lote.json'),checkpoint=JSON.parse(await readFile(path,'utf8'));
      checkpoint.previousManagementCandidates=[...(checkpoint.previousManagementCandidates??[]),...checkpoint.receipts.filter(r=>r.modulo==='gestao')];checkpoint.receipts=checkpoint.receipts.filter(r=>r.modulo!=='gestao');checkpoint.receipts.push({modulo:'gestao',...receipt});await writeFile(path,JSON.stringify(checkpoint,null,2)+'\n');
    }else if(process.argv.includes('--promover-lote-validado')){
      const {promoverLoteValidado}=await import('./publicar-lote-validado.mjs');
      await promoverLoteValidado(process.argv.slice(2),{conferirFila,conferirBase,conferirProducaoDoDominio,conferirMetadadosGitProducao,conferirBuildProjeto,comTrava});
    }else{
      const {publicarAutomatico}=await import('./publicar-modulos.mjs');
      await publicarAutomatico(process.argv.slice(2),{publicar});
    }
  } catch (erro) { console.error(erro.message); process.exitCode = 1; }
}
