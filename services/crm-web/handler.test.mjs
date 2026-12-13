import test from 'node:test';import assert from 'node:assert/strict';
import {isCrmRoute,isCrmAsset,crmRoutes} from './management-routing.mjs';
test('CRM separa suas entradas e quadro estático sem capturar concessões, cobrança ou outros módulos',()=>{
 for(const f of ['app/crm/page.tsx','app/api/modulos/crm/route.ts'])assert.equal(isCrmRoute(f),true);
 for(const f of ['app/api/modulos/acesso/route.ts','app/api/cobranca/modulos/assinar/route.ts','app/projetos/page.tsx'])assert.equal(isCrmRoute(f),false);
 assert.equal(isCrmAsset('public/crm-board/board.js'),true);assert.equal(isCrmAsset('public/crm-board/vendor/dnd.js'),true);assert.equal(isCrmAsset('public/crm-board-externo/board.js'),false);
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>crmRoutes(bad));
 for(const r of crmRoutes())assert.equal(r.destination,'https://avanta-crm-one.vercel.app'+r.source);
});
