import test from 'node:test';import assert from 'node:assert/strict';
import {isImportadorRoute,isImportadorAsset,importadorRoutes} from './management-routing.mjs';
import {importadorBridgeFor,importadorBridgeKey,importadorAccessAllowed} from './host-bridge.mjs';
test('Importador separa duas telas, três APIs e o modelo sem capturar o financeiro',()=>{
 for(const f of ['app/importador-despesas/page.tsx','app/importador-despesas/incorporado/page.tsx','app/api/importador-despesas/analisar/route.ts','app/api/importador-despesas/sugestoes/route.ts','app/api/importador-despesas/confirmar/route.ts'])assert.ok(isImportadorRoute(f));
 for(const f of ['app/gestao/page.tsx','app/api/lancamentos/nota/route.ts','app/api/pontos-restauracao/route.ts'])assert.equal(isImportadorRoute(f),false);
 assert.ok(isImportadorAsset('public/modelos/modelo-importacao-despesas-avantalab.xlsx'));assert.equal(isImportadorAsset('public/modelos/modelo-importacao-catalogo-produtos-avantalab.xlsx'),false);
 for(const r of importadorRoutes())assert.equal(r.destination,'https://avanta-importador.vercel.app'+r.source);
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>importadorRoutes(bad));
});
test('contexto em memória pertence à moldura, origem, instância e empresa exatas; não confere autorização sozinho',()=>{
 const ponte='20000000-0000-4000-8000-000000000002';const win={location:{pathname:'/importador-despesas/incorporado',origin:'https://avantalab.com.br',search:'?empresaId=empresa&ponte='+ponte}};const entry={empresaId:'empresa',frameWindow:()=>win};win.parent={location:{origin:win.location.origin},[importadorBridgeKey]:new Map([[ponte,entry]])};assert.equal(importadorBridgeFor(win),entry);
 const wrong={...win,location:{...win.location,search:'?empresaId=outra&ponte='+ponte}};assert.equal(importadorBridgeFor(wrong),null);assert.equal(importadorBridgeFor({...win,parent:{...win.parent,location:{origin:'https://intruso.invalid'}}}),null);assert.equal(importadorBridgeFor({...win,location:{...win.location,pathname:'/outro'}}),null);
 for(const perfil of ['gestor_master','administrador','operador_completo'])assert.ok(importadorAccessAllowed({perfil,status:'ativo',dashboard_liberada:true}));
 assert.equal(importadorAccessAllowed({perfil:'operador_simples',status:'ativo'}),false);assert.equal(importadorAccessAllowed({perfil:'operador_completo',status:'ativo',dashboard_liberada:false}),false);assert.equal(importadorAccessAllowed({perfil:'administrador',status:'inativo'}),false);
});
