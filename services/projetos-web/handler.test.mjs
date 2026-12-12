import test from 'node:test';import assert from 'node:assert/strict';
import {isProjetosRoute,projetosRoutes,sharedManagementPaths} from './management-routing.mjs';
test('Projetos possui cinco endpoints e error boundary sem capturar componentes e serviços centrais',()=>{
 for(const f of ['app/projetos/page.tsx','app/projetos/error.tsx',...['documento','compartilhados','compartilhamentos','ajustes'].map(p=>'app/api/modulos/projetos/'+p+'/route.ts')])assert.equal(isProjetosRoute(f),true,f);
 for(const f of ['app/projetos/components/Icon.tsx','app/projetos/components/Modal.tsx','app/projetos/projetos.module.css','app/api/modulos/acesso/route.ts','app/gestao/page.tsx','app/api/modulos/projetos/documento-extra/route.ts'])assert.equal(isProjetosRoute(f),false,f);
 assert.ok(sharedManagementPaths.includes('/api/modulos/acesso'));assert.ok(sharedManagementPaths.includes('/api/cobranca/sessoes'));
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?key=x'])assert.throws(()=>projetosRoutes(bad));
 for(const r of projetosRoutes())assert.equal(r.destination,'https://avanta-projetos.vercel.app'+r.source);
});
