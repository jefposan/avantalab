import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const source=readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx','utf8');
test('menu não mostra contagem em nenhuma opção, inclusive Notas Fiscais',()=>{
 const jsx=source.match(/\{(managementContextReady && <nav aria-label="Navegação comercial">[\s\S]*?<\/nav>)\}/)[1];
 const context={exports:{},fiscalPendingCount:3,React,renderToStaticMarkup,Icon:()=>React.createElement('svg',{'aria-hidden':true}),managementContextReady:true,view:'fiscal',commercialReturnView:'vendas',serviceReturnView:'servicos',navigateFromMenu:()=>{},menuLoading:false,menuDestination:null,managementCatalogBridge:{},salesRecordCount:999999999999,serviceRecordCount:999999999999,fiscalDocumentCount:999999999999,stockAttentionCount:999999999999,receivableOpenCount:999999999999,visibleNavGroups:[{label:'Operação',items:[['vendas','Vendas','sale','999999999999'],['fiscal','Notas Fiscais','fiscal','999999999999']]},{label:'Controle',items:[['estoque','Estoque','stock','999999999999']]}]};
 vm.runInNewContext(ts.transpileModule(`exports.html=renderToStaticMarkup(${jsx});`,{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022},fileName:'menu.tsx'}).outputText,context);
 assert.doesNotMatch(context.exports.html,/999999999999/);assert.match(context.exports.html,/aria-current="page"/);assert.match(context.exports.html,/>Notas Fiscais<\/b><\/button>/);assert.match(context.exports.html,/>Estoque<\/b><\/button>/);assert.equal((context.exports.html.match(/<small/g)||[]).length,0);
 context.fiscalPendingCount=1000;vm.runInNewContext(ts.transpileModule(`exports.html=renderToStaticMarkup(${jsx});`,{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022},fileName:'menu.tsx'}).outputText,context);
 assert.doesNotMatch(context.exports.html,/<small|1000 notas fiscais|99\+/);
});
test('indicadores continuam dentro da página fiscal e não existe cálculo só para o menu',()=>{
 assert.match(source,/<Metric label="Documentos"/);assert.match(source,/<Metric label="Para emitir"/);assert.doesNotMatch(source,/const displayCount|const fiscalDocumentCount|const stockAttentionCount/);
});
test('menu indica a página solicitada até a renderização ou a resposta dos dados',()=>{
 const start=source.indexOf('  const menuWaitingForData =');
 const end=source.indexOf('  useEffect(',start);
 const code=source.slice(start,end)+'\nexports.loading=menuLoading;';
 const state={exports:{},view:'painel',menuDestination:'clientes',menuTransitionPending:true,
   customerOptionsStatus:'loading',operationsChannels:{vendas:'loading',servicos:'loading'},financialState:'ready',catalogSectionLoading:false};
 const check=(change,expected)=>{
   Object.assign(state,change);
   vm.runInNewContext(code,{...state});
   assert.equal(state.exports.loading,expected);
 };
 check({},true);
 check({view:'clientes',menuTransitionPending:false},true);
 check({customerOptionsStatus:'ready'},false);
 check({view:'vendas',menuDestination:'vendas'},true);
 check({operationsChannels:{vendas:'ready',servicos:'loading'}},false);
 check({view:'servicos',menuDestination:'servicos'},true);
 check({view:'orcamentos',menuDestination:'orcamentos'},false);
 check({view:'servicos',menuDestination:'servicos',operationsChannels:{vendas:'ready',servicos:'error'}},false);
 check({view:'estoque',menuDestination:'estoque',catalogSectionLoading:true},true);
 check({catalogSectionLoading:false},false);
 check({view:'recebimentos',menuDestination:'recebimentos',financialState:'loading'},true);
 check({financialState:'error'},false);
 check({menuDestination:'configuracoes',menuTransitionPending:true},true);
 check({view:'configuracoes',menuTransitionPending:false},false);
 check({menuDestination:null},false);
});
