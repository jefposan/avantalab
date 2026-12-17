import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { nfeOpeningAction, nfeStandardCancellationAvailability } from '../../app/vendas/lib/fiscal-note-result.mjs';
import { FISCAL_STATUS_RESPONSE_TYPE, parseFiscalStatusResponse } from '../../app/vendas/lib/fiscal-status-bridge.mjs';

test('modal de ações comerciais cabe na viewport sem rolagem horizontal', async () => {
  const css = await readFile('app/vendas/sistema/vendas.css', 'utf8');

  assert.match(css, /\.dialog:has\(\.record-action-options\)\s*\{[^}]*grid-template-rows:\s*auto minmax\(0,1fr\) auto[^}]*width:\s*min\(940px,100%\)[^}]*overflow:\s*hidden/s);
  assert.match(css, /\.record-action-options\s*\{[^}]*min-width:\s*0[^}]*overflow-x:\s*hidden[^}]*overflow-y:\s*auto/s);
  assert.match(css, /\.record-action-options\s*>\s*button(?:,\.record-action-options > \.commercial-action-tooltip > button\))?\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%[^}]*overflow:\s*hidden/s);
  assert.match(css, /\.record-action-options\s+(?:strong|small)\s*\{[^}]*overflow-wrap:\s*anywhere[^}]*white-space:\s*normal/s);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*\.record-action-options\s*\{\s*grid-template-columns:\s*1fr/);
});

