import {timingSafeEqual} from 'node:crypto';
const sourceProject='prj_AiYSXppfsqysQ4z0khaxb7EOFJP3';
const targetProject='prj_1oYfhD38clekjyxQl2FJex5dYn16';
const team='team_4AGRJbnDI1pfFrCMbqZM0U6U';
const expires=Date.parse('2026-12-15T00:00:00Z');
export const configurationKeys=Object.freeze(['OPENAI_API_KEY','OPENAI_API_KEY_AVA','OPENAI_VOICE_CATALOG_MODEL','OPENAI_VOICE_COMMAND_MODEL','OPENAI_VOICE_TRANSCRIPTION_CONTEXT','OPENAI_VOICE_TRANSCRIPTION_MODEL','ADMIN_FEEDBACKS_TOKEN']);
const headers={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'};
const reply=(status,message,extra={})=>Response.json({ok:status===200,message,...extra},{status,headers});
/** Operação temporária servidor-servidor. Nunca lê, altera ou remove variáveis na origem. */
export async function reuseAvantavendasConfiguration(request,{environment=process.env,fetchImpl=fetch,now=Date.now()}={}){
 if(environment.VERCEL_ENV!=='production'||environment.VERCEL_PROJECT_ID!==sourceProject||now>=expires)return reply(404,'Recurso indisponível.');
 const expected=environment.SUPABASE_SERVICE_ROLE_KEY||'';
 const received=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(expected.length<32||!request.headers.get('authorization')?.startsWith('Bearer ')||Buffer.byteLength(received)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(received),Buffer.from(expected)))return reply(403,'Acesso não autorizado.');
 if(request.headers.get('content-type')!=='application/json'||Number(request.headers.get('content-length')||0)>4096)return reply(400,'Solicitação inválida.');
 let body;try{const raw=await request.text();if(raw.length>4096)return reply(400,'Solicitação inválida.');body=JSON.parse(raw);}catch{return reply(400,'Solicitação inválida.');}
 if(!body||typeof body!=='object'||Array.isArray(body)||body.action!=='reuse-avantavendas-config'||!Number.isSafeInteger(body.issuedAt)||Math.abs(now-body.issuedAt)>60000||Object.keys(body).some(k=>!['action','issuedAt'].includes(k)))return reply(400,'Solicitação inválida.');
 const controlToken=environment.VERCEL_TOKEN||'';
 if(!/^[^\s]{16,512}$/.test(controlToken))return reply(409,'Autorização de controle indisponível no servidor.');
 const selected=configurationKeys.filter(key=>typeof environment[key]==='string'&&environment[key].length>0);
 if(!['OPENAI_API_KEY','OPENAI_API_KEY_AVA'].some(key=>selected.includes(key)))return reply(409,'As configurações de voz obrigatórias não foram confirmadas na origem.');
 const api=async(path,options={})=>fetchImpl('https://api.vercel.com'+path,{...options,headers:{Authorization:'Bearer '+controlToken,...(options.body?{'Content-Type':'application/json'}:{})},redirect:'error',signal:AbortSignal.timeout(45000)});
 try{
  const target=await api('/v9/projects/'+targetProject+'?teamId='+team);if(!target.ok)return reply(502,'Destino não confirmado.');
  const project=await target.json();if(project.id!==targetProject||project.name!=='avanta-avantavendas')return reply(409,'Destino divergente.');
  const payload=selected.map(key=>({key,value:environment[key],type:'sensitive',target:['preview','production']}));
  const saved=await api('/v10/projects/'+targetProject+'/env?teamId='+team+'&upsert=true',{method:'POST',body:JSON.stringify(payload)});
  if(!saved.ok)return reply(502,'A Vercel não confirmou a reutilização das configurações.');
  return reply(200,'Configurações reutilizadas; originais preservadas.',{keys:selected});
 }catch{return reply(502,'Não foi possível confirmar a operação. Os originais foram preservados.');}
}
