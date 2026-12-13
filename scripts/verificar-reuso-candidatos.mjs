import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile);
const permitidos=new Set(['CHANGELOG.md','scripts/fontes-publicacao.json','scripts/publicar-vercel.mjs','scripts/publicar-modulos.mjs','scripts/preparar-validacao-lote.mjs','scripts/verificar-reuso-candidatos.mjs']);
export function conferirArquivosReuso(files){
 if(files.some(f=>!permitidos.has(f)&&!/^tests\/.+\.test\.mjs$/.test(f)))throw Error('Código ou configuração funcional mudou; o candidato do módulo precisa de revisão e novo build.');
}
export async function verificarReusoCandidato({pasta,sourceHash,hash,executar=exec}){
 if(!/^[a-f0-9]{40}$/.test(sourceHash??'')||!/^[a-f0-9]{40}$/.test(hash??''))throw Error('Origem de candidato inválida.');
 if(sourceHash===hash)return {sameSource:true,changedFiles:[]};
 await executar('git',['merge-base','--is-ancestor',sourceHash,hash],{cwd:pasta});
 const {stdout}=await executar('git',['diff','--name-only','--no-renames','-z',sourceHash,hash],{cwd:pasta,maxBuffer:2_000_000});
 const changedFiles=stdout.split('\0').filter(Boolean);conferirArquivosReuso(changedFiles);
 return {sameSource:false,sourceHash,hash,changedFiles,reason:'somente_testes_e_controlador_de_publicacao_sem_alteracao_funcional'};
}