test('menu aprovado preserva todas as ações e separa recurso previsto de condição e permissão', async () => {
  const source = await readFile('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
  const groups = source.slice(source.indexOf('function groupCommercialRecordActions('), source.indexOf('function RecordActionsDialog('));
  const menu = source.slice(source.indexOf('function CommercialRecordActions('), source.indexOf('function NewServiceOrderView('));
  const sandbox = { nfeOpeningAction, exports: {}, require: () => ({ jsx: (_type, props) => props }), RecordActionsDialog: () => null, documentLabel: () => 'NF-e' };
  vm.runInNewContext(ts.transpileModule(groups + menu + '\nexports.groups=groupCommercialRecordActions; exports.menu=CommercialRecordActions;', { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, sandbox);
  let canceled = 0;
  const props = sandbox.exports.menu({ record: { id: '2026/1', type: 'Pedido', client: 'Cliente', status: 'Confirmado', fiscal: 'Cancelado', localRecord: { type: 'pedido', status: 'Confirmado', order: { fiscalDocument: 'nfe' } }, fiscalDraft: { status: 'Cancelado', documentType: 'nfe' } }, onLifecycleRequest: (_record, action) => { if (action === 'cancelar') canceled++; } });
  const all = sandbox.exports.groups(props.actions, () => true);
  assert.equal(props.compactOrder, true);
  const calls = [];
  const snapshots = [
    [undefined, 'Preparar NF', 'open'],
    [{documentType:'nfe', persistenceSource:'server'}, 'Preparar NF', 'prepare'],
    [{documentType:'nfe', emissionId:'e1', remoteState:'draft'}, 'Editar rascunho da NF', 'open'],
    [{documentType:'nfe', emissionId:'e1', remoteState:'rejected'}, 'Corrigir NF', 'open'],
  ];
  for (const [fiscalDraft, label, expected] of snapshots) {
    const record = {id:'2026/1',type:'Pedido',fiscal:'NF-e prevista',localRecord:{type:'pedido', status:'Faturado',order:{fiscalDocument:'nfe'}},fiscalDraft};
    const menuProps = sandbox.exports.menu({record,onFiscalStart:()=>calls.push('open'),onFiscalPrepare:()=>calls.push('prepare')});
    const options = menuProps.actions.filter(action=>action.icon==='fiscal');
    assert.equal(options.length,1);
    assert.equal(options[0].label,label);
    assert.equal(options[0].emphasis,'fiscal');
    options[0].onSelect();
    assert.equal(calls.pop(),expected);
  }
  const backedOrder = {type:'pedido', status:'Faturado', order:{fiscalDocument:'nenhum', stockState:'Baixado'}};
  for (const nfeAfterBilling of [false, true]) {
    const menuProps = sandbox.exports.menu({
      record:{id:'2026/46',type:'Pedido',fiscal:'Não definida',localRecord:backedOrder,nfeAfterBilling},
      onFiscalStart: origin => calls.push(origin.documentType),
    });
    const fiscal = menuProps.actions.find(action=>action.icon==='fiscal');
    if (nfeAfterBilling) {
      assert.equal(fiscal.label,'Preparar NF');
      fiscal.onSelect();
      assert.equal(calls.pop(),'nfe');
    } else {
      assert.equal(fiscal.label,'Documento fiscal não definido');
      assert.equal(fiscal.disabled,true);
    }
  }
  assert.equal(all.available.length, 4);
  assert.ok(!props.actions.some(action=>action.label==='Iniciar separação'));
  assert.deepEqual(Array.from(all.planned, action => action.label), [
    'Copiar pedido', 'Imprimir pedido', 'Enviar por e-mail', 'Enviar pelo WhatsApp', 'Alterar status',
  ]);
  const activeProps=sandbox.exports.menu({record:{id:'2026/1',type:'Pedido',client:'Cliente',status:'Confirmado',fiscal:'Não definida',localRecord:{type:'pedido',status:'Confirmado',order:{fiscalDocument:'nenhum'}}},onCopy(){},onTool(_record,action){calls.push(action);}});
  const active=sandbox.exports.groups(activeProps.actions,()=>true);
  assert.equal(active.planned.length, 0);
  const shippingLabel = active.available.find(action => action.label === 'Imprimir etiqueta');
  assert.equal(shippingLabel?.emphasis, 'print');
  shippingLabel.onSelect();
  assert.equal(calls.pop(), 'shipping-label');
  for(const label of ['Copiar pedido','Imprimir pedido','Enviar por e-mail','Enviar pelo WhatsApp','Alterar status'])assert.ok(active.available.some(action=>action.label===label&&typeof action.onSelect==='function'),label);
  assert.equal(active.available.find(action => action.label === 'Imprimir pedido').emphasis, 'print');
  assert.equal(active.available.find(action => action.label === 'Enviar por e-mail').emphasis, undefined);
  assert.equal(all.unavailable.length, 1);
  assert.equal(all.unavailable[0].label, 'Contas a receber');
  assert.equal(all.unavailable[0].reason, 'Disponíveis após o faturamento');
  assert.equal(all.destructive.label, 'Cancelar pedido');
  assert.equal(all.available.length + all.planned.length + all.unavailable.length + 1, props.actions.length, 'nenhuma ação desaparece ou se repete');
  assert.equal(canceled, 0, 'organizar o menu não executa cancelamento');
  all.destructive.onSelect(); assert.equal(canceled, 1);
  const denied = sandbox.exports.groups(props.actions, permission => permission !== 'stock.view' && permission !== 'sales.cancel');
  assert.ok(!denied.available.some(action => action.label === 'Estoque e reserva'));
  assert.ok(!props.actions.some(action=>action.label==='Estoque e reserva'));
  const editDenied=sandbox.exports.groups(props.actions,p=>p!=='sales.edit');assert.equal(editDenied.unavailable.find(a=>a.label==='Editar pedido').reason,'Sem acesso');
  assert.equal(denied.destructive.disabled, true);
  assert.ok(!denied.planned.some(action => action.label === 'Estoque e reserva'), 'falta de permissão não é recurso previsto');
});

test('agrupamento também preserva cancelamento fiscal e estorno financeiro com suas permissões', async () => {
  const source = await readFile('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
  const code = source.slice(source.indexOf('function groupCommercialRecordActions('), source.indexOf('function RecordActionsDialog('));
  const sandbox = { exports: {} };
  vm.runInNewContext(ts.transpileModule(code + '\nexports.group=groupCommercialRecordActions;', { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, sandbox);
  for (const [label, permission] of [['Cancelar NF-e', 'fiscal.cancel'], ['Estornar recebimento', 'receivables.refund']]) {
    let executions = 0;
    const actions = [
      { label: 'Abrir detalhes', onSelect() { executions++; } },
      { label, permission, onSelect() { executions++; } },
      { label: 'Consultar situação', disabled: true, disabledLabel: 'Aguardando consulta' },
      { label: 'Recurso futuro', planned: true },
    ];
    const permitted = sandbox.exports.group(actions, () => true);
    assert.equal(permitted.destructive.label, label);
    assert.equal(permitted.destructive.disabled, false);
    assert.equal(permitted.available.length, 1);
    assert.equal(permitted.unavailable[0].reason, 'Aguardando consulta');
    assert.equal(permitted.planned.length, 1);
    assert.equal(executions, 0, 'abrir e organizar o popup não executa ações');
    permitted.destructive.onSelect();
    assert.equal(executions, 1);
    const denied = sandbox.exports.group(actions, value => value !== permission);
    assert.equal(denied.destructive.disabled, true);
    assert.ok(!denied.available.some(action => action.label === label));
  }
});

test('menu fiscal confirma o rascunho no servidor e troca as ações ao receber uma autorização', async () => {
  const source = await readFile('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
  const menu = source.slice(source.indexOf('function FiscalDraftRecordActions('), source.indexOf('function fiscalDraftListCategory('));
  const sandbox = {
    nfeOpeningAction, nfeStandardCancellationAvailability, canResumeFiscalDraft: () => false,
    exports: {}, require: () => ({ jsx: (_type, props) => props }),
    RecordActionsDialog: () => null, documentLabel: () => 'NF-e',
  };
  vm.runInNewContext(ts.transpileModule(menu + '\nexports.menu=FiscalDraftRecordActions;', {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, sandbox);

  const id = '30000000-0000-4000-8000-000000000001';
  const calls = [];
  const props = {
    draft: { id, documentType: 'nfe', persistenceSource: 'server', status: 'Pronto para homologação', items: [{}] },
    canEdit: true,
    onVerify: () => calls.push('consultar'),
    onPreview: artifactId => calls.push(['prévia', artifactId]),
    onPreviewDraft: () => calls.push(['prévia do rascunho']),
    onPrint: artifactId => calls.push(['imprimir', artifactId]),
    onDownload: (artifactId, type) => calls.push([type, artifactId]),
  };
  const menuFor = extra => sandbox.exports.menu({ ...props, ...extra });
  const labels = menu => Array.from(menu.actions, action => action.label);
  const checking = menuFor({ statusLoading: true });
  assert.deepEqual(labels(checking), ['Consultar situação da NF']);
  assert.equal(checking.actions[0].disabled, true);
  checking.onOpenMenu();
  assert.deepEqual(calls, ['consultar']);

  assert.equal(parseFiscalStatusResponse({ type: FISCAL_STATUS_RESPONSE_TYPE, requestId: 'status:example', ok: false, code: 'AV-FISCAL-STATUS-NOT-FOUND' })?.emissionNotFound, true);
  const draftMenu = menuFor({ verifiedDraft: true });
  assert.deepEqual(labels(draftMenu), ['Preparar NF', 'Excluir rascunho', 'Pré-visualizar NF-e']);
  const draftPreview = draftMenu.actions.find(action => action.label === 'Pré-visualizar NF-e');
  assert.equal(draftPreview.permission, 'fiscal.view');
  assert.equal(draftPreview.keepsMenu, true);
  draftPreview.onSelect();
  assert.deepEqual(calls.splice(1), [['prévia do rascunho']]);
  const withoutItems = menuFor({ verifiedDraft: true, draft: { ...props.draft, items: [] } });
  assert.ok(!labels(withoutItems).includes('Pré-visualizar NF-e'));
  assert.deepEqual(labels(menuFor({})), ['Consultar situação da NF']);
  assert.deepEqual(labels(menuFor({ remoteStatus: { state: 'draft', artifacts: [] }, statusError: 'Consulta indisponível' })), ['Consultar situação da NF']);

  const confirmed = menuFor({
    remoteStatus: { id, state: 'danfe_ready', authorized: true, series: '1', number: 3685, artifacts: [
      { id: 'xml', available: true, artifactType: 'processed_xml' },
      { id: 'danfe', available: true, artifactType: 'danfe_pdf' },
    ] },
  });
  assert.equal(confirmed.recordKey, checking.recordKey, 'o mesmo menu aberto acompanha o retorno');
  assert.deepEqual(labels(confirmed), ['Ver NF autorizada', 'Cancelar NF-e', 'Baixar XML autorizado', 'Pré-visualizar NF-e', 'Imprimir DANFE', 'Baixar DANFE']);
  const preview = confirmed.actions.find(action => action.label === 'Pré-visualizar NF-e');
  assert.equal(preview.permission, 'fiscal.documents.danfe.download');
  assert.equal(preview.keepsMenu, true);
  preview.onSelect();
  assert.deepEqual(calls.slice(1), [['prévia', 'danfe']]);
  for (const [state, authorized, available] of [
    ['processing', false, true], ['canceled', true, true], ['authorized', true, false],
  ]) {
    const restricted = menuFor({ remoteStatus: { state, authorized, artifacts: [
      { id: 'danfe', available, artifactType: 'danfe_pdf' },
    ] } });
    assert.ok(!labels(restricted).includes('Pré-visualizar NF-e'), `${state}/${available}`);
  }
  const print = confirmed.actions.find(action => action.label === 'Imprimir DANFE');
  assert.equal(print.permission, 'fiscal.documents.danfe.download');
  print.onSelect();
  confirmed.actions.find(action => action.label === 'Baixar XML autorizado').onSelect();
  assert.deepEqual(calls.slice(1), [['prévia', 'danfe'], ['imprimir', 'danfe'], ['processed_xml', 'xml']]);
});
