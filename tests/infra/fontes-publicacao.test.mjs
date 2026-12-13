import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {spawnSync} from 'node:child_process';
import {conferirInventarioFontes} from '../../scripts/fontes-publicacao.mjs';
test('inventário rejeita versão antiga, lista divergente, duplicação e caminhos sensíveis',()=>{
 const manifest={schemaVersion:1,version:'3.4.0.138',files:['app/mobile/page.tsx']};
 assert.deepEqual(conferirInventarioFontes(manifest,manifest.version,manifest.files),manifest.files);
 assert.throws(()=>conferirInventarioFontes(manifest,'outra'));
 assert.throws(()=>conferirInventarioFontes(manifest,manifest.version,['app/ponto/page.tsx']));
 for(const file of ['../segredo','/absoluto','app/.env.local','certificado.pfx','.git/config'])assert.throws(()=>conferirInventarioFontes({...manifest,files:[file]},manifest.version));
 assert.throws(()=>conferirInventarioFontes({...manifest,files:[...manifest.files,...manifest.files]},manifest.version));
});
test('sem Git, Vercel usa a mesma lista auditada; fora da Vercel não há fallback silencioso',async()=>{
 const root=await mkdtemp(join(tmpdir(),'avanta-fontes-sem-git-'));try{
  await mkdir(join(root,'app/lib'),{recursive:true});await mkdir(join(root,'scripts'));
  await writeFile(join(root,'app/lib/version.ts'),"export const APP_VERSION='3.4.0.138';");
  await writeFile(join(root,'scripts/fontes-publicacao.json'),JSON.stringify({schemaVersion:1,version:'3.4.0.138',files:['app/mobile/page.tsx']}));
  const script=`import {listarFontesPublicacao} from ${JSON.stringify('file://'+resolve('scripts/fontes-publicacao.mjs'))};console.log(JSON.stringify(listarFontesPublicacao(${JSON.stringify(root)})))`;
  const vc=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8',env:{...process.env,VERCEL:'1'}});assert.equal(vc.status,0,vc.stderr);assert.deepEqual(JSON.parse(vc.stdout),['app/mobile/page.tsx']);
  const local=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8',env:{...process.env,VERCEL:'0'}});assert.notEqual(local.status,0);assert.match(local.stderr,/exige Git/);
 }finally{await rm(root,{recursive:true,force:true})}
});
