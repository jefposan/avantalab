import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import React from 'react';
import ts from 'typescript';
import { priceFromTable, repriceNoteLines } from '../../app/vendas/lib/fiscal-note-editor.mjs';
import { handleFiscalEditorSettings } from '../../app/vendas/lib/server/fiscal-editor-settings.mjs';

const source = readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
const companyId = '10000000-0000-4000-8000-000000000001';
const clientId = '20000000-0000-4000-8000-000000000001';
const standardId = '30000000-0000-4000-8000-000000000001';
const clientTableId = '30000000-0000-4000-8000-000000000002';
const items = [
  { sku: 'A', catalogItemId: 'item-a', name: 'Produto A', price: 109 },
  { sku: 'B', catalogItemId: 'item-b', name: 'Produto B', price: 50 },
];
const client = { id: clientId, name: 'Cliente', legalName: 'Cliente Ltda.', persistence: { integrated: true } };
const pricing = {
  defaultPriceTableId: standardId,
  clientPriceTables: { [clientId]: clientTableId },
  priceTables: [
    { id: standardId, name: 'Padrão', pricesByProductId: { 'item-a': 109, 'item-b': 50 } },
    { id: clientTableId, name: 'Cliente', pricesByProductId: { 'item-a': 80, 'item-b': 40 } },
  ],
};
const marker = () => null;

