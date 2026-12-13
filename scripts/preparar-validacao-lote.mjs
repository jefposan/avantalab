import {verificarReusoCandidato} from './verificar-reuso-candidatos.mjs';
import {spawn}from'node:child_process';import {mkdir,writeFile}from'node:fs/promises';import {resolve}from'node:path';import {randomBytes,randomUUID,createHash}from'node:crypto';
import {loteModules,validateLoteConfig,gestaoProject}from'../app/lib/lote-preview-routing.mjs';
const team='team_4AGRJbnDI1pfFrCMbqZM0U6U';
function run(cli,args,{cwd,input}={}){return new Promise((ok,no)=>{
 const child=spawn(cli.endsWith('.js')?process.execPath:cli,cli.endsWith('.js')?[cli,...args]:args,{cwd,stdio:['pipe','pipe','pipe']});let stdout='',stderr='';
 child.stdout.on('data',v=>{stdout+=v;if(stdout.length>8_000_000)child.kill()});child.stderr.on('data',v=>{stderr+=v;if(stderr.length>8_000_000)child.kill()});
 child.once('error',()=>no(Error('Não foi possível executar a CLI de validação.')));child.once('exit',code=>code===0?ok(stdout):no(Error('A CLI recusou uma etapa de validação; nenhum valor privado foi exibido.')));child.stdin.end(input??'');
});}
const checks={
 custos:{page:'/custos',prefix:'/custos-assets',header:'x-avanta-custos-version',api:'/api/modulos/custos/ajustes',method:'PATCH'},
 projetos:{page:'/projetos',prefix:'/projetos-assets',header:'x-avanta-projetos-version',api:'/api/modulos/projetos/ajustes',method:'PATCH'},
 crm:{page:'/crm',prefix:'/crm-assets',header:'x-avanta-crm-version',api:'/api/modulos/crm'},
 gestao_mobile:{page:'/mobile',prefix:'/gestao-mobile-assets',header:'x-avanta-mobile-version',api:'/api/mobile/preparar-recorrencias',post:true},
 ponto:{page:'/ponto/administracao',prefix:'/ponto-assets',header:'x-avanta-ponto-version',api:'/api/ponto/documentos-rep-p'},
 campo:{page:'/recebimentos/admin-incorporado',prefix:'/campo-assets',header:'x-avanta-campo-version',api:'/api/recebimentos/atualizar-colaborador',post:true},
 importador:{page:'/importador-despesas/incorporado',prefix:'/importador-assets',header:'x-avanta-importador-version',api:'/api/importador-despesas/confirmar',post:true},
};
export async function prepararValidacaoLote({receipts,pasta,hash,cli,version}){
 const cfg={schemaVersion:1,id:randomBytes(16).toString('hex'),sourceMainSha:hash,expiresAt:Date.now()+24*60*60_000,origins:Object.fromEntries(receipts.map(r=>[r.modulo,new URL(r.url).origin]))};validateLoteConfig(cfg,hash);
 const dir=resolve(pasta,'output/pipeline');await mkdir(dir,{recursive:true});const audit={configId:cfg.id,sourceMainSha:hash,modules:[],privateValuesPersisted:false};
 const api=async(path,body)=>JSON.parse(await run(cli,['api',path,...(body?['-X','PATCH','--input','-']:[]),'--scope','jeff-projetos'],{cwd:pasta,input:body?JSON.stringify(body):undefined}));
 for(const [id,m]of Object.entries(loteModules)){
  const receipt=receipts.find(r=>r.modulo===id);if(!receipt)throw Error('Candidato de módulo ausente.');
  const deploy=await api('/v13/deployments/'+receipt.id+'?teamId='+team);
  if(deploy.projectId!==m.project||deploy.readyState!=='READY'||deploy.meta?.githubCommitSha!==receipt.hash||deploy.meta?.avantaCandidate!=='lote-sem-promocao')throw Error('Candidato não corresponde ao projeto e main esperados.');
  await verificarReusoCandidato({pasta,sourceHash:receipt.hash,hash});
  const project=await api('/v9/projects/'+m.project+'?teamId='+team);let protection=project.protectionBypass??{};
  let token=Object.keys(protection).find(t=>protection[t]?.scope==='automation-bypass'),created=false;
  if(!token){protection=(await api('/v1/projects/'+m.project+'/protection-bypass?teamId='+team,{})).protectionBypass??{};token=Object.keys(protection).find(t=>protection[t]?.scope==='automation-bypass');created=true;}
  if(!token||token.length<16||token.length>512)throw Error('Acesso de automação da Vercel indisponível.');
  const envName='AVANTA_LOTE_'+cfg.id.toUpperCase()+'_'+id.toUpperCase()+'_BYPASS';
  await run(cli,['env','add',envName,'--project',gestaoProject,'--environment','production','--scope','jeff-projetos','--sensitive','--yes'],{cwd:pasta,input:token});
  const record={id,projectId:m.project,environmentName:envName,automationTokenCreated:created,tokenFingerprint:createHash('sha256').update(token).digest('hex'),checks:[]};audit.modules.push(record);
  await writeFile(resolve(dir,'validacao-lote-privacidade-'+cfg.id+'.json'),JSON.stringify(audit,null,2)+'\n');
  const c=checks[id];
  const get=async(path,init={})=>{const url=new URL(path,cfg.origins[id]);if(url.origin!==cfg.origins[id])throw Error('Recurso fora do projeto do módulo.');const response=await fetch(url,{...init,headers:{'x-vercel-protection-bypass':token,...init.headers},redirect:'manual',signal:AbortSignal.timeout(30000)});const text=await response.text();if(text.includes(token))throw Error('Resposta do candidato expôs acesso de automação; validação bloqueada.');record.checks.push({path:url.pathname,status:response.status,bytes:Buffer.byteLength(text),version:response.headers.get(c.header)});return {response,text};};
  const page=await get(c.page);if(page.response.status!==200||page.response.headers.get(c.header)!==version||!page.text.includes(c.prefix+'/_next/'))throw Error('Página do módulo '+id+' não passou na verificação de versão/recursos.');
  const assets=[...page.text.matchAll(/(?:src|href)="([^"<>]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')).filter(p=>p.startsWith(c.prefix+'/_next/'));
  const selected=[assets.find(p=>p.includes('.js')),assets.find(p=>p.includes('.css'))].filter(Boolean);
  if(!selected.length)throw Error('Recursos próprios não encontrados.');for(const asset of selected)if((await get(asset)).response.status!==200)throw Error('Recurso próprio indisponível.');
  const anonymous=await get(c.api+'?empresaId='+randomUUID(),c.post||c.method?{method:c.method??'POST',headers:{'content-type':'application/json'},body:JSON.stringify({empresaId:randomUUID(),colaboradorId:randomUUID(),temaEscuro:false})}:{});
  if(![401,403].includes(anonymous.response.status))throw Error('API anônima do módulo '+id+' não recusou acesso como esperado.');
  await writeFile(resolve(dir,'validacao-lote-privacidade-'+cfg.id+'.json'),JSON.stringify(audit,null,2)+'\n');
 }
 const path=resolve(dir,'origens-validacao-lote-'+cfg.id+'.json');await writeFile(path,JSON.stringify(cfg,null,2)+'\n');return path;
}
