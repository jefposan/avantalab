import test from 'node:test';import assert from 'node:assert/strict';
import {isMobileRoute,isMobileAsset,mobileRoutes,sharedManagementPaths} from './management-routing.mjs';
import {recoveryResponse} from './recovery.mjs';
test('entradas mobile são próprias; autenticação, outros módulos e concessões permanecem centrais',()=>{
 for(const f of ['app/avantavendas/gestao/page.tsx','app/mobile/page.tsx','app/mobile/layout.tsx','app/mobile/ava/page.tsx','app/mobile/conteudo-vendas/page.tsx','app/mobile/versao/route.ts','app/mobile/recuperar/route.ts','app/api/mobile/preparar-recorrencias/route.ts'])assert.ok(isMobileRoute(f));
 for(const f of ['app/api/cobranca/estado/route.ts','app/api/modulos/acesso/route.ts','app/avantavendas/page.tsx','app/mobile/vendas/page.tsx'])assert.equal(isMobileRoute(f),false);
 for(const f of ['public/mobile-app.js','public/mobile-supabase.js','public/mobile-sw.js','public/mobile-manifest.json','public/mobile-runtime/mobile-app.js'])assert.ok(isMobileAsset(f));
 assert.equal(isMobileAsset('public/mobile-outro.js'),false);assert.equal(isMobileAsset('public/manifest.json'),false);
 for(const r of mobileRoutes())assert.equal(r.destination,'https://avanta-gestao-mobile.vercel.app'+r.source);
 assert.equal(sharedManagementPaths.some(p=>p.startsWith('/api/mobile')),false);
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>mobileRoutes(bad));
});
test('recuperação usa destino relativo e não armazena sessão nem resposta em cache',()=>{const r=recoveryResponse(123);assert.equal(r.status,307);assert.equal(r.headers.get('location'),'/mobile?recuperar=123');assert.match(r.headers.get('cache-control'),/no-store/);assert.equal(r.headers.get('set-cookie'),null)});
