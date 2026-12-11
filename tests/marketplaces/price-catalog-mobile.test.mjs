import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearchRenderFixture } from './price-search-render-harness.mjs';

function* elements(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const child of node) yield* elements(child);
    return;
  }
  yield node;
  yield* elements(node.props?.children);
}

test('lista móvel conserva os três filtros independentes e exibe saldo e data por canal', () => {
  const sample = {
    id: 'air-fryer',name:'Air Fryer',pictures:['/air-fryer.jpg'],stock_quantity:2,
    allocations:[
      {warehouseId:'online',name:'Online',online:true,quantity:2},
      {warehouseId:'saldao',name:'Saldão',online:false,quantity:1},
    ],
    onlinePrices:[{ listing_id:'MLB123',account:'JEFF',price:489.9, changed_at:null }],
    clearance_price_cents:42000,clearance_price_changed_at:'2026-12-11T12:00:00Z',
  };
  const fixture = createSearchRenderFixture({
    pricedProductsOpen:true,catalogSearchRequested:true,catalogTotal:1,
    loadedCatalogKey:JSON.stringify(['fictitious','',1,'alpha','all','all',0]),
    catalogWarehouses:[{id:'online',name:'Online'},{id:'saldao',name:'Saldão'}],
    pricedProducts:[sample],
  });
  const { tree,html } = fixture.render();
  const filters = [...elements(tree)].find(el => el.props?.className?.endsWith('_catalogFilters'));
  assert.ok(filters);
  const pickers = Object.fromEntries([...elements(filters)].filter(el => el.props?.options).map(el => [el.props.label,el.props]));
  assert.deepEqual(Object.keys(pickers), ['Estoque','Disponibilidade','Ordenar por']);
  assert.match(fixture.css(), /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(html,/Preço alterado em 11\/12\/26/);
  assert.match(html,/R\$\s*489,90/);
  assert.match(html,/R\$\s*420,00/);
  pickers.Estoque.onChange('saldao');
  pickers.Disponibilidade.onChange('without_stock');
  pickers['Ordenar por'].onChange('date');
  assert.equal(fixture.state.catalogWarehouseId,'saldao');
  assert.equal(fixture.state.catalogAvailability,'without_stock');
  assert.equal(fixture.state.historySort,'date');
  assert.equal(fixture.state.catalogPage,1);
});
