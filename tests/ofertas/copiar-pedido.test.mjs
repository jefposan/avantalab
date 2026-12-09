import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
test('copiar pedido usa o identificador completo e só confirma sucesso após gravar; falha oferece seleção',async()=>{
 const source=readFileSync('app/ofertas/saldao-aline/PixModal.tsx','utf8');
 const body=source.slice(source.indexOf('async function copiarPedido()'),source.indexOf('\n  function informarComprador'));
 const copied=[],states=[],fallback=[];const pedido=crypto.randomUUID();
 const context={pedidoConfirmado:pedido,navigator:{clipboard:{writeText:async value=>copied.push(value)}},setPedidoCopiado:v=>states.push(v),numeroPedido:{current:{focus:()=>fallback.push('focus'),select:()=>fallback.push('select')}}};
 vm.createContext(context);vm.runInContext(ts.transpileModule(body,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,context);
 await context.copiarPedido();assert.deepEqual(copied,[pedido]);assert.deepEqual(states,[true]);
 context.navigator.clipboard.writeText=async()=>{throw Error('negado');};states.length=0;await context.copiarPedido();assert.deepEqual(states,[]);assert.deepEqual(fallback,['focus','select']);
});
