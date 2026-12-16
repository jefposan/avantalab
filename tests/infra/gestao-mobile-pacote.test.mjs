import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {readFile,access,rm} from 'node:fs/promises';import {join} from 'node:path';
import {sharedManagementPaths} from '../../services/gestao-mobile/management-routing.mjs';
test('pacote conserva contratos nativos e autorização própria sem precisar de chave administrativa',async()=>{
 const output=execFileSync(process.execPath,['services/gestao-mobile/package-build.mjs'],{encoding:'utf8'}).trim();
 try{
  const config=JSON.parse(await readFile(join(output,'tsconfig.json'),'utf8'));
  assert.deepEqual(config.include.filter(f=>/^app\/.+\/(?:page|route|layout)\./.test(f)).sort(),['app/avantavendas/gestao/page.tsx','app/api/mobile/preparar-recorrencias/route.ts','app/mobile/ava/page.tsx','app/mobile/conteudo-vendas/page.tsx','app/mobile/layout.tsx','app/mobile/page.tsx','app/mobile/recuperar/route.ts','app/mobile/versao/route.ts'].sort());
  await assert.rejects(access(join(output,'proxy.ts')));
  for(const f of ['public/mobile-app.js','public/mobile-supabase.js','public/mobile-sw.js','public/mobile-manifest.json','app/mobile/OAuthNativoMobileBridge.tsx','app/mobile/AndroidBillingBridge.tsx','app/mobile/IosBillingBridge.tsx','app/api/mobile/preparar-recorrencias/route.ts'])assert.deepEqual(await readFile(join(output,f)),await readFile(f),f);
  for(const f of ['app/mobile/VendasMobileConteudoBridge.tsx','app/mobile/conteudo-vendas/VendasMobileConteudoClient.tsx']){
   const fonte = await readFile(join(output,f),'utf8');
   assert.equal(fonte, await readFile(f,'utf8'));
   assert.match(fonte,/from ['"].*NovidadesVendasModal/);
   assert.match(fonte,/permitirColagem/);
  }
  const divulgacao = await readFile(join(output,'app/components/NovidadesVendasModal.tsx'),'utf8');
  assert.match(divulgacao, /preparar\(evento.clipboardData\)/);
  assert.doesNotMatch(divulgacao, /navigator\.clipboard\.read\(|Tentar colar de novo|Escolher arquivos/);
  await access(join(output,'app/mobile/conteudo-vendas/colar-materiais.ts'));
  const pacoteNext = await readFile(join(output,'next.config.mjs'),'utf8');
  assert.match(pacoteNext, /"source":"\/api\/conteudo-vendas\/produtos\/indexar-voz","destination":"https:\/\/avantalab\.com\.br\/api\/conteudo-vendas\/produtos\/indexar-voz"/);
  for(const f of ['public/mobile-app.js','public/mobile-supabase.js','app/recebimentos/data/repo.ts'])for(const m of (await readFile(f,'utf8')).matchAll(/\/api\/[a-zA-Z0-9_/-]+/g))assert.ok(m[0]==='/api/mobile/preparar-recorrencias'||sharedManagementPaths.some(p=>p===m[0]||p.endsWith('/:path*')&&m[0].startsWith(p.slice(0,-7))),m[0]);
 }finally{await rm(output,{recursive:true,force:true})}
});
