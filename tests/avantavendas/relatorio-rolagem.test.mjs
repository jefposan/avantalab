import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=readFileSync(new URL('../../app/avantavendas/sistema/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../../app/avantavendas/sistema/styles.css',import.meta.url),'utf8');
test('ranking nasce recolhido na primeira entrada, sem mudar abertura dos demais blocos',()=>{
 const ast=ts.createSourceFile('app.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const render=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='renderRelatorioCliente');
 let bloco; const visitar=n=>{if(ts.isVariableDeclaration(n)&&n.name.getText(ast)==='bloco')bloco=n.initializer.getText(ast);ts.forEachChild(n,visitar)};visitar(render);
 const gerar=vm.runInNewContext(`(${bloco})`,{svgIcon:()=>''});
 for(let i=0;i<3;i++)assert.doesNotMatch(gerar('Produtos mais comprados','conteúdo').split('>')[0],/\bopen\b/);
 for(const titulo of ['Resumo por ano','Bonificações'])assert.match(gerar(titulo,'conteúdo').split('>')[0],/\bopen\b/);
});
test('rolagem é limitada ao ranking, considerando header e rodapé, com limpeza dos eventos',()=>{
 assert.match(source,/app.querySelector\('\.relatorio-produtos'\)/);
 assert.match(source,/Math.max\(header,teto\) \+ 8/);
 assert.match(source,/Math.min\(altura,fundoArea,nav.top\)/);
 assert.match(source,/externo.scrollTop \+= Math.min\(delta,distancia\)/);
 assert.match(source,/limparRolagemProdutosRelatorio = \(\) => \{\s+controlador.abort\(\);\s+cancelAnimationFrame\(quadro\)/);
 assert.match(source,/function render\(\) \{\s+const rankingAnterior = capturarRolagemProdutosRelatorio\(\);\s+limparRolagemProdutosRelatorio\?\.\(\)/);
 assert.match(css,/\.relatorio-produtos > summary \{ flex: 0 0 auto/);
 assert.match(css,/\.relatorio-produtos > \.relatorio-conteudo \{[^}]*max-height:[^}]*overflow-y: auto/);
 assert.match(source,/tabindex="0" role="region" aria-label="Lista de produtos mais comprados"/);
});

function carregarControlador() {
 const codigo = source.slice(source.indexOf('let limparRolagemProdutosRelatorio = null;'), source.indexOf('function renderRelatorioCliente()'));
 let scroll = 0, id = 0, atual;
 const quadros = new Map(), movimentos = [];
 const scroller = { get scrollTop() { return scroll; }, set scrollTop(v) { scroll = v; } };
 scroller.getBoundingClientRect = () => ({ top:72, bottom:650 });
 const ctx = vm.createContext({
   AbortController,
   state:{aba:'informacoes',menuAberto:false},
   app:{querySelector:s=>s.endsWith('[open]') && !atual.open ? null : atual},
   document:{querySelector:s=>({getBoundingClientRect:()=>s==='.system-header' ? {bottom:72} : {top:650}})},
   window:{innerHeight:720,addEventListener(){}},
   elementoRolagemPrincipalVendas:()=>scroller,
   posicaoRolagemPrincipalVendas:()=>scroll,
   rolarConteudoPrincipalVendas:(v,behavior)=>{movimentos.push([v,behavior]);scroll=v;},
   requestAnimationFrame:fn=>{quadros.set(++id,fn);return id;},
   cancelAnimationFrame:n=>quadros.delete(n),
 });
 vm.runInContext(codigo,ctx);
 function montar(contexto='cliente-a:2026') {
   let folga=0;
   const pagina={dataset:{rankingContexto:contexto},getBoundingClientRect:()=>({bottom:850-scroll+folga}),style:{setProperty:(_n,v)=>{folga=parseInt(v,10);}}};
   const lista={scrollTop:0,addEventListener(){}};
   const summary={offsetHeight:48};
   const handlers={};
   const card={open:false,isConnected:true,style:{setProperty(){}},
     closest:s=>s==='.content-area' ? scroller : pagina,
     querySelector:s=>s==='summary' ? summary : lista,
     getBoundingClientRect:()=>({top:700-scroll}),
     addEventListener:(e,f)=>{handlers[e]=f;},
   };
   atual=card;
   return {card, lista, toggle:(aberto)=>{card.open=aberto;handlers.toggle();}, folga:()=>folga};
 }
 const frame=()=>{ const pendentes=[...quadros.values()];quadros.clear();pendentes.forEach(f=>f()); };
 return {ctx,montar,movimentos,frame};
}

test('ao expandir, alinha abaixo do cabeçalho e cria espaço mesmo no fim de uma lista curta',()=>{
 const {ctx,montar,movimentos,frame}=carregarControlador();
 const card=montar();
 ctx.prepararRolagemProdutosRelatorio();
 assert.deepEqual(movimentos,[]);
 card.toggle(true);
 frame();
 assert.deepEqual(movimentos,[[620,'instant']]);
 assert.equal(card.folga(),420);
 card.toggle(false);
 frame();
 assert.equal(card.folga(),0);
 assert.equal(movimentos.length,1);
 card.toggle(true);
 card.toggle(false);
 frame();
 assert.equal(movimentos.length,1);
});

test('redesenhos do mesmo relatório conservam a expansão e a rolagem sem reiniciar o alinhamento',()=>{
 const {ctx,montar,movimentos,frame}=carregarControlador();
 const primeiro=montar();
 ctx.prepararRolagemProdutosRelatorio();
 primeiro.toggle(true);
 frame();
 primeiro.lista.scrollTop=143;
 const retrato=ctx.capturarRolagemProdutosRelatorio();
 const segundo=montar();
 ctx.prepararRolagemProdutosRelatorio(retrato);
 assert.equal(segundo.card.open,true);
 const novoRetrato=ctx.capturarRolagemProdutosRelatorio();
 const terceiro=montar();
 ctx.prepararRolagemProdutosRelatorio(novoRetrato);
 frame();
 assert.equal(terceiro.lista.scrollTop,143);
 assert.equal(movimentos.at(-1)[0],620);
 const outro=montar('cliente-a:2025');
 ctx.prepararRolagemProdutosRelatorio(retrato);
 frame();
 assert.equal(outro.card.open,false);
 assert.equal(ctx.capturarRolagemProdutosRelatorio(),null);
});

test('redesenho antes do alinhamento não perde a solicitação de subir ao topo',()=>{
 const {ctx,montar,movimentos,frame}=carregarControlador();
 const primeiro=montar();
 ctx.prepararRolagemProdutosRelatorio();
 primeiro.toggle(true);
 const retrato=ctx.capturarRolagemProdutosRelatorio();
 const segundo=montar();
 ctx.prepararRolagemProdutosRelatorio(retrato);
 frame();
 assert.equal(segundo.card.open,true);
 assert.deepEqual(movimentos,[[620,'instant']]);
});
