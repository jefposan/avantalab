import test from 'node:test';import assert from 'node:assert/strict';
import {isCustosRoute,custosRoutes,sharedManagementPaths} from './management-routing.mjs';
import {readProductBridgeMessage} from './product-bridge.mjs';
test('Custos possui quatro entradas e não captura catálogo compartilhado, Vendas, sessão ou concessões',()=>{
 for(const file of ['app/custos/page.tsx','app/custos/produto/page.tsx','app/api/modulos/custos/ajustes/route.ts','app/api/modulos/custos/fornecedores/route.ts'])assert.equal(isCustosRoute(file),true,file);
 for(const file of ['app/vendas/page.tsx','app/api/modulos/acesso/route.ts','app/api/perfil-aparencia/route.ts','app/api/modulos/custos/fornecedores-externos/route.ts'])assert.equal(isCustosRoute(file),false,file);
 assert.ok(sharedManagementPaths.includes('/api/modulos/acesso'));assert.ok(sharedManagementPaths.includes('/api/cobranca/sessoes'));
 for(const bad of ['http://host','https://user:pass@host','https://host/path','https://host?key=x'])assert.throws(()=>custosRoutes(bad));
 for(const rule of custosRoutes())assert.equal(rule.destination,'https://avanta-custos.vercel.app'+rule.source);
});
test('ponte preserva callbacks sem aceitar outra origem, frame, empresa ou instância anterior',()=>{
 const source={},companyId='baa8c115-634a-41d3-9e2a-8666dce11454',context={origin:'https://avantalab.com.br',source,companyId,bridgeId:'ponte-atual'};
 const event={origin:context.origin,source,data:{type:'AVANTALAB_CUSTOS_PRODUTO_V1',empresaId:companyId,ponte:context.bridgeId,acao:'alterado',valor:true}};
 assert.deepEqual(readProductBridgeMessage(event,context),{action:'alterado',value:true});
 for(const bad of [{...event,origin:'https://outro.test'},{...event,source:{}},{...event,data:{...event.data,empresaId:'outra'}},{...event,data:{...event.data,ponte:'anterior'}},{...event,data:{...event.data,valor:'true'}}])assert.equal(readProductBridgeMessage(bad,context),null);
 for(const acao of ['ocupado','cancelar'])assert.equal(readProductBridgeMessage({...event,data:{...event.data,acao}},context).action,acao);
 const product={id:companyId,nome:'Produto preservado',preco_custo:10};assert.deepEqual(readProductBridgeMessage({...event,data:{...event.data,acao:'salvo',valor:product}},context),{action:'salvo',value:product});
 assert.equal(readProductBridgeMessage({...event,data:{...event.data,acao:'salvo',valor:{id:'invalido',nome:'x'}}},context),null);
 assert.deepEqual(readProductBridgeMessage({...event,data:{type:'AVANTALAB_MODULO_PRONTO_V1',destino:'custos',empresaId:companyId}},context),{action:'ready'});
});
