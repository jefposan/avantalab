import {pontoRoutes} from '../../services/ponto-web/management-routing.mjs';
import {campoRoutes} from '../../services/campo-web/management-routing.mjs';
import {mobileRoutes} from '../../services/gestao-mobile/management-routing.mjs';
import {importadorRoutes} from '../../services/importador-web/management-routing.mjs';
import {custosRoutes} from '../../services/custos-web/management-routing.mjs';
import {projetosRoutes} from '../../services/projetos-web/management-routing.mjs';
import {crmRoutes} from '../../services/crm-web/management-routing.mjs';
export const gestaoProject='prj_AiYSXppfsqysQ4z0khaxb7EOFJP3';
export const loteValidationHost='avanta-gestao-validacao.vercel.app';
export const loteModules={
 ponto:{project:'prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q',name:'avanta-ponto',flag:'PONTO_WEB_INDEPENDENTE',routes:pontoRoutes},
 campo:{project:'prj_iW4P5avASE0vPRpysdBQg886engO',name:'avanta-campo',flag:'CAMPO_WEB_INDEPENDENTE',routes:campoRoutes},
 gestao_mobile:{project:'prj_WLSQq7eNVjS4drMtx7kXPHCL6j0V',name:'avanta-gestao-mobile',flag:'GESTAO_MOBILE_INDEPENDENTE',routes:mobileRoutes},
 importador:{project:'prj_ZN4RMEKzJCh2FBcvduSXQrzKGCy8',name:'avanta-importador',flag:'IMPORTADOR_WEB_INDEPENDENTE',routes:importadorRoutes},
 custos:{project:'prj_wKpBY8NUg35VibsOf13nkLAxq0zH',name:'avanta-custos',flag:'CUSTOS_WEB_INDEPENDENTE',routes:custosRoutes},
 projetos:{project:'prj_vELdkEZKPRegu6htW6hCnYS4rR1N',name:'avanta-projetos',flag:'PROJETOS_WEB_INDEPENDENTE',routes:projetosRoutes},
 crm:{project:'prj_XLNc3um4WHa1AB0IFwxrOIt7d917',name:'avanta-crm',flag:'CRM_WEB_INDEPENDENTE',routes:crmRoutes},
};
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function loteSourceMatches(source,path){
 let pattern='';for(const part of source.split('/').slice(1))pattern+=part===':path*'?'(?:/.*)?':/^:[A-Za-z][A-Za-z0-9_]*$/.test(part)?'/[^/]+':'/'+escape(part);
 return new RegExp('^'+pattern+'$').test(path);
}
export function validateLoteConfig(value,hash,now=Date.now()){
 const cfg=typeof value==='string'?JSON.parse(value):value;
 if(cfg?.schemaVersion!==1||!/^[a-f0-9]{32}$/.test(cfg.id??'')||!/^[a-f0-9]{40}$/.test(hash??'')||cfg.sourceMainSha!==hash||!Number.isFinite(cfg.expiresAt)||cfg.expiresAt<=now||cfg.expiresAt>now+24*60*60_000)throw Error('Configuração de validação inválida ou expirada.');
 if(Object.keys(cfg).some(k=>!['schemaVersion','id','sourceMainSha','expiresAt','origins'].includes(k))||!cfg.origins||Object.keys(cfg.origins).sort().join()!==Object.keys(loteModules).sort().join())throw Error('Destinos de validação incompletos ou desconhecidos.');
 for(const [id,origin]of Object.entries(cfg.origins)){
  const url=new URL(origin),m=loteModules[id];
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||!new RegExp('^'+escape(m.name)+'-[a-z0-9]+-jeff-projetos\\.vercel\\.app$').test(url.hostname))throw Error('Origem de validação não pertence ao projeto esperado.');
 }
 return cfg;
}
/** @returns {{source:string,destination:string,has:{type:"host",value:string}[]}[]} */
export function lotePreviewRewrites(raw,deploymentHost){
 if(!raw)return [];
 const cfg=typeof raw==='string'?JSON.parse(raw):raw;validateLoteConfig(cfg,cfg.sourceMainSha);
 const hosts=[loteValidationHost];if(/^avantalab-[a-z0-9]+-jeff-projetos\.vercel\.app$/.test(deploymentHost??''))hosts.push(deploymentHost);
 return Object.entries(loteModules).flatMap(([id,m])=>m.routes().flatMap(({source})=>hosts.map(host=>({source,has:[{type:'host',value:escape(host)}],destination:'/api/validacao-lote/'+id+source}))));
}
export function loteRequestDestination({config,hash,projectId,deploymentHost,requestUrl,host,id,path,now=Date.now()}){
 if(projectId!==gestaoProject)return null;
 const request=new URL(requestUrl),hosts=[loteValidationHost];if(/^avantalab-[a-z0-9]+-jeff-projetos\.vercel\.app$/.test(deploymentHost??''))hosts.push(deploymentHost);
 if(request.protocol!=='https:'||!hosts.includes(request.hostname)||host!==request.host)return null;
 const cfg=validateLoteConfig(config,hash,now),m=loteModules[id];
 if(!m||typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')||path.includes('\\')||!m.routes().some(r=>loteSourceMatches(r.source,path)))return null;
 const destination=new URL(cfg.origins[id]);destination.pathname=path;destination.search=request.search;
 return {destination,id,configId:cfg.id,bypassEnv:'AVANTA_LOTE_'+cfg.id.toUpperCase()+'_'+id.toUpperCase()+'_BYPASS'};
}
