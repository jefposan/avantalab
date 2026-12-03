import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import postcss from 'postcss';
test('referência do AvantaPreços ocupa toda a linha acima dos três preços sugeridos',()=>{
 const css=postcss.parse(readFileSync('app/marketplaces/consulta/marketplaces-mobile.module.css','utf8'));
 const columns=[];
 css.walkRules('.priceGrid',rule=>rule.walkDecls('grid-template-columns',declaration=>columns.push(declaration.value)));
 assert.deepEqual(columns,['repeat(3, minmax(0, 1fr))']);
 const referenceColumns=[];
 css.walkRules('.referenceRow',rule=>rule.walkDecls('grid-column',declaration=>referenceColumns.push(declaration.value)));
 assert.deepEqual(referenceColumns,['1/-1']);
});
