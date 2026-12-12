import {execFileSync} from 'node:child_process';import {writeFile,realpath} from 'node:fs/promises';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
/** Executar no início da entrega isolada; nomes de módulos não são informados pelo usuário. */
export async function prepararEscopo(pasta){
 const cwd=await realpath(resolve(pasta));const canonical=await realpath(process.env.AVANTA_CANONICAL_WORKSPACE||'/Users/JEFF/avantalab').catch(()=>null);if(cwd===canonical||cwd===await realpath(resolve(import.meta.dirname,'..')))throw Error('Use checkout isolado; não altere o checkout compartilhado.');
 const git=args=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
 if(git(['remote','get-url','origin'])!=='https://github.com/jefposan/avantalab.git')throw Error('Remoto divergente.');
 const match=git(['ls-remote','--exit-code','origin','refs/heads/main']).match(/^([a-f0-9]{40})\s+refs\/heads\/main$/);if(!match)throw Error('Não foi possível confirmar a main oficial.');
 git(['merge-base','--is-ancestor',match[1],'HEAD']);const scope={schemaVersion:1,baseSha:match[1],configuracoesAlteradas:[],resumos:{}};await writeFile(resolve(cwd,'avanta-escopo-entrega.json'),JSON.stringify(scope,null,2)+'\n');return scope;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{if(process.argv.length!==3)throw Error('Informe somente o caminho do checkout isolado.');console.log(JSON.stringify(await prepararEscopo(process.argv[2]),null,2));}catch(e){console.error(e.message);process.exitCode=1}}
