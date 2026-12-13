import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
export function conferirInventarioFontes(inventory,version,expected){
 if(inventory?.schemaVersion!==1||inventory.version!==version||!Array.isArray(inventory.files)||!inventory.files.length)throw Error('Inventário de fontes ausente ou incompatível com a versão.');
 const files=inventory.files;
 if(new Set(files).size!==files.length||files.some(f=>typeof f!=='string'||!f||f.startsWith('/')||f.includes('\\')||f.split('/').some(p=>p==='..'||p==='.git')||/(^|\/)\.env(?:\.|$)|\.(?:pem|p12|pfx|key|p8|jks|keystore)$/.test(f)))throw Error('Inventário de fontes contém caminho inválido ou sensível.');
 if(expected&&JSON.stringify([...files].sort())!==JSON.stringify([...expected].sort()))throw Error('Inventário de fontes diverge do snapshot Git; atualize antes de enviar.');
 return files;
}
export function listarFontesPublicacao(root){
 if(existsSync(join(root,'.git')))return execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:8_000_000,stdio:['ignore','pipe','pipe']}).toString().split('\0').filter(Boolean);
 if(process.env.VERCEL!=='1')throw Error('Empacotamento local exige Git; o inventário só é usado no build da Vercel.');
 const version=readFileSync(join(root,'app/lib/version.ts'),'utf8').match(/APP_VERSION\s*=\s*'([^']+)'/)?.[1];
 return conferirInventarioFontes(JSON.parse(readFileSync(join(root,'scripts/fontes-publicacao.json'),'utf8')),version);
}
