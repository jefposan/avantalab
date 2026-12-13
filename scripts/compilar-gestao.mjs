import {isImportadorRoute,isImportadorAsset,importadorRoutes,importadorStatic} from '../services/importador-web/management-routing.mjs';
const independentImportador=process.env.IMPORTADOR_WEB_INDEPENDENTE==='1';
if(independentImportador)importadorRoutes(process.env.IMPORTADOR_WEB_ORIGIN);
import {isCampoRoute,isCampoAsset,campoRoutes,campoStatic} from '../services/campo-web/management-routing.mjs';
const independentCampo=process.env.CAMPO_WEB_INDEPENDENTE==='1';
if(independentCampo)campoRoutes(process.env.CAMPO_WEB_ORIGIN);
import {isPontoRoute,isPontoAsset,pontoRoutes,pontoStatic} from '../services/ponto-web/management-routing.mjs';
const independentPonto=process.env.PONTO_WEB_INDEPENDENTE==='1';
if(independentPonto)pontoRoutes(process.env.PONTO_WEB_ORIGIN);
import {isMobileRoute,isMobileAsset,mobileRoutes} from '../services/gestao-mobile/management-routing.mjs';
const independentMobile=process.env.GESTAO_MOBILE_INDEPENDENTE==='1';
if(independentMobile)mobileRoutes(process.env.GESTAO_MOBILE_ORIGIN);
import {isCrmRoute,isCrmAsset,crmRoutes} from '../services/crm-web/management-routing.mjs';
const independentCrm=process.env.CRM_WEB_INDEPENDENTE==='1';
if(independentCrm)crmRoutes(process.env.CRM_WEB_ORIGIN);
import {isProjetosRoute,projetosRoutes} from '../services/projetos-web/management-routing.mjs';
const independentProjetos=process.env.PROJETOS_WEB_INDEPENDENTE==='1';
if(independentProjetos)projetosRoutes(process.env.PROJETOS_WEB_ORIGIN);
import {isCustosRoute,custosRoutes} from '../services/custos-web/management-routing.mjs';
const independentCustos=process.env.CUSTOS_WEB_INDEPENDENTE==='1';
if(independentCustos)custosRoutes(process.env.CUSTOS_WEB_ORIGIN);
import { spawn } from 'node:child_process';
import { mkdir, readdir, rename, rm, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { avantaprecosRoutes, isAvantaprecosRoute, isForwardedRoute } from '../services/marketplace-web/management-routing.mjs';

import { isSaldaoRoute, saldaoRoutes } from '../services/saldao-aline/management-routing.mjs';

import {isVendasRoute,vendasRoutes} from '../services/vendas-web/management-routing.mjs';
const independentVendas=process.env.VENDAS_WEB_INDEPENDENTE==='1';
if(independentVendas)vendasRoutes(process.env.VENDAS_WEB_ORIGIN);

import {isAvantavendasRoute,avantavendasRoutes} from '../services/avantavendas/management-routing.mjs';
const independentAvantavendas=process.env.AVANTAVENDAS_APP_INDEPENDENTE==='1';
if(independentAvantavendas)avantavendasRoutes(process.env.AVANTAVENDAS_APP_ORIGIN);
const changedImports=[];
const [command, ...args] = process.argv.slice(2);
const independentListings = process.env.MARKETPLACE_WEB_INDEPENDENTE === '1';
const independentPricing = process.env.AVANTAPRECOS_WEB_INDEPENDENTE === '1';
if (independentPricing) avantaprecosRoutes(process.env.AVANTAPRECOS_ORIGIN);
const independentPwa = process.env.SALDAO_PWA_INDEPENDENTE === '1';
if (independentPwa) saldaoRoutes(process.env.SALDAO_PWA_ORIGIN);
const temporary = independentImportador || independentCampo || independentPonto || independentMobile || independentCrm || independentProjetos || independentCustos || independentListings || independentPricing || independentPwa || independentVendas || independentAvantavendas ? resolve('.gestao-rotas-build') : null;
const moved = [];
if (temporary) await mkdir(temporary);

try {
  if (temporary) {
    const api = 'app/api/modulos/marketplaces';
    const consulta = 'app/marketplaces/consulta';
    if(independentAvantavendas){
      for(const file of ['app/gestao/page.tsx','app/mobile/VendasMobileConteudoBridge.tsx','app/mobile/conteudo-vendas/VendasMobileConteudoClient.tsx']){
        const original=await readFile(file,'utf8').catch(()=>null);if(original===null)continue;
        const updated=original.replace(/(from ['"][^'"]*\/)NovidadesVendasModal(['"])/g,'$1ConteudoAvantaVendasRemoto$2');
        if(updated!==original){changedImports.push({file,original});await writeFile(file,updated);}
      }
    }
    if(independentPonto){const file='app/gestao/page.tsx';const original=await readFile(file,'utf8').catch(()=>null);if(original!==null){if(!original.includes("from '@/app/components/PontoAdminModal'")||!original.includes('onFechar={() => areaIntegradaRestrita ? fecharAreaRestrita() : setModalPontoAdmin(false)}'))throw Error('Contrato do hospedeiro Ponto mudou; revisar a ponte antes de compilar.');const updated=original.replace("from '@/app/components/PontoAdminModal'","from '@/app/components/PontoAdminRemoto'").replace("onFechar={() => areaIntegradaRestrita ? fecharAreaRestrita() : setModalPontoAdmin(false)}","onFechar={() => {void carregarFuncionariosPonto();void carregarPontoConfig();void carregarFuncionariosFacialPonto();void carregarDiasNaoUteisPonto();void carregarResumoPontoDashboard();areaIntegradaRestrita ? fecharAreaRestrita() : setModalPontoAdmin(false)}}");if(updated!==original){changedImports.push({file,original});await writeFile(file,updated);}}}
    if(independentCampo&&!independentMobile){const file='app/mobile/page.tsx';const original=await readFile(file,'utf8').catch(()=>null);if(original!==null){if(!original.includes("from './OperacoesCampoNativoBridge'"))throw Error('Contrato da ponte Campo mudou; revisar antes de compilar.');const updated=original.replace("from './OperacoesCampoNativoBridge'","from './OperacoesCampoNativoRemotoBridge'");changedImports.push({file,original});await writeFile(file,updated);}}
    if(independentImportador){const file='app/gestao/page.tsx';const original=await readFile(file,'utf8').catch(()=>null);if(original!==null){if(!original.includes("from '@/app/modules/importador-despesas/components/ImportadorDespesasModal'"))throw Error('Contrato do hospedeiro Importador mudou; revisar antes de compilar.');const updated=original.replace("from '@/app/modules/importador-despesas/components/ImportadorDespesasModal'","from '@/app/components/ImportadorDespesasRemoto'");changedImports.push({file,original});await writeFile(file,updated);}}
    const candidates = [
      ...(independentImportador?[...(await readdir('app/importador-despesas',{recursive:true})).map(f=>join('app/importador-despesas',f)),...(await readdir('app/api/importador-despesas',{recursive:true})).map(f=>join('app/api/importador-despesas',f)),...importadorStatic.map(f=>'public'+f)]:[]),
      ...(independentCampo?[...(await readdir('app/recebimentos',{recursive:true})).map(f=>join('app/recebimentos',f)),...(await readdir('app/api/recebimentos',{recursive:true})).map(f=>join('app/api/recebimentos',f)),...campoStatic.map(f=>'public'+f)]:[]),
      ...(independentPonto?[...(await readdir('app/ponto',{recursive:true})).map(f=>join('app/ponto',f)),...(await readdir('app/api/ponto',{recursive:true})).map(f=>join('app/api/ponto',f)),'app/recebimentos/colaborador/ponto/page.tsx',...['criar-funcionario-ponto','atualizar-funcionario-ponto','excluir-funcionario-ponto','redefinir-senha-ponto'].map(f=>'app/api/'+f+'/route.ts'),...pontoStatic.map(f=>'public'+f)]:[]),
      ...(independentMobile?['app/avantavendas/gestao/page.tsx',...(await readdir('app/mobile',{recursive:true})).map(f=>join('app/mobile',f)),'app/api/mobile/preparar-recorrencias/route.ts','public/mobile-app.js','public/mobile-supabase.js','public/mobile-sw.js','public/mobile-manifest.json',...(await readdir('public/mobile-runtime',{recursive:true}).catch(e=>{if(e.code==='ENOENT')return [];throw e})).map(f=>join('public/mobile-runtime',f))]:[]),
      ...(independentCrm?['app/crm/page.tsx','app/api/modulos/crm/route.ts',...(await readdir('public/crm-board',{recursive:true,withFileTypes:true})).filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name))]:[]),
      ...(independentProjetos?[...(await readdir('app/projetos',{recursive:true})).map(f=>join('app/projetos',f)),...(await readdir('app/api/modulos/projetos',{recursive:true})).map(f=>join('app/api/modulos/projetos',f))]:[]),
      ...(independentCustos?[...(await readdir('app/custos',{recursive:true})).map(f=>join('app/custos',f)),...(await readdir('app/api/modulos/custos',{recursive:true})).map(f=>join('app/api/modulos/custos',f))]:[]),
      ...(independentAvantavendas?[...(await readdir('app/avantavendas',{recursive:true})).map(f=>join('app/avantavendas',f)),...(await readdir('app/api/vendas',{recursive:true})).map(f=>join('app/api/vendas',f)),'app/conteudo-avantavendas/page.tsx','app/api/admin-conteudos-vendas/route.ts','app/api/conteudo-vendas/produtos/indexar-voz/route.ts']:[]),
      'app/marketplaces/page.tsx',
      ...(independentVendas?['app/vendas/page.tsx','app/vendas/sistema/page.tsx',...(await readdir('app/api/modulos/vendas',{recursive:true})).map(file=>join('app/api/modulos/vendas',file))]:[]),
      ...(independentPwa ? (await readdir('app/ofertas/saldao-aline', { recursive: true })).map(file => join('app/ofertas/saldao-aline', file)) : []),
      ...(independentPwa ? (await readdir('app/api/ofertas/saldao-aline', { recursive: true })).map(file => join('app/api/ofertas/saldao-aline', file)) : []),
      ...(await readdir(api, { recursive: true })).map(file => join(api, file)),
      ...(independentPricing ? (await readdir(consulta, { recursive: true })).map(file => join(consulta, file)) : []),
    ];
    for (const file of [...new Set(candidates)].filter(file =>
      (independentImportador && (isImportadorRoute(file)||isImportadorAsset(file))) ||
      (independentCampo && (isCampoRoute(file)||isCampoAsset(file))) ||
      (independentPonto && (isPontoRoute(file)||isPontoAsset(file))) ||
      (independentMobile && (isMobileRoute(file)||isMobileAsset(file))) ||
      (independentCrm && (isCrmRoute(file)||isCrmAsset(file))) ||
      (independentProjetos && isProjetosRoute(file)) ||
      (independentCustos && isCustosRoute(file)) ||
      (independentAvantavendas && isAvantavendasRoute(file)) ||
      (independentVendas && isVendasRoute(file)) ||
      (independentListings && isForwardedRoute(file)) ||
      (independentPricing && isAvantaprecosRoute(file)) ||
      (independentPwa && isSaldaoRoute(file)))) {
      const backup = join(temporary, file);
      await mkdir(dirname(backup), { recursive: true });
      await rename(file, backup);
      moved.push({ file, backup });
    }
    console.log(`Gestão: ${moved.length} rotas serão atendidas pelos módulos independentes.`);
  }
  process.exitCode = await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' });
    const stop = () => child.kill('SIGTERM');
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    const cleanup = () => {
      process.removeListener('SIGINT', stop);
      process.removeListener('SIGTERM', stop);
    };
    child.once('error', (error) => { cleanup(); reject(error); });
    child.once('exit', (status) => { cleanup(); resolve(status ?? 1); });
  });
} finally {
  for(const {file,original} of changedImports.reverse())await writeFile(file,original);
  for (const { file, backup } of moved.reverse()) await rename(backup, file);
  if (temporary) await rm(temporary, { recursive: true });
}
