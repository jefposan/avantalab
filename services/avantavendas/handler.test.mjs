import test from 'node:test';
import assert from 'node:assert/strict';
import {isAvantavendasRoute,avantavendasRoutes,avantavendasPreviewDestination} from './management-routing.mjs';
test('rotas próprias não capturam autenticação, Gestão, Vendas e Serviços ou outros módulos',()=>{
 for(const f of ['app/avantavendas/page.tsx','app/avantavendas/versao/route.ts','app/avantavendas/recursos/[...arquivo]/route.ts','app/conteudo-avantavendas/page.tsx','app/api/vendas/backup/route.ts','app/api/vendas/solicitacao-voz/transcrever/route.ts'])assert.equal(isAvantavendasRoute(f),true,f);
 for(const f of ['app/avantavendas/gestao/page.tsx','app/api/vendas/senha/redefinir/route.ts','app/api/vendas/telefone/confirmar/route.ts','app/vendas/page.tsx','app/api/modulos/vendas/catalogo/route.ts','app/gestao/page.tsx'])assert.equal(isAvantavendasRoute(f),false,f);
});
test('roteamento e preview preservam URLs e escopo fixo, sem caminho ou segredo na origem',()=>{
 for(const rule of avantavendasRoutes())assert.equal(rule.destination,'https://avanta-avantavendas.vercel.app'+rule.source);
 for(const invalid of ['http://host','https://user:pass@host','https://host/path','https://host?token=x'])assert.throws(()=>avantavendasRoutes(invalid));
 assert.equal(avantavendasPreviewDestination('/','vendas.avantalab.com.br'),'/avantavendas');
 assert.equal(avantavendasPreviewDestination('/','avantalab.com.br'),null);
 assert.equal(avantavendasPreviewDestination('/api/vendas/backup','avantalab.com.br'),'/api/vendas/backup');
 assert.equal(avantavendasPreviewDestination('/api/vendas/senha/redefinir','avantalab.com.br'),null);
 assert.equal(avantavendasPreviewDestination('/api/vendas/solicitacao-vozevil/test','avantalab.com.br'),null);
 assert.equal(avantavendasPreviewDestination('/avantavendas/gestao','avantalab.com.br'),null);
});
