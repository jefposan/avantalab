import {timingSafeEqual} from 'node:crypto';
const sourceProject='prj_AiYSXppfsqysQ4z0khaxb7EOFJP3';
const targetProject='prj_tZ2AIToxcY3rIjn3uEpY2zXb9AaV';
const team='team_4AGRJbnDI1pfFrCMbqZM0U6U';
const expires=Date.parse('2026-12-14T00:00:00Z');
export const configurationKeys=Object.freeze([
 'FISCAL_DATABASE_URL','FISCAL_DATABASE_HOST_OVERRIDE','FISCAL_DATABASE_USERNAME_OVERRIDE','FISCAL_DATABASE_PORT_OVERRIDE','FISCAL_DATABASE_CA_PEM',
 'FISCAL_CERTIFICATE_MASTER_KEY','FISCAL_CERTIFICATE_KEY_ID','FISCAL_ICP_BRASIL_TRUSTED_ROOT_FINGERPRINTS',
 'FISCAL_STATUS_ENABLED','FISCAL_STATUS_CONFIRMATION','FISCAL_SANDBOX_STATUS_ONLY','FISCAL_STATUS_ENVIRONMENT','FISCAL_STATUS_SCOPE',
 'FISCAL_NFE_ORCHESTRATOR_ENABLED','FISCAL_NFE_ORCHESTRATOR_ENVIRONMENT','FISCAL_NFE_ORCHESTRATOR_SCOPE','FISCAL_NFE_ORCHESTRATOR_CONFIRMATION','FISCAL_NFE_ORCHESTRATOR_TOKEN',
 'FISCAL_DOWNLOAD_ENABLED','FISCAL_DOWNLOAD_ENVIRONMENT','FISCAL_NFE_HOMOLOGATION_RELEASE','FISCAL_STORAGE_HOMOLOGATION_ENABLED',
 'FISCAL_STORAGE_POLICY_JSON','FISCAL_STORAGE_BUCKET','FISCAL_STORAGE_WRITER_EMAIL','FISCAL_STORAGE_WRITER_PASSWORD',
 'FISCAL_BACKUP_STORAGE_BUCKET','FISCAL_BACKUP_SUPABASE_URL','FISCAL_BACKUP_SUPABASE_ANON_KEY','FISCAL_BACKUP_WRITER_EMAIL','FISCAL_BACKUP_WRITER_PASSWORD',
 'FISCAL_NFE_CANCELLATION_ENABLED','FISCAL_NFE_CANCELLATION_ENVIRONMENT','FISCAL_NFE_CANCELLATION_SCOPE','FISCAL_NFE_CANCELLATION_CONFIRMATION',
]);
const headers={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'};
const reply=(status,message,extra={})=>Response.json({ok:status===200,message,...extra},{status,headers});
/** Operação temporária servidor-servidor. Nunca lê, altera ou remove variáveis na origem. */
export async function reuseVendasConfiguration(request,{environment=process.env,fetchImpl=fetch,now=Date.now()}={}){
 if(environment.VERCEL_ENV!=='production'||environment.VERCEL_PROJECT_ID!==sourceProject||now>=expires)return reply(404,'Recurso indisponível.');
 const expected=environment.SUPABASE_SERVICE_ROLE_KEY||'';
 const received=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(expected.length<32||!request.headers.get('authorization')?.startsWith('Bearer ')||Buffer.byteLength(received)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(received),Buffer.from(expected)))return reply(403,'Acesso não autorizado.');
 if(request.headers.get('content-type')!=='application/json'||Number(request.headers.get('content-length')||0)>4096)return reply(400,'Solicitação inválida.');
 let body;try{const raw=await request.text();if(raw.length>4096)return reply(400,'Solicitação inválida.');body=JSON.parse(raw);}catch{return reply(400,'Solicitação inválida.');}
 if(!body||typeof body!=='object'||Array.isArray(body)||body.action!=='reuse-vendas-config'||!Number.isSafeInteger(body.issuedAt)||Math.abs(now-body.issuedAt)>60000||Object.keys(body).some(k=>!['action','issuedAt'].includes(k)))return reply(400,'Solicitação inválida.');
 const controlToken=environment.VERCEL_TOKEN||'';
 if(!/^[^\s]{16,512}$/.test(controlToken))return reply(409,'Autorização de controle indisponível no servidor.');
 const selected=configurationKeys.filter(key=>typeof environment[key]==='string'&&environment[key].length>0);
 if(!['FISCAL_DATABASE_URL','FISCAL_CERTIFICATE_MASTER_KEY'].every(key=>selected.includes(key)))return reply(409,'As configurações fiscais obrigatórias não foram confirmadas na origem.');
 const api=async(path,options={})=>fetchImpl('https://api.vercel.com'+path,{...options,headers:{Authorization:'Bearer '+controlToken,...(options.body?{'Content-Type':'application/json'}:{})},redirect:'error',signal:AbortSignal.timeout(45000)});
 try{
  const target=await api('/v9/projects/'+targetProject+'?teamId='+team);if(!target.ok)return reply(502,'Destino não confirmado.');
  const project=await target.json();if(project.id!==targetProject||project.name!=='avanta-vendas-web')return reply(409,'Destino divergente.');
  const payload=selected.map(key=>({key,value:environment[key],type:'sensitive',target:['preview','production']}));
  const saved=await api('/v10/projects/'+targetProject+'/env?teamId='+team+'&upsert=true',{method:'POST',body:JSON.stringify(payload)});
  if(!saved.ok)return reply(502,'A Vercel não confirmou a reutilização das configurações.');
  return reply(200,'Configurações reutilizadas; originais preservadas.',{keys:selected});
 }catch{return reply(502,'Não foi possível confirmar a operação. Os originais foram preservados.');}
}