function load(excerpt, binding, context) {
  const env = { exports: {}, React, ...context };
  const { outputText } = ts.transpileModule(excerpt + '\nexports.result=' + binding + ';', {
    fileName: 'orcamento.tsx',
    compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(outputText, env);
  return env.exports.result;
}

function find(node, predicate) {
  if (Array.isArray(node)) return node.map(child => find(child, predicate)).find(Boolean);
  if (!React.isValidElement(node)) return undefined;
  return predicate(node) ? node : find(node.props.children, predicate);
}

function quoteForm({ initialClient = '', initialSku = '', sourceChannel = 'vendas', initialRecord } = {}) {
  const states = [];
  let cursor = 0;
  let saved;
  const start = source.indexOf('function QuoteView(');
  const helper = source.slice(source.indexOf('function addCatalogItemAtTop('), source.indexOf('const defaultModuleSettings'));
  const QuoteView = load(helper + source.slice(start, source.indexOf('\nfunction Dashboard(', start)), 'QuoteView', {
    useRef: current => ({ current }),
    useState(initial) {
      const index = cursor++;
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
      return [states[index], value => { states[index] = typeof value === 'function' ? value(states[index]) : value; }];
    },
    clienteDoRegistro: (_, record) => record.client === client.name ? client : undefined,
    useActionCommit: (_, dismiss) => ({ saving:false, error:"", dismiss, commit: action=>action() }),
    isoAfterDays: () => '2026-12-11',
    orderLineFromCatalog: item => ({...item, id: item.sku, quantity: 1, unitPrice: item.price, unitDiscount: 0, kind: 'produto'}),
    priceFromTable, repriceNoteLines, commercialNumber: value => Number(value.replace(',', '.')),
    formatLineNumber: value => value.toFixed(2).replace('.', ','),
    calculateOrder(lines, discount, freight) {
      const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
      return { subtotal, discount, freight, total: subtotal - discount + freight };
    },
    money: String, fittedNumericFontSize: () => 15, Badge: marker, Icon: marker, EmptyState: marker,
    CampoData: marker, CatalogSearch: marker, LineNumberEditor: marker, MoneyInput: marker, ModalConfirmacao: marker,
  });
  const render = () => {
    cursor = 0;
    return QuoteView({
      source: sourceChannel, clientRecords: [client], catalogRecords: items, pricing, initialClient, initialSku, initialRecord,
      connected: true, settings: { commercial: { sellers: ['Ana', 'Rui'], defaultSeller: 'Ana' } },
      onCreated: record => { saved = record; },
    });
  };
  const select = (index, value) => field(index).props.onChange({ target: { value } });
  const field = index => {
    const selectors = [];
    find(render(), node => { if (node.type === 'select') selectors.push(node); return false; });
    return selectors[index];
  };
  const add = index => {
    const picker = find(render(), node => node.props.id === 'quote-catalog-search');
    picker.props.onAdd(picker.props.items[index]);
  };
  const modal = () => find(render(), node => node.props.titulo === 'Aplicar a nova tabela aos itens?').props;
  const save = () => {
    find(render(), node => node.type === 'button' && node.props.className === 'button primary').props.onClick();
    return saved;
  };
  return { render, select, field, add, modal, save };
}

test('orçamento sugere a lista do cliente e o atalho do catálogo usa o preço selecionado', () => {
  const form = quoteForm({ initialClient: client.name, initialSku: 'A' });
  assert.equal(form.field(2).props.value, clientTableId);
  const row = find(form.render(), node => node.props.className === 'quote-identification-fields');
  assert.deepEqual(row.props.children.map(field => field.props.children[0].props.children), ['Responsável', 'Validade da proposta', 'Lista de preços']);
  assert.equal(row.props.children[1].props.children[1].props.value, '2026-12-11');
  const saved = form.save();
  assert.equal(saved.customerId, clientId);
  assert.equal(saved.priceTableId, clientTableId);
  assert.equal(saved.quote.items[0].unitPrice, 80);
});

test('troca de lista permite manter os valores anteriores ou atualizar os itens de orçamento', () => {
  for (const applyToAll of [false, true]) {
    const form = quoteForm({ sourceChannel: 'servicos' });
    assert.equal(form.field(2).props.value, standardId);
    form.select(0, clientId);
    form.select(1, 'Rui');
    form.add(0);
    form.select(2, standardId);
    assert.equal(form.modal().aberto, true);
    assert.equal(form.save(), undefined);
    (applyToAll ? form.modal().aoConfirmar : form.modal().aoCancelar)();
    form.add(1);
    const saved = form.save();
    assert.equal(saved.priceTableId, standardId);
    assert.equal(saved.quote.seller, 'Rui');
    assert.equal(saved.quote.source, 'servicos');
    const bySku = Object.fromEntries(saved.quote.items.map(item => [item.sku, item.unitPrice]));
    assert.equal(bySku.A, applyToAll ? 109 : 80);
    assert.equal(bySku.B, 50);
  }
});

test('orçamentos de vendas e serviços mantêm o último item no topo, inclusive ao adicionar novamente', () => {
  for (const sourceChannel of ['vendas', 'servicos']) {
    const form = quoteForm({ initialClient: client.name, sourceChannel });
    form.add(0);
    form.add(1);
    const orderedLines = () => {
      const list = find(form.render(), node => node.props.className === 'order-items');
      return Array.from(list.props.children, item => item.key);
    };
    assert.deepEqual(orderedLines(), ['B', 'A']);

    form.add(0);
    assert.deepEqual(orderedLines(), ['A', 'B']);
    const saved = form.save();
    assert.deepEqual(Array.from(saved.quote.items, item => [item.sku, item.quantity, item.unitPrice]), [['A', 2, 80], ['B', 1, 40]]);
    assert.equal(saved.quote.source, sourceChannel);
  }
});

test('o orçamento envia a lista ao persistir e preserva a lista e os preços na abertura do pedido', () => {
  const form = quoteForm({ initialClient: client.name, initialSku: 'A' });
  form.select(1, 'Rui');
  const record = form.save();
  const messages = [];
  const saveStart = source.indexOf('  const syncSavedOperation =');
  const persist = load(source.slice(saveStart, source.indexOf('  const createRecord =', saveStart)), 'syncSavedOperation', {
    clienteDoRegistro: () => client, clientRecords: [client],
    managementCatalogBridge: {priceTable: {id: standardId}}, managementBridgeOrigin: 'http://localhost:3000',
    window: {parent: {postMessage: message => messages.push(message)}, setTimeout: () => 0},
    OPERATION_SAVE_REQUEST_TYPE: 'save', catalogRecords: items,
    pendingOperationSaveRef: {current: new Map()}, setToast() {},
  });
  assert.equal(persist(record), true);
  assert.equal(messages[0].operation.priceTableId, clientTableId);
  assert.equal(messages[0].operation.sellerName, 'Rui');
  assert.equal(messages[0].operation.items[0].unitPrice, 80);
  let order;
  const start = source.indexOf('  const openQuoteAsOrder =');
  const fiscalSettings = { commercial: { defaultFiscalDocument: 'nenhum' }, fiscal: { documentScope: ['nfe'] } };
  const fiscalDefault = source.slice(source.indexOf('function defaultOrderFiscalDocument('), source.indexOf('function NewOrderView('));
  const savedOrders = [];
  const convert = load(fiscalDefault + source.slice(start, source.indexOf('  const continueOrder =', start)), 'openQuoteAsOrder', {
    authorize: () => true, created: savedOrders, catalogRecords: items, crypto, moduleSettings: fiscalSettings,
    setStandaloneFiscal() {}, setNewType() {}, setEditingOrder: value => { order = value; },
    setCommercialClient() {}, setCommercialSku() {}, setCommercialReturnView() {}, setView() {}, window: {scrollTo() {}},
  });
  convert(record);
  assert.equal(order.priceTableId, clientTableId);
  assert.equal(order.order.seller, 'Rui');
  assert.equal(order.order.lines[0].unitPrice, 80);
  assert.equal(order.order.fiscalDocument, 'nfe');

  fiscalSettings.commercial.defaultFiscalDocument = 'nfce';
  fiscalSettings.fiscal.documentScope = ['nfce', 'nfe', 'nfse'];
  convert(record);
  assert.equal(order.order.fiscalDocument, 'nfe', 'NF-e tem prioridade mesmo com outro padrão anterior');

  fiscalSettings.fiscal.documentScope = ['nfce'];
  convert({ ...record, quoteOrder: undefined });
  assert.equal(order.order.fiscalDocument, 'nfce');
  fiscalSettings.fiscal.documentScope = ['nfse'];
  convert(record);
  assert.equal(order.order.fiscalDocument, 'nenhum', 'documento desabilitado não entra como padrão');

  savedOrders.push({ ...order, persistence: { operationId: 'pedido-salvo' }, order: { ...order.order, fiscalDocument: 'nenhum' } });
  fiscalSettings.fiscal.documentScope = ['nfe'];
  convert(record);
  assert.equal(order, savedOrders[0], 'retomar conversão preserva a seleção fiscal já salva');
});

test('consulta de preços atende Vendas e Serviços sem expor opções fiscais a essas permissões', async () => {
  const boundary = {companyId, userId: clientId, moduleId: 'vendas', userActive: true, membershipActive: true, companyActive: true, moduleActive: true};
  const runtime = {
    configured: true,
    fiscalEditorRepository: {loadPricing: async id => { assert.equal(id, companyId); return pricing; }},
    accessResolver: {resolve: async () => ({authenticated: true, boundary, effectivePermissions: {}})},
  };
  const request = section => new Request('http://localhost/editor?section=' + section);
  for (const permission of ['sales.create', 'services.create', 'sales.edit', 'services.edit']) {
    runtime.accessResolver.resolve = async () => ({authenticated: true, boundary, effectivePermissions: {[permission]: true}});
    const response = await handleFiscalEditorSettings({request: request('pricing'), runtime, companyId});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {ok: true, pricing});
    assert.equal((await handleFiscalEditorSettings({request: request('defaults'), runtime, companyId})).status, 403);
    const otherCompany = '10000000-0000-4000-8000-000000000002';
    assert.equal((await handleFiscalEditorSettings({request: request('pricing'), runtime, companyId: otherCompany})).status, 403);
  }
});

test('reabre proposta de serviço com os dados salvos e mantém a identidade e a versão do orçamento', () => {
  const persistence = { operationId: '40000000-0000-4000-8000-000000000001', customerId: clientId, version: 7, status: 'salvo' };
  const previous = {
    id: '2026/14', createdAt: '2026-12-01T10:00:00Z', status:'Salvo', priceTableId: standardId, persistence,
    quote: { source: 'servicos', validUntil:'17/12/2026', items: [{sku:'A', name:'Serviço A', quantity:2, unitPrice:80}], subtotal:200, discount:50, freight:8, total:158, notes:'Condição salva' },
    quoteOrder: {
      seller:'Responsável anterior',
      lines: [{sku:'A', name:'Serviço A', kind:'servico', unit:'UN', quantity:2, unitPrice:100, unitDiscount:20, cost:10}],
      commercialTotals: {orderDiscount:10},
    },
  };
  const form = quoteForm({ initialRecord:previous, sourceChannel:'servicos' });
  assert.equal(form.field(0).props.value, clientId);
  assert.equal(form.field(1).props.value, 'Responsável anterior');
  assert.equal(form.field(2).props.value, standardId);
  const quantity = find(form.render(), node => node.props.label === 'Quantidade de Serviço A');
  assert.equal(quantity.props.value, 2);
  quantity.props.onChange(3);
  const saved = form.save();
  assert.equal(saved.id, previous.id);
  assert.equal(saved.createdAt, previous.createdAt);
  assert.equal(saved.persistence, persistence);
  assert.equal(saved.quote.validUntil, previous.quote.validUntil);
  assert.equal(saved.quote.notes, previous.quote.notes);
  assert.equal(saved.quoteOrder.lines[0].unitPrice, 100);
  assert.equal(saved.quoteOrder.lines[0].unitDiscount, 20);
  assert.equal(saved.quoteOrder.commercialTotals.orderDiscount, 10);
  assert.equal(saved.total, 238);
});
